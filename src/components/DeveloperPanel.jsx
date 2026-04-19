import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp, Users } from 'lucide-react';
import { categoryColors } from '../data/mockData';
import { api } from '../services/api';

const CORE_CATEGORIES = ['Land Deal', 'Project Launch', 'Developer Move'];

function TrendIcon({ trend }) {
  if (trend === 'up') return <TrendingUp size={14} className="text-emerald-500" />;
  if (trend === 'down') return <TrendingDown size={14} className="text-red-400" />;
  return <Minus size={14} className="text-slate-400" />;
}

function DeveloperRow({ dev, relatedItems, isExpanded, onToggle, onNavigate }) {
  const scaledEvents = dev.eventsCount;
  const scaledInvestment = dev.totalInvestment;

  return (
    <>
      <tr
        className={`border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors ${isExpanded ? 'bg-blue-50/40' : ''} ${dev.isOwn ? 'bg-blue-50/20' : ''}`}
        onClick={onToggle}
      >
        <td className="px-4 py-3.5">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${dev.isOwn ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700'}`}>
              {dev.name[0]}
            </div>
            <div>
              <span className="text-sm font-semibold text-slate-800">{dev.name}</span>
              {dev.isOwn && (
                <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded uppercase tracking-wide">You</span>
              )}
            </div>
          </div>
        </td>
        <td className="px-4 py-3.5 text-center">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            {scaledEvents}
          </span>
        </td>
        <td className="px-4 py-3.5 text-sm text-slate-600 text-center">{dev.landAcquired} ac</td>
        <td className="px-4 py-3.5 text-sm text-slate-600 text-center">{dev.projectsLaunched}</td>
        <td className="px-4 py-3.5 text-sm font-semibold text-slate-700 text-center">
          ₹{scaledInvestment.toLocaleString()} Cr
        </td>
        <td className="px-4 py-3.5">
          <div className="flex flex-wrap gap-1">
            {dev.activeMarkets.length > 0 ? dev.activeMarkets.map((m) => (
              <button
                key={m}
                className="text-[10px] font-medium px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded hover:bg-blue-100 hover:text-blue-600 transition-colors"
                onClick={(e) => { e.stopPropagation(); onNavigate && onNavigate('timeline', { location: m }); }}
              >
                {m}
              </button>
            )) : <span className="text-xs text-slate-300">-</span>}
          </div>
        </td>
        <td className="px-4 py-3.5">
          <div className="flex items-center justify-between">
            <TrendIcon trend={dev.trend} />
            <span className="text-slate-300 ml-2">
              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </span>
          </div>
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-blue-50/30">
          <td colSpan={7} className="px-6 py-4">
            <div className="flex items-start gap-8">
              <div className="flex-1">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                  Event Breakdown by Category
                </p>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart
                    data={dev.eventBreakdown}
                    layout="vertical"
                    margin={{ top: 0, right: 20, left: 0, bottom: 0 }}
                  >
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="category"
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                      width={120}
                    />
                    <Tooltip
                      contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }}
                      cursor={{ fill: '#f1f5f9' }}
                    />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={16}>
                      {dev.eventBreakdown.map((entry) => (
                        <Cell key={entry.category} fill={categoryColors[entry.category] || '#94a3b8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="w-48 space-y-3">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Summary</p>
                <div className="space-y-2">
                  {[
                    ['Total Events', scaledEvents],
                    ['Land Acquired', `${dev.landAcquired} acres`],
                    ['Projects Launched', dev.projectsLaunched],
                    ['Total Investment', `₹${scaledInvestment.toLocaleString()} Cr`],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between text-xs">
                      <span className="text-slate-500">{label}</span>
                      <span className="font-semibold text-slate-700">{val}</span>
                    </div>
                  ))}
                  <div className="pt-1 border-t border-slate-200">
                    <span className="text-slate-500 text-xs">Active Markets</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {dev.activeMarkets.length > 0 ? dev.activeMarkets.map((m) => (
                        <button
                          key={m}
                          className="text-[10px] font-medium px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors"
                          onClick={() => onNavigate && onNavigate('timeline', { location: m })}
                        >
                          {m}
                        </button>
                      )) : <span className="text-xs text-slate-300">No markets in current filter.</span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Related news items */}
            <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Recent News</p>
              <div className="space-y-1.5">
                {relatedItems.slice(0, 3).map((item) => {
                  const color = categoryColors[item.category] || '#94a3b8';
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 text-xs text-slate-600 bg-white rounded-lg px-3 py-2 border border-slate-100 cursor-pointer hover:border-blue-200 transition-colors"
                      style={{ borderLeft: `3px solid ${color}` }}
                    >
                      <span className="flex-1 truncate font-medium">{item.title}</span>
                      <span className="text-slate-400 flex-shrink-0">{item.sourceName}</span>
                    </div>
                  );
                })}
                {relatedItems.length === 0 && (
                  <p className="text-xs text-slate-400">No direct news items linked to this developer.</p>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function DeveloperPanel({
  timeRange = '7D',
  location = 'All Locations',
  category = 'All Activity',
  onNavigate,
}) {
  const [developers, setDevelopers] = useState([]);
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDev, setExpandedDev] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      api.getDevelopers({ timeRange, location, category }),
      api.getItems({ timeRange, location, category, page: 1, pageSize: 200, sortBy: 'date' }),
    ]).then(([developersRes, itemsRes]) => {
      if (!isMounted) return;
      setDevelopers(developersRes.data);
      setAllItems(itemsRes.data);
      setLoading(false);
    });

    setExpandedDev(null);
    setSelected([]);

    return () => {
      isMounted = false;
    };
  }, [timeRange, location, category]);

  const handleToggle = (name) => {
    if (compareMode) {
      setSelected((prev) =>
        prev.includes(name) ? prev.filter((n) => n !== name) : prev.length < 4 ? [...prev, name] : prev
      );
    } else {
      setExpandedDev(expandedDev === name ? null : name);
    }
  };

  const totalEvents = developers.reduce((sum, dev) => sum + dev.eventsCount, 0);
  const totalInvestment = developers.reduce((sum, dev) => sum + dev.totalInvestment, 0);

  const relatedByDeveloper = allItems.reduce((acc, item) => {
    if (!item.developer) return acc;
    if (!acc[item.developer]) acc[item.developer] = [];
    acc[item.developer].push(item);
    return acc;
  }, {});

  // Radar chart data for comparison
  const radarData = CORE_CATEGORIES.map((cat) => {
    const entry = { category: cat };
    selected.forEach((name) => {
      const dev = developers.find((item) => item.name === name);
      const breakdown = dev?.eventBreakdown.find((b) => b.category === cat);
      entry[name] = breakdown?.count || 0;
    });
    return entry;
  });

  const radarColors = ['#2563EB', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Competitor Watch</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Track competitor land deals, launches, and strategic moves across Mumbai
          </p>
        </div>
        <button
          onClick={() => { setCompareMode((prev) => !prev); setSelected([]); setExpandedDev(null); }}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            compareMode
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Users size={13} />
          {compareMode ? 'Exit Compare' : 'Compare Developers'}
        </button>
      </div>

      {compareMode && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700">
          Select up to 4 developers to compare. {selected.length > 0 && `Selected: ${selected.join(', ')}`}
        </div>
      )}

      {/* Summary chips */}
      <div className="flex items-center gap-3">
        {[
          ['Developers', developers.length],
          ['Total Events', totalEvents],
          ['Total Investment', `₹${totalInvestment.toLocaleString()} Cr`],
          ['Land Acquired', `${developers.reduce((sum, dev) => sum + dev.landAcquired, 0).toFixed(1)} ac`],
        ].map(([label, val]) => (
          <div key={label} className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-center">
            <div className="text-lg font-bold text-slate-800">{val}</div>
            <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">{label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              {['Developer', 'Events', 'Land Acquired', 'Projects', 'Investment', 'Active Markets', 'Trend'].map((h) => (
                <th key={h} className={`px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wide ${h === 'Developer' || h === 'Active Markets' || h === 'Trend' ? 'text-left' : 'text-center'}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">Loading developers...</td>
              </tr>
            ) : developers.map((dev) => (
              <DeveloperRow
                key={dev.name}
                dev={dev}
                relatedItems={relatedByDeveloper[dev.name] || []}
                isExpanded={compareMode ? selected.includes(dev.name) : expandedDev === dev.name}
                onToggle={() => handleToggle(dev.name)}
                onNavigate={onNavigate}
              />
            ))}
          </tbody>
        </table>
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100">
          <p className="text-[10px] text-slate-400">
            {compareMode
              ? 'Click rows to select developers for comparison. Market chips navigate to Timeline Feed.'
              : 'Click a row to expand details. Click market chips to view events in Timeline Feed.'}
          </p>
        </div>
      </div>

      {/* Radar comparison chart */}
      {compareMode && selected.length >= 2 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-700 mb-4">Activity Comparison - {selected.join(' vs ')}</h2>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748b' }} />
              {selected.map((name, i) => (
                <Radar
                  key={name}
                  name={name}
                  dataKey={name}
                  stroke={radarColors[i]}
                  fill={radarColors[i]}
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              ))}
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 justify-center mt-2">
            {selected.map((name, i) => (
              <span key={name} className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: radarColors[i] }} />
                {name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
