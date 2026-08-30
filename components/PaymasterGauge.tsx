'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Fuel, Sparkles, ShieldCheck } from 'lucide-react';

interface PaymasterGaugeProps {
  movesSponsoredCount: number;
}

export const PaymasterGauge: React.FC<PaymasterGaugeProps> = ({ movesSponsoredCount }) => {
  const poolBalanceETH = 2.50;
  const gasSavedUSD = (movesSponsoredCount * 0.50).toFixed(2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card-mono p-4 rounded-xl flex items-center justify-between font-mono text-xs"
    >
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white">
          <Fuel className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 font-bold text-white">
            <span>MatchForge Paymaster Pool</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-800 text-zinc-200 border border-zinc-700">
              100% SPONSORED
            </span>
          </div>
          <p className="text-[11px] text-zinc-400">Pool Reserve: {poolBalanceETH} ETH ($6,250 USD)</p>
        </div>
      </div>

      <div className="text-right">
        <div className="text-white font-bold flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>${gasSavedUSD} Saved</span>
        </div>
        <p className="text-[10px] text-zinc-500">{movesSponsoredCount} UserOps Sponsored</p>
      </div>
    </motion.div>
  );
};
