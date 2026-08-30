'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Lock, RefreshCw, ChevronRight, CheckCircle2, AlertTriangle, Key, Layers } from 'lucide-react';

interface LandingHeroProps {
  onEnterMatch: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({ onEnterMatch }) => {
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="relative py-12 px-4 lg:px-8 max-w-6xl mx-auto flex flex-col items-center text-center"
    >
      {/* Background Lighting Radial Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[300px] bg-white/5 blur-[120px] pointer-events-none rounded-full" />

      {/* Pill Badge */}
      <motion.div
        variants={itemVariants}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-700 text-zinc-200 text-xs font-mono mb-8 shadow-mono-glow"
      >
        <Zap className="w-3.5 h-3.5 text-white animate-bounce" />
        <span>ERC-4337 Smart Account + Ephemeral Session Permissions</span>
      </motion.div>

      {/* Main Title */}
      <motion.h1
        variants={itemVariants}
        className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight text-white font-mono max-w-4xl leading-tight"
      >
        PLAY ON-CHAIN <br />
        <span className="bg-gradient-to-r from-white via-zinc-300 to-zinc-500 bg-clip-text text-transparent">
          WITHOUT SIGNING EVERY MOVE.
        </span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        variants={itemVariants}
        className="mt-6 text-zinc-400 text-base md:text-lg max-w-2xl font-sans leading-relaxed"
      >
        MatchForge grants temporary, match-scoped permissions to your game client. Execute rapid moves with{' '}
        <strong className="text-white">zero wallet popups</strong> without ever exposing your primary wallet key.
      </motion.p>

      {/* CTA Button */}
      <motion.div variants={itemVariants} className="mt-10">
        <motion.button
          whileHover={{ scale: 1.04, boxShadow: '0 0 35px rgba(255, 255, 255, 0.35)' }}
          whileTap={{ scale: 0.96 }}
          onClick={onEnterMatch}
          className="btn-monochrome px-8 py-4 text-sm tracking-wider uppercase font-extrabold rounded-xl"
        >
          <span>Enter Match Arena</span>
          <ChevronRight className="w-5 h-5 ml-2" />
        </motion.button>
      </motion.div>

      {/* Feature Badges */}
      <motion.div
        variants={itemVariants}
        className="mt-14 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 w-full max-w-5xl"
      >
        {[
          { label: 'Match-Scoped', icon: Shield },
          { label: 'Contract-Scoped', icon: Lock },
          { label: 'Action-Scoped', icon: Key },
          { label: 'Time-Bounded', icon: Zap },
          { label: 'Rate-Bounded', icon: CheckCircle2 },
          { label: 'Revocable', icon: RefreshCw },
        ].map((item, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -3, borderColor: 'rgba(255, 255, 255, 0.4)' }}
            className="glass-card-mono p-3.5 rounded-xl flex flex-col items-center justify-center gap-1.5 text-center cursor-default"
          >
            <item.icon className="w-5 h-5 text-white" />
            <span className="text-xs font-mono font-bold text-zinc-300">{item.label}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Comparison Section */}
      <motion.div variants={itemVariants} className="mt-16 w-full max-w-4xl grid md:grid-cols-2 gap-6 text-left">
        {/* Legacy Flow */}
        <div className="glass-panel-mono p-6 rounded-2xl border border-zinc-800 relative">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-zinc-400" />
            <h3 className="text-base font-bold font-mono text-zinc-300">Standard Web3 Flow</h3>
          </div>
          <ul className="space-y-3 text-xs font-sans text-zinc-400">
            <li className="flex items-start gap-2">
              <span className="text-zinc-500 font-bold">✕</span>
              <span>Must sign a manual wallet prompt for every single move.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-zinc-500 font-bold">✕</span>
              <span>Wait 15s+ per block confirmation before next turn.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-zinc-500 font-bold">✕</span>
              <span>Or grant unconstrained session keys that expose wallet assets.</span>
            </li>
          </ul>
        </div>

        {/* MatchForge Flow */}
        <div className="glass-panel-mono-glow p-6 rounded-2xl relative">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-white" />
            <h3 className="text-base font-bold font-mono text-white">MatchForge Session Flow</h3>
          </div>
          <ul className="space-y-3 text-xs font-sans text-zinc-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" />
              <span>Single 1-click authorization per match session.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" />
              <span>Zero wallet popups: moves execute via scoped session UserOps.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" />
              <span>Strictly restricted: Cannot touch main wallet tokens or external contracts.</span>
            </li>
          </ul>
        </div>
      </motion.div>
    </motion.section>
  );
};
