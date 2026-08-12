import React from 'react';
import { Flame, Trophy, Heart, Download, Share2, MessageCircle, Sparkles, Film, Image as ImageIcon } from 'lucide-react';
import { StatusItem } from '../types';

interface TrendingViewProps {
  statuses: StatusItem[];
  onSelectStatus: (status: StatusItem) => void;
  onLikeStatus?: (statusId: string) => void;
  onDownloadStatus?: (status: StatusItem) => void;
  onShareStatus?: (status: StatusItem) => void;
}

export const TrendingView: React.FC<TrendingViewProps> = ({
  statuses,
  onSelectStatus,
  onLikeStatus,
  onDownloadStatus,
  onShareStatus,
}) => {
  // Sort statuses: "Just now" posts first, then by highest likes
  const sortedStatuses = [...statuses].sort((a, b) => {
    if (a.postedTime === 'Just now' && b.postedTime !== 'Just now') return -1;
    if (b.postedTime === 'Just now' && a.postedTime !== 'Just now') return 1;
    return b.likesCount - a.likesCount;
  });

  const formatCount = (count: number) => {
    if (count >= 1000) {
      return (count / 1000).toFixed(1) + 'k';
    }
    return count.toString();
  };

  return (
    <div className="p-3 sm:p-5 space-y-4 text-left pb-28 max-w-2xl mx-auto animate-fadeIn">
      {/* Top Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-emerald-950 via-teal-900 to-[#07130e] border border-emerald-500/40 shadow-xl text-white flex justify-between items-center">
        <div>
          <span className="text-[10px] font-black text-amber-300 uppercase tracking-widest flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-300" /> TREND STATUS Leaderboard
          </span>
          <h2 className="text-base sm:text-lg font-black mt-0.5">Top Tamil Trending Feed</h2>
          <p className="text-xs text-emerald-200/90 mt-0.5">
            Most liked, downloaded & shared WhatsApp statuses 🔥
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-black/50 flex items-center justify-center border border-emerald-500/40 shadow-inner">
          <Flame className="w-6 h-6 text-lime-400 fill-lime-400 animate-bounce" />
        </div>
      </div>

      {/* Leaderboard Cards List */}
      <div className="space-y-3">
        {sortedStatuses.map((status, index) => {
          const isNewPost = status.postedTime === 'Just now';
          const isVideo = status.type === 'video' || !!status.videoUrl;

          return (
            <div
              key={status.id}
              id={`trending-card-${status.id}`}
              className={`p-3.5 rounded-2xl bg-[#07130e] border transition-all duration-200 shadow-lg ${
                isNewPost
                  ? 'border-lime-400 ring-2 ring-lime-400/30 bg-emerald-950/60'
                  : 'border-emerald-500/30 hover:border-emerald-400'
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Rank Badge or NEW POST Badge */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shrink-0 shadow-md ${
                    isNewPost
                      ? 'bg-gradient-to-r from-amber-400 to-lime-300 text-black animate-pulse'
                      : index === 0
                      ? 'bg-amber-400 text-black shadow-amber-400/50'
                      : index === 1
                      ? 'bg-slate-300 text-black'
                      : index === 2
                      ? 'bg-amber-700 text-white'
                      : 'bg-emerald-900/80 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {isNewPost ? '🔥' : `#${index + 1}`}
                </div>

                {/* Media Thumbnail */}
                <div
                  onClick={() => onSelectStatus(status)}
                  className="relative w-16 h-22 rounded-xl overflow-hidden border border-emerald-500/40 bg-black shrink-0 cursor-pointer group"
                >
                  {isVideo ? (
                    <video
                      src={status.videoUrl}
                      muted
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <img
                      src={status.imageUrl}
                      alt={status.quoteTamil}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
                  <span className="absolute top-1 left-1 p-0.5 rounded bg-black/60 text-white">
                    {isVideo ? <Film className="w-2.5 h-2.5 text-lime-300" /> : <ImageIcon className="w-2.5 h-2.5 text-amber-300" />}
                  </span>
                </div>

                {/* Info & Caption */}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[11px] font-extrabold text-lime-300 truncate">
                      @{status.userName}
                    </span>
                    <span className="text-[9px] bg-emerald-900/80 text-emerald-200 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                      {status.postedTime}
                    </span>
                  </div>

                  <p
                    onClick={() => onSelectStatus(status)}
                    className="text-xs font-bold text-white leading-snug cursor-pointer line-clamp-2 hover:text-lime-300 transition-colors"
                  >
                    {status.quoteTamil}
                  </p>

                  {status.quoteEnglish && (
                    <p className="text-[10px] text-emerald-300/80 mt-0.5 truncate">
                      {status.quoteEnglish}
                    </p>
                  )}

                  {/* Interactive Buttons Row: Like, Download, Share, Comments */}
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-emerald-500/20 text-xs">
                    {/* Like Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onLikeStatus) onLikeStatus(status.id);
                      }}
                      id={`btn-trending-like-${status.id}`}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all active:scale-95 ${
                        status.isLiked
                          ? 'bg-rose-900/80 text-rose-300 border border-rose-500/50'
                          : 'bg-emerald-950/80 text-emerald-200 hover:text-white border border-emerald-800/40'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${status.isLiked ? 'text-rose-500 fill-rose-500' : ''}`} />
                      <span>{formatCount(status.likesCount)}</span>
                    </button>

                    {/* Download Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onDownloadStatus) onDownloadStatus(status);
                      }}
                      id={`btn-trending-download-${status.id}`}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 hover:text-lime-300 border border-emerald-800/40 text-[11px] font-bold transition-all active:scale-95"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{formatCount(status.downloadsCount)}</span>
                    </button>

                    {/* Share Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onShareStatus) onShareStatus(status);
                      }}
                      id={`btn-trending-share-${status.id}`}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 hover:text-lime-300 border border-emerald-800/40 text-[11px] font-bold transition-all active:scale-95"
                    >
                      <Share2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>{formatCount(status.sharesCount)}</span>
                    </button>

                    {/* View/Comment Details */}
                    <button
                      type="button"
                      onClick={() => onSelectStatus(status)}
                      id={`btn-trending-details-${status.id}`}
                      className="p-1 rounded-lg text-emerald-300 hover:text-lime-300 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
