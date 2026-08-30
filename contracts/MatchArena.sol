// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title MatchArena
 * @dev Competitive on-chain turn-based gaming arena contract for MatchForge.
 * Designed to process scoped, high-frequency game moves submitted via ERC-4337 Smart Accounts.
 */
contract MatchArena {
    enum MatchStatus { NonExistent, Active, Finalized }

    struct Match {
        uint256 matchId;
        address playerA;
        address playerB;
        uint16 playerAHealth;
        uint16 playerBHealth;
        uint8 playerAEnergy;
        uint8 playerBEnergy;
        address turn;
        MatchStatus status;
        address winner;
        uint256 moveCount;
    }

    // Mapping from matchId => Match data
    mapping(uint256 => Match) public matches;

    // Events
    event MatchCreated(uint256 indexed matchId, address indexed playerA, address indexed playerB);
    event MatchJoined(uint256 indexed matchId, address indexed playerB);
    event MoveExecuted(
        uint256 indexed matchId,
        address indexed player,
        uint8 actionType,
        uint16 playerAHealth,
        uint16 playerBHealth,
        uint256 moveCount
    );
    event MatchFinalized(uint256 indexed matchId, address indexed winner);

    /**
     * @notice Create a new tactical match directly
     * @param matchId Unique ID for the match session
     * @param playerB Designated opponent address
     */
    function createMatch(uint256 matchId, address playerB) external {
        _createMatchInternal(matchId, msg.sender, playerB);
    }

    /**
     * @notice Create match on behalf of a specific player or Smart Account
     */
    function createMatchForPlayer(uint256 matchId, address playerA, address playerB) external {
        _createMatchInternal(matchId, playerA, playerB);
    }

    function _createMatchInternal(uint256 matchId, address playerA, address playerB) internal {
        require(matches[matchId].status == MatchStatus.NonExistent, "Match ID already exists");
        require(playerB != playerA, "Cannot play against self");

        matches[matchId] = Match({
            matchId: matchId,
            playerA: playerA,
            playerB: playerB,
            playerAHealth: 100,
            playerBHealth: 100,
            playerAEnergy: 5,
            playerBEnergy: 5,
            turn: playerA,
            status: MatchStatus.Active,
            winner: address(0),
            moveCount: 0
        });

        emit MatchCreated(matchId, playerA, playerB);
    }

    /**
     * @notice Perform a match move (0: Attack, 1: Defend, 2: Special)
     * @param matchId Target match ID
     * @param actionType 0 = Attack, 1 = Defend, 2 = Special Attack
     */
    function performMove(uint256 matchId, uint8 actionType) external {
        Match storage m = matches[matchId];
        require(m.status == MatchStatus.Active, "Match is not active");
        require(msg.sender == m.playerA || msg.sender == m.playerB, "Sender not in match");
        require(actionType <= 2, "Invalid action type");

        bool isPlayerA = (msg.sender == m.playerA);

        if (actionType == 0) {
            // Attack: 15 Damage
            if (isPlayerA) {
                m.playerBHealth = m.playerBHealth > 15 ? m.playerBHealth - 15 : 0;
            } else {
                m.playerAHealth = m.playerAHealth > 15 ? m.playerAHealth - 15 : 0;
            }
        } else if (actionType == 1) {
            // Defend: Restore 10 HP & +2 Energy
            if (isPlayerA) {
                m.playerAHealth = m.playerAHealth + 10 <= 100 ? m.playerAHealth + 10 : 100;
                m.playerAEnergy = m.playerAEnergy + 2 <= 10 ? m.playerAEnergy + 2 : 10;
            } else {
                m.playerBHealth = m.playerBHealth + 10 <= 100 ? m.playerBHealth + 10 : 100;
                m.playerBEnergy = m.playerBEnergy + 2 <= 10 ? m.playerBEnergy + 2 : 10;
            }
        } else if (actionType == 2) {
            // Special: 30 Damage
            if (isPlayerA) {
                require(m.playerAEnergy >= 3, "Insufficient energy");
                m.playerAEnergy -= 3;
                m.playerBHealth = m.playerBHealth > 30 ? m.playerBHealth - 30 : 0;
            } else {
                require(m.playerBEnergy >= 3, "Insufficient energy");
                m.playerBEnergy -= 3;
                m.playerAHealth = m.playerAHealth > 30 ? m.playerAHealth - 30 : 0;
            }
        }

        m.moveCount++;
        m.turn = isPlayerA ? m.playerB : m.playerA;

        emit MoveExecuted(matchId, msg.sender, actionType, m.playerAHealth, m.playerBHealth, m.moveCount);

        // Auto-finalize if any player reaches 0 health
        if (m.playerAHealth == 0 || m.playerBHealth == 0) {
            m.status = MatchStatus.Finalized;
            m.winner = m.playerAHealth > 0 ? m.playerA : m.playerB;
            emit MatchFinalized(matchId, m.winner);
        }
    }

    /**
     * @notice Explicitly finalize match and record winner
     * @param matchId Target match ID
     * @param winner Address of winning player
     */
    function finalizeMatch(uint256 matchId, address winner) external {
        Match storage m = matches[matchId];
        require(m.status == MatchStatus.Active, "Match not active");
        require(winner == m.playerA || winner == m.playerB, "Invalid winner");

        m.status = MatchStatus.Finalized;
        m.winner = winner;

        emit MatchFinalized(matchId, winner);
    }

    /**
     * @notice Fetch current match status
     */
    function getMatch(uint256 matchId) external view returns (Match memory) {
        return matches[matchId];
    }
}
