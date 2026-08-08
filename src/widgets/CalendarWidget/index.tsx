import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameDay, isToday, startOfWeek, endOfWeek, addMonths, subMonths
} from 'date-fns';

export default function CalendarWidget() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const weekDays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  return (
    <div className="flex flex-col h-full gap-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-1 rounded-lg hover:bg-white/10 text-white/40 hover:text-white/80 transition-colors"
        >
          <ChevronLeft size={14} />
        </button>
        <p className="text-sm font-semibold text-white/80">
          {format(currentMonth, 'MMMM yyyy')}
        </p>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-1 rounded-lg hover:bg-white/10 text-white/40 hover:text-white/80 transition-colors"
        >
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-0.5">
        {weekDays.map((d) => (
          <div key={d} className="text-center text-[10px] font-semibold text-white/25 py-0.5">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-0.5 flex-1">
        {days.map((day) => {
          const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
          const isTodayDay = isToday(day);
          const isSelected = isSameDay(day, selectedDate);

          return (
            <motion.button
              key={day.toISOString()}
              onClick={() => setSelectedDate(day)}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              className={`cal-day relative text-[11px] mx-auto font-medium transition-all ${
                !isCurrentMonth ? 'opacity-20' : ''
              } ${isTodayDay ? 'today' : ''} ${
                isSelected && !isTodayDay ? 'bg-white/15 text-white' : ''
              }`}
            >
              {format(day, 'd')}
            </motion.button>
          );
        })}
      </div>

      {/* Selected date display */}
      <div className="pt-2 border-t border-white/8">
        <p className="text-xs text-white/40 text-center">
          {format(selectedDate, 'EEEE, MMMM d')}
        </p>
      </div>
    </div>
  );
}
