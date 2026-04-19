import { useState, useEffect } from 'react';
import { LayoutDashboard, Newspaper, Lightbulb, Building2, TrendingUp, Activity, ChevronRight } from 'lucide-react';
import { getSystemStatus } from '../services/api';

const navItems = ({ timeline, insights }) => [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: null },
  { id: 'timeline', label: 'Market Activity', icon: Newspaper, badge: timeline == null ? null : String(timeline) },
  { id: 'insights', label: 'AI Insights', icon: Lightbulb, badge: insights == null ? null : String(insights) },
  { id: 'developers', label: 'Competitor Watch', icon: Building2, badge: null },
  { id: 'trends', label: 'Market Trends', icon: TrendingUp, badge: null },
];

export default function Sidebar({ activeSection, onNavigate, navCounts = {} }) {
  const [status, setStatus] = useState(getSystemStatus());
  const [tick, setTick] = useState(0);
  const items = navItems(navCounts);

  // Simulate live status updates
  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
      setStatus({
        ...getSystemStatus(),
        itemsToday: 47 + Math.floor(Math.random() * 3),
        queueDepth: Math.floor(Math.random() * 5),
      });
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <aside className="fixed left-0 top-0 h-screen w-[220px] bg-white border-r border-slate-200 flex flex-col z-20 shadow-sm">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          {/* JP Infra Logo mark */}
          <div className="relative w-9 h-9 flex-shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-black text-sm tracking-tight">JP</span>
            </div>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white" />
          </div>
          <div>
            <div className="text-slate-800 font-black text-base leading-none tracking-tight">
              JP <span className="text-blue-600">Infra</span>
            </div>
            <div className="text-slate-400 text-[9px] font-semibold tracking-widest uppercase mt-0.5">
              Mumbai Market Intel
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest px-3 mb-2">Navigation</p>
        {items.map(({ id, label, icon: Icon, badge }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              <Icon
                size={15}
                className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className="flex-1 text-left">{label}</span>
              {badge && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {badge}
                </span>
              )}
              {isActive && <ChevronRight size={12} className="text-white/60" />}
            </button>
          );
        })}

        {/* System Status */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest px-3 mb-2">System Status</p>
          <div className="px-3 space-y-2">
            {[
              { label: 'Aggregator', status: status.aggregator },
              { label: 'Classifier', status: status.classifier },
              { label: 'Insight Engine', status: status.insightEngine },
            ].map(({ label, status: s }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400">{label}</span>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] text-emerald-600 font-medium">{s}</span>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
              <span className="text-[10px] text-slate-400">Items today</span>
              <span className="text-[10px] font-bold text-slate-600">{status.itemsToday}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400">Queue depth</span>
              <span className={`text-[10px] font-bold ${status.queueDepth > 3 ? 'text-amber-500' : 'text-slate-600'}`}>
                {status.queueDepth}
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-2 mb-1">
          <Activity size={11} className="text-emerald-500" />
          <span className="text-[10px] text-slate-500 font-medium">Last sync: {status.lastIngestion}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[9px] text-slate-300 font-semibold tracking-wide uppercase">JP Infra Intel v2.0</span>
          <span className="text-[9px] text-blue-400 font-semibold">Demo</span>
        </div>
      </div>
    </aside>
  );
}
