// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title MatchForgeAccount
 * @dev ERC-4337 Smart Account with native Match-Scoped Session Key Policy Enforcement.
 * Enables offloading high-frequency match actions to temporary session keys with strict limits.
 * Supports authorized Security Sentinel for server-side emergency revocations.
 */
contract MatchForgeAccount {
    address public owner;
    address public entryPoint;
    address public securitySentinel;

    struct SessionPolicy {
        address sessionKey;
        uint256 matchId;
        address targetContract;
        bytes4[] allowedSelectors;
        uint256 maxActions;
        uint256 actionsUsed;
        uint256 validUntil;
        bool revoked;
        bool exists;
    }

    // Mapping from sessionId => SessionPolicy
    mapping(bytes32 => SessionPolicy) public sessions;
    
    // Quick lookup from sessionKey => sessionId
    mapping(address => bytes32) public keyToSessionId;

    // Events
    event SessionRegistered(
        bytes32 indexed sessionId,
        address indexed sessionKey,
        uint256 matchId,
        address targetContract,
        uint256 maxActions,
        uint256 validUntil
    );
    event SessionRevoked(bytes32 indexed sessionId, address indexed sessionKey, string reason);
    event Executed(address indexed target, uint256 value, bytes data);
    event BatchExecuted(uint256 count);
    event SecuritySentinelUpdated(address indexed newSentinel);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only account owner");
        _;
    }

    modifier onlyOwnerOrEntryPoint() {
        require(msg.sender == owner || msg.sender == entryPoint, "Not owner or EntryPoint");
        _;
    }

    modifier canRevoke() {
        require(
            msg.sender == owner || msg.sender == entryPoint || msg.sender == securitySentinel,
            "Not authorized to revoke"
        );
        _;
    }

    constructor(address _owner, address _entryPoint) {
        require(_owner != address(0), "Invalid owner");
        owner = _owner;
        entryPoint = _entryPoint;
    }

    /**
     * @notice Set or update authorized server-side Security Sentinel address
     */
    function setSecuritySentinel(address _sentinel) external onlyOwnerOrEntryPoint {
        securitySentinel = _sentinel;
        emit SecuritySentinelUpdated(_sentinel);
    }

    /**
     * @notice Register a new scoped match session policy
     */
    function registerSession(
        bytes32 sessionId,
        address sessionKey,
        uint256 matchId,
        address targetContract,
        bytes4[] calldata allowedSelectors,
        uint256 maxActions,
        uint256 validUntil
    ) external onlyOwnerOrEntryPoint {
        require(sessionKey != address(0), "Invalid session key");
        require(sessionKey != owner, "Session key cannot be main owner");
        require(validUntil > block.timestamp, "Invalid expiration");

        sessions[sessionId] = SessionPolicy({
            sessionKey: sessionKey,
            matchId: matchId,
            targetContract: targetContract,
            allowedSelectors: allowedSelectors,
            maxActions: maxActions,
            actionsUsed: 0,
            validUntil: validUntil,
            revoked: false,
            exists: true
        });

        keyToSessionId[sessionKey] = sessionId;

        emit SessionRegistered(sessionId, sessionKey, matchId, targetContract, maxActions, validUntil);
    }

    /**
     * @notice Revoke an active session key immediately.
     * Can be called by Owner, EntryPoint, or Authorized Server Security Sentinel.
     */
    function revokeSession(bytes32 sessionId) public canRevoke {
        require(sessions[sessionId].exists, "Session does not exist");
        require(!sessions[sessionId].revoked, "Session already revoked");

        sessions[sessionId].revoked = true;

        emit SessionRevoked(sessionId, sessions[sessionId].sessionKey, "Manual or Server Security Sentinel Revocation");
    }

    /**
     * @notice Execute a single transaction directly from the Smart Account
     */
    function execute(address dest, uint256 value, bytes calldata func) external onlyOwnerOrEntryPoint returns (bytes memory) {
        (bool success, bytes memory result) = dest.call{value: value}(func);
        require(success, "Execution failed");
        emit Executed(dest, value, func);
        return result;
    }

    /**
     * @notice Execute a batch of transactions in a single UserOp (Batched Settlement)
     */
    function executeBatch(address[] calldata dest, bytes[] calldata func) external onlyOwnerOrEntryPoint {
        require(dest.length == func.length, "Array length mismatch");
        for (uint256 i = 0; i < dest.length; i++) {
            (bool success, ) = dest[i].call(func[i]);
            require(success, "Batch transaction failed");
        }
        emit BatchExecuted(dest.length);
    }

    /**
     * @notice Execute an action authorized by a Session Key Signature
     * Checks session validity, policy parameters, and increments action counter.
     */
    function executeWithSession(
        bytes32 sessionId,
        address dest,
        bytes calldata callData,
        bytes calldata sessionSignature
    ) external returns (bytes memory) {
        SessionPolicy storage policy = sessions[sessionId];
        
        require(policy.exists, "Session does not exist");
        require(!policy.revoked, "Session has been revoked");
        require(block.timestamp <= policy.validUntil, "Session expired");
        require(policy.actionsUsed < policy.maxActions, "Action limit reached");
        require(dest == policy.targetContract, "Target contract unauthorized");

        // Extract selector from callData
        require(callData.length >= 4, "Invalid callData length");
        bytes4 selector = bytes4(callData[:4]);

        bool selectorAllowed = false;
        for (uint256 i = 0; i < policy.allowedSelectors.length; i++) {
            if (policy.allowedSelectors[i] == selector) {
                selectorAllowed = true;
                break;
            }
        }
        require(selectorAllowed, "Function selector unauthorized");

        // Verify session signature
        bytes32 messageHash = keccak256(abi.encodePacked(sessionId, dest, callData, policy.actionsUsed, block.chainid));
        bytes32 ethSignedMessageHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash));
        address signer = recoverSigner(ethSignedMessageHash, sessionSignature);

        require(signer == policy.sessionKey, "Invalid session signature");

        // Increment action count
        policy.actionsUsed++;

        // Execute call
        (bool success, bytes memory result) = dest.call(callData);
        require(success, "Session execution call failed");
        
        emit Executed(dest, 0, callData);
        return result;
    }

    /**
     * @notice Helper to check session status
     */
    function isSessionValid(
        bytes32 sessionId,
        address targetContract,
        bytes4 selector
    ) external view returns (bool isValid, string memory reason) {
        SessionPolicy storage policy = sessions[sessionId];
        if (!policy.exists) return (false, "Session does not exist");
        if (policy.revoked) return (false, "Session revoked");
        if (block.timestamp > policy.validUntil) return (false, "Session expired");
        if (policy.actionsUsed >= policy.maxActions) return (false, "Action limit reached");
        if (targetContract != policy.targetContract) return (false, "Target contract unauthorized");

        bool allowed = false;
        for (uint256 i = 0; i < policy.allowedSelectors.length; i++) {
            if (policy.allowedSelectors[i] == selector) {
                allowed = true;
                break;
            }
        }
        if (!allowed) return (false, "Function selector unauthorized");

        return (true, "Valid");
    }

    /**
     * @notice Recover ECDSA signature signer address
     */
    function recoverSigner(bytes32 ethSignedMessageHash, bytes memory sig) public pure returns (address) {
        require(sig.length == 65, "Invalid signature length");
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := mload(add(sig, 32))
            s := mload(add(sig, 64))
            v := byte(0, mload(add(sig, 96)))
        }
        return ecrecover(ethSignedMessageHash, v, r, s);
    }

    receive() external payable {}
}
