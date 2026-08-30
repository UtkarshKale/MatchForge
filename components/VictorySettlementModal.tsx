'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, CheckCircle2, X, Sparkles, Layers } from 'lucide-react';
import { MatchData } from '@/types';

interface VictorySettlementModalProps {
  match: MatchData;
  isOpen: boolean;
  onClose: () => void;
  onConfirmBatchedSettlement: () => void;
}

export const VictorySettlementModal: React.FC<VictorySettlementModalProps> = ({
  match,
  isOpen,
  onClose,
  onConfirmBatchedSettlement,
}) => {
  const [settled, setSettled] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSettle = () => {
    onConfirmBatchedSettlement();
    setSettled(true);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.25 }}
          className="glass-panel-mono-glow z-10 w-full max-w-lg rounded-2xl border border-zinc-700 p-6 relative text-center shadow-2xl"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-700 mx-auto flex items-center justify-center text-white mb-4 shadow-mono-bright">
            <Award className="w-8 h-8" />
          </div>

          <h2 className="text-2xl font-black font-mono text-white uppercase tracking-tight">
            MATCH FINALIZED!
          </h2>
          <p className="text-xs text-zinc-400 font-mono mt-1 mb-6">
            Match #{match.matchId} Combat Concluded • Winner: Player A
          </p>

          {!settled ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-left space-y-2">
                <div className="text-white font-bold flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  <span>Batched UserOp Execution (1-Click Settlement)</span>
                </div>
                <ul className="space-y-1 text-zinc-400">
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    <span>1. <code className="text-white">MatchArena.finalizeMatch(1042)</code></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    <span>2. <code className="text-white">VictoryTrophyNFT.mint(PlayerA)</code></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    <span>3. Revoke Ephemeral Match Session Key</span>
                  </li>
                </ul>
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleSettle}
                className="btn-monochrome w-full py-3.5 text-xs font-mono uppercase tracking-wider font-extrabold flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-black" />
                <span>Execute Batched Settlement (executeBatch)</span>
              </motion.button>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-700 text-xs font-mono text-zinc-200">
                <CheckCircle2 className="w-6 h-6 text-white mx-auto mb-2" />
                <p className="font-bold text-white">BATCHED SETTLEMENT COMPLETE!</p>
                <p className="text-[11px] text-zinc-400 mt-1">
                  Match outcome recorded & Victory Trophy minted in single atomic UserOp.
                </p>
              </div>

              <button
                onClick={onClose}
                className="btn-monochrome-outline w-full py-2.5 text-xs font-mono"
              >
                Close Window
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
