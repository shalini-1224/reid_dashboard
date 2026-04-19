import { X, MapPin, Building2, Calendar, TrendingUp } from 'lucide-react';
import { categoryColors, impactConfig, signalConfig } from '../data/mockData';

export default function ItemDetailModal({ item, onClose }) {
  const borderColor = categoryColors[item.category] || '#94a3b8';
  const impact = impactConfig[item.impactScore];
  const signal = signalConfig[item.investmentSignal];
  const sourceUrl = item.sourceUrl || `https://www.google.com/search?q=${encodeURIComponent(`${item.sourceName} ${item.title}`)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Colored top bar */}
        <div className="h-1.5" style={{ backgroundColor: borderColor }} />

        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span
                className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold"
                style={{ backgroundColor: `${borderColor}18`, color: borderColor, border: `1px solid ${borderColor}30` }}
              >
                {item.category}
              </span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${impact.bg} ${impact.text} ${impact.border}`}>
                {item.impactScore} Impact
              </span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${signal.bg} ${signal.text} ${signal.border}`}>
                {item.investmentSignal}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-800 leading-snug">{item.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <X size={14} className="text-slate-500" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          {/* Full summary */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Summary</p>
            <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
          </div>

          {/* Extracted entities */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Extracted Intelligence</p>
            <div className="grid grid-cols-2 gap-3">
              {item.developer && (
                <div className="flex items-center gap-2.5 bg-slate-50 rounded-lg px-3 py-2.5">
                  <Building2 size={14} className="text-indigo-500 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] text-slate-400 font-medium">Developer</p>
                    <p className="text-xs font-semibold text-slate-700">{item.developer}</p>
                  </div>
                </div>
              )}
              {item.microMarket && (
                <div className="flex items-center gap-2.5 bg-slate-50 rounded-lg px-3 py-2.5">
                  <MapPin size={14} className="text-blue-500 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] text-slate-400 font-medium">Micro-Market</p>
                    <p className="text-xs font-semibold text-slate-700">{item.microMarket}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2.5 bg-slate-50 rounded-lg px-3 py-2.5">
                <Calendar size={14} className="text-amber-500 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-medium">Published</p>
                  <p className="text-xs font-semibold text-slate-700">
                    {new Date(item.publicationTs).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 bg-slate-50 rounded-lg px-3 py-2.5">
                <TrendingUp size={14} className="text-emerald-500 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-medium">Source</p>
                  <p className="text-xs font-semibold text-slate-700">{item.sourceName}</p>
                </div>
              </div>
            </div>
          </div>

          {/* AI recommendation blurb */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
            <p className="text-xs font-semibold text-blue-700 mb-1">AI Recommendation</p>
            <p className="text-xs text-blue-600 leading-relaxed">
              {item.investmentSignal === 'Opportunity'
                ? `This event signals a strong investment opportunity in ${item.microMarket || 'this market'}. Consider early positioning before broader market awareness drives up valuations.`
                : item.investmentSignal === 'Watch'
                ? `Monitor this development closely. ${item.microMarket || 'This market'} shows activity but requires further validation before committing capital.`
                : `Exercise caution. Current signals in ${item.microMarket || 'this market'} suggest elevated risk. Await clearer market direction before investing.`}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-400">ID: #{item.id} · REID Intelligence</span>
          <p className="text-xs text-slate-500 break-all sm:text-right">
            Source:{' '}
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 underline underline-offset-2"
            >
              {sourceUrl}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
