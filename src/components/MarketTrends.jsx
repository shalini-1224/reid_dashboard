import { useState, useEffect } from 'react';
import {
  LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
} from 'recharts';
import { TrendingUp, TrendingDown, Flame, X } from 'lucide-react';
import { categoryColors, impactConfig } from '../data/mockData';
import { api } from '../services/api';

function SparklineTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-sm">
        <p className="text-[10px] font-semibold text-slate-700">₹{payload[0].value.toLocaleString()}/sqft</p>
      </div>
    );
  }
  return null;
}

function MarketCard({ market, isSelected, onClick }) {
  const isPositive = market.priceChange >= 0;
  const sdRatio = market.supplyDemandRatio;
  const sdLabel = sdRatio < 0.8 ? 'Undersupplied' : sdRatio > 1.2 ? 'Oversupplied' : 'Balanced';
  const sdColor = sdRatio < 0.8
    ? 'text-red-500 bg-red-50 border-red-100'
    : sdRatio > 1.2
    ? 'text-amber-600 bg-amber-50 border-amber-100'
    : 'text-emerald-600 bg-emerald-50 border-emerald-100';
  const lineColor = isPositive ? '#10B981' : '#EF4444';
  const latestPrice = market.trend[market.trend.length - 1].price;

  return (
    <div
      className={`bg-white rounded-xl border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer ${
        isSelected ? 'border-blue-400 ring-2 ring-blue-200' : 'border-slate-200'
      }`}
      onClick={onClick}
    >
      <div className="px-5 pt-4 pb-3 border-b border-slate-100">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-800">{market.name}</h3>
              {market.hotZone && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-500 border border-red-100">
                  <Flame size={9} /> Hot Zone
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{market.activityCount} events · click to drill down</p>
          </div>
          <div className={`flex items-center gap-1 text-sm font-bold ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
            {isPositive ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
            {isPositive ? '+' : ''}{market.priceChange}%
          </div>
        </div>
      </div>

      <div className="px-5 py-4">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-3 flex-1">
            <div>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide mb-0.5">Avg. Price</p>
              <p className="text-lg font-bold text-slate-800">
                ₹{latestPrice.toLocaleString()}
                <span className="text-xs font-normal text-slate-400 ml-1">/sqft</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide mb-1">Supply / Demand</p>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${sdColor}`}>{sdLabel}</span>
                <span className="text-xs text-slate-500 font-medium">{sdRatio}x</span>
              </div>
            </div>
          </div>

          <div className="w-28">
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide mb-1 text-right">6-Month Trend</p>
            <ResponsiveContainer width="100%" height={60}>
              <LineChart data={market.trend} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                <Line type="monotone" dataKey="price" stroke={lineColor} strokeWidth={2} dot={false} activeDot={{ r: 3, fill: lineColor }} />
                <Tooltip content={<SparklineTooltip />} />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex justify-between text-[9px] text-slate-300 mt-0.5">
              <span>{market.trend[0].month}</span>
              <span>{market.trend[market.trend.length - 1].month}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DrillDown({ market, relatedItems, onClose, onNavigate }) {
  const isPositive = market.priceChange >= 0;
  const lineColor = isPositive ? '#10B981' : '#EF4444';

  return (
    <div className="bg-white rounded-xl border border-blue-200 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-50">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-bold text-slate-800">{market.name} - Deep Dive</h2>
          {market.hotZone && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-500 border border-red-100">
              <Flame size={9} /> Hot Zone
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            className="text-xs font-medium text-blue-600 hover:underline"
            onClick={() => onNavigate && onNavigate('timeline', { location: market.name })}
          >
            View all in Feed -&gt;
          </button>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
          >
            <X size={13} className="text-slate-500" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Full price chart */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Price Trend (6 Months)</p>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={market.trend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`grad-${market.name}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={lineColor} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={lineColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }}
                formatter={(v) => [`₹${v.toLocaleString()}/sqft`, 'Price']}
              />
              <Area type="monotone" dataKey="price" stroke={lineColor} strokeWidth={2} fill={`url(#grad-${market.name})`} dot={{ r: 3, fill: lineColor }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            ['YoY Change', `${isPositive ? '+' : ''}${market.priceChange}%`, isPositive ? 'text-emerald-600' : 'text-red-500'],
            ['Activity Events', market.activityCount, 'text-slate-800'],
            ['Supply/Demand', `${market.supplyDemandRatio}x`, 'text-slate-800'],
          ].map(([label, val, color]) => (
            <div key={label} className="bg-slate-50 rounded-lg px-4 py-3 text-center">
              <div className={`text-lg font-bold ${color}`}>{val}</div>
              <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Related events */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Contributing Events ({relatedItems.length})
          </p>
          {relatedItems.length === 0 ? (
            <p className="text-xs text-slate-400">No events linked to this market.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {relatedItems.map((item) => {
                const color = categoryColors[item.category] || '#94a3b8';
                const imp = impactConfig[item.impactScore];
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 bg-slate-50 rounded-lg px-3 py-2"
                    style={{ borderLeft: `3px solid ${color}` }}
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
          )}
        </div>
      </div>
    </div>
  );
}

export default function MarketTrends({
  timeRange = '7D',
  location = 'All Locations',
  category = 'All Activity',
  onNavigate,
}) {
  const [trends, setTrends] = useState([]);
  const [allItems, setAllItems] = useState([]);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      api.getTrends({ location, timeRange, category }),
      api.getItems({ timeRange, location, category, page: 1, pageSize: 200, sortBy: 'date' }),
    ]).then(([trendsRes, itemsRes]) => {
      if (!isMounted) return;
      setTrends(trendsRes.data);
      setAllItems(itemsRes.data);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [timeRange, location, category]);

  useEffect(() => {
    if (selectedMarket && !trends.some((m) => m.name === selectedMarket)) {
      setSelectedMarket(null);
    }
  }, [selectedMarket, trends]);

  const hotZones = trends.filter((m) => m.hotZone);
  const avgChange = trends.length > 0
    ? trends.reduce((sum, market) => sum + market.priceChange, 0) / trends.length
    : 0;

  const selected = selectedMarket ? trends.find((market) => market.name === selectedMarket) : null;
  const selectedRelatedItems = selected
    ? allItems.filter((item) => item.microMarket === selected.name)
    : [];

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Market Trends</h1>
          <p className="text-sm text-slate-400 mt-0.5">Price movements, supply-demand dynamics, and hot zones</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-center">
            <div className="text-base font-bold text-emerald-600">+{avgChange.toFixed(1)}%</div>
            <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Avg YoY</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-center">
            <div className="text-base font-bold text-red-500">{hotZones.length}</div>
            <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Hot Zones</div>
          </div>
        </div>
      </div>

      {hotZones.length > 0 && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 flex items-center gap-3">
          <Flame size={16} className="text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700">
            <span className="font-semibold">Hot Zones detected:</span>{' '}
            {hotZones.map((m) => (
              <button
                key={m.name}
                className="underline font-semibold mr-2 hover:text-red-900"
                onClick={() => setSelectedMarket(m.name)}
              >
                {m.name}
              </button>
            ))}
            - 3+ high-impact events in the selected period.
          </p>
        </div>
      )}

      {/* Drill-down panel */}
      {selected && (
        <DrillDown
          market={selected}
          relatedItems={selectedRelatedItems}
          onClose={() => setSelectedMarket(null)}
          onNavigate={onNavigate}
        />
      )}

      {/* Market Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 h-44 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {trends.map((market) => (
            <MarketCard
              key={market.name}
              market={market}
              isSelected={selectedMarket === market.name}
              onClick={() => setSelectedMarket(selectedMarket === market.name ? null : market.name)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
