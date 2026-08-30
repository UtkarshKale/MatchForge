'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Key, Shield, Zap, Clock, Target, CheckCircle2, RefreshCw, Sliders } from 'lucide-react';
import { SessionPermission } from '@/types';

interface SessionConfiguratorProps {
  session: SessionPermission | null;
  matchId: number;
  onCreateSession: (maxActions: number, durationMinutes: number) => void;
  onRevokeSession: () => void;
}

export const SessionConfigurator: React.FC<SessionConfiguratorProps> = ({
  session,
  matchId,
  onCreateSession,
  onRevokeSession,
}) => {
  const [selectedMaxActions, setSelectedMaxActions] = useState<number>(50);
  const [selectedDuration, setSelectedDuration] = useState<number>(10);

  const isSessionActive = session && !session.revoked && session.status === 'ACTIVE';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="w-full glass-panel-mono p-5 rounded-2xl border border-zinc-800 mb-6 shadow-2xl"
    >
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold font-mono text-white flex items-center gap-2">
              <span>Match Session Permission</span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isSessionActive
                    ? 'bg-zinc-800 text-white border border-zinc-600 shadow-mono-glow'
                    : session?.revoked
                    ? 'bg-red-950/80 text-red-400 border border-red-800'
                    : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
                }`}
              >
                {isSessionActive ? '● ACTIVE' : session?.revoked ? '● REVOKED' : '● NOT AUTHORIZED'}
              </span>
            </h2>
            <p className="text-xs text-zinc-400 font-mono">
              Temporary match-scoped permission issued to game client
            </p>
          </div>
        </div>

        {/* Action Button */}
        {!isSessionActive ? (
          <motion.button
            whileHover={{ scale: 1.04, boxShadow: '0 0 25px rgba(255, 255, 255, 0.3)' }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onCreateSession(selectedMaxActions, selectedDuration)}
            className="btn-monochrome px-5 py-2.5 text-xs flex items-center gap-2"
          >
            <Zap className="w-4 h-4" />
            <span>Authorize Match Session</span>
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onRevokeSession}
            className="px-4 py-2 rounded-xl bg-red-950/40 hover:bg-red-950/70 border border-red-800/60 text-red-300 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Revoke Session</span>
          </motion.button>
        )}
      </div>

      {/* Pre-Authorization Customization Controls */}
      {!isSessionActive && (
        <div className="my-4 p-3 rounded-xl bg-zinc-950/90 border border-zinc-800 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 text-zinc-400">
            <Sliders className="w-4 h-4 text-white" />
            <span>Policy Customizer:</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Action Cap Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-zinc-500">Max Actions:</span>
              {[20, 50, 100].map((cap) => (
                <button
                  key={cap}
                  onClick={() => setSelectedMaxActions(cap)}
                  className={`px-2 py-0.5 rounded ${
                    selectedMaxActions === cap
                      ? 'bg-white text-black font-bold'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white'
                  }`}
                >
                  {cap}
                </button>
              ))}
            </div>

            {/* TTL Duration Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-zinc-500">Duration:</span>
              {[5, 10, 30].map((ttl) => (
                <button
                  key={ttl}
                  onClick={() => setSelectedDuration(ttl)}
                  className={`px-2 py-0.5 rounded ${
                    selectedDuration === ttl
                      ? 'bg-white text-black font-bold'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white'
                  }`}
                >
                  {ttl}m
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Scope Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        <div className="glass-card-mono p-3.5 rounded-xl">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 mb-1">
            <Target className="w-3.5 h-3.5 text-white" />
            <span>Match Scope</span>
          </div>
          <p className="font-mono text-sm font-bold text-white">#{matchId}</p>
        </div>

        <div className="glass-card-mono p-3.5 rounded-xl">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 mb-1">
            <Shield className="w-3.5 h-3.5 text-zinc-300" />
            <span>Target Contract</span>
          </div>
          <p className="font-mono text-xs font-bold text-zinc-200 truncate">
            {session ? `${session.targetContract.slice(0, 6)}...${session.targetContract.slice(-4)}` : 'MatchArena'}
          </p>
        </div>

        <div className="glass-card-mono p-3.5 rounded-xl">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 mb-1">
            <Zap className="w-3.5 h-3.5 text-white" />
            <span>Action Limit</span>
          </div>
          <p className="font-mono text-xs font-bold text-white">
            {session ? `${session.actionsUsed} / ${session.maxActions} Used` : `0 / ${selectedMaxActions} Max`}
          </p>
        </div>

        <div className="glass-card-mono p-3.5 rounded-xl">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 mb-1">
            <Clock className="w-3.5 h-3.5 text-zinc-300" />
            <span>Validity Window</span>
          </div>
          <p className="font-mono text-xs font-bold text-zinc-200">
            {session ? `${Math.max(0, Math.floor((session.validUntil - Math.floor(Date.now() / 1000)) / 60))} mins remaining` : `${selectedDuration} Minutes`}
          </p>
        </div>
      </div>

      <div className="mt-4 p-3 rounded-xl bg-zinc-950/90 border border-zinc-800 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-300">
          <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
          <span>
            Allowed Selectors:{' '}
            <strong className="text-white font-bold">performMove(uint256,uint8)</strong>
          </span>
        </div>
        <span className="text-zinc-500 hidden sm:inline">Spending Limit: 0 ETH</span>
      </div>
    </motion.div>
  );
};
