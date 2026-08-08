import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Timer } from 'lucide-react';

interface CountdownWidgetProps {
  settings?: {
    targetDate?: number;
    eventName?: string;
  };
}

export default function CountdownWidget({ settings = {} }: CountdownWidgetProps) {
  const { eventName = 'New Year 2026', targetDate = new Date('2026-01-01').getTime() } = settings;
  const [diff, setDiff] = useState(0);

  useEffect(() => {
    const update = () => setDiff(Math.max(0, targetDate - Date.now()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  const units = [
    { label: 'Days', value: days },
    { label: 'Hours', value: hours },
    { label: 'Mins', value: mins },
    { label: 'Secs', value: secs },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <div className="flex items-center gap-2 text-white/50">
        <Timer size={14} />
        <span className="text-xs font-medium">{eventName}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 w-full">
        {units.map((u) => (
          <motion.div
            key={u.label}
            className="flex flex-col items-center gap-1 glass rounded-xl p-2"
          >
            <motion.span
              key={u.value}
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-2xl font-bold font-display text-white/95 tabular-nums"
            >
              {String(u.value).padStart(2, '0')}
            </motion.span>
            <span className="text-[9px] uppercase tracking-widest text-white/30 font-semibold">
              {u.label}
            </span>
          </motion.div>
        ))}
      </div>
      {diff === 0 && (
        <motion.p
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-sm font-bold text-emerald-400"
        >
          🎉 Time's up!
        </motion.p>
      )}
    </div>
  );
}
