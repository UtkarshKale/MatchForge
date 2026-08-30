import { NextResponse } from 'next/server';
import { executeServerRevocationOnChain, sentinelRelayerAccount } from '@/lib/server/sentinelRelayer';
import { PERFORM_MOVE_SELECTOR } from '@/lib/session/sessionManager';

// Server-side move rate tracker (IP / Session ID => timestamps)
const serverVelocityMap: Map<string, number[]> = new Map();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { session, targetMatchId, targetContract, selector, smartAccountAddress } = body;

    if (!session || !smartAccountAddress) {
      return NextResponse.json({ allowed: false, error: 'Missing required parameters' }, { status: 400 });
    }

    const now = Date.now();
    const sessionId = session.sessionId as `0x${string}`;

    // 1. Check Session Expiration
    if (Math.floor(now / 1000) > session.validUntil) {
      const txHash = await executeServerRevocationOnChain(smartAccountAddress, sessionId);
      return NextResponse.json({
        allowed: false,
        revoked: true,
        reason: 'Server Validation Failed: Session TTL expired on-chain.',
        txHash,
        sentinelAddress: sentinelRelayerAccount.address,
      });
    }

    // 2. Check Match ID Scope
    if (targetMatchId !== session.matchId) {
      const txHash = await executeServerRevocationOnChain(smartAccountAddress, sessionId);
      return NextResponse.json({
        allowed: false,
        revoked: true,
        reason: `Server Security Alert! Cross-match payload detected (Match #${targetMatchId} != #${session.matchId}). On-chain revocation executed.`,
        txHash,
        sentinelAddress: sentinelRelayerAccount.address,
      });
    }

    // 3. Check Function Selector Whitelist
    if (selector !== PERFORM_MOVE_SELECTOR && !session.allowedSelectors?.includes(selector)) {
      const txHash = await executeServerRevocationOnChain(smartAccountAddress, sessionId);
      return NextResponse.json({
        allowed: false,
        revoked: true,
        reason: `Server Security Alert! Unauthorized selector ${selector} attempted. On-chain revocation executed.`,
        txHash,
        sentinelAddress: sentinelRelayerAccount.address,
      });
    }

    // 4. Server Burst Rate Velocity Check (>3 moves in 1.5s)
    const timestamps = serverVelocityMap.get(sessionId) || [];
    const windowStart = now - 1500;
    const validTimestamps = timestamps.filter((ts) => ts >= windowStart);
    validTimestamps.push(now);
    serverVelocityMap.set(sessionId, validTimestamps);

    if (validTimestamps.length > 3) {
      const txHash = await executeServerRevocationOnChain(smartAccountAddress, sessionId);
      return NextResponse.json({
        allowed: false,
        revoked: true,
        reason: 'Server Security Alert! Impossible move burst rate (>3 moves / 1.5s) detected. Server Sentinel executed on-chain revocation.',
        txHash,
        sentinelAddress: sentinelRelayerAccount.address,
      });
    }

    return NextResponse.json({
      allowed: true,
      sentinelAddress: sentinelRelayerAccount.address,
    });
  } catch (error) {
    return NextResponse.json({ allowed: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
