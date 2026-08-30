import { NextResponse } from 'next/server';
import { executeServerRevocationOnChain, sentinelRelayerAccount } from '@/lib/server/sentinelRelayer';
import { PERFORM_MOVE_SELECTOR } from '@/lib/session/sessionManager';

// Server-side move rate tracker (Session ID => timestamps array)
const serverVelocityMap: Map<string, number[]> = new Map();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { session, targetMatchId, targetContract, selector, smartAccountAddress, isSimulation, forceBurst, action } = body;

    // Reset Velocity Tracker for a session
    if (action === 'RESET' && session?.sessionId) {
      serverVelocityMap.delete(session.sessionId);
      return NextResponse.json({ success: true, reset: true });
    }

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
        reason: 'Session TTL Expired: The 10-minute match validity window has lapsed on-chain.',
        txHash,
        sentinelAddress: sentinelRelayerAccount.address,
      });
    }

    // 2. Check Match ID Scope (Match-Scoped Least Privilege)
    if (targetMatchId !== session.matchId) {
      const txHash = await executeServerRevocationOnChain(smartAccountAddress, sessionId);
      return NextResponse.json({
        allowed: false,
        revoked: true,
        reason: `Cross-Match Violation: Session Key is authorized strictly for Match #${session.matchId}, but payload targeted Match #${targetMatchId}.`,
        txHash,
        sentinelAddress: sentinelRelayerAccount.address,
      });
    }

    // 3. Check Function Selector Whitelist (Contract-Scoped Least Privilege)
    if (selector !== PERFORM_MOVE_SELECTOR && !session.allowedSelectors?.includes(selector)) {
      const txHash = await executeServerRevocationOnChain(smartAccountAddress, sessionId);
      return NextResponse.json({
        allowed: false,
        revoked: true,
        reason: `Unauthorized Function Selector: Attempted selector ${selector} is not whitelisted in session policy.`,
        txHash,
        sentinelAddress: sentinelRelayerAccount.address,
      });
    }

    // 4. Rate Limit Velocity Check (Bot Burst Detection)
    if (forceBurst) {
      const txHash = await executeServerRevocationOnChain(smartAccountAddress, sessionId);
      return NextResponse.json({
        allowed: false,
        revoked: true,
        reason: 'Simulated Bot Burst Attack: Detected 10 automated UserOps in 50ms (Exceeds human speed limit of >8 moves/sec).',
        txHash,
        sentinelAddress: sentinelRelayerAccount.address,
      });
    }

    const timestamps = serverVelocityMap.get(sessionId) || [];
    const windowStart = now - 1000; // 1-second rolling window
    const validTimestamps = timestamps.filter((ts) => ts >= windowStart);
    validTimestamps.push(now);
    serverVelocityMap.set(sessionId, validTimestamps);

    // Human click speed is ~2-3 clicks/sec. Automated script burst is >8 clicks/sec.
    if (validTimestamps.length > 8) {
      const txHash = await executeServerRevocationOnChain(smartAccountAddress, sessionId);
      return NextResponse.json({
        allowed: false,
        revoked: true,
        reason: 'Impossible Burst Velocity: Move rate exceeded >8 UserOps per second (Automated Bot Script Anomaly).',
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
