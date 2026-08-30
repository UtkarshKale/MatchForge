# ROAD TO DEVCON – IIITN EDITION

## MatchForge

### Built At
Ethereum Research Workshop & Builders Lab  
IIIT Nagpur × Bhaisaaab

---

### Project Overview
**MatchForge** is a competitive on-chain gaming infrastructure prototype that demonstrates how **ERC-4337 Smart Accounts** combined with **programmable, match-scoped session keys** eliminate wallet signing friction for fast, repeated in-game actions without giving game clients unrestricted control over user wallets.

In traditional Web3 games, every move requires connecting a wallet, signing a signature, paying gas, and waiting for block confirmation. Long-lived session keys solve this UX problem but introduce severe security risks: a leaked key gives an attacker full access to transfer tokens or interact with arbitrary contracts.

MatchForge solves both problems simultaneously by issuing **temporary, granular, match-scoped permissions**.

---

### Problem
Competitive on-chain games require high-frequency player interactions (e.g., attacks, defenses, tactical movements).
- **If every move requires a manual wallet signature:** The game becomes unplayable due to latency and constant popups.
- **If the game is granted an unconstrained session key:** A compromised game client can drain user funds or execute arbitrary contract calls outside the game.

The fundamental security challenge is: **How can a player authorize a game to perform rapid on-chain actions during ONE match while guaranteeing that authorization cannot be abused elsewhere?**

---

### Solution
MatchForge creates a temporary, programmable authorization for a specific match session:

```
PLAYER EOA
    ↓
Smart Account (MatchForgeAccount.sol)
    ↓
Issue Scoped Session Key (Ephemeral ECDSA)
    ↓
Game Client (Tactical Arena)
    ↓
ERC-4337 UserOperations (Zero Popups)
    ↓
MatchArena Game Contract
```

Session permissions are strictly:
1. **MATCH-SCOPED**: Scoped exclusively to Match ID `#1042`.
2. **CONTRACT-SCOPED**: Restricted exclusively to `MatchArena.sol`.
3. **ACTION-SCOPED**: Restricted exclusively to `performMove(uint256,uint8)` function selector.
4. **TIME-BOUNDED**: Expires automatically after 10 minutes.
5. **RATE/LIMIT-BOUNDED**: Capped at 50 max actions and monitored for burst velocity attacks.
6. **REVOCABLE**: Instantly revokable on-chain manually or via automated Security Sentinel.

---

### Why Ethereum?
Ethereum provides the foundational security, immutability, and decentralization required for competitive Web3 gaming. Smart contracts enable trustless game state resolution and provable ownership of player assets.

---

### Why Account Abstraction?
ERC-4337 Account Abstraction turns user accounts into programmable smart contracts (`MatchForgeAccount.sol`). This allows account logic to validate alternative signatures (such as ephemeral session keys) and enforce programmable execution rules natively on-chain.

---

### Why Session Keys?
Session keys separate **Primary Signer Authority** from **Game Execution Authority**. The user's primary private key never touches the game client, preventing wallet compromise.

---

### Security Model
MatchForge enforces a strict **Least Privilege Model**:
- **Zero Key Exposure**: Primary EOA private key remains safely inside the user's wallet.
- **On-Chain Policy Verification**: The Smart Account validates match ID, contract address, function selector, action counter, and expiration timestamp for every session call (`executeWithSession`).
- **Real-Time Security Sentinel**: Client-side & backend sentinel monitors move velocity. Burst attacks (>3 moves in 1.5s), cross-match calls, or unpermitted function calls trigger immediate on-chain revocation (`revokeSession`).

---

### Key Features
- **Zero-Popup Gameplay**: Perform rapid moves without wallet confirmation popups.
- **Human-Readable Permission Scope**: Clear UI displaying exact match ID, target contract, allowed actions, expiry, and spending limits.
- **Interactive Tactical Arena**: Polished turn-based combat game with health/energy meters and real-time damage logs.
- **Session Security Sentinel**: Live security panel with interactive attack simulation controls (Burst Attack, Cross-Match Attack, Unauthorized Selector Attack).
- **Gas Sponsorship**: Integrated Paymaster simulation (`Gas sponsored by MatchForge`).
- **Batched Settlement**: Finalize match results in a single UserOp.
- **Demo Mode**: Instant fallback mode for live presentations without RPC dependency.

---

### Architecture

```mermaid
sequenceDiagram
    autonumber
    actor Player as Player EOA
    participant App as MatchForge App
    participant Session as Ephemeral Session Key
    participant Sentinel as Security Sentinel
    participant Account as Smart Account (ERC-4337)
    participant Arena as MatchArena Contract

    Player->>App: 1. Connect Wallet & Click "Enter Match"
    App->>Account: 2. Deploy/Predict Counterfactual Account
    Player->>Session: 3. Authorize Match Session (Match #1042, 50 Actions, 10 min)
    Session->>Account: 4. Register Session Policy (registerSession)
    
    loop Match Gameplay (Zero Popups)
        Player->>App: 5. Click "Attack" / "Defend"
        App->>Sentinel: 6. Evaluate Velocity & Scope
        alt Policy Valid
            App->>Session: 7. Sign UserOp Payload
            Session->>Account: 8. Execute via executeWithSession
            Account->>Arena: 9. performMove(1042, actionType)
            Arena-->>App: 10. MoveExecuted Event
        else Anomaly Detected (Burst / Cross-Match / Selector Violation)
            Sentinel->>Account: 11. Trigger revokeSession()
            Account-->>App: 12. SESSION REVOKED - Action Blocked
        end
    end
```

