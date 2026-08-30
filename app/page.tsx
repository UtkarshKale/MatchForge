'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { LandingHero } from '@/components/LandingHero';
import { AccountHub } from '@/components/AccountHub';
import { SessionConfigurator } from '@/components/SessionConfigurator';
import { PermissionScopeVisualizer } from '@/components/PermissionScopeVisualizer';
import { LatencyComparisonSimulator } from '@/components/LatencyComparisonSimulator';
import { PaymasterGauge } from '@/components/PaymasterGauge';
import { SessionLifecycleTimeline } from '@/components/SessionLifecycleTimeline';
import { CombatReplayTheater } from '@/components/CombatReplayTheater';
import { VictorySettlementModal } from '@/components/VictorySettlementModal';
import { TacticalArena } from '@/components/TacticalArena';
import { SessionSecurityPanel } from '@/components/SessionSecurityPanel';
import { TechnicalDetailsModal } from '@/components/TechnicalDetailsModal';
import { UserOpDecoderModal } from '@/components/UserOpDecoderModal';
import { MatchData, SessionPermission, MoveAction, SecurityEvent, ExecutionMode } from '@/types';
import { getSmartAccountAddress, buildUserOperation, getUserOpHash } from '@/lib/account/smartAccount';
import { createMatchSession, signSessionAction, PERFORM_MOVE_SELECTOR } from '@/lib/session/sessionManager';
import { sentinelEngine } from '@/lib/security/sentinel';
import { DEFAULT_CONTRACT_ADDRESSES } from '@/lib/blockchain/contracts';
import { soundFx } from '@/lib/utils/sound';

const INITIAL_MATCH: MatchData = {
  matchId: 1042,
  playerA: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  playerB: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  playerAHealth: 100,
  playerBHealth: 100,
  playerAEnergy: 5,
  playerBEnergy: 5,
  turn: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  status: 'ACTIVE',
  winner: '0x0000000000000000000000000000000000000000',
  moveCount: 0,
};

