import { SessionPermission, SecurityEvent } from '@/types';
import { PERFORM_MOVE_SELECTOR } from '../session/sessionManager';

export class SecuritySentinel {
  private actionTimestamps: number[] = [];
  private securityEvents: SecurityEvent[] = [];

  /**
   * Validate incoming action against security policies
   */
  public evaluateAction(
    session: SessionPermission,
    targetMatchId: number,
    targetContract: `0x${string}`,
    selector: `0x${string}`
  ): { allowed: boolean; violationReason?: string; event?: SecurityEvent } {
    const now = Date.now();

    // 1. Check if session is already revoked
    if (session.revoked || session.status === 'REVOKED') {
      const event: SecurityEvent = {
        id: `SEC_${Date.now()}`,
        timestamp: now,
        type: 'MANUAL_REVOCATION',
        severity: 'CRITICAL',
        description: 'Action blocked: Session key has been revoked by security sentinel.',
        actionBlocked: true,
      };
      this.securityEvents.unshift(event);
      return { allowed: false, violationReason: 'Session is revoked', event };
    }

    // 2. Check Session Expiration
    const currentUnix = Math.floor(now / 1000);
    if (currentUnix > session.validUntil) {
      const event: SecurityEvent = {
        id: `SEC_${Date.now()}`,
        timestamp: now,
        type: 'EXPIRED_SESSION',
        severity: 'CRITICAL',
        description: 'Action blocked: Session permission TTL expired.',
        actionBlocked: true,
      };
      this.securityEvents.unshift(event);
      return { allowed: false, violationReason: 'Session expired', event };
    }

    // 3. Match ID Scope Validation
    if (targetMatchId !== session.matchId) {
      const event: SecurityEvent = {
        id: `SEC_${Date.now()}`,
        timestamp: now,
        type: 'MATCH_ID_MISMATCH',
        severity: 'CRITICAL',
        description: `Cross-match attack detected! Attempted Match #${targetMatchId}, but session is scoped exclusively to Match #${session.matchId}.`,
        actionBlocked: true,
      };
      this.securityEvents.unshift(event);
      return { allowed: false, violationReason: `Unauthorized match target: Match #${targetMatchId}`, event };
    }

    // 4. Contract Scope Validation
    if (targetContract.toLowerCase() !== session.targetContract.toLowerCase()) {
      const event: SecurityEvent = {
        id: `SEC_${Date.now()}`,
        timestamp: now,
        type: 'UNAUTHORIZED_SELECTOR',
        severity: 'CRITICAL',
        description: `Unauthorized contract target: ${targetContract}. Session scoped strictly to ${session.targetContract}.`,
        actionBlocked: true,
      };
      this.securityEvents.unshift(event);
      return { allowed: false, violationReason: 'Unauthorized target contract', event };
    }

    // 5. Function Selector Whitelist Validation
    if (selector !== PERFORM_MOVE_SELECTOR && !session.allowedSelectors.includes(selector)) {
      const event: SecurityEvent = {
        id: `SEC_${Date.now()}`,
        timestamp: now,
        type: 'UNAUTHORIZED_SELECTOR',
        severity: 'CRITICAL',
        description: `Unauthorized function selector ${selector}! Session permissions restricted to permitted game actions only.`,
        actionBlocked: true,
      };
      this.securityEvents.unshift(event);
      return { allowed: false, violationReason: `Unauthorized function call (${selector})`, event };
    }

    // 6. Action Count Allowance Check
    if (session.actionsUsed >= session.maxActions) {
      const event: SecurityEvent = {
        id: `SEC_${Date.now()}`,
        timestamp: now,
        type: 'RATE_LIMIT_EXCEEDED',
        severity: 'CRITICAL',
        description: `Session action limit reached (${session.actionsUsed}/${session.maxActions}).`,
        actionBlocked: true,
      };
      this.securityEvents.unshift(event);
      return { allowed: false, violationReason: 'Session action quota exceeded', event };
    }

    // 7. Velocity / Burst Rate-Limiting Detection (Max 3 actions in 1.5 seconds)
    this.actionTimestamps.push(now);
    const windowStart = now - 1500;
    this.actionTimestamps = this.actionTimestamps.filter((ts) => ts >= windowStart);

    if (this.actionTimestamps.length > 3) {
      const event: SecurityEvent = {
        id: `SEC_${Date.now()}`,
        timestamp: now,
        type: 'RATE_LIMIT_EXCEEDED',
        severity: 'CRITICAL',
        description: 'Suspicious bot activity! Impossible move burst rate detected (4+ actions in <1.5s). Triggering auto-revocation.',
        actionBlocked: true,
      };
      this.securityEvents.unshift(event);
      return { allowed: false, violationReason: 'Burst velocity limit exceeded - Auto Revoking Session', event };
    }

    return { allowed: true };
  }

  public getEvents(): SecurityEvent[] {
    return this.securityEvents;
  }

  public clearEvents() {
    this.securityEvents = [];
    this.actionTimestamps = [];
  }
}

export const sentinelEngine = new SecuritySentinel();