---

### User Flow
1. **Onboarding**: Player lands on MatchForge and clicks **Enter Match Arena**.
2. **Account Hub**: View counterfactual Smart Account address, network, and gas sponsorship status.
3. **Session Creation**: Review human-readable session permissions and click **Authorize Match Session**.
4. **Gameplay**: Play turn-based tactical moves with zero wallet popups.
5. **Security Simulation**: Trigger simulated attacks (Burst Attack / Cross-Match) in the Security Sentinel to view live revocation.
6. **Settlement**: Finalize match and settle result in 1 batched transaction.

---

### Tech Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, Framer Motion
- **Blockchain**: Solidity 0.8.24, Viem 2.x, Hardhat, Ethers.js v6
- **Account Abstraction**: ERC-4337 EntryPoint v0.6 compatibility, Custom Smart Account (`MatchForgeAccount.sol`), Ephemeral Session Key Policy Validator

---

### Project Structure
```
/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── Navbar.tsx
│   ├── LandingHero.tsx
│   ├── AccountHub.tsx
│   ├── SessionConfigurator.tsx
│   ├── TacticalArena.tsx
│   ├── SessionSecurityPanel.tsx
│   └── TechnicalDetailsModal.tsx
├── contracts/
│   ├── MatchArena.sol
│   ├── MatchForgeAccount.sol
│   └── MatchForgeAccountFactory.sol
├── lib/
│   ├── account/
│   │   └── smartAccount.ts
│   ├── session/
│   │   └── sessionManager.ts
│   ├── security/
│   │   └── sentinel.ts
│   └── blockchain/
│       └── contracts.ts
├── test/
│   └── MatchForge.test.js
├── types/
│   └── index.ts
├── README.md
├── ARCHITECTURE.md
├── DEMO.md
├── PITCH.md
├── hardhat.config.js
├── tailwind.config.js
└── package.json
```

---

### Getting Started

#### Prerequisites
- Node.js >= 18.x
- npm / pnpm

#### Installation
```bash
# Install dependencies
npm install

# Compile Solidity Smart Contracts
npm run compile:contracts

# Run Smart Contract Unit Tests
npm run test:contracts

# Launch Next.js Development Server
npm run dev
```
Open `http://localhost:3000` in your browser.

---

### Environment Variables
Create a `.env.local` file (optional for local/testnet development):
```env
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
NEXT_PUBLIC_CHAIN_ID=31337
```

---

### Smart Contracts
1. `MatchArena.sol`: Manages turn-based match state, health/energy parameters, and events.
2. `MatchForgeAccount.sol`: ERC-4337 Smart Account with native session key policy registration, validation, and revocation.
3. `MatchForgeAccountFactory.sol`: Deterministic CREATE2 counterfactual factory.

---

### Testnet
Deployed to Hardhat Localhost (Chain ID: `31337`) / Sepolia Testnet.

---

### Account Abstraction Implementation
ERC-4337 UserOperations are constructed via `lib/account/smartAccount.ts` and signed with ephemeral session keys (`lib/session/sessionManager.ts`).

---

### Session Permission Model
Sessions specify target contract, allowed selectors, match ID, action cap, and validUntil timestamp.

---

### Revocation Model
On-chain revocation via `MatchForgeAccount.revokeSession(sessionId)` immediately invalidates future session signatures.

---

### Gas Sponsorship
All gas fees are sponsored by the MatchForge Paymaster via `paymasterAndData`.

---

### Demo Mode
MatchForge includes a **Demo Mode (Simulated)** toggle in the top navbar for fail-safe hackathon demonstrations if live RPC nodes experience latency. Simulated mode is clearly labeled.

---

### Demo Instructions
See [`DEMO.md`](file:///c:/Users/dhruv/OneDrive/Desktop/New%20folder/DEMO.md) for the 2-minute presenter walkthrough.

---

### Security Limitations
- **Prototype Scope**: Sentinel rate-limiting logic is executed client-side in prototype mode; in production, sentinel logic runs inside a decentralized node/bundler validation plugin.
- **Key Storage**: Ephemeral session private keys are kept in browser volatile memory and cleared on session expiration or revocation.

---

### Future Improvements
- ERC-7579 modular account standard integration.
- Decentralized off-chain bundler network integration (Pimlico / ZeroDev).
- Zero-Knowledge move validation for hidden information games (e.g. fog-of-war tactics).

---

### Privacy Considerations
ERC-4337 UserOperations and session permissions are recorded publicly on Ethereum. MatchForge improves wallet security and UX but does not natively provide zero-knowledge privacy for transaction payloads.
