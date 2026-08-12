import React from 'react';
import { Home, Flame, Plus, Upload, User } from 'lucide-react';
import { ActiveTab } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenMaker: () => void;
  isFullScreen?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenMaker,
  isFullScreen,
}) => {
  return (
    <div className={`fixed bottom-0 left-0 right-0 z-40 bg-[#06100b]/95 backdrop-blur-lg border-t border-emerald-500/30 px-4 py-2 flex items-center justify-around shadow-[0_-5px_25px_rgba(16,185,129,0.15)] ${
      isFullScreen ? 'w-full' : 'max-w-md mx-auto'
    }`}>
      {/* Home */}
      <button
        onClick={() => onSelectTab('home')}
        id="nav-tab-home"
        className={`flex flex-col items-center justify-center space-y-1 transition-all active:scale-90 ${
          activeTab === 'home' ? 'text-lime-300 font-bold' : 'text-emerald-400/60 hover:text-emerald-200'
        }`}
      >
        <Home className={`w-5 h-5 ${activeTab === 'home' ? 'text-lime-300 fill-lime-400/20 drop-shadow-[0_0_8px_rgba(163,230,53,0.8)]' : ''}`} />
        <span className="text-[10px]">Home</span>
      </button>

      {/* Trending */}
      <button
        onClick={() => onSelectTab('trending')}
        id="nav-tab-trending"
        className={`flex flex-col items-center justify-center space-y-1 transition-all active:scale-90 ${
          activeTab === 'trending' ? 'text-lime-300 font-bold' : 'text-emerald-400/60 hover:text-emerald-200'
        }`}
      >
        <Flame className={`w-5 h-5 ${activeTab === 'trending' ? 'text-lime-300 fill-lime-400/20 drop-shadow-[0_0_8px_rgba(163,230,53,0.8)]' : ''}`} />
        <span className="text-[10px]">Trending</span>
      </button>

      {/* Center Floating Add Status Button */}
      <div className="relative -top-5 flex flex-col items-center">
        <button
          onClick={onOpenMaker}
          id="btn-center-add-status"
          aria-label="Create new status"
          className="w-13 h-13 rounded-full bg-gradient-to-tr from-emerald-400 via-teal-300 to-lime-300 p-0.5 shadow-[0_0_25px_rgba(16,185,129,0.7)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center border-2 border-emerald-950 group"
        >
          <div className="w-full h-full bg-[#07130d] rounded-full flex items-center justify-center group-hover:bg-transparent transition-colors">
            <Plus className="w-7 h-7 text-emerald-300 stroke-[2.5]" />
          </div>
        </button>
        <span className="text-[9px] text-emerald-300 font-medium -mt-1">Create</span>
      </div>

      {/* Upload */}
      <button
        onClick={() => onSelectTab('upload')}
        id="nav-tab-upload"
        className={`flex flex-col items-center justify-center space-y-1 transition-all active:scale-90 ${
          activeTab === 'upload' ? 'text-lime-300 font-bold' : 'text-emerald-400/60 hover:text-emerald-200'
        }`}
      >
        <Upload className={`w-5 h-5 ${activeTab === 'upload' ? 'text-lime-300' : ''}`} />
        <span className="text-[10px]">Upload</span>
      </button>

      {/* Profile */}
      <button
        onClick={() => onSelectTab('profile')}
        id="nav-tab-profile"
        className={`flex flex-col items-center justify-center space-y-1 transition-all active:scale-90 ${
          activeTab === 'profile' ? 'text-lime-300 font-bold' : 'text-emerald-400/60 hover:text-emerald-200'
        }`}
      >
        <User className={`w-5 h-5 ${activeTab === 'profile' ? 'text-lime-300 fill-lime-400/20 drop-shadow-[0_0_8px_rgba(163,230,53,0.8)]' : ''}`} />
        <span className="text-[10px]">Profile</span>
      </button>
    </div>
  );
};
