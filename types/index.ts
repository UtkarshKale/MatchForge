export type MatchStatus = 'NONE' | 'ACTIVE' | 'FINALIZED';

export interface MatchData {
  matchId: number;
  playerA: string;
  playerB: string;
  playerAHealth: number;
  playerBHealth: number;
  playerAEnergy: number;
  playerBEnergy: number;
  turn: string;
  status: MatchStatus;
  winner: string;
  moveCount: number;
}

export interface SessionPermission {
  sessionId: `0x${string}`;
  sessionKeyAddress: `0x${string}`;
  sessionPrivateKey: `0x${string}`;
  matchId: number;
  targetContract: `0x${string}`;
  allowedActions: string[];
  allowedSelectors: `0x${string}`[];
  maxActions: number;
  actionsUsed: number;
  validUntil: number; // UNIX timestamp in seconds
  revoked: boolean;
  revocationReason?: string;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
}

export interface MoveAction {
  id: string;
  matchId: number;
  player: string;
  actionType: 0 | 1 | 2; // 0: Attack, 1: Defend, 2: Special
  actionName: 'ATTACK' | 'DEFEND' | 'SPECIAL';
  timestamp: number;
  userOpHash: string;
  txHash: string;
  gasSponsored: boolean;
  simulated: boolean;
}

export interface SecurityEvent {
  id: string;
  timestamp: number;
  type: 'RATE_LIMIT_EXCEEDED' | 'UNAUTHORIZED_SELECTOR' | 'MATCH_ID_MISMATCH' | 'EXPIRED_SESSION' | 'MANUAL_REVOCATION';
  severity: 'WARNING' | 'CRITICAL';
  description: string;
  actionBlocked: boolean;
}

export type ExecutionMode = 'ON_CHAIN' | 'DEMO_SIMULATED';
