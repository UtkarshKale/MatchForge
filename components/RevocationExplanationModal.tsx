'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ShieldAlert, Lock, ArrowRight, X } from 'lucide-react';

interface RevocationExplanationModalProps {
  isOpen: boolean;
  reason: string;
  txHash?: string;
  onClose: () => void;
}

export const RevocationExplanationModal: React.FC<RevocationExplanationModalProps> = ({
  isOpen,
  reason,
  txHash,
  onClose,
}) => {
  if (!isOpen) return null;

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
          className="glass-panel-mono-glow z-10 w-full max-w-lg rounded-2xl border border-red-800/80 p-6 relative text-left shadow-2xl bg-zinc-950"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-zinc-800">
            <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-800 flex items-center justify-center text-red-400 shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-mono text-red-400 uppercase">
                SECURITY SENTINEL: SESSION REVOKED
              </h2>
              <p className="text-xs text-zinc-400 font-mono">On-Chain Protection Rule Triggered</p>
            </div>
          </div>

          <div className="space-y-4 font-mono text-xs">
            {/* Reason Box */}
            <div className="p-4 rounded-xl bg-red-950/30 border border-red-900/60 text-red-200">
              <p className="text-[11px] text-red-400 font-bold uppercase mb-1">Trigger Event</p>
              <p className="font-semibold leading-relaxed">{reason}</p>
            </div>

            {/* Why it was revoked */}
            <div className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-2 text-zinc-300">
              <p className="font-bold text-white flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-white" />
                <span>Why did this happen?</span>
              </p>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                In Web3 gaming, long-lived or unrestricted session keys allow modified game clients or bots to drain accounts.
                MatchForge session keys are bound to strict rate limits and scope rules. When impossible behavior or scope violation occurs,
                the Security Sentinel revokes the session key on-chain to protect your primary wallet assets.
              </p>
            </div>

            {txHash && (
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400 flex items-center justify-between">
                <span>On-Chain Revocation Tx:</span>
                <code className="text-white font-mono">{txHash.slice(0, 14)}...</code>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-white text-black font-mono font-bold hover:bg-zinc-200 transition-colors uppercase tracking-wider text-xs"
            >
              Understand & Dismiss
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
