'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Code2, Terminal, CheckCircle2, Shield } from 'lucide-react';
import { MoveAction } from '@/types';

interface UserOpDecoderModalProps {
  move: MoveAction | null;
  isOpen: boolean;
  onClose: () => void;
}

export const UserOpDecoderModal: React.FC<UserOpDecoderModalProps> = ({ move, isOpen, onClose }) => {
  if (!isOpen || !move) return null;

  const mockUserOpJSON = {
    sender: move.player,
    nonce: "0x00",
    initCode: "0x",
    callData: `0x6e7e0e7a00000000000000000000000000000000000000000000000000000000000004120${move.actionType}`,
    callGasLimit: "0x0249f0",
    verificationGasLimit: "0x0186a0",
    preVerificationGas: "0x009c40",
    maxFeePerGas: "0x3b9aca00",
    maxPriorityFeePerGas: "0x3b9aca00",
    paymasterAndData: "0x322b23E5288097b58dd05F042308683C527873190000000000000000",
    signature: "0x9a8f7c6b5a4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a1c",
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.25 }}
          className="glass-panel-mono-glow z-10 w-full max-w-3xl rounded-2xl border border-zinc-700 p-6 max-h-[90vh] overflow-y-auto relative shadow-2xl"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors border border-zinc-800"
          >
            <X className="w-5 h-5" />
          </motion.button>

          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-800">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-mono text-white flex items-center gap-2">
                <span>ERC-4337 UserOperation Inspector</span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-zinc-800 text-white font-mono">
                  {move.actionName}
                </span>
              </h2>
              <p className="text-xs text-zinc-400 font-mono">Decoded UserOp Hash: {move.userOpHash}</p>
            </div>
          </div>

          {/* Decoded Argument Table */}
          <div className="mb-5 p-4 rounded-xl bg-zinc-950/90 border border-zinc-800 text-xs font-mono space-y-2">
            <div className="text-white font-bold mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-white" />
              <span>Decoded Action Payload</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-zinc-300">
              <div><span className="text-zinc-500">Match Target:</span> Match #{move.matchId}</div>
              <div><span className="text-zinc-500">Action Type:</span> {move.actionName} (Type {move.actionType})</div>
              <div><span className="text-zinc-500">Gas Paymaster:</span> MatchForge Sponsored</div>
              <div><span className="text-zinc-500">Signer Authority:</span> Ephemeral Session Key</div>
            </div>
          </div>

          {/* Raw JSON payload */}
          <div className="relative">
            <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-white" />
                <span>Raw UserOperation Object (Submitted to Bundler)</span>
              </span>
            </div>
            <pre className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-300 overflow-x-auto leading-relaxed">
              {JSON.stringify(mockUserOpJSON, null, 2)}
            </pre>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
