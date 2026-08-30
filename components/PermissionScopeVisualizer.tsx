'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, ShieldCheck, Lock } from 'lucide-react';
import { SessionPermission } from '@/types';

interface PermissionScopeVisualizerProps {
  session: SessionPermission | null;
  matchId: number;
}

export const PermissionScopeVisualizer: React.FC<PermissionScopeVisualizerProps> = ({ session, matchId }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full glass-panel-mono p-5 rounded-2xl border border-zinc-800 mb-6 shadow-2xl"
    >
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-white" />
          <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
            Session Scope Visualizer (What can this key do?)
          </h3>
        </div>
        <span className="text-[11px] font-mono text-zinc-400">Least Privilege Enforcement</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
        {/* Permitted Actions */}
        <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800">
          <div className="flex items-center gap-2 text-white font-bold mb-3 pb-2 border-b border-zinc-800">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>PERMITTED ACTIONS (ALLOWED)</span>
          </div>
          <ul className="space-y-2 text-zinc-300">
            <li className="flex items-center gap-2">
              <span className="text-white font-bold">✓</span>
              <span>Execute <code className="text-white bg-zinc-900 px-1 py-0.5 rounded">performMove()</code> on Match #{matchId}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-white font-bold">✓</span>
              <span>Target strictly <code className="text-white bg-zinc-900 px-1 py-0.5 rounded">MatchArena.sol</code></span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-white font-bold">✓</span>
              <span>Max {session?.maxActions || 50} total move actions</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-white font-bold">✓</span>
              <span>Gas cost covered 100% by Paymaster</span>
            </li>
          </ul>
        </div>

        {/* Forbidden Actions */}
        <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800">
          <div className="flex items-center gap-2 text-red-400 font-bold mb-3 pb-2 border-b border-zinc-800">
            <XCircle className="w-4 h-4 text-red-400" />
            <span>FORBIDDEN ACTIONS (BLOCKED ON-CHAIN)</span>
          </div>
          <ul className="space-y-2 text-zinc-400">
            <li className="flex items-center gap-2">
              <span className="text-red-400 font-bold">✕</span>
              <span>Transfer ETH, ERC-20, or NFTs from wallet</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-red-400 font-bold">✕</span>
              <span>Target Match #{matchId + 1} or external contracts</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-red-400 font-bold">✕</span>
              <span>Call unapproved selectors (<code className="text-zinc-300 bg-zinc-900 px-1 py-0.5 rounded">withdraw()</code>)</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-red-400 font-bold">✕</span>
              <span>Execute actions after 10-minute expiry</span>
            </li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
};
