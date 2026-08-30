import { createPublicClient, http, parseAbi } from 'viem';
import { sepolia, hardhat } from 'viem/chains';

export const MATCH_ARENA_ABI = [
  'function createMatch(uint256 matchId, address playerB) external',
  'function performMove(uint256 matchId, uint8 actionType) external',
  'function finalizeMatch(uint256 matchId, address winner) external',
  'function getMatch(uint256 matchId) external view returns (tuple(uint256 matchId, address playerA, address playerB, uint16 playerAHealth, uint16 playerBHealth, uint8 playerAEnergy, uint8 playerBEnergy, address turn, uint8 status, address winner, uint256 moveCount))',
  'event MatchCreated(uint256 indexed matchId, address indexed playerA, address indexed playerB)',
  'event MoveExecuted(uint256 indexed matchId, address indexed player, uint8 actionType, uint16 playerAHealth, uint16 playerBHealth, uint256 moveCount)',
  'event MatchFinalized(uint256 indexed matchId, address indexed winner)'
] as const;

export const MATCH_FORGE_ACCOUNT_ABI = [
  'function owner() external view returns (address)',
  'function registerSession(bytes32 sessionId, address sessionKey, uint256 matchId, address targetContract, bytes4[] allowedSelectors, uint256 maxActions, uint256 validUntil) external',
  'function revokeSession(bytes32 sessionId) external',
  'function execute(address dest, uint256 value, bytes func) external returns (bytes)',
  'function executeBatch(address[] dest, bytes[] func) external',
  'function executeWithSession(bytes32 sessionId, address dest, bytes callData, bytes sessionSignature) external returns (bytes)',
  'function isSessionValid(bytes32 sessionId, address targetContract, bytes4 selector) external view returns (bool isValid, string reason)',
  'event SessionRegistered(bytes32 indexed sessionId, address indexed sessionKey, uint256 matchId, address targetContract, uint256 maxActions, uint256 validUntil)',
  'event SessionRevoked(bytes32 indexed sessionId, address indexed sessionKey, string reason)'
] as const;

export const DEFAULT_CONTRACT_ADDRESSES = {
  matchArena: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0' as `0x${string}`,
  accountFactory: '0x5FbDB2315678afecb367f032d93F642f64180aa3' as `0x${string}`,
  entryPoint: '0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789' as `0x${string}`, // Standard ERC-4337 v0.6 EntryPoint
  paymaster: '0x322b23E5288097b58dd05F042308683C52787319' as `0x${string}`,
};

export const publicClient = createPublicClient({
  chain: hardhat,
  transport: http(),
});
