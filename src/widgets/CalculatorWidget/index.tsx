import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Delete } from 'lucide-react';

const BUTTONS = [
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '−'],
  ['0', '.', '=', '+'],
  ['C', '±', '%', '⌫'],
];

export default function CalculatorWidget() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [prev, setPrev] = useState('');
  const [operator, setOperator] = useState('');
  const [newNum, setNewNum] = useState(false);

  const handleBtn = (val: string) => {
    if (val === 'C') {
      setDisplay('0');
      setExpression('');
      setPrev('');
      setOperator('');
      setNewNum(false);
      return;
    }
    if (val === '⌫') {
      setDisplay((d) => (d.length > 1 ? d.slice(0, -1) : '0'));
      return;
    }
    if (val === '±') {
      setDisplay((d) => String(-parseFloat(d)));
      return;
    }
    if (val === '%') {
      setDisplay((d) => String(parseFloat(d) / 100));
      return;
    }
    if (['+', '−', '×', '÷'].includes(val)) {
      setPrev(display);
      setOperator(val);
      setNewNum(true);
      setExpression(`${display} ${val}`);
      return;
    }
    if (val === '=') {
      if (!operator || !prev) return;
      const a = parseFloat(prev);
      const b = parseFloat(display);
      let result = 0;
      if (operator === '+') result = a + b;
      if (operator === '−') result = a - b;
      if (operator === '×') result = a * b;
      if (operator === '÷') result = b !== 0 ? a / b : 0;
      const r = parseFloat(result.toPrecision(10)).toString();
      setDisplay(r);
      setExpression(`${prev} ${operator} ${display} =`);
      setPrev('');
      setOperator('');
      setNewNum(true);
      return;
    }
    if (val === '.') {
      if (display.includes('.') && !newNum) return;
      setDisplay(newNum ? '0.' : display + '.');
      setNewNum(false);
      return;
    }
    if (newNum) {
      setDisplay(val);
      setNewNum(false);
    } else {
      setDisplay((d) => (d === '0' ? val : d + val).slice(0, 12));
    }
  };

  const buttonStyle = (val: string) => {
    if (['+', '−', '×', '÷', '='].includes(val)) return 'bg-violet-500/30 hover:bg-violet-500/50 text-violet-300';
    if (['C', '±', '%', '⌫'].includes(val)) return 'bg-white/8 hover:bg-white/15 text-white/60';
    return 'bg-white/5 hover:bg-white/12 text-white/90';
  };

  return (
    <div className="flex flex-col h-full gap-2">
      {/* Display */}
      <div className="flex-1 flex flex-col justify-end items-end p-3 glass rounded-xl min-h-0">
        <p className="text-xs text-white/30 truncate w-full text-right h-4">{expression || ' '}</p>
        <motion.p
          key={display}
          initial={{ y: -4, opacity: 0.7 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-3xl font-bold font-display text-white/95 tabular-nums truncate w-full text-right"
          style={{ fontSize: display.length > 8 ? 20 : 30 }}
        >
          {display}
        </motion.p>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-4 gap-1.5">
        {BUTTONS.flat().map((btn) => (
          <motion.button
            key={btn}
            onClick={() => handleBtn(btn)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            className={`h-10 rounded-xl text-sm font-semibold transition-all ${buttonStyle(btn)}`}
          >
            {btn}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
