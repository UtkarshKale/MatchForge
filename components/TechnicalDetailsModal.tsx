'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Cpu, Key, Lock, CheckCircle2 } from 'lucide-react';

interface TechnicalDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TechnicalDetailsModal: React.FC<TechnicalDetailsModalProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel-mono-glow z-10 w-full max-w-3xl rounded-2xl border border-zinc-700 p-6 max-h-[90vh] overflow-y-auto relative shadow-2xl"
          >
            {/* Close Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="absolute top-5 right-5 p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors border border-zinc-800"
            >
              <X className="w-5 h-5" />
            </motion.button>

            {/* Modal Header */}
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-800">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-mono text-white">MatchForge Protocol Specs</h2>
                <p className="text-xs text-zinc-400 font-mono">ERC-4337 Account Abstraction & Session Permission Model</p>
              </div>
            </div>

            {/* Content Specs */}
            <div className="space-y-4 text-xs font-mono">
              <div className="glass-card-mono p-4 rounded-xl space-y-1">
                <div className="flex items-center justify-between text-white font-bold">
                  <span className="flex items-center gap-2">
                    <Key className="w-4 h-4" /> 1. Primary EOA Signer vs. Session Key
                  </span>
                  <span className="text-zinc-400 font-normal">[Isolated Authority]</span>
                </div>
                <p className="text-zinc-300 leading-relaxed font-sans text-xs">
                  The player’s primary private key is NEVER exposed or transmitted to the game server. An ephemeral ECDSA key is generated client-side in volatile memory strictly for the active match session.
                </p>
              </div>

              <div className="glass-card-mono p-4 rounded-xl space-y-1">
                <div className="flex items-center justify-between text-white font-bold">
                  <span className="flex items-center gap-2">
                    <Shield className="w-4 h-4" /> 2. Smart Account (MatchForgeAccount.sol)
                  </span>
                  <span className="text-zinc-400 font-normal">[ERC-4337 Compatible]</span>
                </div>
                <p className="text-zinc-300 leading-relaxed font-sans text-xs">
                  The Smart Account contract enforces session policies directly on-chain (`executeWithSession`). It verifies match ID scope, target contract, allowed function selectors, action caps, and expiration timestamps.
                </p>
              </div>

              <div className="glass-card-mono p-4 rounded-xl space-y-1">
                <div className="flex items-center justify-between text-white font-bold">
                  <span className="flex items-center gap-2">
                    <Lock className="w-4 h-4" /> 3. Real-Time Security Sentinel
                  </span>
                  <span className="text-red-400 font-normal">[Deterministic Rules]</span>
                </div>
                <p className="text-zinc-300 leading-relaxed font-sans text-xs">
                  A deterministic security layer monitors action velocity, sequence, target contracts, and match IDs. Burst rate attacks (&gt;3 moves in 1.5s) trigger immediate on-chain session revocation (`revokeSession`).
                </p>
              </div>

              <div className="glass-card-mono p-4 rounded-xl space-y-1">
                <div className="flex items-center justify-between text-white font-bold">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> 4. Gas Sponsorship (Paymaster)
                  </span>
                  <span className="text-zinc-300 font-normal">[ERC-4337 Paymaster]</span>
                </div>
                <p className="text-zinc-300 leading-relaxed font-sans text-xs">
                  Transactions are sponsored by the MatchForge Paymaster via UserOperation `paymasterAndData`. The user does not pay gas for individual moves.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-zinc-800 text-center">
              <p className="text-[11px] text-zinc-500 font-mono">
                Built for Road to DevCon — IIITN × Bhaisaaab Edition
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
