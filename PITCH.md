# MatchForge — Project Presentation Summary

## Project Name
**MatchForge**

---

## One-Line Pitch
Session keys issued per match, scoped to exactly what the player needs, and revoked immediately when something looks wrong.

---

## Problem
Competitive on-chain games require players to execute dozens of repeated actions during a match. Standard Web3 wallets force popups, signature prompts, and gas fee approvals for every single move—ruining game momentum and making fast gameplay practically unplayable.

However, giving a game client permanent, long-lived wallet access or storing the user's primary private key on a game server creates a severe security risk. A compromised game client or server could drain the user's primary wallet of all tokens and NFTs.

---

## Solution
MatchForge implements **ERC-4337 Smart Accounts** with **Programmatic Ephemeral Session Permissions**.

When a player enters a match:
1. An ephemeral ECDSA key pair is generated strictly inside the browser memory.
2. The player's Smart Account registers a match-scoped session policy (`MatchForgeAccount.registerSession`).
3. During gameplay, moves are signed by the ephemeral key and broadcast as ERC-4337 UserOperations—enabling **zero-popup, instant combat**.
4. An automated **Security Sentinel** continuously monitors move velocity (>8 moves/sec), match ID scope, and function selectors, broadcasting an on-chain **session revocation** (`revokeSession`) the moment suspicious behavior or a modified client is detected.
5. The final match result and trophy distribution settle in a single **batched UserOperation** (`executeBatch`).

---

## Target Users
- **Web3 Competitive Gamers**: Players who demand fast, zero-friction gameplay without risking primary wallet security.
- **On-Chain Game Developers**: Studio engineers seeking battle-tested ERC-4337 session key infrastructure with built-in anti-cheat and rate-limiting safeguards.
- **Web3 Ecosystem & Esports Tournaments**: Platforms hosting trustless on-chain matches with sponsored gas and instant settlement.

---

## Why Ethereum?
Ethereum provides the fundamental security, immutability, and decentralization required for competitive Web3 gaming. Smart contracts enable trustless game state resolution and provable ownership of player assets.

---

## Why Account Abstraction?
Standard Ethereum EOAs (Externally Owned Accounts) cannot enforce programmatic execution rules, custom signature schemes, or spending limits. **ERC-4337 Account Abstraction** turns user accounts into programmable smart contracts (`MatchForgeAccount.sol`), allowing account logic to validate alternative signatures (such as ephemeral session keys) and enforce rate limits natively on-chain.

---

## Main Innovation
1. **Match-Scoped Least Privilege Security**: Session keys are restricted by Match ID, Target Contract address, Function Selector whitelist, Action Cap (50 moves), and Expiration TTL (10 minutes).
2. **Server-Side Authorized Sentinel Revocation**: The Smart Account grants emergency revocation authority to a dedicated Server Sentinel relayer, enabling instant on-chain revocation when a modified client or bot script is detected.
3. **Zero-Popup Fast Gameplay with Paymaster Gas Sponsorship**: All game moves execute seamlessly without wallet prompts, while gas fees are 100% sponsored by the MatchForge Paymaster.

---

## Architecture

```mermaid
sequenceDiagram
    autonumber
    actor Player as Player EOA
    participant App as MatchForge App
    participant Session as Ephemeral Session Key
    participant Sentinel as Server Security Sentinel
    participant Account as Smart Account (ERC-4337)
    participant Arena as MatchArena Contract

    Player->>App: 1. Connect Wallet & Click "Enter Match"
    App->>Account: 2. Deploy/Predict Counterfactual Account
    Player->>Session: 3. Authorize Match Session (Match #1042, 50 Actions, 10 min)
    Session->>Account: 4. Register Session Policy (registerSession)
    
    loop Match Gameplay (Zero Popups)
        Player->>App: 5. Click "Attack" / "Defend" / "Special"
        App->>Sentinel: 6. Evaluate Velocity & Scope (/api/sentinel/validate)
        alt Policy Valid
            App->>Session: 7. Sign UserOp Payload
            Session->>Account: 8. Execute via executeWithSession
            Account->>Arena: 9. performMove(1042, actionType)
            Arena-->>App: 10. MoveExecuted Event
        else Anomaly Detected (Burst / Cross-Match / Selector Violation)
            Sentinel->>Account: 11. Execute revokeSession() via Server Relayer
            Account-->>App: 12. SESSION REVOKED - Action Blocked On-Chain
        end
    end

    Player->>Account: 13. Execute Batched Match Settlement (executeBatch)
    Account->>Arena: 14. finalizeMatch & mintTrophy (1 Transaction)
```

---

## Demo Flow (2-Minute Walkthrough)
1. **Onboarding**: Player lands on MatchForge and views the standard wallet vs session key comparison.
2. **Account Hub**: Inspect primary EOA signer, counterfactual Smart Account address, and Paymaster sponsorship pool.
3. **Session Authorization**: Select policy options (50 moves, 10 min TTL) and click **Authorize Match Session**.
4. **Interactive Combat**: Execute Attack, Defend, and Special abilities in the Tactical Arena with zero wallet popups while monitoring live energy, health, and UX time savings.
5. **Security Sentinel Attack Simulation**: Click **Simulate Burst Attack** or **Simulate Cross-Match Attack** to watch the Server Sentinel detect the anomaly and execute on-chain session revocation in real time.
6. **Batched Settlement**: Click **Finalize & Settle Batch** to settle the match result and mint the victory trophy in 1 atomic transaction.

---

## Challenges Overcome
1. **False Positive Rate Limiter Fixes**: Distinguishing between human clicking speed (~2-3 moves/sec) and automated script burst attacks (>8 moves/sec) to prevent false session revocations during intense gameplay.
2. **Authorized Server Revocation Role**: Adding a `securitySentinel` role to `MatchForgeAccount.sol` so the match server can execute on-chain revocations even if a modified game client circumvents client-side React code.
3. **ERC-4337 Packed Signature Verification**: Validating session signatures over packed policy hashes (`sessionId`, `dest`, `callData`, `actionsUsed`, `chainId`) natively inside Solidity without EntryPoint validation overhead.

---

## Future Roadmap
1. **ERC-7579 Modular Account Support**: Upgrade `MatchForgeAccount.sol` to support pluggable validation modules.
2. **Zero-Knowledge Move Validation**: Implement ZK-SNARK proofs for hidden information tactics (e.g. fog-of-war moves in strategy games).
3. **Decentralized Sentinel Peer Network**: Transition from a single server sentinel to a decentralized network of validator nodes monitoring UserOp mempools for malicious activity.
