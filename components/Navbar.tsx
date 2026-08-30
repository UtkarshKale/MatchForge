'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Cpu, Info, ToggleLeft, ToggleRight, Terminal } from 'lucide-react';
import { ExecutionMode } from '@/types';

interface NavbarProps {
  smartAccountAddress: string;
  executionMode: ExecutionMode;
  setExecutionMode: (mode: ExecutionMode) => void;
  onOpenTechDetails: () => void;
  sessionActive: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  smartAccountAddress,
  executionMode,
  setExecutionMode,
  onOpenTechDetails,
  sessionActive,
}) => {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-50 glass-panel-mono border-b border-zinc-800/80 px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4"
    >
      {/* Brand Logo & Bitkit Monochromatic Badge */}
      <div className="flex items-center gap-3">
        <motion.div
          whileHover={{ scale: 1.05, rotate: 2 }}
          whileTap={{ scale: 0.95 }}
          className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-b from-zinc-100 to-zinc-400 p-0.5 shadow-mono-glow cursor-pointer"
        >
          <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
        </motion.div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black tracking-tight text-white font-mono uppercase">
              MATCHFORGE
            </h1>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-700 tracking-wider">
              ERC-4337 SESSION ENGINE
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 font-mono flex items-center gap-1.5 mt-0.5">
            <Terminal className="w-3 h-3 text-zinc-400" />
            <span>ROAD TO DEVCON</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-300 font-medium">IIITN × Bhaisaaab Edition</span>
          </p>
        </div>
      </div>

      {/* Controls & Account Pill */}
      <div className="flex items-center gap-3">
        {/* Mode Switcher */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() =>
            setExecutionMode(executionMode === 'ON_CHAIN' ? 'DEMO_SIMULATED' : 'ON_CHAIN')
          }
          className={`cursor-pointer flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono transition-all ${
            executionMode === 'ON_CHAIN'
              ? 'bg-zinc-900/90 border-zinc-700 text-zinc-200 shadow-mono-glow'
              : 'bg-zinc-950 border-zinc-800 text-zinc-400'
          }`}
          title="Toggle execution environment"
        >
          <Cpu className="w-3.5 h-3.5 text-white" />
          <span>{executionMode === 'ON_CHAIN' ? 'On-Chain (Hardhat/Testnet)' : 'Demo Mode (Simulated)'}</span>
          {executionMode === 'ON_CHAIN' ? (
            <ToggleRight className="w-4 h-4 text-white" />
          ) : (
            <ToggleLeft className="w-4 h-4 text-zinc-500" />
          )}
        </motion.div>

        {/* Smart Account Address Pill */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900/90 border border-zinc-800 text-xs font-mono">
          <div className={`w-2 h-2 rounded-full ${sessionActive ? 'bg-white shadow-mono-bright animate-ping' : 'bg-zinc-600'}`} />
          <span className="text-zinc-400">SA:</span>
          <span className="text-white font-bold tracking-wide">
            {smartAccountAddress ? `${smartAccountAddress.slice(0, 6)}...${smartAccountAddress.slice(-4)}` : 'Not Connected'}
          </span>
        </div>

        {/* Technical Specs Trigger */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpenTechDetails}
          className="btn-monochrome-outline px-3 py-1.5 text-xs flex items-center gap-1.5"
        >
          <Info className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Technical Specs</span>
        </motion.button>
      </div>
    </motion.header>
  );
};
