import { useState, useEffect } from 'react';
import { insightTypeConfig, signalConfig, categoryColors, impactConfig } from '../data/mockData';
import { api } from '../services/api';

function timeAgo(ts) {
  const now = new Date('2024-03-18T12:00:00Z');
  const then = new Date(ts);
  const diffHours = Math.floor((now - then) / 3600000);
  if (diffHours < 1) return 'Just now';
  if (diffHours === 1) return '1 hour ago';
  return `${diffHours} hours ago`;
}

function InsightCard({ insight, relatedItems = [], onNavigate, onSelectItem }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = insightTypeConfig[insight.type];
  const sig = signalConfig[insight.investmentSignal];

  return (
    <div className={`bg-white rounded-xl border ${cfg.border} shadow-sm overflow-hidden transition-shadow duration-200 ${expanded ? 'shadow-md' : 'hover:shadow-md'}`}>
      <div className={`h-1.5 ${cfg.strip}`} />
      <div className="p-5">
        {/* Type badge + signal */}
        <div className="flex items-center justify-between mb-3">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}30` }}
          >
            <span>{cfg.emoji}</span>
            {insight.type}
          </span>
          <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${sig.bg} ${sig.text} ${sig.border}`}>
            {insight.investmentSignal}
          </span>
        </div>

        <h3 className="text-xl font-bold text-slate-800 mb-2">{insight.microMarket}</h3>
        <p className="text-sm text-slate-500 leading-relaxed mb-4">{insight.summary}</p>

        {/* Expanded: related events */}
        {expanded && relatedItems.length > 0 && (
          <div className="mb-4 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
              Supporting Events ({relatedItems.length})
            </p>
            <div className="space-y-2">
              {relatedItems.map((item) => {
                const color = categoryColors[item.category] || '#94a3b8';
                const imp = impactConfig[item.impactScore];
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 bg-slate-50 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-100 transition-colors"
                    style={{ borderLeft: `3px solid ${color}` }}
                    onClick={() => onSelectItem && onSelectItem(item)}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-700 truncate">{item.title}</p>
                      <p className="text-[10px] text-slate-400">{item.sourceName}</p>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${imp.bg} ${imp.text} ${imp.border}`}>
                      {item.impactScore}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <span className="text-xs text-slate-400">Generated {timeAgo(insight.generatedAt)}</span>
          <div className="flex items-center gap-3">
            <button
              className="text-xs font-medium text-slate-500 hover:text-slate-700"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? 'Hide events' : `View events (${relatedItems.length})`}
            </button>
            <button
              className="text-xs font-medium text-blue-600 hover:underline"
              onClick={() => onNavigate && onNavigate('timeline', { location: insight.microMarket })}
            >
              Open in Feed -&gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InsightCards({
  timeRange = '7D',
  location = 'All Locations',
  category = 'All Activity',
  onNavigate,
  onSelectItem,
}) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [filteredInsights, setFilteredInsights] = useState([]);
  const [itemsByMarket, setItemsByMarket] = useState({});
  const [loadingInsights, setLoadingInsights] = useState(true);
  const types = ['All', ...Object.keys(insightTypeConfig)];

  useEffect(() => {
    let isMounted = true;
    setLoadingInsights(true);

    api
      .getInsights({ type: activeFilter, location, timeRange, category })
      .then((res) => {
        if (!isMounted) return;
        setFilteredInsights(res.data);
        setLoadingInsights(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeFilter, location, timeRange, category]);

  useEffect(() => {
    let isMounted = true;

    api
      .getItems({
        timeRange,
        location,
        category,
        page: 1,
        pageSize: 200,
        sortBy: 'date',
      })
      .then((res) => {
        if (!isMounted) return;
        const grouped = res.data.reduce((acc, item) => {
          if (!acc[item.microMarket]) acc[item.microMarket] = [];
          acc[item.microMarket].push(item);
          return acc;
        }, {});
        setItemsByMarket(grouped);
      });

    return () => {
      isMounted = false;
    };
  }, [timeRange, location, category]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">AI Insights</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Synthesized investment intelligence · refreshed every 6 hours
          </p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          <span className="text-xs font-medium text-blue-600">{filteredInsights.length} active insights</span>
        </div>
      </div>

      {/* Type filter pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {types.map((type) => {
          const cfg = type !== 'All' ? insightTypeConfig[type] : null;
          const isActive = activeFilter === type;
          return (
            <button
              key={type}
              onClick={() => setActiveFilter(type)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
              }`}
            >
              {cfg && <span>{cfg.emoji}</span>}
              {type}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {loadingInsights ? (
        <div className="grid grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 h-48 animate-pulse" />
          ))}
        </div>
      ) : filteredInsights.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-400 text-sm">No insights for this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {filteredInsights.map((insight) => (
            <InsightCard
              key={insight.id}
              insight={insight}
              relatedItems={itemsByMarket[insight.microMarket] || []}
              onNavigate={onNavigate}
              onSelectItem={onSelectItem}
            />
          ))}
        </div>
      )}
    </div>
  );
}
