import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Bell, Coffee, Zap } from 'lucide-react';

type Phase = 'work' | 'short-break' | 'long-break';

const PHASES: Record<Phase, { label: string; color: string; icon: React.ReactNode }> = {
  work: { label: 'Focus', color: '#ef4444', icon: <Zap size={12} /> },
  'short-break': { label: 'Break', color: '#22c55e', icon: <Coffee size={12} /> },
  'long-break': { label: 'Rest', color: '#6366f1', icon: <Bell size={12} /> },
};

export default function PomodoroWidget() {
  const [phase, setPhase] = useState<Phase>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const totalTime = phase === 'work' ? 25 * 60 : phase === 'short-break' ? 5 * 60 : 15 * 60;
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const progress = 1 - timeLeft / totalTime;

  const nextPhase = useCallback(() => {
    const nextSessions = phase === 'work' ? sessions + 1 : sessions;
    setSessions(nextSessions);
    if (phase === 'work') {
      setPhase(nextSessions % 4 === 0 ? 'long-break' : 'short-break');
    } else {
      setPhase('work');
    }
  }, [phase, sessions]);

  useEffect(() => {
    if (phase === 'work') setTimeLeft(25 * 60);
    else if (phase === 'short-break') setTimeLeft(5 * 60);
    else setTimeLeft(15 * 60);
    setIsRunning(false);
  }, [phase]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            nextPhase();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, nextPhase]);

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  const radius = 56;
  const circ = 2 * Math.PI * radius;
  const phaseInfo = PHASES[phase];

  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 select-none">
      {/* Phase selector */}
      <div className="flex gap-1">
        {(Object.keys(PHASES) as Phase[]).map((p) => (
          <button
            key={p}
            onClick={() => setPhase(p)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              phase === p ? 'bg-white/15 text-white' : 'text-white/35 hover:bg-white/8 hover:text-white/70'
            }`}
            style={{ color: phase === p ? PHASES[p].color : undefined }}
          >
            {PHASES[p].icon}
            {PHASES[p].label}
          </button>
        ))}
      </div>

      {/* Ring timer */}
      <div className="relative">
        <svg width="140" height="140" viewBox="0 0 140 140">
          {/* Background ring */}
          <circle
            cx="70" cy="70" r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="8"
          />
          {/* Progress ring */}
          <motion.circle
            cx="70" cy="70" r={radius}
            fill="none"
            stroke={phaseInfo.color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - progress)}
            transform="rotate(-90 70 70)"
            animate={{ strokeDashoffset: circ * (1 - progress) }}
            transition={{ duration: 0.5 }}
          />
        </svg>
        {/* Timer display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
          <span className="text-3xl font-bold font-display text-white/95 tabular-nums">
            {mins}:{secs}
          </span>
          <span className="text-xs font-medium" style={{ color: phaseInfo.color }}>
            {phaseInfo.label}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => { setTimeLeft(totalTime); setIsRunning(false); }}
          className="btn btn-ghost btn-icon"
        >
          <RotateCcw size={14} />
        </button>
        <motion.button
          onClick={() => setIsRunning((r) => !r)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold transition-all"
          style={{
            background: `linear-gradient(135deg, ${phaseInfo.color}, ${phaseInfo.color}99)`,
            boxShadow: `0 0 20px ${phaseInfo.color}55`,
          }}
        >
          <AnimatePresence mode="wait">
            {isRunning ? (
              <motion.div key="pause" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                <Pause size={18} />
              </motion.div>
            ) : (
              <motion.div key="play" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                <Play size={18} fill="white" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
        <div className="btn btn-ghost btn-icon text-xs font-bold text-white/40">
          {sessions}
        </div>
      </div>

      {/* Session dots */}
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`w-1.5 h-1.5 rounded-full transition-all ${
              i < (sessions % 4) ? 'bg-red-400' : 'bg-white/15'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
