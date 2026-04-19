/**
 * PropIQ - Mock API Service
 * Simulates a real backend with latency, pagination, and live data streaming.
 * In production this would call FastAPI endpoints.
 */

import { feedItems, insights, developers, microMarketTrends, executiveStats } from '../data/mockData';

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// Simulated network latency
const LATENCY = { fast: 300, medium: 600, slow: 1200 };

// Shared filter constants
const ALL_LOCATIONS = 'All Locations';
const ALL_ACTIVITY = 'All Activity';

// Time range helpers
const BASE_DATE = new Date('2024-03-18T12:00:00Z');
const TIME_RANGE_DAYS = { '7D': 7, '30D': 30, Quarter: 90 };
const MULTIPLIERS = { '7D': 1, '30D': 4.2, Quarter: 12.8 };
const CORE_CATEGORIES = ['Land Deal', 'Project Launch', 'Developer Move'];

function filterByTimeRange(items, timeRange) {
  if (timeRange === 'Quarter') return items;
  const days = TIME_RANGE_DAYS[timeRange] || 7;
  const cutoff = new Date(BASE_DATE.getTime() - days * 24 * 60 * 60 * 1000);
  return items.filter((item) => new Date(item.publicationTs) >= cutoff);
}

function applyItemFilters(items, { timeRange = '7D', location = ALL_LOCATIONS, category = ALL_ACTIVITY } = {}) {
  let data = filterByTimeRange(items, timeRange);
  if (location !== ALL_LOCATIONS) data = data.filter((item) => item.microMarket === location);
  if (category !== ALL_ACTIVITY) data = data.filter((item) => item.category === category);
  return data;
}

// API Methods

