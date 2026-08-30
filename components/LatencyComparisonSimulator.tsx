'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Clock, ShieldCheck, DollarSign, Layers } from 'lucide-react';
import { MoveAction } from '@/types';

interface LatencyComparisonSimulatorProps {
  moveHistory: MoveAction[];
}

export const LatencyComparisonSimulator: React.FC<LatencyComparisonSimulatorProps> = ({ moveHistory }) => {
  const moveCount = moveHistory.length;
  const standardTimeSeconds = moveCount * 15;
  const matchForgeTimeSeconds = (moveCount * 0.05).toFixed(2);
  const timeSavedSeconds = Math.max(0, standardTimeSeconds - Number(matchForgeTimeSeconds)).toFixed(1);
  const gasSavedDollars = (moveCount * 0.50).toFixed(2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full glass-panel-mono p-5 rounded-2xl border border-zinc-800 mb-6 shadow-2xl"
    >
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-4">
        <div className="flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-white" />
          <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
            Live UX & Performance Savings Calculator
          </h3>
        </div>
        <span className="text-[11px] font-mono text-zinc-400">Real-Time Match Metrics</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center font-mono">
        {/* Metric 1 */}
        <div className="glass-card-mono p-4 rounded-xl">
          <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-xs mb-1">
            <Clock className="w-3.5 h-3.5 text-white" />
            <span>Time Saved</span>
          </div>
          <p className="text-xl font-black text-white">{timeSavedSeconds}s</p>
          <p className="text-[10px] text-zinc-500 mt-1">vs 15s/tx standard popups</p>
        </div>

        {/* Metric 2 */}
        <div className="glass-card-mono p-4 rounded-xl">
          <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-xs mb-1">
            <Layers className="w-3.5 h-3.5 text-white" />
            <span>Popups Avoided</span>
          </div>
          <p className="text-xl font-black text-white">{moveCount} Popups</p>
          <p className="text-[10px] text-zinc-500 mt-1">1-click authorization total</p>
        </div>

        {/* Metric 3 */}
        <div className="glass-card-mono p-4 rounded-xl">
          <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-xs mb-1">
            <DollarSign className="w-3.5 h-3.5 text-white" />
            <span>Gas Fees Sponsored</span>
          </div>
          <p className="text-xl font-black text-white">${gasSavedDollars}</p>
          <p className="text-[10px] text-zinc-500 mt-1">100% Paymaster sponsored</p>
        </div>
      </div>
    </motion.div>
  );
};
