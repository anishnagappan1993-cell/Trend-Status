import React from 'react';
import { X, Flame, Wand2, Bookmark, Heart, Globe, Shield, Info, Share2, Sparkles } from 'lucide-react';

interface DrawerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenMaker: () => void;
  onOpenSaved: () => void;
}

export const DrawerMenu: React.FC<DrawerMenuProps> = ({
  isOpen,
  onClose,
  onOpenMaker,
  onOpenSaved,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-start animate-fadeIn">
      <div className="w-4/5 max-w-xs h-full bg-[#06100b] border-r border-emerald-500/40 p-4 flex flex-col justify-between shadow-2xl animate-slideRight text-left">
        
        {/* Top Header */}
        <div>
          <div className="flex justify-between items-center pb-4 border-b border-emerald-500/30">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-400 to-lime-300 p-0.5 shadow-lg flex-shrink-0">
                <img
                  src="/src/assets/images/app_logo_1786481423155.jpg"
                  alt="App Icon Logo"
                  className="w-full h-full object-cover rounded-[10px]"
                />
              </div>
              <span className="text-sm font-extrabold text-white">TREND STATUS</span>
            </div>
            <button
              onClick={onClose}
              id="btn-close-drawer"
              aria-label="Close menu drawer"
              className="p-1.5 rounded-full bg-emerald-950/80 text-emerald-200 hover:text-white border border-emerald-500/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Menu Items List */}
          <div className="mt-4 space-y-1">
            <button
              onClick={() => {
                onOpenMaker();
                onClose();
              }}
              id="drawer-item-maker"
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-300 text-black font-extrabold text-xs shadow-md transition-transform active:scale-95"
            >
              <Wand2 className="w-4 h-4 text-black" />
              <span>Status Maker Studio</span>
            </button>

            <button
              onClick={() => {
                onOpenSaved();
                onClose();
              }}
              id="drawer-item-saved"
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-emerald-950/60 text-emerald-100 text-xs font-semibold transition-colors"
            >
              <Bookmark className="w-4 h-4 text-lime-300" />
              <span>My Downloads & Saved</span>
            </button>

            <button
              onClick={() => {
                onOpenSaved();
                onClose();
              }}
              id="drawer-item-liked"
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-emerald-950/60 text-emerald-100 text-xs font-semibold transition-colors"
            >
              <Heart className="w-4 h-4 text-rose-400" />
              <span>Liked Tamil Quotes</span>
            </button>

            <div className="py-2 border-t border-emerald-500/30 my-2" />

            <div className="px-2 py-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
              Preferences
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-emerald-950/60 text-emerald-100 text-xs font-semibold">
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-sky-400" />
                <span>Language (மொழி)</span>
              </div>
              <span className="text-[10px] bg-emerald-900/80 text-lime-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                தமிழ் + Eng
              </span>
            </div>

            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: 'TREND STATUS App',
                    text: 'Download best Tamil WhatsApp Statuses, Songs & Quotes!',
                    url: window.location.href,
                  });
                }
              }}
              id="drawer-item-share-app"
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-emerald-950/60 text-emerald-100 text-xs font-semibold transition-colors"
            >
              <Share2 className="w-4 h-4 text-amber-400" />
              <span>Share App with Friends</span>
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-emerald-500/30 text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-xs text-lime-300 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Made for Tamil WhatsApp Lovers
          </div>
          <p className="text-[10px] text-emerald-400/80">v2.4.0 • TREND STATUS App</p>
        </div>
      </div>
    </div>
  );
};