export const api = {
  /**
   * GET /items - paginated, filtered feed items
   */
  async getItems({
    timeRange = '7D',
    location = ALL_LOCATIONS,
    category = ALL_ACTIVITY,
    page = 1,
    pageSize = 8,
    sortBy = 'date',
  } = {}) {
    await delay(LATENCY.medium);

    let items = applyItemFilters(feedItems, { timeRange, location, category });

    const impactOrder = { High: 0, Medium: 1, Low: 2 };
    items = [...items].sort((a, b) =>
      sortBy === 'impact'
        ? impactOrder[a.impactScore] - impactOrder[b.impactScore]
        : new Date(b.publicationTs) - new Date(a.publicationTs)
    );

    const total = items.length;
    const start = (page - 1) * pageSize;
    const data = items.slice(start, start + pageSize);

    return {
      data,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
        hasMore: start + pageSize < total,
      },
    };
  },

  /**
   * GET /items/:id - single item detail
   */
  async getItem(id) {
    await delay(LATENCY.fast);
    const item = feedItems.find((i) => i.id === id);
    if (!item) throw new Error(`Item ${id} not found`);
    return item;
  },

  /**
   * GET /insights - globally filtered insights
   */
  async getInsights({
    type = 'All',
    location = ALL_LOCATIONS,
    timeRange = '7D',
    category = ALL_ACTIVITY,
  } = {}) {
    await delay(LATENCY.medium);

    const filteredItems = applyItemFilters(feedItems, {
      timeRange,
      location: ALL_LOCATIONS,
      category,
    });

    const activeMarkets = new Set(filteredItems.map((item) => item.microMarket));

    let data = [...insights];
    if (type !== 'All') data = data.filter((item) => item.type === type);
    if (location !== ALL_LOCATIONS) data = data.filter((item) => item.microMarket === location);

    // If the chosen global filters produce no feed context for a market,
    // hide that market's insight to keep sections consistent.
    data = data.filter((item) => activeMarkets.has(item.microMarket));

    return { data, meta: { total: data.length } };
  },

  /**
   * GET /developers - developer list with global filters
   */
  async getDevelopers({
    timeRange = '7D',
    location = ALL_LOCATIONS,
    category = ALL_ACTIVITY,
  } = {}) {
    await delay(LATENCY.medium);

    const mult = MULTIPLIERS[timeRange] || 1;
    const baselineItems = applyItemFilters(feedItems, {
      timeRange,
      location: ALL_LOCATIONS,
      category: ALL_ACTIVITY,
    });
    const filteredItems = applyItemFilters(feedItems, { timeRange, location, category });

    const data = developers.map((dev) => {
      const baselineDevItems = baselineItems.filter((item) => item.developer === dev.name);
      const filteredDevItems = filteredItems.filter((item) => item.developer === dev.name);

      const ratio = baselineDevItems.length > 0
        ? filteredDevItems.length / baselineDevItems.length
        : 0;

      const activeMarkets = [...new Set(filteredDevItems.map((item) => item.microMarket).filter(Boolean))];
      const eventBreakdown = CORE_CATEGORIES.map((cat) => ({
        category: cat,
        count: filteredDevItems.filter((item) => item.category === cat).length,
      }));

      const eventsCount = Math.round(dev.eventsCount * mult * ratio);
      const totalInvestment = Math.round(dev.totalInvestment * mult * ratio);
      const landAcquired = Number((dev.landAcquired * ratio).toFixed(1));
      const projectsLaunched = Math.round(dev.projectsLaunched * ratio);

      return {
        ...dev,
        eventsCount,
        totalInvestment,
        landAcquired,
        projectsLaunched,
        activeMarkets,
        eventBreakdown,
        trend: eventsCount === 0 ? 'stable' : dev.trend,
      };
    });

    return { data };
  },

  /**
   * GET /heatmap - globally filtered activity counts per micro-market
   */
  async getHeatmap({
    timeRange = '7D',
    location = ALL_LOCATIONS,
    category = ALL_ACTIVITY,
  } = {}) {
    await delay(LATENCY.fast);

    const items = applyItemFilters(feedItems, {
      timeRange,
      location: ALL_LOCATIONS,
      category,
    });

    let data = microMarketTrends.map((market) => {
      const count = items.filter((item) => item.microMarket === market.name).length;
      return {
        name: market.name,
        count,
        level: count >= 8 ? 'high' : count >= 3 ? 'medium' : 'low',
      };
    });

    if (location !== ALL_LOCATIONS) {
      data = data.filter((market) => market.name === location);
    }

    return { data };
  },

  /**
   * GET /trends - globally filtered micro-market trends
   */
  async getTrends({
    location = ALL_LOCATIONS,
    timeRange = '7D',
    category = ALL_ACTIVITY,
  } = {}) {
    await delay(LATENCY.medium);

    const items = applyItemFilters(feedItems, {
      timeRange,
      location: ALL_LOCATIONS,
      category,
    });

    let data = microMarketTrends.map((market) => {
      const marketItems = items.filter((item) => item.microMarket === market.name);
      const highImpact = marketItems.filter((item) => item.impactScore === 'High').length;

      return {
        ...market,
        activityCount: marketItems.length,
        hotZone: highImpact >= 3,
      };
    });

    if (location !== ALL_LOCATIONS) {
      data = data.filter((market) => market.name === location);
    }

    return { data };
  },

  /**
   * GET /stats - executive overview stats with global filters
   */
  async getStats({
    timeRange = '7D',
    location = ALL_LOCATIONS,
    category = ALL_ACTIVITY,
  } = {}) {
    await delay(LATENCY.fast);

    const items = applyItemFilters(feedItems, { timeRange, location, category });

    const newDevelopments = items.filter((item) => item.category === 'Project Launch').length;
    const landDeals = items.filter((item) => item.category === 'Land Deal').length;
    const activeDevelopers = new Set(items.map((item) => item.developer).filter(Boolean)).size;
    const highImpactEvents = items.filter((item) => item.impactScore === 'High').length;

    const baseLabel = location === ALL_LOCATIONS && category === ALL_ACTIVITY
      ? (timeRange === '7D' ? 'week' : timeRange === '30D' ? 'month' : 'quarter')
      : 'filter';

    return {
      data: {
        newDevelopments,
        landDeals,
        activeDevelopers,
        highImpactEvents,
        changes: {
          newDevelopments: `${newDevelopments} in ${baseLabel}`,
          landDeals: `${landDeals} in ${baseLabel}`,
          activeDevelopers: `${activeDevelopers} tracked`,
          highImpactEvents: `${highImpactEvents} in ${baseLabel}`,
        },
      },
    };
  },

  /**
   * POST /export/csv - generate and download CSV
   */
  async exportCSV({
    location = ALL_LOCATIONS,
    category = ALL_ACTIVITY,
    timeRange = '7D',
  } = {}) {
    await delay(LATENCY.slow);

    const items = applyItemFilters(feedItems, { timeRange, location, category });

    const headers = [
      'Title',
      'Source',
      'Publication Date',
      'Event Category',
      'Impact Score',
      'Investment Signal',
      'Developer',
      'Micro-Market',
    ];

    const rows = items.map((item) => [
      `"${item.title.replace(/"/g, '""')}"`,
      `"${item.sourceName}"`,
      new Date(item.publicationTs).toLocaleDateString('en-IN'),
      item.category,
      item.impactScore,
      item.investmentSignal,
      item.developer || '',
      item.microMarket || '',
    ]);

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jpinfra-mumbai-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    return { success: true, count: items.length };
  },
};

