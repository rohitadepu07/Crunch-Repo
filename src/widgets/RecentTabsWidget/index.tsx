import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, ExternalLink, X, Pin } from 'lucide-react';
import { getCurrentTabs, closeTab, focusTab, getRecentlyClosed } from '../../services/chromeTabs';
import type { TabInfo } from '../../types';

export default function RecentTabsWidget() {
  const [tabs, setTabs] = useState<TabInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showClosed, setShowClosed] = useState(false);

  const loadTabs = useCallback(async () => {
    setLoading(true);
    try {
      const t = await getCurrentTabs();
      setTabs(t.slice(0, 10));
    } catch {
      // Not in extension context
      setTabs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTabs(); }, [loadTabs]);

  return (
    <div className="flex flex-col h-full gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowClosed(false)}
            className={`text-xs px-2 py-0.5 rounded-lg font-medium transition-all ${!showClosed ? 'bg-white/12 text-white/90' : 'text-white/35 hover:text-white/60'}`}
          >
            Open ({tabs.length})
          </button>
          <button
            onClick={() => setShowClosed(true)}
            className={`text-xs px-2 py-0.5 rounded-lg font-medium transition-all ${showClosed ? 'bg-white/12 text-white/90' : 'text-white/35 hover:text-white/60'}`}
          >
            Closed
          </button>
        </div>
        <button onClick={loadTabs} className="text-white/25 hover:text-white/60 transition-colors">
          <RefreshCw size={12} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-0.5">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-8 rounded-lg" />
          ))
        ) : tabs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-white/25">
            <ExternalLink size={20} />
            <p className="text-xs">No tabs available</p>
            <p className="text-[10px] text-white/20">Extension context required</p>
          </div>
        ) : (
          tabs.map((tab, idx) => (
            <motion.div
              key={tab.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="group flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-white/8 transition-colors cursor-pointer"
              onClick={() => focusTab(tab.id)}
            >
              {tab.favicon ? (
                <img src={tab.favicon} alt="" className="w-4 h-4 rounded flex-shrink-0" />
              ) : (
                <div className="w-4 h-4 rounded bg-white/10 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white/75 truncate">{tab.title}</p>
              </div>
              {tab.active && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
              )}
              <button
                onClick={(e) => { e.stopPropagation(); closeTab(tab.id); loadTabs(); }}
                className="opacity-0 group-hover:opacity-100 text-white/25 hover:text-red-400 transition-all flex-shrink-0"
              >
                <X size={11} />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
