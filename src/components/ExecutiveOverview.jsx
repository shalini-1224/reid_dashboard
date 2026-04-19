import { useState, useEffect } from 'react';
import { TrendingUp, Building, Users, Zap, ArrowUpRight } from 'lucide-react';
import { impactConfig, signalConfig, insightTypeConfig, categoryColors } from '../data/mockData';
import { api } from '../services/api';

const heatLevelClasses = {
  high: 'bg-blue-600 text-white',
  medium: 'bg-blue-300 text-blue-900',
  low: 'bg-blue-100 text-blue-700',
};

function StatCard({ label, sublabel, value, icon: Icon, iconBg, iconColor, change, changeColor, onClick, loading }) {
  return (
    <div
      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg ${iconBg} flex items-center justify-center`}>
          <Icon size={18} className={iconColor} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-semibold ${changeColor}`}>
          <ArrowUpRight size={12} />
          {change}
        </div>
      </div>
      {loading ? (
        <div className="h-8 w-12 bg-slate-100 rounded animate-pulse mb-1" />
      ) : (
        <div className="text-3xl font-bold text-slate-800 mb-0.5 group-hover:text-blue-600 transition-colors">{value}</div>
      )}
      <div className="text-sm font-medium text-slate-600">{label}</div>
      <div className="text-xs text-slate-400">{sublabel}</div>
    </div>
  );
}

