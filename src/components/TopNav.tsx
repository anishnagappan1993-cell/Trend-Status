import React from 'react';
import { Menu, Search, Bell, Maximize2, Minimize2, Sparkles } from 'lucide-react';

interface TopNavProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onOpenMaker: () => void;
  activeQuickFilter?: string | null;
  onClearFilter?: () => void;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  onOpenMenu,
  onOpenSearch,
  onOpenMaker,
  activeQuickFilter,
  onClearFilter,
  isFullScreen,
  onToggleFullScreen,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#07110c]/95 backdrop-blur-md border-b border-emerald-500/30 px-3 sm:px-6 pt-3 pb-3 transition-all shadow-[0_4px_20px_rgba(16,185,129,0.15)]">
      {/* Top Controls Row */}
      <div className="flex items-center justify-between">
        {/* Left Hamburger Icon */}
        <button
          onClick={onOpenMenu}
          id="btn-hamburger-menu"
          aria-label="Open menu"
          className="p-2.5 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 transition-all active:scale-95 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
        >
          <Menu className="w-5 h-5 text-emerald-200" />
        </button>

        {/* Center Title Logo - KALAI STATUS */}
        <div
          className="flex flex-col items-center justify-center text-center cursor-pointer"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <h1 className="text-2xl sm:text-3xl font-black tracking-wider bg-gradient-to-r from-emerald-300 via-lime-300 to-yellow-300 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(16,185,129,0.6)] font-sans uppercase">
            TREND STATUS
          </h1>
          <span className="text-[11px] sm:text-xs text-emerald-200/90 font-medium tracking-wide flex items-center justify-center gap-1.5 mt-0.5">
            உங்கள் உணர்வுகளை பகிர்ந்துங்கள் <span className="text-red-500">❤️</span>
          </span>
        </div>

        {/* Right Actions: Fullscreen Toggle, Search, Notification */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onToggleFullScreen && (
            <button
              onClick={onToggleFullScreen}
              id="btn-toggle-fullscreen"
              title={isFullScreen ? "Exit Full Screen" : "Full Screen View"}
              className="p-2.5 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 transition-all active:scale-95 shadow-[0_0_10px_rgba(16,185,129,0.2)] hidden sm:flex items-center justify-center"
            >
              {isFullScreen ? (
                <Minimize2 className="w-4 h-4 text-lime-300" />
              ) : (
                <Maximize2 className="w-4 h-4 text-lime-300" />
              )}
            </button>
          )}

          <button
            onClick={onOpenSearch}
            id="btn-top-search"
            aria-label="Search statuses"
            className="p-2.5 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 transition-all active:scale-95 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
          >
            <Search className="w-5 h-5 text-emerald-200" />
          </button>

          <button
            onClick={onOpenSearch}
            id="btn-top-notifications"
            aria-label="Notifications"
            className="p-2.5 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 transition-all active:scale-95 shadow-[0_0_10px_rgba(16,185,129,0.2)] relative"
          >
            <Bell className="w-5 h-5 text-emerald-200" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-lime-400 rounded-full animate-ping" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-lime-400 rounded-full border border-emerald-950" />
          </button>
        </div>
      </div>

      {/* Active Quick Filter Tag indicator if filtered */}
      {activeQuickFilter && (
        <div className="mt-2.5 flex items-center justify-between bg-emerald-950/80 border border-emerald-500/50 rounded-full px-3.5 py-1 text-xs text-emerald-200 animate-fadeIn shadow-[0_0_10px_rgba(16,185,129,0.3)]">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping" />
            Filter: <strong className="capitalize text-white">{activeQuickFilter}</strong>
          </span>
          <button
            onClick={onClearFilter}
            id="btn-clear-filter"
            className="text-[11px] bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 px-2 py-0.5 rounded-full transition-colors"
          >
            Clear All ✕
          </button>
        </div>
      )}
    </header>
  );
};