export default function Home() {
  const [view, setView] = useState<'LANDING' | 'ARENA'>('LANDING');
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('ON_CHAIN');
  const [ownerAddress, setOwnerAddress] = useState<string>('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045');
  const [smartAccountAddress, setSmartAccountAddress] = useState<string>('');
  
  const [match, setMatch] = useState<MatchData>(INITIAL_MATCH);
  const [session, setSession] = useState<SessionPermission | null>(null);
  const [moveHistory, setMoveHistory] = useState<MoveAction[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  
  const [isTechDetailsOpen, setIsTechDetailsOpen] = useState<boolean>(false);
  const [selectedMoveForInspection, setSelectedMoveForInspection] = useState<MoveAction | null>(null);
  const [isVictoryModalOpen, setIsVictoryModalOpen] = useState<boolean>(false);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  useEffect(() => {
    if (ownerAddress) {
      const sa = getSmartAccountAddress(ownerAddress as `0x${string}`);
      setSmartAccountAddress(sa);
    }
  }, [ownerAddress]);

  const handleCreateSession = (maxActions: number = 50, durationMinutes: number = 10) => {
    const newSession = createMatchSession(
      match.matchId,
      DEFAULT_CONTRACT_ADDRESSES.matchArena,
      maxActions,
      durationMinutes
    );
    setSession(newSession);
    sentinelEngine.clearEvents();
    setSecurityEvents([]);
    soundFx.playAuthorize();
  };

  const handleRevokeSession = () => {
    if (!session) return;
    const revokedSession: SessionPermission = {
      ...session,
      revoked: true,
      status: 'REVOKED',
    };
    setSession(revokedSession);
    sentinelEngine.evaluateAction(revokedSession, match.matchId, DEFAULT_CONTRACT_ADDRESSES.matchArena, PERFORM_MOVE_SELECTOR);
    setSecurityEvents([...sentinelEngine.getEvents()]);
    soundFx.playRevoke();
  };

  const handleResetMatch = () => {
    const nextMatchId = match.matchId + 1;
    setMatch({
      ...INITIAL_MATCH,
      matchId: nextMatchId,
    });
    setSession(null);
    setMoveHistory([]);
    setSecurityEvents([]);
    sentinelEngine.clearEvents();
  };

  const handleExecuteMove = async (actionType: 0 | 1 | 2, targetMatchId: number = match.matchId) => {
    if (!session || session.revoked || session.status !== 'ACTIVE' || match.status !== 'ACTIVE') return;

    setIsExecuting(true);

    if (actionType === 0) soundFx.playAttack();
    else if (actionType === 1) soundFx.playDefend();
    else if (actionType === 2) soundFx.playSpecial();

    const evalRes = sentinelEngine.evaluateAction(
      session,
      targetMatchId,
      DEFAULT_CONTRACT_ADDRESSES.matchArena,
      PERFORM_MOVE_SELECTOR
    );

    if (!evalRes.allowed) {
      setSecurityEvents([...sentinelEngine.getEvents()]);
      handleRevokeSession();
      setIsExecuting(false);
      return;
    }

    const mockCallData = `0x6e7e0e7a00000000000000000000000000000000000000000000000000000000000004120${actionType}` as `0x${string}`;
    const userOp = buildUserOperation(smartAccountAddress as `0x${string}`, mockCallData, BigInt(session.actionsUsed));
    const userOpHash = getUserOpHash(userOp, DEFAULT_CONTRACT_ADDRESSES.entryPoint);

    await signSessionAction(session, DEFAULT_CONTRACT_ADDRESSES.matchArena, mockCallData, session.actionsUsed);

    // Calculate Player A move effects
    let newPlayerAHealth = match.playerAHealth;
    let newPlayerBHealth = match.playerBHealth;
    let newPlayerAEnergy = match.playerAEnergy;

    if (actionType === 0) {
      newPlayerBHealth = Math.max(0, newPlayerBHealth - 15);
    } else if (actionType === 1) {
      newPlayerAHealth = Math.min(100, newPlayerAHealth + 10);
      newPlayerAEnergy = Math.min(10, newPlayerAEnergy + 2);
    } else if (actionType === 2) {
      newPlayerAEnergy = Math.max(0, newPlayerAEnergy - 3);
      newPlayerBHealth = Math.max(0, newPlayerBHealth - 30);
    }

    let isMatchOver = newPlayerAHealth === 0 || newPlayerBHealth === 0;

    const moveActionName = actionType === 0 ? 'ATTACK' : actionType === 1 ? 'DEFEND' : 'SPECIAL';
    const newMove: MoveAction = {
      id: `MOVE_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      matchId: targetMatchId,
      player: smartAccountAddress,
      actionType,
      actionName: moveActionName,
      timestamp: Date.now(),
      userOpHash,
      txHash: `0x${userOpHash.slice(2, 22)}...`,
      gasSponsored: true,
      simulated: executionMode === 'DEMO_SIMULATED',
    };

    setMoveHistory((prev) => [newMove, ...prev]);

    // Update Session Action Count
    const updatedSession: SessionPermission = {
      ...session,
      actionsUsed: session.actionsUsed + 1,
    };
    setSession(updatedSession);

    // Apply immediate Player A update
    setMatch((prev) => ({
      ...prev,
      playerAHealth: newPlayerAHealth,
      playerBHealth: newPlayerBHealth,
      playerAEnergy: newPlayerAEnergy,
      moveCount: prev.moveCount + 1,
      status: isMatchOver ? 'FINALIZED' : 'ACTIVE',
      winner: isMatchOver ? (newPlayerAHealth > 0 ? prev.playerA : prev.playerB) : prev.winner,
    }));

    setIsExecuting(false);

    if (isMatchOver) {
      setIsVictoryModalOpen(true);
      return;
    }

    // Opponent Counter-Attack Turn (600ms AI Turn delay)
    setTimeout(() => {
      soundFx.playAttack();
      const opponentDamage = Math.floor(Math.random() * 10) + 10; // 10 to 20 damage
      const finalPlayerAHealth = Math.max(0, newPlayerAHealth - opponentDamage);
      const finalMatchOver = finalPlayerAHealth === 0 || newPlayerBHealth === 0;

      setMatch((prev) => ({
        ...prev,
        playerAHealth: finalPlayerAHealth,
        status: finalMatchOver ? 'FINALIZED' : 'ACTIVE',
        winner: finalMatchOver ? (finalPlayerAHealth > 0 ? prev.playerA : prev.playerB) : prev.winner,
      }));

      if (finalMatchOver) {
        setIsVictoryModalOpen(true);
      }
    }, 600);
  };

  const handleSimulateBurstAttack = async () => {
    if (!session) return;
    for (let i = 0; i < 4; i++) {
      await handleExecuteMove(0);
      await new Promise((r) => setTimeout(r, 80));
    }
  };

  const handleSimulateCrossMatchAttack = () => {
    if (!session) return;
    const evalRes = sentinelEngine.evaluateAction(
      session,
      9999,
      DEFAULT_CONTRACT_ADDRESSES.matchArena,
      PERFORM_MOVE_SELECTOR
    );
    if (!evalRes.allowed) {
      setSecurityEvents([...sentinelEngine.getEvents()]);
      handleRevokeSession();
    }
  };

  const handleSimulateUnauthorizedSelector = () => {
    if (!session) return;
    const UNAUTHORIZED_SELECTOR = '0x3ccfd60b' as `0x${string}`;
    const evalRes = sentinelEngine.evaluateAction(
      session,
      match.matchId,
      DEFAULT_CONTRACT_ADDRESSES.matchArena,
      UNAUTHORIZED_SELECTOR
    );
    if (!evalRes.allowed) {
      setSecurityEvents([...sentinelEngine.getEvents()]);
      handleRevokeSession();
    }
  };

  const handleFinalizeMatch = () => {
    setIsVictoryModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <Navbar
        smartAccountAddress={smartAccountAddress}
        executionMode={executionMode}
        setExecutionMode={setExecutionMode}
        onOpenTechDetails={() => setIsTechDetailsOpen(true)}
        sessionActive={!!session && !session.revoked && session.status === 'ACTIVE'}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          {view === 'LANDING' ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <LandingHero onEnterMatch={() => setView('ARENA')} />
            </motion.div>
          ) : (
            <motion.div
              key="arena"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <AccountHub
                ownerAddress={ownerAddress}
                smartAccountAddress={smartAccountAddress}
                setOwnerAddress={setOwnerAddress}
              />

              <PaymasterGauge movesSponsoredCount={moveHistory.length} />

              <SessionConfigurator
                session={session}
                matchId={match.matchId}
                onCreateSession={handleCreateSession}
                onRevokeSession={handleRevokeSession}
              />

              <SessionLifecycleTimeline session={session} />

              <PermissionScopeVisualizer
                session={session}
                matchId={match.matchId}
              />

              <TacticalArena
                match={match}
                session={session}
                executionMode={executionMode}
                onExecuteMove={handleExecuteMove}
                onFinalizeMatch={handleFinalizeMatch}
                onResetMatch={handleResetMatch}
                moveHistory={moveHistory}
                isExecuting={isExecuting}
                onInspectMove={(m) => setSelectedMoveForInspection(m)}
              />

              <CombatReplayTheater moveHistory={moveHistory} />

              <LatencyComparisonSimulator moveHistory={moveHistory} />

              <SessionSecurityPanel
                session={session}
                securityEvents={securityEvents}
                onRevokeSession={handleRevokeSession}
                onSimulateBurstAttack={handleSimulateBurstAttack}
                onSimulateCrossMatchAttack={handleSimulateCrossMatchAttack}
                onSimulateUnauthorizedSelector={handleSimulateUnauthorizedSelector}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <TechnicalDetailsModal
        isOpen={isTechDetailsOpen}
        onClose={() => setIsTechDetailsOpen(false)}
      />

      <UserOpDecoderModal
        move={selectedMoveForInspection}
        isOpen={!!selectedMoveForInspection}
        onClose={() => setSelectedMoveForInspection(null)}
      />

      <VictorySettlementModal
        match={match}
        isOpen={isVictoryModalOpen}
        onClose={() => setIsVictoryModalOpen(false)}
        onConfirmBatchedSettlement={() => {
          setMatch((prev) => ({ ...prev, status: 'FINALIZED', winner: prev.playerA }));
          handleRevokeSession();
        }}
      />

      <footer className="glass-panel-mono border-t border-zinc-800 py-4 px-4 text-center text-xs font-mono text-zinc-500">
        <p>
          MatchForge — Competitive On-Chain Gaming Infrastructure • Built for Road to DevCon (IIITN × Bhaisaaab Edition)
        </p>
      </footer>
    </div>
  );
}
