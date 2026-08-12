import React, { useState } from 'react';
import { X, Search, Sparkles } from 'lucide-react';
import { StatusItem } from '../types';

interface SearchModalProps {
  statuses: StatusItem[];
  onClose: () => void;
  onSelectStatus: (status: StatusItem) => void;
  onSelectQuickCategory: (catId: any) => void;
}

const SEARCH_TAGS = [
  { label: 'ட்ரெண்டிங் (Trending)', id: 'trending' },
  { label: 'வீடியோ (Video)', id: 'video' },
  { label: 'போட்டோ (Photo)', id: 'photo' },
  { label: 'காதல் (Love)', id: 'love' },
  { label: 'நம்பிக்கை (Motivation)', id: 'motivation' },
  { label: 'கடவுள் (God)', id: 'god' },
  { label: 'songs', id: 'songs' },
];

export const SearchModal: React.FC<SearchModalProps> = ({
  statuses,
  onClose,
  onSelectStatus,
  onSelectQuickCategory,
}) => {
  const [query, setQuery] = useState('');

  const filtered = statuses.filter(
    (s) =>
      s.quoteTamil.toLowerCase().includes(query.toLowerCase()) ||
      (s.quoteEnglish && s.quoteEnglish.toLowerCase().includes(query.toLowerCase())) ||
      s.userName.toLowerCase().includes(query.toLowerCase()) ||
      s.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-lg flex items-center justify-center p-3 animate-fadeIn">
      <div className="w-full max-w-md h-[85vh] bg-[#06100b] border border-emerald-500/40 rounded-[30px] p-4 flex flex-col justify-between shadow-2xl">
        {/* Header Search Input */}
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-emerald-500/30">
            <div className="flex-1 flex items-center bg-emerald-950/80 border border-emerald-700/50 rounded-2xl px-3 py-2 mr-2 text-white">
              <Search className="w-4 h-4 text-emerald-400 mr-2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Tamil quotes, songs, creators..."
                id="input-search-modal"
                autoFocus
                className="w-full bg-transparent text-xs text-white placeholder-emerald-400/60 focus:outline-none"
              />
              {query && (
                <button onClick={() => setQuery('')} className="text-gray-400 hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={onClose}
              id="btn-close-search-modal"
              className="p-2 rounded-full bg-emerald-900/50 text-gray-300 hover:text-white border border-emerald-500/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Suggested Quick Tags */}
          <div className="mt-3 flex space-x-1.5 overflow-x-auto pb-2 no-scrollbar">
            {SEARCH_TAGS.map((tag) => (
              <button
                key={tag.id}
                onClick={() => {
                  onSelectQuickCategory(tag.id as any);
                  onClose();
                }}
                className="flex-shrink-0 text-[11px] font-bold bg-emerald-950/80 hover:bg-emerald-500 hover:text-black border border-emerald-700/40 text-emerald-200 px-2.5 py-1 rounded-full transition-colors flex items-center gap-1"
              >
                <Sparkles className="w-2.5 h-2.5 text-lime-300" />
                {tag.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto my-3 space-y-2 pr-1">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-emerald-300/70 text-xs">
              No matching statuses found for "{query}". Try searching for Love, Motivation or Vijay!
            </div>
          ) : (
            filtered.map((status) => (
              <div
                key={status.id}
                onClick={() => {
                  onSelectStatus(status);
                  onClose();
                }}
                id={`search-result-${status.id}`}
                className="flex items-center gap-3 p-2.5 rounded-2xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-800/30 cursor-pointer transition-all active:scale-98"
              >
                <img
                  src={status.imageUrl}
                  alt={status.quoteTamil}
                  className="w-12 h-14 rounded-xl object-cover border border-emerald-500/40"
                />
                <div className="flex-1 text-left truncate">
                  <p className="text-xs font-bold text-white truncate">
                    {status.quoteTamil}
                  </p>
                  <span className="text-[10px] text-lime-300 block truncate mt-0.5">
                    @{status.userName} • {status.likesCount} Likes
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="text-center text-[10px] text-emerald-400/80 pt-2 border-t border-emerald-500/30">
          Search Tamil Quotes, Melodies & WhatsApp Statuses
        </div>
      </div>
    </div>
  );
};
