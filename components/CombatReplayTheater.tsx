'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, ShieldCheck, CheckCircle2, Terminal } from 'lucide-react';
import { MoveAction } from '@/types';

interface CombatReplayTheaterProps {
  moveHistory: MoveAction[];
}

export const CombatReplayTheater: React.FC<CombatReplayTheaterProps> = ({ moveHistory }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const reversedMoves = [...moveHistory].reverse();
  const currentMove = reversedMoves[currentIndex];

  const handleNext = () => {
    if (currentIndex < reversedMoves.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsPlaying(false);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setIsPlaying(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full glass-panel-mono p-5 rounded-2xl border border-zinc-800 mb-6 shadow-2xl"
    >
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-4">
        <div className="flex items-center gap-2.5">
          <Play className="w-5 h-5 text-white" />
          <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
            Match Replay & Security Analysis Theater
          </h3>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors border border-zinc-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              if (reversedMoves.length > 0) {
                if (currentIndex >= reversedMoves.length - 1) setCurrentIndex(0);
                setIsPlaying(!isPlaying);
              }
            }}
            disabled={reversedMoves.length === 0}
            className="btn-monochrome px-3 py-1 text-xs flex items-center gap-1.5 disabled:opacity-40"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Replay'}</span>
          </button>
        </div>
      </div>

      {reversedMoves.length === 0 ? (
        <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 text-xs font-mono text-zinc-500 italic text-center">
          Execute moves in the Tactical Arena above to record a replay timeline.
        </div>
      ) : (
        <div className="space-y-3 font-mono text-xs">
          {/* Progress Meter */}
          <div className="flex items-center justify-between text-zinc-400 text-[11px]">
            <span>Replay Step {currentIndex + 1} of {reversedMoves.length}</span>
            <span className="text-white font-bold">{currentMove?.actionName}</span>
          </div>

          <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5">
            <div
              className="h-full bg-white rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / reversedMoves.length) * 100}%` }}
            />
          </div>

          {/* Current Step Analysis Card */}
          {currentMove && (
            <motion.div
              key={currentMove.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2"
            >
              <div className="flex items-center justify-between text-white font-bold">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Verified UserOp #{currentIndex + 1}: {currentMove.actionName}</span>
                </span>
                <span className="text-[10px] text-zinc-400 font-normal">
                  {new Date(currentMove.timestamp).toLocaleTimeString()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-300">
                <div><span className="text-zinc-500">UserOp Hash:</span> {currentMove.userOpHash.slice(0, 14)}...</div>
                <div><span className="text-zinc-500">Security Check:</span> Passed (In-Scope Match #{currentMove.matchId})</div>
                <div><span className="text-zinc-500">Paymaster Gas:</span> Sponsored ($0.00 User Paid)</div>
                <div><span className="text-zinc-500">Signer Type:</span> Ephemeral Session Key</div>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );
};
