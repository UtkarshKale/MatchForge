'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, ShieldCheck, Fuel, Copy, Check, ChevronDown, ChevronUp, Cpu, KeyRound } from 'lucide-react';

interface AccountHubProps {
  ownerAddress: string;
  smartAccountAddress: string;
  setOwnerAddress: (addr: string) => void;
}

export const AccountHub: React.FC<AccountHubProps> = ({
  ownerAddress,
  smartAccountAddress,
  setOwnerAddress,
}) => {
  const [copied, setCopied] = useState(false);
  const [showTechDrawer, setShowTechDrawer] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateNewDemoSigner = () => {
    const randomHex = Array.from({ length: 40 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    setOwnerAddress(`0x${randomHex}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full glass-panel-mono p-5 rounded-2xl border border-zinc-800 mb-6 shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold font-mono text-white flex items-center gap-2">
              <span>Player Smart Account</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-zinc-800 text-zinc-200 border border-zinc-700 font-mono">
                ERC-4337 ACTIVE
              </span>
            </h2>
            <p className="text-xs text-zinc-400 font-mono">Counterfactual Smart Account Infrastructure</p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleGenerateNewDemoSigner}
          className="btn-monochrome-outline px-3.5 py-1.5 text-xs flex items-center gap-1.5"
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>Switch Signer</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        {/* Smart Account Address */}
        <div className="glass-card-mono p-3.5 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-1">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-white" />
              <span>Smart Account (ERC-4337)</span>
            </span>
            <button
              onClick={() => handleCopy(smartAccountAddress)}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <p className="font-mono text-sm text-white font-bold truncate">{smartAccountAddress}</p>
        </div>

        {/* Primary Wallet Signer */}
        <div className="glass-card-mono p-3.5 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-1">
            <span className="flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-zinc-300" />
              <span>Primary Wallet Signer</span>
            </span>
          </div>
          <p className="font-mono text-sm text-zinc-300 font-medium truncate">{ownerAddress}</p>
        </div>

        {/* Gas Sponsorship */}
        <div className="glass-card-mono p-3.5 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-1">
            <span className="flex items-center gap-1.5">
              <Fuel className="w-4 h-4 text-white" />
              <span>Gas Sponsorship</span>
            </span>
            <span className="text-white text-[10px] font-bold font-mono px-1.5 py-0.5 bg-zinc-800 rounded">
              COVERED
            </span>
          </div>
          <p className="font-mono text-xs text-zinc-300">Gas sponsored by MatchForge Paymaster</p>
        </div>
      </div>

      {/* Accordion Specs */}
      <div className="mt-3 pt-2">
        <button
          onClick={() => setShowTechDrawer(!showTechDrawer)}
          className="flex items-center justify-between w-full text-xs font-mono text-zinc-400 hover:text-white transition-colors"
        >
          <span>Under the Hood: Account Abstraction Spec</span>
          {showTechDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <AnimatePresence>
          {showTechDrawer && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="mt-3 p-4 rounded-xl bg-zinc-950/90 border border-zinc-800 text-xs font-mono space-y-2 text-zinc-300">
                <div className="flex justify-between">
                  <span className="text-zinc-500">EntryPoint Standard:</span>
                  <span className="text-white font-bold">ERC-4337 v0.6 (0x5FF1...2789)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Factory Method:</span>
                  <span className="text-white">MatchForgeAccountFactory.createAccount()</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Key Isolation:</span>
                  <span className="text-zinc-200 font-bold">Primary EOA private key isolated from game server.</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
