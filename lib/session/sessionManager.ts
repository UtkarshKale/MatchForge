import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { keccak256, toHex, encodePacked, stringToBytes } from 'viem';
import { SessionPermission } from '@/types';
import { DEFAULT_CONTRACT_ADDRESSES } from '../blockchain/contracts';

// Selector for performMove(uint256,uint8) = 0x6e7e0e7a (or computed hash)
export const PERFORM_MOVE_SELECTOR = '0x6e7e0e7a' as `0x${string}`;

/**
 * Creates a brand new ephemeral session key and policy binding for a match.
 */
export function createMatchSession(
  matchId: number,
  targetContract: `0x${string}` = DEFAULT_CONTRACT_ADDRESSES.matchArena,
  maxActions: number = 50,
  durationMinutes: number = 10
): SessionPermission {
  const privateKey = generatePrivateKey();
  const account = privateKeyToAccount(privateKey);
  
  const now = Math.floor(Date.now() / 1000);
  const validUntil = now + durationMinutes * 60;
  
  const rawSessionId = `MATCH_${matchId}_${Date.now()}_${account.address.slice(2, 8)}`;
  const sessionId = keccak256(stringToBytes(rawSessionId));

  return {
    sessionId,
    sessionKeyAddress: account.address,
    sessionPrivateKey: privateKey,
    matchId,
    targetContract,
    allowedActions: ['move', 'attack', 'defend', 'special'],
    allowedSelectors: [PERFORM_MOVE_SELECTOR],
    maxActions,
    actionsUsed: 0,
    validUntil,
    revoked: false,
    status: 'ACTIVE',
  };
}

/**
 * Sign an action payload with the ephemeral session key
 */
export async function signSessionAction(
  session: SessionPermission,
  dest: `0x${string}`,
  callData: `0x${string}`,
  actionsUsedCount: number,
  chainId: number = 31337
): Promise<`0x${string}`> {
  const account = privateKeyToAccount(session.sessionPrivateKey);

  // Hash: keccak256(abi.encodePacked(sessionId, dest, callData, actionsUsed, chainId))
  const messageHash = keccak256(
    encodePacked(
      ['bytes32', 'address', 'bytes', 'uint256', 'uint256'],
      [session.sessionId, dest, callData, BigInt(actionsUsedCount), BigInt(chainId)]
    )
  );

  const signature = await account.signMessage({
    message: { raw: messageHash },
  });

  return signature;
}
