'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, ShieldCheck, AlertOctagon, Zap, AlertTriangle, Bug, Lock, RefreshCw, Activity } from 'lucide-react';
import { SessionPermission, SecurityEvent } from '@/types';

interface SessionSecurityPanelProps {
  session: SessionPermission | null;
  securityEvents: SecurityEvent[];
  onRevokeSession: () => void;
  onSimulateBurstAttack: () => void;
  onSimulateCrossMatchAttack: () => void;
  onSimulateUnauthorizedSelector: () => void;
}

export const SessionSecurityPanel: React.FC<SessionSecurityPanelProps> = ({
  session,
  securityEvents,
  onRevokeSession,
  onSimulateBurstAttack,
  onSimulateCrossMatchAttack,
  onSimulateUnauthorizedSelector,
}) => {
  const isRevoked = session?.revoked || session?.status === 'REVOKED';
  const isActive = session && !isRevoked && session.status === 'ACTIVE';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="w-full glass-panel-mono p-6 rounded-2xl border border-zinc-800 shadow-2xl mb-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
              isRevoked
                ? 'bg-red-950/80 border-red-800 text-red-400'
                : 'bg-zinc-900 border-zinc-700 text-white shadow-mono-glow'
            }`}
          >
            {isRevoked ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-base font-bold font-mono text-white flex items-center gap-2">
              <span>Session Security Sentinel</span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isRevoked
                    ? 'bg-red-950/80 text-red-400 border border-red-800'
                    : isActive
                    ? 'bg-zinc-800 text-white border border-zinc-600'
                    : 'bg-zinc-900 text-zinc-500'
                }`}
              >
                {isRevoked ? '● REVOKED' : isActive ? '● ACTIVE & PROTECTED' : '● UNINITIALIZED'}
              </span>
            </h2>
            <p className="text-xs text-zinc-400 font-mono">Real-Time Threat Detection & Automated Session Revocation</p>
          </div>
        </div>

        {isActive && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onRevokeSession}
            className="px-4 py-2 rounded-xl bg-red-950/50 hover:bg-red-950/80 border border-red-800/80 text-red-300 text-xs font-mono font-bold flex items-center gap-2 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Emergency Revoke Session</span>
          </motion.button>
        )}
      </div>

      {/* Security Attack Simulator */}
      <div className="mt-5 p-4 rounded-xl bg-zinc-950/90 border border-zinc-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-white">
            <Bug className="w-4 h-4" />
            <span>Security Attack Simulator (Hackathon Controls)</span>
          </div>
          <span className="text-[10px] font-mono text-zinc-500">Trigger Anomaly Detection</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Burst Velocity Attack */}
          <motion.button
            whileHover={{ scale: isActive ? 1.02 : 1 }}
            whileTap={{ scale: isActive ? 0.98 : 1 }}
            onClick={onSimulateBurstAttack}
            disabled={!isActive}
            className="p-3 rounded-lg bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800 text-left disabled:opacity-40 transition-all group"
          >
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-white mb-1">
              <Zap className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>Simulate Burst Attack</span>
            </div>
            <p className="text-[11px] font-mono text-zinc-400 leading-tight">
              Executes 4 rapid moves in &lt;1.5s to trigger rate-limit auto-revocation.
            </p>
          </motion.button>

          {/* Cross-Match Attack */}
          <motion.button
            whileHover={{ scale: isActive ? 1.02 : 1 }}
            whileTap={{ scale: isActive ? 0.98 : 1 }}
            onClick={onSimulateCrossMatchAttack}
            disabled={!isActive}
            className="p-3 rounded-lg bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800 text-left disabled:opacity-40 transition-all group"
          >
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-zinc-300 mb-1">
              <AlertTriangle className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>Cross-Match Target Attack</span>
            </div>
            <p className="text-[11px] font-mono text-zinc-400 leading-tight">
              Sends move payload targeting Match #9999 instead of authorized Match #{session?.matchId || 1042}.
            </p>
          </motion.button>

          {/* Unauthorized Selector Attack */}
          <motion.button
            whileHover={{ scale: isActive ? 1.02 : 1 }}
            whileTap={{ scale: isActive ? 0.98 : 1 }}
            onClick={onSimulateUnauthorizedSelector}
            disabled={!isActive}
            className="p-3 rounded-lg bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800 text-left disabled:opacity-40 transition-all group"
          >
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-zinc-300 mb-1">
              <Lock className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>Unauthorized Function Selector</span>
            </div>
            <p className="text-[11px] font-mono text-zinc-400 leading-tight">
              Attempts calling `withdraw()` / unpermitted function selector.
            </p>
          </motion.button>
        </div>
      </div>

      {/* Security Audit Stream */}
      <div className="mt-5">
        <h4 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-white" />
          <span>Real-Time Security Audit Stream</span>
        </h4>

        <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
          {securityEvents.length === 0 ? (
            <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-500 italic">
              No security anomalies detected. Session operates within normal safety bounds.
            </div>
          ) : (
            <AnimatePresence>
              {securityEvents.map((evt) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={evt.id}
                  className="p-3 rounded-lg bg-red-950/30 border border-red-800/80 text-xs font-mono flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between text-red-300 font-bold">
                    <span className="flex items-center gap-1.5">
                      <AlertOctagon className="w-4 h-4" />
                      <span>{evt.type}</span>
                    </span>
                    <span className="text-[10px] text-zinc-400">{new Date(evt.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-zinc-200">{evt.description}</p>
                  <div className="text-[10px] text-red-400 font-bold mt-0.5">
                    Result: {evt.actionBlocked ? 'ACTION REJECTED & SESSION REVOKED' : 'WARNING ISSUED'}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </motion.div>
  );
};
