# MatchForge — 2-Minute Live Presentation Script

## Presenter Overview
- **Project**: MatchForge (A15)
- **Event**: Road to DevCon — IIITN Edition
- **Target Time**: Exactly 2:00 Minutes

---

## Live Demo Timeline

### 0:00 – 0:20 | The Problem
**Presenter Action**: Open MatchForge Landing Page.  
**Speech**:  
> "Imagine playing a competitive Web3 tactical game where every single move—every attack, defense, or special ability—requires opening your wallet, signing a popup, paying gas, and waiting 15 seconds. The game becomes completely unplayable. But if you give the game full access to your wallet, a single compromised server can drain your funds. How do we get high-speed gameplay without sacrificing wallet security?"

---

### 0:20 – 0:40 | The Solution (MatchForge)
**Presenter Action**: Click **Enter Match Arena**. Point out the Account Hub and Smart Account address.  
**Speech**:  
> "Enter MatchForge. MatchForge combines ERC-4337 Smart Accounts with match-scoped session permissions. When a player joins a match, MatchForge generates a temporary session key bound strictly to ONE match, ONE contract, and specific allowed move selectors."

---

### 0:40 – 1:10 | Zero-Popup Gameplay
**Presenter Action**:  
1. Click **Authorize Match Session**. Show the human-readable scope (Match #1042, 50 Actions, 10 min).
2. Click **Attack**, **Defend**, **Attack**, **Special Move** in rapid succession.
3. Show the **Live Action Log** populating with UserOp hashes and sponsored gas status.  
**Speech**:  
> "Watch this: I click Authorize ONCE. Now I can attack, defend, and launch special moves instantly—with ZERO wallet popups! Every action is bundled into an ERC-4337 UserOperation signed by our ephemeral session key and sponsored by our Paymaster."

---

### 1:10 – 1:30 | Suspicious Behavior & Auto-Revocation
**Presenter Action**:  
Scroll down to the **Session Security Sentinel** panel. Click **Simulate Burst Attack**.  
**Speech**:  
> "Now, what if a bot tries to abuse this session key or spam 100 moves per second? Our real-time Security Sentinel detects the burst velocity anomaly (>3 moves in 1.5s) and immediately triggers an on-chain session revocation!"

---

### 1:30 – 1:45 | Proof of Rejection
**Presenter Action**:  
Point to the **● REVOKED** status badge. Try clicking **Attack** again. Show the error banner: *"Action Blocked: Session key has been revoked."*  
**Speech**:  
> "Look at the status now: SESSION REVOKED. If I try to execute another move, the Smart Account rejects the signature on-chain. The session key is dead."

---

### 1:45 – 2:00 | Conclusion & Wrap-Up
**Presenter Action**: Return to main summary screen / click **Technical Specs**.  
**Speech**:  
> "ERC-4337 gives us programmable accounts. MatchForge gives us temporary, tightly scoped permissions—enabling fast, frictionless Web3 gaming without giving a game client unrestricted control over your wallet. Thank you!"

---

## Backup / Fail-Safe Instructions
If RPC node latency occurs during live presentation:
1. Click the top-right navbar toggle to switch from **On-Chain** to **Demo Mode (Simulated)**.
2. The entire product flow operates instantly with simulated infrastructure while remaining clearly labeled.
