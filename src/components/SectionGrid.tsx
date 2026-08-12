import React from 'react';
import { Play, Download, Heart, ChevronRight, Headphones, SkipBack, SkipForward, Pause, Music } from 'lucide-react';
import { StatusItem } from '../types';

interface SectionGridProps {
  statuses: StatusItem[];
  onOpenDetail: (status: StatusItem) => void;
  onLike: (statusId: string) => void;
  onDownload: (status: StatusItem) => void;
  onSelectCategoryFilter: (category: string) => void;
}

export const SectionGrid: React.FC<SectionGridProps> = ({
  statuses,
  onOpenDetail,
  onLike,
  onDownload,
  onSelectCategoryFilter,
}) => {
  const [isPlayingSong, setIsPlayingSong] = React.useState(false);

  // Filter items by type/category
  const videoStatuses = statuses.filter((s) => s.type === 'video' || !!s.videoUrl || s.category === 'video').slice(0, 6);
  const photoStatuses = statuses.filter((s) => s.type === 'photo' || s.category === 'photo' || s.type === 'quote').slice(0, 5);
  const loveStatuses = statuses.filter((s) => s.quickCategory === 'love' || s.category === 'love').slice(0, 5);

  const formatCount = (num: number) => {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <div className="space-y-6 px-3 sm:px-4 py-3">
      {/* 🎬 1. VIDEO STATUS SECTION */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎬</span>
            <h2 className="text-base sm:text-lg font-bold text-emerald-100 font-sans tracking-wide">
              Video Status
            </h2>
          </div>
          <button
            onClick={() => onSelectCategoryFilter('video')}
            className="text-xs font-semibold text-emerald-400 hover:text-lime-300 flex items-center gap-0.5 transition-colors"
          >
            See All <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Horizontal Scrollable Video Reel */}
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
          {videoStatuses.map((item) => (
            <div
              key={item.id}
              onClick={() => onOpenDetail(item)}
              className="relative flex-shrink-0 w-36 sm:w-44 aspect-[3/4] rounded-2xl overflow-hidden border border-emerald-500/30 bg-[#07140e] shadow-[0_4px_15px_rgba(16,185,129,0.15)] group cursor-pointer hover:border-lime-400 hover:scale-[1.02] transition-all"
            >
              {/* Image thumbnail */}
              <img
                src={item.imageUrl}
                alt={item.quoteTamil}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" />

              {/* Central Play Button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-lime-400/80 flex items-center justify-center text-lime-300 group-hover:scale-110 group-hover:bg-lime-400 group-hover:text-black transition-all shadow-[0_0_15px_rgba(163,230,53,0.5)]">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
              </div>

              {/* Duration Badge Bottom Right */}
              <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-black/70 text-[10px] font-mono text-emerald-300 border border-emerald-500/30">
                {item.duration || '0:30'}
              </div>

              {/* Bottom Card Controls: Likes & Download */}
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-xs text-emerald-100 font-medium">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onLike(item.id);
                  }}
                  className="flex items-center gap-1 hover:text-red-400 transition-colors"
                >
                  <Heart className={`w-3.5 h-3.5 ${item.isLiked ? 'text-red-500 fill-red-500' : 'text-red-400'}`} />
                  <span className="text-[10px] font-bold">{formatCount(item.likesCount)}</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownload(item);
                  }}
                  className="p-1 rounded-full bg-black/60 hover:bg-emerald-500 hover:text-black text-emerald-300 border border-emerald-500/40 transition-all active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 🖼️ 2. PHOTO STATUS SECTION */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🖼️</span>
            <h2 className="text-base sm:text-lg font-bold text-emerald-100 font-sans tracking-wide">
              Photo Status
            </h2>
          </div>
          <button
            onClick={() => onSelectCategoryFilter('photo')}
            className="text-xs font-semibold text-emerald-400 hover:text-lime-300 flex items-center gap-0.5 transition-colors"
          >
            See All <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Horizontal Scrollable Photo Status Cards */}
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
          {photoStatuses.map((item) => (
            <div
              key={item.id}
              onClick={() => onOpenDetail(item)}
              className="relative flex-shrink-0 w-36 sm:w-44 aspect-[3/4] rounded-2xl overflow-hidden border border-emerald-500/30 bg-[#07140e] shadow-[0_4px_15px_rgba(16,185,129,0.15)] group cursor-pointer hover:border-lime-400 hover:scale-[1.02] transition-all"
            >
              <img
                src={item.imageUrl}
                alt={item.quoteTamil}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />

              {/* Quote Text Overlay */}
              <div className="absolute inset-x-2 bottom-9 text-center">
                <p className="text-xs sm:text-sm font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] line-clamp-3">
                  {item.quoteTamil}
                </p>
              </div>

              {/* Download Icon Bottom Right */}
              <div className="absolute bottom-2 right-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownload(item);
                  }}
                  className="p-1 rounded-full bg-black/60 hover:bg-emerald-500 hover:text-black text-emerald-300 border border-emerald-500/40 transition-all active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ❤️ 3. LOVE STATUS SECTION */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">❤️</span>
            <h2 className="text-base sm:text-lg font-bold text-emerald-100 font-sans tracking-wide">
              Love Status
            </h2>
          </div>
          <button
            onClick={() => onSelectCategoryFilter('love')}
            className="text-xs font-semibold text-emerald-400 hover:text-lime-300 flex items-center gap-0.5 transition-colors"
          >
            See All <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Horizontal Scrollable Love Cards */}
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
          {loveStatuses.map((item) => (
            <div
              key={item.id}
              onClick={() => onOpenDetail(item)}
              className="relative flex-shrink-0 w-36 sm:w-44 aspect-[3/4] rounded-2xl overflow-hidden border border-emerald-500/30 bg-[#07140e] shadow-[0_4px_15px_rgba(16,185,129,0.15)] group cursor-pointer hover:border-pink-400 hover:scale-[1.02] transition-all"
            >
              <img
                src={item.imageUrl}
                alt={item.quoteTamil}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />

              {/* Quote Text Overlay */}
              <div className="absolute inset-x-2 bottom-9 text-center">
                <p className="text-xs sm:text-sm font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] line-clamp-3">
                  {item.quoteTamil}
                </p>
              </div>

              {/* Download Icon Bottom Right */}
              <div className="absolute bottom-2 right-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownload(item);
                  }}
                  className="p-1 rounded-full bg-black/60 hover:bg-pink-500 hover:text-white text-pink-300 border border-pink-500/40 transition-all active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 🎵 4. CINEMA SONGS SECTION */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎵</span>
            <h2 className="text-base sm:text-lg font-bold text-emerald-100 font-sans tracking-wide">
              Cinema Songs
            </h2>
          </div>
          <button
            onClick={() => onSelectCategoryFilter('songs')}
            className="text-xs font-semibold text-emerald-400 hover:text-lime-300 flex items-center gap-0.5 transition-colors"
          >
            See All <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Audio Player Card Bar */}
        <div className="w-full bg-[#081510] border border-emerald-500/40 rounded-2xl p-3 sm:p-4 flex items-center justify-between shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <div className="flex items-center gap-3">
            {/* Glowing Headphones Icon Box */}
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-lime-500 p-0.5 flex-shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.5)]">
              <div className="w-full h-full bg-[#06100b] rounded-[10px] flex items-center justify-center">
                <Headphones className="w-6 h-6 text-lime-300 animate-pulse" />
              </div>
            </div>

            {/* Song Metadata */}
            <div className="flex flex-col text-left">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                Anirudh Hits
                <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping" />
              </h3>
              <p className="text-xs text-emerald-300/80 flex items-center gap-1">
                Tamil BGM Collection
                <Music className="w-3 h-3 text-emerald-400" />
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setIsPlayingSong(!isPlayingSong)}
              className="p-2 text-emerald-300 hover:text-white transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPlayingSong(!isPlayingSong)}
              className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-lime-400 text-black flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.6)] transition-all active:scale-95"
            >
              {isPlayingSong ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={() => setIsPlayingSong(!isPlayingSong)}
              className="p-2 text-emerald-300 hover:text-white transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
