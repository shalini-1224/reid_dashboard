import { useState, useEffect } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { categoryColors, impactConfig, signalConfig } from '../data/mockData';
import { api } from '../services/api';

const BASE_DATE = new Date('2024-03-18T12:00:00Z');
const ALL_LOCATIONS = 'All Locations';
const ALL_ACTIVITY = 'All Activity';

function timeAgo(ts) {
  const then = new Date(ts);
  const diffMs = Math.max(0, BASE_DATE - then);
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMins > 0) return `${diffMins}m ago`;
  return 'Just now';
}

function CategoryBadge({ category }) {
  const color = categoryColors[category] || '#94a3b8';
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold"
      style={{ backgroundColor: `${color}18`, color, border: `1px solid ${color}30` }}>
      {category}
    </span>
  );
}

function ImpactBadge({ score }) {
  const cfg = impactConfig[score];
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>{score}</span>;
}

function SignalBadge({ signal }) {
  const cfg = signalConfig[signal];
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>{signal}</span>;
}

function FeedCard({ item, onSelect, isNew }) {
  const borderColor = categoryColors[item.category] || '#94a3b8';
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer group ${isNew ? 'animate-fade-in-up ring-1 ring-blue-200' : ''}`}
      style={{ borderLeft: `4px solid ${borderColor}` }}
      onClick={() => onSelect(item)}
    >
      <div className="p-4">
        {isNew && (
          <div className="flex items-center gap-1.5 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wide">New</span>
          </div>
        )}
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="text-sm font-semibold text-slate-800 leading-snug group-hover:text-blue-600 transition-colors">{item.title}</h3>
          <span className="text-[10px] text-slate-400 whitespace-nowrap mt-0.5 font-medium">{timeAgo(item.publicationTs)}</span>
        </div>
        <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">{item.summary}</p>
        <div className="flex items-center gap-2 flex-wrap">
          <CategoryBadge category={item.category} />
          <ImpactBadge score={item.impactScore} />
          <SignalBadge signal={item.investmentSignal} />
          {item.microMarket && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500">
              📍 {item.microMarket}
            </span>
          )}
          <span className="text-[10px] text-slate-400 ml-auto">{item.sourceName}</span>
        </div>
      </div>
    </div>
  );
}

export default function TimelineFeed({ timeRange = '7D', location, category, onSelectItem, liveItems = [] }) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('date');

  const fetchItems = async (p = 1, append = false) => {
    if (p === 1) setLoading(true); else setLoadingMore(true);
    try {
      const res = await api.getItems({ timeRange, location, category, page: p, pageSize: 8, sortBy });
      setItems((prev) => append ? [...prev, ...res.data] : res.data);
      setMeta(res.meta);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchItems(1, false);
  }, [timeRange, location, category, sortBy]);

  const loadMore = async () => {
    const nextPage = page + 1;
    setPage(nextPage);
    await fetchItems(nextPage, true);
  };

  const filteredLiveItems = liveItems.filter((item) => {
    const locationMatch = location === ALL_LOCATIONS || item.microMarket === location;
    const categoryMatch = category === ALL_ACTIVITY || item.category === category;
    return locationMatch && categoryMatch;
  });

  // Prepend live items that match current filters
  const allItems = [
    ...filteredLiveItems,
    ...items.filter((i) => !filteredLiveItems.find((l) => l.id === i.id)),
  ];
  const highCount = allItems.filter((i) => i.impactScore === 'High').length;
  const oppCount = allItems.filter((i) => i.investmentSignal === 'Opportunity').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Market Activity Feed</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {meta ? `${meta.total} events` : '—'} · {highCount} high impact · {oppCount} opportunities · Mumbai only
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {['date', 'impact'].map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${sortBy === s ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {s === 'date' ? 'Latest' : 'Impact'}
              </button>
            ))}
          </div>
          <button onClick={() => fetchItems(1, false)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors" title="Refresh">
            <RefreshCw size={14} className="text-slate-400" />
          </button>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-slate-400 font-medium">Live</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse">
              <div className="flex justify-between mb-2">
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-12" />
              </div>
              <div className="h-3 bg-slate-100 rounded w-full mb-1" />
              <div className="h-3 bg-slate-100 rounded w-2/3 mb-3" />
              <div className="flex gap-2">
                <div className="h-5 bg-slate-100 rounded w-20" />
                <div className="h-5 bg-slate-100 rounded w-14" />
                <div className="h-5 bg-slate-100 rounded w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : allItems.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-400 text-sm font-medium">No data for the selected filters.</p>
          <p className="text-slate-300 text-xs mt-1">Try changing the time range or clearing filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {allItems.map((item) => (
            <FeedCard
              key={item.id}
              item={item}
              onSelect={onSelectItem}
              isNew={filteredLiveItems.some((l) => l.id === item.id)}
            />
          ))}
        </div>
      )}

      {meta?.hasMore && !loading && (
        <div className="text-center pt-2">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="inline-flex items-center gap-2 px-5 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-50 hover:border-slate-300 transition-all duration-150 disabled:opacity-50"
          >
            {loadingMore ? <Loader2 size={14} className="animate-spin" /> : null}
            {loadingMore ? 'Loading...' : `Load more (${meta.total - items.length} remaining)`}
          </button>
        </div>
      )}
    </div>
  );
}
