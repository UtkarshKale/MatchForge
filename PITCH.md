# MatchForge — Hackathon Pitch Document

## Project Name
MatchForge

## One-Line Pitch
"Temporary programmable match permissions for fast, secure on-chain gameplay."

---

## Problem
Web3 gaming suffers from a fatal UX dilemma:
- **Signing Every Move**: Friction destroys gameplay (15s latency per popup).
- **Unrestricted Long-Lived Session Keys**: Security risk (a leaked key can drain all wallet assets).

---

## Solution
MatchForge introduces **Match-Scoped Session Permissions**:
- Issued per match session.
- Bound to specific Match ID and `MatchArena` contract.
- Whitelisted function selectors only (`performMove`).
- Capped action quotas and time expiration.
- Real-time automated on-chain revocation on anomaly detection.

---

## Target Users
- **Web3 Competitive Gamers**: Enjoy Web2-like instant move speeds with Web3 ownership.
- **On-Chain Game Developers**: Integrate modular, secure account abstraction & session policy tooling.

---

## Why Ethereum?
Provides the trustless settlement layer, composability, and immutability required for competitive esports and asset ownership.

---

## Why Account Abstraction (ERC-4337)?
Enables custom account verification logic (`MatchForgeAccount.sol`) so accounts can validate ephemeral session signatures and enforce policy conditions natively on-chain.

---

## Why Session Keys?
Keeps the player's primary wallet key completely offline from game servers, guaranteeing zero fund exposure.

---

## Security Innovation
- **Least Privilege Scoping**: Match ID + Contract + Selector + Time + Velocity bounds.
- **Deterministic Security Sentinel**: Real-time rate velocity monitoring and on-chain emergency revocation (`revokeSession`).

---

## Future Roadmap
1. ERC-7579 Modular Plugin Architecture integration.
2. Paymaster gas policy rules based on player leaderboard ranks.
3. Support for zero-knowledge fog-of-war game mechanics.
