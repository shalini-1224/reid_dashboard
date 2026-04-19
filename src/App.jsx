import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import FilterBar from './components/FilterBar';
import LiveTicker from './components/LiveTicker';
import ExecutiveOverview from './components/ExecutiveOverview';
import TimelineFeed from './components/TimelineFeed';
import InsightCards from './components/InsightCards';
import DeveloperPanel from './components/DeveloperPanel';
import MarketTrends from './components/MarketTrends';
import ItemDetailModal from './components/ItemDetailModal';
import { api, subscribeLiveFeed } from './services/api';

export default function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [timeRange, setTimeRange] = useState('7D');
  const [location, setLocation] = useState('All Locations');
  const [category, setCategory] = useState('All Activity');
  const [selectedItem, setSelectedItem] = useState(null);
  const [liveItems, setLiveItems] = useState([]);
  const [newItemToast, setNewItemToast] = useState(null);
  const [navCounts, setNavCounts] = useState({ timeline: null, insights: null });

  // Subscribe to live feed
  useEffect(() => {
    const unsubscribe = subscribeLiveFeed((item) => {
      setLiveItems((prev) => [item, ...prev]);
      setNewItemToast(item);
      setTimeout(() => setNewItemToast(null), 5000);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      api.getItems({ timeRange, location, category, page: 1, pageSize: 1, sortBy: 'date' }),
      api.getInsights({ type: 'All', location, timeRange, category }),
    ]).then(([itemsRes, insightsRes]) => {
      if (!isMounted) return;
      setNavCounts({
        timeline: itemsRes.meta.total,
        insights: insightsRes.meta.total,
      });
    });

    return () => {
      isMounted = false;
    };
  }, [timeRange, location, category]);

  const navigateTo = (section, opts = {}) => {
    if (opts.location) setLocation(opts.location);
    if (opts.category) setCategory(opts.category);
    setActiveSection(section);
  };

  const renderSection = () => {
    const props = { timeRange, location, category, onNavigate: navigateTo, onSelectItem: setSelectedItem, liveItems };
    switch (activeSection) {
      case 'overview': return <ExecutiveOverview {...props} />;
      case 'timeline': return <TimelineFeed {...props} />;
      case 'insights': return <InsightCards {...props} />;
      case 'developers': return <DeveloperPanel {...props} />;
      case 'trends': return <MarketTrends {...props} />;
      default: return <ExecutiveOverview {...props} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Sidebar activeSection={activeSection} onNavigate={setActiveSection} navCounts={navCounts} />

      <div className="ml-[220px] flex flex-col min-h-screen">
        {/* Live ticker */}
        <LiveTicker />

        {/* Filter Bar */}
        <FilterBar
          timeRange={timeRange}
          setTimeRange={setTimeRange}
          location={location}
          setLocation={setLocation}
          category={category}
          setCategory={setCategory}
        />

        {/* Page Content */}
        <main className="flex-1 px-6 py-6">
          {renderSection()}
        </main>
      </div>

      {/* Item detail modal */}
      {selectedItem && (
        <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}

      {/* Live new-item toast */}
      {newItemToast && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in-up">
          <div className="bg-slate-900 text-white rounded-xl shadow-2xl px-4 py-3 flex items-start gap-3 max-w-sm border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mt-1.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide mb-0.5">New Intelligence</p>
              <p className="text-xs font-medium text-white leading-snug truncate">{newItemToast.title}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{newItemToast.sourceName}</p>
            </div>
            <button
              onClick={() => { setSelectedItem(newItemToast); setNewItemToast(null); }}
              className="text-[10px] text-blue-400 font-semibold hover:text-blue-300 flex-shrink-0 mt-0.5"
            >
              View
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
