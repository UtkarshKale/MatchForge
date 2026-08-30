const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MatchForge Smart Contracts & Session Permissions", function () {
  let matchArena;
  let accountFactory;
  let smartAccount;
  let owner;
  let sessionSigner;
  let playerB;
  let entryPoint;
  let serverSentinel;

  const MATCH_ID = 1042;
  let PERFORM_MOVE_SELECTOR;

  beforeEach(async function () {
    [owner, sessionSigner, playerB, entryPoint, serverSentinel] = await ethers.getSigners();

    // 1. Deploy MatchArena
    const MatchArena = await ethers.getContractFactory("MatchArena");
    matchArena = await MatchArena.deploy();
    await matchArena.waitForDeployment();

    PERFORM_MOVE_SELECTOR = matchArena.interface.getFunction("performMove").selector;

    // 2. Deploy AccountFactory
    const Factory = await ethers.getContractFactory("MatchForgeAccountFactory");
    accountFactory = await Factory.deploy(entryPoint.address);
    await accountFactory.waitForDeployment();

    // 3. Deploy MatchForgeAccount
    const MatchForgeAccount = await ethers.getContractFactory("MatchForgeAccount");
    smartAccount = await MatchForgeAccount.deploy(owner.address, entryPoint.address);
    await smartAccount.waitForDeployment();

    // 4. Register Server Security Sentinel
    await smartAccount.connect(owner).setSecuritySentinel(serverSentinel.address);
  });

  it("Should create a match successfully in MatchArena", async function () {
    const smartAccountAddr = await smartAccount.getAddress();
    await matchArena.connect(owner).createMatchForPlayer(MATCH_ID, smartAccountAddr, playerB.address);
    const m = await matchArena.getMatch(MATCH_ID);

    expect(m.matchId).to.equal(MATCH_ID);
    expect(m.playerA).to.equal(smartAccountAddr);
    expect(m.playerB).to.equal(playerB.address);
    expect(m.status).to.equal(1); // Active
  });

  it("Should register a scoped Session Key on Smart Account", async function () {
    const sessionId = ethers.id("SESSION_1042");
    const validUntil = Math.floor(Date.now() / 1000) + 3600; // 1 hr

    await smartAccount.connect(owner).registerSession(
      sessionId,
      sessionSigner.address,
      MATCH_ID,
      await matchArena.getAddress(),
      [PERFORM_MOVE_SELECTOR],
      50, // maxActions
      validUntil
    );

    const [isValid, reason] = await smartAccount.isSessionValid(
      sessionId,
      await matchArena.getAddress(),
      PERFORM_MOVE_SELECTOR
    );

    expect(isValid).to.be.true;
    expect(reason).to.equal("Valid");
  });

  it("Should execute game move using valid Session Key signature", async function () {
    const arenaAddr = await matchArena.getAddress();
    const smartAccountAddr = await smartAccount.getAddress();
    await matchArena.connect(owner).createMatchForPlayer(MATCH_ID, smartAccountAddr, playerB.address);

    const sessionId = ethers.id("SESSION_1042");
    const validUntil = Math.floor(Date.now() / 1000) + 3600;

    await smartAccount.connect(owner).registerSession(
      sessionId,
      sessionSigner.address,
      MATCH_ID,
      arenaAddr,
      [PERFORM_MOVE_SELECTOR],
      50,
      validUntil
    );

    // Encode call to performMove(MATCH_ID, 0)
    const callData = matchArena.interface.encodeFunctionData("performMove", [MATCH_ID, 0]);

    // Create session signature
    const network = await ethers.provider.getNetwork();
    const chainId = network.chainId;
    const messageHash = ethers.solidityPackedKeccak256(
      ["bytes32", "address", "bytes", "uint256", "uint256"],
      [sessionId, arenaAddr, callData, 0, chainId]
    );

    const sessionSig = await sessionSigner.signMessage(ethers.getBytes(messageHash));

    // Execute via executeWithSession
    await smartAccount.executeWithSession(sessionId, arenaAddr, callData, sessionSig);

    const m = await matchArena.getMatch(MATCH_ID);
    expect(m.moveCount).to.equal(1);
    expect(m.playerBHealth).to.equal(85); // 100 - 15
  });

  it("Should allow designated Server Security Sentinel to revoke session on-chain", async function () {
    const arenaAddr = await matchArena.getAddress();
    const sessionId = ethers.id("SESSION_1042");
    const validUntil = Math.floor(Date.now() / 1000) + 3600;

    await smartAccount.connect(owner).registerSession(
      sessionId,
      sessionSigner.address,
      MATCH_ID,
      arenaAddr,
      [PERFORM_MOVE_SELECTOR],
      50,
      validUntil
    );

    // Server Sentinel revokes session on-chain
    await smartAccount.connect(serverSentinel).revokeSession(sessionId);

    const callData = matchArena.interface.encodeFunctionData("performMove", [MATCH_ID, 0]);

    await expect(
      smartAccount.executeWithSession(sessionId, arenaAddr, callData, "0x" + "00".repeat(65))
    ).to.be.revertedWith("Session has been revoked");
  });

  it("Should execute batched match settlement via executeBatch()", async function () {
    const arenaAddr = await matchArena.getAddress();
    const smartAccountAddr = await smartAccount.getAddress();
    await matchArena.connect(owner).createMatchForPlayer(MATCH_ID, smartAccountAddr, playerB.address);

    const finalizeCall = matchArena.interface.encodeFunctionData("finalizeMatch", [MATCH_ID, smartAccountAddr]);

    // Batched call
    await smartAccount.connect(owner).executeBatch([arenaAddr], [finalizeCall]);

    const m = await matchArena.getMatch(MATCH_ID);
    expect(m.status).to.equal(2); // Finalized
    expect(m.winner).to.equal(smartAccountAddr);
  });
});
