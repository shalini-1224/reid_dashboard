import { useState, useEffect, useRef } from 'react';
import { feedItems, categoryColors } from '../data/mockData';
import { Radio } from 'lucide-react';

const TICKER_ITEMS = feedItems.map((item) => ({
  id: item.id,
  text: item.title,
  category: item.category,
  impact: item.impactScore,
  market: item.microMarket,
}));

export default function LiveTicker() {
  const [items] = useState([...TICKER_ITEMS, ...TICKER_ITEMS]); // doubled for seamless loop
  const trackRef = useRef(null);

  return (
    <div className="bg-slate-900 text-white h-8 flex items-center overflow-hidden border-b border-slate-800 relative">
      {/* Label */}
      <div className="flex-shrink-0 flex items-center gap-2 px-3 bg-blue-600 h-full z-10">
        <Radio size={11} className="text-white animate-pulse" />
        <span className="text-[10px] font-bold tracking-widest uppercase whitespace-nowrap">Live</span>
      </div>

      {/* Scrolling track */}
      <div className="flex-1 overflow-hidden relative">
        <div
          ref={trackRef}
          className="flex items-center gap-8 animate-ticker whitespace-nowrap"
          style={{ animationDuration: '60s' }}
        >
          {items.map((item, i) => {
            const color = categoryColors[item.category] || '#94a3b8';
            return (
              <span key={`${item.id}-${i}`} className="inline-flex items-center gap-2 text-[11px]">
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="text-slate-300 font-medium">{item.text}</span>
                {item.impact === 'High' && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded uppercase tracking-wide">
                    High Impact
                  </span>
                )}
                <span className="text-slate-600 mx-2">·</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
