'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Key, ShieldCheck, Zap, AlertTriangle, Lock } from 'lucide-react';
import { SessionPermission } from '@/types';

interface SessionLifecycleTimelineProps {
  session: SessionPermission | null;
}

export const SessionLifecycleTimeline: React.FC<SessionLifecycleTimelineProps> = ({ session }) => {
  const isAuthorized = !!session;
  const isActive = session && !session.revoked && session.status === 'ACTIVE';
  const isRevoked = session?.revoked || session?.status === 'REVOKED';

  const steps = [
    {
      title: '1. Ephemeral Key Issued',
      desc: 'Browser ECDSA Key Generated',
      icon: Key,
      completed: isAuthorized,
      active: isAuthorized && !isActive && !isRevoked,
    },
    {
      title: '2. Policy Bound',
      desc: `Match #${session?.matchId || 1042} Scope Registered`,
      icon: ShieldCheck,
      completed: isAuthorized,
      active: isActive,
    },
    {
      title: '3. Zero-Popup Moves',
      desc: session ? `${session.actionsUsed} / ${session.maxActions} UserOps` : '0 / 50 UserOps',
      icon: Zap,
      completed: isActive && session.actionsUsed > 0,
      active: isActive,
    },
    {
      title: '4. Sentinel Safeguard',
      desc: isRevoked ? 'SESSION REVOKED' : 'Auto-Revoke Monitor Active',
      icon: isRevoked ? AlertTriangle : Lock,
      completed: isRevoked,
      active: isRevoked,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full glass-panel-mono p-5 rounded-2xl border border-zinc-800 mb-6 shadow-2xl"
    >
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-4">
        <div className="flex items-center gap-2.5">
          <Key className="w-5 h-5 text-white" />
          <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
            Session Permission Lifecycle Machine
          </h3>
        </div>
        <span className="text-[11px] font-mono text-zinc-400">State Flow</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className={`p-3.5 rounded-xl border flex items-start gap-3 transition-all ${
              step.completed
                ? step.active && isRevoked
                  ? 'bg-red-950/40 border-red-800/80 text-red-300'
                  : 'bg-zinc-900/80 border-zinc-700 text-white shadow-mono-glow'
                : 'bg-zinc-950/60 border-zinc-900 text-zinc-600'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                step.completed
                  ? step.active && isRevoked
                    ? 'bg-red-900 border-red-700 text-red-200'
                    : 'bg-white border-white text-black'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-600'
              }`}
            >
              <step.icon className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="font-bold text-xs flex items-center gap-1">
                <span>{step.title}</span>
                {step.completed && <CheckCircle2 className="w-3 h-3 text-white" />}
              </div>
              <p className="text-[10px] text-zinc-400 mt-0.5">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