// Live Feed Simulator
// Simulates SSE / WebSocket push of new items every 15-30 seconds

const LIVE_ITEMS = [
  {
    id: 101,
    title: 'Prestige Group eyes 10-acre BKC plot for Rs 1,900 Cr mixed-use project',
    summary:
      'Prestige Group is in advanced negotiations to acquire a 10-acre plot in BKC for a mixed-use development combining Grade-A offices and luxury residences.',
    category: 'Land Deal',
    impactScore: 'High',
    investmentSignal: 'Opportunity',
    developer: 'Prestige Group',
    microMarket: 'BKC',
    publicationTs: new Date().toISOString(),
    sourceName: 'Economic Times Realty',
  },
  {
    id: 102,
    title: 'Navi Mumbai airport construction hits 60% completion milestone',
    summary:
      'CIDCO confirms Navi Mumbai International Airport has reached 60% construction completion, with commercial operations expected by late 2025. Panvel and Ulwe micro-markets see renewed investor interest.',
    category: 'Developer Move',
    impactScore: 'High',
    investmentSignal: 'Opportunity',
    developer: null,
    microMarket: 'Navi Mumbai',
    publicationTs: new Date().toISOString(),
    sourceName: 'CIDCO Press Release',
  },
  {
    id: 103,
    title: 'Lodha Thane Phase 3 sells out in 48 hours, raises Rs 780 Cr',
    summary:
      "Lodha Group's Thane Phase 3 launch sold all 312 units within 48 hours, generating Rs 780 crore in bookings. Strong demand from end-users and NRI investors drove the rapid absorption.",
    category: 'Project Launch',
    impactScore: 'High',
    investmentSignal: 'Watch',
    developer: 'Lodha',
    microMarket: 'Thane',
    publicationTs: new Date().toISOString(),
    sourceName: 'Mint',
  },
];

let liveIndex = 0;
const liveListeners = new Set();

export function subscribeLiveFeed(callback) {
  liveListeners.add(callback);

  const interval = setInterval(() => {
    const item = {
      ...LIVE_ITEMS[liveIndex % LIVE_ITEMS.length],
      id: 100 + liveIndex,
      publicationTs: new Date().toISOString(),
    };

    liveIndex++;
    liveListeners.forEach((cb) => cb(item));
  }, 20000); // new item every 20 seconds

  return () => {
    liveListeners.delete(callback);
    clearInterval(interval);
  };
}

export function getSystemStatus() {
  return {
    aggregator: 'Running',
    classifier: 'Running',
    insightEngine: 'Running',
    lastIngestion: '2 mins ago',
    itemsToday: 47,
    queueDepth: 3,
  };
}