function InsightCardMini({ insight, onNavigate }) {
  const cfg = insightTypeConfig[insight.type];
  const sig = signalConfig[insight.investmentSignal];
  return (
    <div
      className={`rounded-xl border ${cfg.border} ${cfg.bg} overflow-hidden cursor-pointer hover:shadow-md transition-all duration-200 animate-fade-in-up`}
      onClick={() => onNavigate('timeline', { location: insight.microMarket })}
    >
      <div className={`h-1 ${cfg.strip}`} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{cfg.emoji} {insight.type}</span>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${sig.bg} ${sig.text} ${sig.border}`}>
            {insight.investmentSignal}
          </span>
        </div>
        <div className="text-base font-bold text-slate-800 mb-1">{insight.microMarket}</div>
        <p className="text-xs text-slate-500 line-clamp-2">{insight.summary}</p>
        <p className="text-[10px] text-blue-500 font-medium mt-2">Click to view events →</p>
      </div>
    </div>
  );
}

export default function ExecutiveOverview({
  timeRange = '7D',
  location = 'All Locations',
  category = 'All Activity',
  onNavigate,
  onSelectItem,
}) {
  const [stats, setStats] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [topInsights, setTopInsights] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingHeatmap, setLoadingHeatmap] = useState(true);
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [marketItems, setMarketItems] = useState([]);

  useEffect(() => {
    setLoadingStats(true);
    api.getStats({ timeRange, location, category }).then((res) => {
      setStats(res.data);
      setLoadingStats(false);
    });
  }, [timeRange, location, category]);

  useEffect(() => {
    setLoadingHeatmap(true);
    api.getHeatmap({ timeRange, location, category }).then((res) => {
      setHeatmap(res.data);
      setLoadingHeatmap(false);
    });
  }, [timeRange, location, category]);

  useEffect(() => {
    setLoadingInsights(true);
    api.getInsights({ type: 'All', location, timeRange, category }).then((res) => {
      setTopInsights(res.data.slice(0, 3));
      setLoadingInsights(false);
    });
  }, [timeRange, location, category]);

  useEffect(() => {
    if (selectedMarket && !heatmap.some((market) => market.name === selectedMarket)) {
      setSelectedMarket(null);
      setMarketItems([]);
    }
  }, [heatmap, selectedMarket]);

  useEffect(() => {
    if (!selectedMarket) {
      setMarketItems([]);
      return;
    }

    api
      .getItems({
        timeRange,
        location: selectedMarket,
        category,
        page: 1,
        pageSize: 50,
        sortBy: 'date',
      })
      .then((res) => setMarketItems(res.data));
  }, [selectedMarket, timeRange, category]);

  const statCards = stats ? [
    { label: 'New Developments', sublabel: timeRange === '7D' ? 'This week' : timeRange === '30D' ? 'This month' : 'This quarter', value: stats.newDevelopments, icon: TrendingUp, iconBg: 'bg-blue-50', iconColor: 'text-blue-600', change: stats.changes.newDevelopments, changeColor: 'text-emerald-600' },
    { label: 'Land Deals Tracked', sublabel: timeRange === '7D' ? 'This week' : timeRange === '30D' ? 'This month' : 'This quarter', value: stats.landDeals, icon: Building, iconBg: 'bg-amber-50', iconColor: 'text-amber-600', change: stats.changes.landDeals, changeColor: 'text-emerald-600' },
    { label: 'Active Developers', sublabel: 'Monitored', value: stats.activeDevelopers, icon: Users, iconBg: 'bg-indigo-50', iconColor: 'text-indigo-600', change: stats.changes.activeDevelopers, changeColor: 'text-slate-400' },
    { label: 'High Impact Events', sublabel: 'Requiring attention', value: stats.highImpactEvents, icon: Zap, iconBg: 'bg-red-50', iconColor: 'text-red-500', change: stats.changes.highImpactEvents, changeColor: 'text-red-500' },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Executive Overview</h1>
          <p className="text-sm text-slate-400 mt-0.5">Mumbai real estate intelligence · {timeRange} view</p>        </div>
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-medium text-emerald-600">Live · PropIQ Engine</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4">
        {loadingStats ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 animate-pulse" />
                <div className="w-12 h-4 bg-slate-100 rounded animate-pulse" />
              </div>
              <div className="h-8 w-16 bg-slate-100 rounded animate-pulse mb-1" />
              <div className="h-3 w-24 bg-slate-100 rounded animate-pulse" />
            </div>
          ))
        ) : (
          statCards.map((card) => (
            <StatCard key={card.label} {...card} loading={false} onClick={() => onNavigate && onNavigate('timeline')} />
          ))
        )}
      </div>

      {/* Activity Heatmap */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-700">Activity Heatmap</h2>
            <p className="text-xs text-slate-400 mt-0.5">Click a market to see its events</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            {['Low', 'Medium', 'High'].map((l, i) => (
              <span key={l} className="flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded ${['bg-blue-100', 'bg-blue-300', 'bg-blue-600'][i]} inline-block`} /> {l}
              </span>
            ))}
          </div>
        </div>

        {loadingHeatmap ? (
          <div className="grid grid-cols-3 gap-3">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="rounded-lg p-4 bg-slate-100 animate-pulse h-16" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {heatmap.map((market) => (
              <div
                key={market.name}
                className={`rounded-lg p-4 cursor-pointer transition-all duration-150 ${
                  selectedMarket === market.name ? 'ring-2 ring-offset-2 ring-blue-400 scale-[1.02]' : 'hover:opacity-90'
                } ${heatLevelClasses[market.level]}`}
                onClick={() => setSelectedMarket(selectedMarket === market.name ? null : market.name)}
              >
                <div className="font-bold text-base">{market.name}</div>
                <div className="text-sm opacity-80 mt-0.5">{market.count} events</div>
              </div>
            ))}
          </div>
        )}

        {selectedMarket && (
          <div className="mt-4 border-t border-slate-100 pt-4 animate-fade-in-up">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-600">📍 {selectedMarket} — {marketItems.length} tracked events</p>
              <button className="text-xs text-blue-600 font-medium hover:underline" onClick={() => onNavigate && onNavigate('timeline', { location: selectedMarket })}>
                View all in Feed →
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {marketItems.length === 0 ? (
                <p className="text-xs text-slate-400">No events for this market.</p>
              ) : (
                marketItems.map((item) => {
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
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Top Insights */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-700">Top AI Insights</h2>
          <button className="text-xs text-blue-600 font-medium hover:underline" onClick={() => onNavigate && onNavigate('insights')}>
            View all →
          </button>
        </div>
        {loadingInsights ? (
          <div className="grid grid-cols-3 gap-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 h-28 animate-pulse" />
            ))}
          </div>
        ) : topInsights.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
            <p className="text-sm text-slate-400">No insights match the selected filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {topInsights.map((insight) => (
              <InsightCardMini key={insight.id} insight={insight} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
