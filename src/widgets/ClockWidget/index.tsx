import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

interface ClockWidgetProps {
  settings?: {
    format?: '12h' | '24h';
    showSeconds?: boolean;
    showDate?: boolean;
    style?: 'digital' | 'minimal';
    timezone?: string;
  };
}

export default function ClockWidget({ settings = {} }: ClockWidgetProps) {
  const {
    format: fmt = '12h',
    showSeconds = true,
    showDate = true,
    style: displayStyle = 'digital',
  } = settings;

  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const hours = fmt === '24h'
    ? String(now.getHours()).padStart(2, '0')
    : String(now.getHours() % 12 || 12).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const period = now.getHours() >= 12 ? 'PM' : 'AM';

  return (
    <div className="flex flex-col items-center justify-center h-full gap-1 select-none">
      {displayStyle === 'digital' ? (
        <div className="flex items-end gap-1">
          <motion.span
            key={hours}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[5.5rem] font-bold font-display text-white/95 tabular-nums tracking-tight leading-none"
          >
            {hours}
          </motion.span>
          <span className="text-[5.5rem] font-bold text-white/40 leading-none tabular-nums pb-2 animate-pulse">:</span>
          <motion.span
            key={minutes}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[5.5rem] font-bold font-display text-white/95 tabular-nums tracking-tight leading-none"
          >
            {minutes}
          </motion.span>
          {showSeconds && (
            <>
              <span className="text-3xl font-bold text-white/25 leading-none tabular-nums pb-2.5 ml-1">:</span>
              <motion.span
                key={seconds}
                initial={{ opacity: 0, y: -2 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl font-bold font-display text-white/60 tabular-nums leading-none pb-1 w-[46px]"
              >
                {seconds}
              </motion.span>
            </>
          )}
          {fmt === '12h' && (
            <span className="text-2xl font-bold text-white/50 mb-2 ml-2">{period}</span>
          )}
        </div>
      ) : (
        <span className="text-4xl font-bold tracking-widest text-white/80 tabular-nums font-mono">
          {hours}:{minutes}
        </span>
      )}

      {showDate && (
        <p className="text-lg font-medium text-white/70 mt-3 tracking-wide select-none">
          {format(now, 'EEEE, MMMM d, yyyy')}
        </p>
      )}
    </div>
  );
}
