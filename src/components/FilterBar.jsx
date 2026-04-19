import { useState } from 'react';
import { Download, ChevronDown, Check, Loader2, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

const timeRanges = ['7D', '30D', 'Quarter'];
const locations = ['All Locations', 'BKC', 'Thane', 'Navi Mumbai', 'Andheri', 'Worli', 'Panvel'];
const categories = ['All Activity', 'Land Deal', 'Project Launch', 'Developer Move'];

export default function FilterBar({ timeRange, setTimeRange, location, setLocation, category, setCategory }) {
  const [exportState, setExportState] = useState('idle'); // idle | loading | done

  const handleExport = async () => {
    setExportState('loading');
    try {
      await api.exportCSV({ location, category, timeRange });
      setExportState('done');
      setTimeout(() => setExportState('idle'), 2500);
    } catch {
      setExportState('idle');
    }
  };

  const hasFilters = location !== 'All Locations' || category !== 'All Activity';

  return (
    <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-2.5 flex items-center gap-3 shadow-sm">
      {/* Time Range Pills */}
      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
        {timeRanges.map((t) => (
          <button
            key={t}
            onClick={() => setTimeRange(t)}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all duration-150 ${
              timeRange === t ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="w-px h-5 bg-slate-200" />

      {/* Location Dropdown */}
      <div className="relative">
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={`appearance-none border rounded-lg pl-3 pr-8 py-1.5 text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
            location !== 'All Locations'
              ? 'bg-blue-50 border-blue-200 text-blue-700'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          {locations.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      </div>

      {/* Category Dropdown */}
      <div className="relative">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`appearance-none border rounded-lg pl-3 pr-8 py-1.5 text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
            category !== 'All Activity'
              ? 'bg-blue-50 border-blue-200 text-blue-700'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}        </select>
        <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      </div>

      {/* Clear filters */}
      {hasFilters && (
        <button
          onClick={() => { setLocation('All Locations'); setCategory('All Activity'); }}
          className="flex items-center gap-1 text-[10px] font-semibold text-blue-600 hover:text-blue-800 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <RefreshCw size={10} />
          Clear
        </button>
      )}

      <div className="flex-1" />

      {/* Active filter summary */}
      {hasFilters && (
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
          <span>Filtered:</span>
          {location !== 'All Locations' && <span className="font-semibold text-blue-600">📍 {location}</span>}
          {category !== 'All Activity' && <span className="font-semibold text-blue-600">{category}</span>}
        </div>
      )}

      {/* Export Button */}
      <button
        onClick={handleExport}
        disabled={exportState === 'loading'}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 ${
          exportState === 'done'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
            : exportState === 'loading'
            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
        }`}
      >
        {exportState === 'loading' ? (
          <Loader2 size={13} className="animate-spin text-slate-400" />
        ) : exportState === 'done' ? (
          <Check size={13} className="text-emerald-500" />
        ) : (
          <Download size={13} className="text-slate-400" />
        )}
        {exportState === 'loading' ? 'Generating...' : exportState === 'done' ? 'Downloaded!' : 'Export CSV'}
      </button>
    </div>
  );
}
