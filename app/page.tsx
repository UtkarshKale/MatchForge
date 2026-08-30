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
import { RevocationExplanationModal } from '@/components/RevocationExplanationModal';
import { TacticalArena } from '@/components/TacticalArena';
import { SessionSecurityPanel } from '@/components/SessionSecurityPanel';
import { TechnicalDetailsModal } from '@/components/TechnicalDetailsModal';
import { UserOpDecoderModal } from '@/components/UserOpDecoderModal';
import { MatchData, SessionPermission, MoveAction, SecurityEvent, ExecutionMode } from '@/types';
import { getSmartAccountAddress, buildUserOperation, getUserOpHash } from '@/lib/account/smartAccount';
import { createMatchSession, signSessionAction, PERFORM_MOVE_SELECTOR } from '@/lib/session/sessionManager';
import { DEFAULT_CONTRACT_ADDRESSES } from '@/lib/blockchain/contracts';
import { soundFx } from '@/lib/utils/sound';

const INITIAL_MATCH: MatchData = {
  matchId: 1042,
  playerA: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  playerB: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  playerAHealth: 100,
  playerBHealth: 100,
  playerAEnergy: 10,
  playerBEnergy: 10,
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
  const [isPlayerAShielded, setIsPlayerAShielded] = useState<boolean>(false);
  const [currentTurnOwner, setCurrentTurnOwner] = useState<'PLAYER_A' | 'PLAYER_B'>('PLAYER_A');

  const [isTechDetailsOpen, setIsTechDetailsOpen] = useState<boolean>(false);
  const [selectedMoveForInspection, setSelectedMoveForInspection] = useState<MoveAction | null>(null);
  const [isVictoryModalOpen, setIsVictoryModalOpen] = useState<boolean>(false);
  const [revocationModalState, setRevocationModalState] = useState<{ isOpen: boolean; reason: string; txHash?: string }>({
    isOpen: false,
    reason: '',
  });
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
    setSecurityEvents([]);

    // Reset server velocity tracker for clean gameplay
    fetch('/api/sentinel/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'RESET', session: newSession }),
    });

    soundFx.playAuthorize();
  };

  const handleRevokeSession = (reason: string = 'Manual or Server Security Sentinel Revocation', txHash?: string) => {
    if (!session) return;
    const revokedSession: SessionPermission = {
      ...session,
      revoked: true,
      status: 'REVOKED',
    };
    setSession(revokedSession);
    setRevocationModalState({ isOpen: true, reason, txHash });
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
    setCurrentTurnOwner('PLAYER_A');
    setIsPlayerAShielded(false);
  };

  const handleExecuteMove = async (
    actionType: 0 | 1 | 2,
    targetMatchId: number = match.matchId,
    targetSelector: string = PERFORM_MOVE_SELECTOR
  ) => {
    if (!session || session.revoked || session.status !== 'ACTIVE' || match.status !== 'ACTIVE' || currentTurnOwner !== 'PLAYER_A') {
      return;
    }

    if (actionType === 0 && match.playerAEnergy < 2) return;
    if (actionType === 2 && match.playerAEnergy < 4) return;

    setIsExecuting(true);

    if (actionType === 0) soundFx.playAttack();
    else if (actionType === 1) soundFx.playDefend();
    else if (actionType === 2) soundFx.playSpecial();

    try {
      const res = await fetch('/api/sentinel/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session,
          targetMatchId,
          targetContract: DEFAULT_CONTRACT_ADDRESSES.matchArena,
          selector: targetSelector,
          smartAccountAddress,
        }),
      });

      const validationData = await res.json();

      if (!validationData.allowed) {
        handleRevokeSession(validationData.reason, validationData.txHash);
        const newSecEvent: SecurityEvent = {
          id: `SEC_${Date.now()}`,
          timestamp: Date.now(),
          type: validationData.reason.includes('burst') ? 'RATE_LIMIT_EXCEEDED' : 'MATCH_ID_MISMATCH',
          severity: 'CRITICAL',
          description: validationData.reason,
          actionBlocked: true,
        };
        setSecurityEvents((prev) => [newSecEvent, ...prev]);
        setIsExecuting(false);
        return;
      }
    } catch {
      // Fallback
    }

    const mockCallData = `0x6e7e0e7a00000000000000000000000000000000000000000000000000000000000004120${actionType}` as `0x${string}`;
    const userOp = buildUserOperation(smartAccountAddress as `0x${string}`, mockCallData, BigInt(session.actionsUsed));
    const userOpHash = getUserOpHash(userOp, DEFAULT_CONTRACT_ADDRESSES.entryPoint);

    await signSessionAction(session, DEFAULT_CONTRACT_ADDRESSES.matchArena, mockCallData, session.actionsUsed);

    let newPlayerAHealth = match.playerAHealth;
    let newPlayerBHealth = match.playerBHealth;
    let newPlayerAEnergy = match.playerAEnergy;

    if (actionType === 0) {
      newPlayerAEnergy -= 2;
      newPlayerBHealth = Math.max(0, newPlayerBHealth - 15);
      setIsPlayerAShielded(false);
    } else if (actionType === 1) {
      newPlayerAHealth = Math.min(100, newPlayerAHealth + 10);
      newPlayerAEnergy = Math.min(10, newPlayerAEnergy + 3);
      setIsPlayerAShielded(true);
    } else if (actionType === 2) {
      newPlayerAEnergy -= 4;
      newPlayerBHealth = Math.max(0, newPlayerBHealth - 35);
      setIsPlayerAShielded(false);
    }

    const isMatchOver = newPlayerAHealth === 0 || newPlayerBHealth === 0;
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

    setSession((prev) => (prev ? { ...prev, actionsUsed: prev.actionsUsed + 1 } : null));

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

    setCurrentTurnOwner('PLAYER_B');

    setTimeout(() => {
      soundFx.playAttack();
      let rawDamage = Math.floor(Math.random() * 10) + 12;
      if (isPlayerAShielded) {
        rawDamage = Math.floor(rawDamage * 0.5);
      }

      const finalPlayerAHealth = Math.max(0, newPlayerAHealth - rawDamage);
      const finalMatchOver = finalPlayerAHealth === 0 || newPlayerBHealth === 0;

      setMatch((prev) => ({
        ...prev,
        playerAHealth: finalPlayerAHealth,
        status: finalMatchOver ? 'FINALIZED' : 'ACTIVE',
        winner: finalMatchOver ? (finalPlayerAHealth > 0 ? prev.playerA : prev.playerB) : prev.winner,
      }));

      setIsPlayerAShielded(false);
      setCurrentTurnOwner('PLAYER_A');

      if (finalMatchOver) {
        setIsVictoryModalOpen(true);
      }
    }, 800);
  };

  const handleSimulateBurstAttack = async () => {
    if (!session) return;
    const res = await fetch('/api/sentinel/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session,
        targetMatchId: match.matchId,
        targetContract: DEFAULT_CONTRACT_ADDRESSES.matchArena,
        selector: PERFORM_MOVE_SELECTOR,
        smartAccountAddress,
        forceBurst: true,
      }),
    });
    const data = await res.json();
    if (!data.allowed) {
      handleRevokeSession(data.reason, data.txHash);
      setSecurityEvents((prev) => [
        {
          id: `SEC_${Date.now()}`,
          timestamp: Date.now(),
          type: 'RATE_LIMIT_EXCEEDED',
          severity: 'CRITICAL',
          description: data.reason,
          actionBlocked: true,
        },
        ...prev,
      ]);
    }
  };

  const handleSimulateCrossMatchAttack = async () => {
    if (!session) return;
    const res = await fetch('/api/sentinel/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session,
        targetMatchId: 9999,
        targetContract: DEFAULT_CONTRACT_ADDRESSES.matchArena,
        selector: PERFORM_MOVE_SELECTOR,
        smartAccountAddress,
      }),
    });
    const data = await res.json();
    if (!data.allowed) {
      handleRevokeSession(data.reason, data.txHash);
      setSecurityEvents((prev) => [
        {
          id: `SEC_${Date.now()}`,
          timestamp: Date.now(),
          type: 'MATCH_ID_MISMATCH',
          severity: 'CRITICAL',
          description: data.reason,
          actionBlocked: true,
        },
        ...prev,
      ]);
    }
  };

  const handleSimulateUnauthorizedSelector = async () => {
    if (!session) return;
    const res = await fetch('/api/sentinel/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session,
        targetMatchId: match.matchId,
        targetContract: DEFAULT_CONTRACT_ADDRESSES.matchArena,
        selector: '0x3ccfd60b',
        smartAccountAddress,
      }),
    });
    const data = await res.json();
    if (!data.allowed) {
      handleRevokeSession(data.reason, data.txHash);
      setSecurityEvents((prev) => [
        {
          id: `SEC_${Date.now()}`,
          timestamp: Date.now(),
          type: 'UNAUTHORIZED_SELECTOR',
          severity: 'CRITICAL',
          description: data.reason,
          actionBlocked: true,
        },
        ...prev,
      ]);
    }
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
                onRevokeSession={() => handleRevokeSession('Manual User Revocation')}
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
                currentTurnOwner={currentTurnOwner}
                isPlayerAShielded={isPlayerAShielded}
                onExecuteMove={handleExecuteMove}
                onFinalizeMatch={() => setIsVictoryModalOpen(true)}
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
                onRevokeSession={() => handleRevokeSession('Manual User Revocation')}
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

      <RevocationExplanationModal
        isOpen={revocationModalState.isOpen}
        reason={revocationModalState.reason}
        txHash={revocationModalState.txHash}
        onClose={() => setRevocationModalState({ isOpen: false, reason: '' })}
      />

      <VictorySettlementModal
        match={match}
        isOpen={isVictoryModalOpen}
        onClose={() => setIsVictoryModalOpen(false)}
        onConfirmBatchedSettlement={() => {
          setMatch((prev) => ({ ...prev, status: 'FINALIZED', winner: prev.playerA }));
          handleRevokeSession('Match Settlement Complete');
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
