// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./MatchForgeAccount.sol";

/**
 * @title MatchForgeAccountFactory
 * @dev Factory to create counterfactual MatchForge Smart Accounts deterministically.
 */
contract MatchForgeAccountFactory {
    address public immutable entryPoint;

    event AccountCreated(address indexed account, address indexed owner, uint256 salt);

    constructor(address _entryPoint) {
        entryPoint = _entryPoint;
    }

    /**
     * @notice Create a Smart Account for an EOA owner and salt
     */
    function createAccount(address owner, uint256 salt) external returns (address account) {
        address predicted = getAddress(owner, salt);
        if (predicted.code.length > 0) {
            return predicted;
        }

        MatchForgeAccount acc = new MatchForgeAccount{salt: bytes32(salt)}(owner, entryPoint);
        account = address(acc);
        emit AccountCreated(account, owner, salt);
    }

    /**
     * @notice Predict counterfactual address of a Smart Account
     */
    function getAddress(address owner, uint256 salt) public view returns (address) {
        bytes memory bytecode = abi.encodePacked(
            type(MatchForgeAccount).creationCode,
            abi.encode(owner, entryPoint)
        );

        bytes32 hash = keccak256(
            abi.encodePacked(bytes1(0xff), address(this), bytes32(salt), keccak256(bytecode))
        );

        return address(uint160(uint256(hash)));
    }
}
