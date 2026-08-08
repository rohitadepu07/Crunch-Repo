import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw } from 'lucide-react';

interface Quote {
  text: string;
  author: string;
}

const QUOTES: Quote[] = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
  { text: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
  { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
  { text: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
  { text: "Whether you think you can or think you can't, you're right.", author: "Henry Ford" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { text: "An unexamined life is not worth living.", author: "Socrates" },
  { text: "Spread love everywhere you go.", author: "Mother Teresa" },
  { text: "When you reach the end of your rope, tie a knot in it and hang on.", author: "Franklin D. Roosevelt" },
  { text: "Always remember that you are absolutely unique. Just like everyone else.", author: "Margaret Mead" },
];

export default function QuoteWidget() {
  const getDailyQuote = () => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    return QUOTES[dayOfYear % QUOTES.length];
  };

  const [quote, setQuote] = useState<Quote>(getDailyQuote);
  const [key, setKey] = useState(0);

  const shuffle = () => {
    const random = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    setQuote(random);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex flex-col h-full gap-3 justify-center">
      <div className="text-3xl text-white/10 font-display leading-none select-none">"</div>
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="flex-1 flex flex-col justify-center gap-3"
        >
          <p className="text-sm leading-relaxed text-white/80 font-medium italic">
            {quote.text}
          </p>
          <p className="text-xs text-white/40 font-semibold">— {quote.author}</p>
        </motion.div>
      </AnimatePresence>
      <button
        onClick={shuffle}
        className="self-start flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors"
      >
        <RefreshCw size={11} />
        New quote
      </button>
    </div>
  );
}
