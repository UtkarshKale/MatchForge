# MatchForge Architecture Specification

## Overview

MatchForge implements a dual-layer security and permission architecture for competitive on-chain Web3 gaming:
1. **Account Abstraction Infrastructure (ERC-4337)**: Programmable Smart Account (`MatchForgeAccount.sol`) with counterfactual deployment and gas sponsorship.
2. **Programmable Session Policy Engine**: Ephemeral session key validation with scoped match IDs, function selector whitelisting, time bounds, rate caps, and on-chain revocation.

---

## Detailed Data Flow

### 1. Normal Session Execution Path
```
[Player EOA]
     │ (1. Initial 1-click authorization)
     ▼
[MatchForge App] ──(Generates Ephemeral ECDSA Key)──► [Browser Session Store]
     │
     │ (2. Register Policy: matchId=#1042, target=MatchArena, max=50)
     ▼
[MatchForgeAccount.sol] ──(Stores SessionPolicy struct)
     │
     │ (3. Player clicks "Attack" - NO WALLET POPUPS)
     ▼
[Construct UserOp] ──(Signed by Ephemeral Session Key)──► [MatchForgeAccount.executeWithSession]
                                                                   │
                                                                   ▼
                                                         [Validate Policy & Sig]
                                                                   │
                                                                   ▼
                                                         [MatchArena.performMove]
```

### 2. Suspicious Session & Revocation Path
```
[Malicious Client / Bot]
     │
     │ (Sends 4 rapid moves in <1.5s OR attempts Match #9999 OR calls withdraw())
     ▼
[Security Sentinel Engine (sentinel.ts)]
     │
     ├─► 1. Detects Velocity / Scope Violation
     ├─► 2. Logs Critical Security Event
     │
     ▼
[MatchForgeAccount.revokeSession(sessionId)]
     │
     ▼
[Policy Marked Revoked: revoked = true]
     │
     ▼
[All Future Session UserOps REJECTED with "Session has been revoked"]
```

---

## Architectural Component Roles

| Component | Technology | Primary Responsibility |
| :--- | :--- | :--- |
| **Primary EOA Signer** | Wallet / Viem Signer | Master signing authority over Smart Account. Never shared with game client. |
| **Smart Account** | `MatchForgeAccount.sol` | Programmable ERC-4337 account enforcing session validation rules on-chain. |
| **Ephemeral Session Key** | `viem/accounts` | Temporary ECDSA key pair created client-side in memory per match. |
| **Session Policy** | Solidity Struct | Stores `matchId`, `targetContract`, `allowedSelectors`, `maxActions`, `validUntil`, `revoked`. |
| **UserOperation** | ERC-4337 Payload | Bundled transaction structure submitted without manual gas signing. |
| **Security Sentinel** | `sentinel.ts` | Deterministic anomaly detection engine monitoring rate velocity and scope limits. |
| **Game Contract** | `MatchArena.sol` | On-chain tactical game state machine processing player combat moves. |

---

## Threat Model & Mitigation Strategy

| Threat Scenario | Potential Impact | MatchForge Mitigation |
| :--- | :--- | :--- |
| **Game Client Leak** | Attacker steals active session key from game memory. | Session key is **Match-Scoped** and **Contract-Scoped**. Attacker cannot call transfer/withdraw or target other contracts. |
| **Cross-Match Replay** | Attacker reuses session key in Match #1043. | Session policy explicitly embeds `matchId == 1042`. On-chain call reverts if match ID differs. |
| **Function Privilege Escalation** | Attacker tries calling `finalizeMatch()` or `withdraw()`. | Selector whitelist allows only `performMove(uint256,uint8)`. All other selectors revert. |
| **Burst Rate / Bot Spam** | Bot spams 100 actions in 1 second. | Security Sentinel detects burst >3 moves in 1.5s and calls `revokeSession()`, permanently invalidating key. |
