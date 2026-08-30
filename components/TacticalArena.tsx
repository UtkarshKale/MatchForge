'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Swords, Zap, Heart, Flame, Sparkles, CheckCircle2, AlertCircle, Award, Eye, AlertOctagon, RotateCcw, ShieldCheck } from 'lucide-react';
import { MatchData, MoveAction, SessionPermission, ExecutionMode } from '@/types';

interface TacticalArenaProps {
  match: MatchData;
  session: SessionPermission | null;
  executionMode: ExecutionMode;
  currentTurnOwner: 'PLAYER_A' | 'PLAYER_B';
  isPlayerAShielded: boolean;
  onExecuteMove: (actionType: 0 | 1 | 2, targetMatchId?: number, targetSelector?: string) => void;
  onFinalizeMatch: () => void;
  onResetMatch: () => void;
  moveHistory: MoveAction[];
  isExecuting: boolean;
  onInspectMove: (move: MoveAction) => void;
}

export const TacticalArena: React.FC<TacticalArenaProps> = ({
  match,
  session,
  executionMode,
  currentTurnOwner,
  isPlayerAShielded,
  onExecuteMove,
  onFinalizeMatch,
  onResetMatch,
  moveHistory,
  isExecuting,
  onInspectMove,
}) => {
  const [targetMatchTargetId, setTargetMatchTargetId] = useState<number>(match.matchId);
  const [damageEffect, setDamageEffect] = useState<{ target: 'A' | 'B'; val: string } | null>(null);

  const isPlayerTurn = currentTurnOwner === 'PLAYER_A';
  const canExecute = session && !session.revoked && session.status === 'ACTIVE' && match.status === 'ACTIVE' && !isExecuting && isPlayerTurn;

  const handleMove = (type: 0 | 1 | 2) => {
    if (!canExecute) return;

    if (type === 0) setDamageEffect({ target: 'B', val: '-15 HP' });
    else if (type === 1) setDamageEffect({ target: 'A', val: '+10 HP' });
    else if (type === 2) setDamageEffect({ target: 'B', val: '-35 HP' });

    setTimeout(() => {
      setDamageEffect({ target: 'A', val: isPlayerAShielded ? '-8 HP (Shielded)' : '-15 HP' });
      setTimeout(() => setDamageEffect(null), 800);
    }, 600);

    onExecuteMove(type, targetMatchTargetId);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="w-full glass-panel-mono p-6 rounded-2xl border border-zinc-800 shadow-2xl relative overflow-hidden mb-6"
    >
      {/* Header & Turn Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black font-mono text-white tracking-wider">TACTICAL ARENA</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-zinc-900 text-zinc-200 border border-zinc-700">
              MATCH #{match.matchId}
            </span>
          </div>
          <p className="text-xs text-zinc-400 font-mono mt-0.5">High-Frequency Turn Combat via ERC-4337 Session Keys</p>
        </div>

        {/* Turn Status Indicator */}
        <div className="flex items-center gap-3 font-mono text-xs">
          <div className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 font-bold ${
            isPlayerTurn
              ? 'bg-white text-black border-white shadow-mono-bright'
              : 'bg-zinc-900 text-zinc-400 border-zinc-800 animate-pulse'
          }`}>
            <span className="w-2 h-2 rounded-full bg-current" />
            <span>{isPlayerTurn ? 'YOUR TURN (PLAYER A)' : 'OPPONENT TURN (AI THINKING...)'}</span>
          </div>

          <button
            onClick={onResetMatch}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Match</span>
          </button>
        </div>
      </div>

      {/* Combatants Arena View */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-zinc-950 border-2 border-white shadow-mono-bright font-mono font-black text-white text-sm">
          VS
        </div>

        {/* Player A */}
        <motion.div
          animate={{ scale: damageEffect?.target === 'A' ? [1, 1.03, 1] : 1 }}
          className={`glass-card-mono p-5 rounded-2xl border transition-all relative ${
            damageEffect?.target === 'A' ? 'border-white shadow-mono-bright' : 'border-zinc-800'
          }`}
        >
          {isPlayerAShielded && (
            <div className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-600 text-[10px] font-mono text-white flex items-center gap-1 font-bold shadow-mono-glow">
              <ShieldCheck className="w-3 h-3 text-white" />
              <span>DEFENSE SHIELD (+50% REDUCTION)</span>
            </div>
          )}

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white font-bold font-mono text-xs">
                P1
              </div>
              <div>
                <h3 className="font-mono text-sm font-bold text-white">Player A (You)</h3>
                <p className="font-mono text-[10px] text-zinc-400">{match.playerA.slice(0, 8)}...{match.playerA.slice(-4)}</p>
              </div>
            </div>
            <AnimatePresence>
              {damageEffect?.target === 'A' && (
                <motion.span
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="font-mono font-black text-white text-sm"
                >
                  {damageEffect.val}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-1 mb-3">
            <div className="flex justify-between text-xs font-mono">
              <span className="flex items-center gap-1 text-zinc-300 font-bold">
                <Heart className="w-3.5 h-3.5 fill-current text-white" /> HP
              </span>
              <span className="text-white font-bold">{match.playerAHealth} / 100</span>
            </div>
            <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5">
              <motion.div
                className="h-full bg-white rounded-full"
                animate={{ width: `${Math.max(0, match.playerAHealth)}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono">
              <span className="flex items-center gap-1 text-zinc-400 font-bold">
                <Zap className="w-3.5 h-3.5 fill-current text-zinc-300" /> Energy
              </span>
              <span className="text-white font-bold">{match.playerAEnergy} / 10</span>
            </div>
            <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5">
              <motion.div
                className="h-full bg-zinc-400 rounded-full"
                animate={{ width: `${(match.playerAEnergy / 10) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </motion.div>

        {/* Player B */}
        <motion.div
          animate={{ scale: damageEffect?.target === 'B' ? [1, 1.03, 1] : 1 }}
          className={`glass-card-mono p-5 rounded-2xl border transition-all ${
            damageEffect?.target === 'B' ? 'border-zinc-400 shadow-mono-glow' : 'border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center text-zinc-400 font-bold font-mono text-xs">
                P2
              </div>
              <div>
                <h3 className="font-mono text-sm font-bold text-white">Player B (Opponent Bot)</h3>
                <p className="font-mono text-[10px] text-zinc-400">{match.playerB.slice(0, 8)}...{match.playerB.slice(-4)}</p>
              </div>
            </div>
            <AnimatePresence>
              {damageEffect?.target === 'B' && (
                <motion.span
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="font-mono font-black text-zinc-200 text-sm"
                >
                  {damageEffect.val}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-1 mb-3">
            <div className="flex justify-between text-xs font-mono">
              <span className="flex items-center gap-1 text-zinc-300 font-bold">
                <Heart className="w-3.5 h-3.5 fill-current text-zinc-400" /> HP
              </span>
              <span className="text-white font-bold">{match.playerBHealth} / 100</span>
            </div>
            <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5">
              <motion.div
                className="h-full bg-zinc-300 rounded-full"
                animate={{ width: `${Math.max(0, match.playerBHealth)}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono">
              <span className="flex items-center gap-1 text-zinc-400 font-bold">
                <Zap className="w-3.5 h-3.5 fill-current text-zinc-400" /> Energy
              </span>
              <span className="text-white font-bold">{match.playerBEnergy} / 10</span>
            </div>
            <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5">
              <motion.div
                className="h-full bg-zinc-500 rounded-full"
                animate={{ width: `${(match.playerBEnergy / 10) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Action Controls */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
            <span>Authorized Action Palette</span>
            <span className="text-[10px] text-zinc-400 lowercase font-normal">(Zero Wallet Popups)</span>
          </h4>
          {isExecuting && (
            <span className="text-xs font-mono text-white animate-pulse flex items-center gap-1.5 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Validating & Broadcasting UserOp...</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <motion.button
            whileHover={{ scale: canExecute && match.playerAEnergy >= 2 ? 1.03 : 1, translateY: -2 }}
            whileTap={{ scale: canExecute && match.playerAEnergy >= 2 ? 0.97 : 1 }}
            onClick={() => handleMove(0)}
            disabled={!canExecute || match.playerAEnergy < 2}
            className="glass-card-mono p-4 rounded-xl flex flex-col items-center justify-center gap-2 group disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-colors">
              <Swords className="w-5 h-5" />
            </div>
            <div className="text-center font-mono">
              <div className="text-sm font-bold text-white">Attack</div>
              <div className="text-[11px] text-zinc-400 font-semibold">15 Damage (2 Energy)</div>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: canExecute ? 1.03 : 1, translateY: -2 }}
            whileTap={{ scale: canExecute ? 0.97 : 1 }}
            onClick={() => handleMove(1)}
            disabled={!canExecute}
            className="glass-card-mono p-4 rounded-xl flex flex-col items-center justify-center gap-2 group disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-colors">
              <Shield className="w-5 h-5" />
            </div>
            <div className="text-center font-mono">
              <div className="text-sm font-bold text-white">Defend</div>
              <div className="text-[11px] text-zinc-400 font-semibold">+10 HP / +3 Energy (0 Cost)</div>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: canExecute && match.playerAEnergy >= 4 ? 1.03 : 1, translateY: -2 }}
            whileTap={{ scale: canExecute && match.playerAEnergy >= 4 ? 0.97 : 1 }}
            onClick={() => handleMove(2)}
            disabled={!canExecute || match.playerAEnergy < 4}
            className="glass-card-mono p-4 rounded-xl flex flex-col items-center justify-center gap-2 group disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-colors">
              <Flame className="w-5 h-5" />
            </div>
            <div className="text-center font-mono">
              <div className="text-sm font-bold text-white">Special Move</div>
              <div className="text-[11px] text-zinc-400 font-semibold">35 Damage (4 Energy)</div>
            </div>
          </motion.button>
        </div>

        {!session || session.revoked || session.status !== 'ACTIVE' ? (
          <div className="p-3 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>
              {session?.revoked
                ? 'Session Revoked! Gameplay actions blocked by Security Sentinel.'
                : 'Please authorize a Match Session above to start playing.'}
            </span>
          </div>
        ) : null}
      </div>

      {/* Match Settlement & UserOp Inspector History */}
      <div className="mt-6 pt-4 border-t border-zinc-800">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider">
            Live Action Log (Click move to inspect UserOp)
          </h4>

          {moveHistory.length >= 2 && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onFinalizeMatch}
              className="btn-monochrome-outline px-3 py-1.5 text-xs flex items-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5 text-white" />
              <span>Finalize & Settle Batch</span>
            </motion.button>
          )}
        </div>

        <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
          {moveHistory.length === 0 ? (
            <p className="text-xs font-mono text-zinc-500 italic">No moves executed yet in this match.</p>
          ) : (
            moveHistory.map((move) => (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                key={move.id}
                onClick={() => onInspectMove(move)}
                className="p-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs font-mono cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                  <span className="text-white font-bold">{move.actionName}</span>
                  <span className="text-zinc-600">•</span>
                  <span className="text-zinc-400 group-hover:text-white transition-colors flex items-center gap-1">
                    <span>UserOp: {move.userOpHash.slice(0, 10)}...</span>
                    <Eye className="w-3 h-3" />
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-zinc-300 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-700">
                    Sponsored
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {new Date(move.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
};
