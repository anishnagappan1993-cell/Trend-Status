import React, { useState } from 'react';
import { User, Download, Heart, Wand2, Plus, Sparkles, CheckCircle2, Bookmark } from 'lucide-react';
import { StatusItem } from '../types';

interface ProfileViewProps {
  statuses: StatusItem[];
  myCreatedStatuses: StatusItem[];
  downloadedStatuses: StatusItem[];
  onOpenMaker: () => void;
  onSelectStatus: (status: StatusItem) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  statuses,
  myCreatedStatuses,
  downloadedStatuses,
  onOpenMaker,
  onSelectStatus,
}) => {
  const [subTab, setSubTab] = useState<'created' | 'saved' | 'liked'>('created');

  const likedStatuses = statuses.filter((s) => s.isLiked);

  const displayList =
    subTab === 'created'
      ? myCreatedStatuses
      : subTab === 'saved'
      ? downloadedStatuses
      : likedStatuses;

  return (
    <div className="p-4 space-y-4 text-left pb-28">
      {/* User Header Profile Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-b from-[#0a1f16] to-[#06110c] border border-emerald-500/40 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-lime-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center gap-3.5 relative z-10">
          <div className="relative">
            <img
              src="/src/assets/images/app_logo_1786481423155.jpg"
              alt="Profile avatar"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-lime-400 shadow-[0_0_15px_rgba(163,230,53,0.4)]"
            />
            <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400 absolute -bottom-1 -right-1 bg-black rounded-full" />
          </div>

          <div className="flex-1">
            <h2 className="text-base font-extrabold text-white flex items-center gap-1.5">
              Anish Nagappan
            </h2>
            <span className="text-xs text-lime-300 font-bold block">@anish_status_official</span>
            <p className="text-[11px] text-emerald-200/90 mt-1">
              Tamil Quotes Creator & WhatsApp Status Lover ✨❤️
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-emerald-800/40 text-center text-xs">
          <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30">
            <span className="text-base font-black text-white" id="profile-created-count">{myCreatedStatuses.length}</span>
            <span className="text-[10px] text-emerald-300 block font-semibold">Created</span>
          </div>

          <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30">
            <span className="text-base font-black text-lime-300" id="profile-downloaded-count">{downloadedStatuses.length}</span>
            <span className="text-[10px] text-emerald-300 block font-semibold">Downloaded</span>
          </div>

          <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30">
            <span className="text-base font-black text-amber-300" id="profile-likes-count">
              {myCreatedStatuses.reduce((acc, curr) => acc + (curr.likesCount || 0), 0) + 48200}
            </span>
            <span className="text-[10px] text-emerald-300 block font-semibold">Total Likes</span>
          </div>
        </div>

        {/* Create Status Button */}
        <button
          onClick={onOpenMaker}
          id="profile-btn-create-status"
          className="w-full mt-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-300 hover:opacity-90 text-black font-extrabold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all active:scale-95"
        >
          <Wand2 className="w-4 h-4 text-black" />
          <span>Create New Tamil Status</span>
        </button>
      </div>

      {/* Sub Tabs */}
      <div className="flex justify-around border-b border-emerald-500/30 pb-2 text-xs font-bold">
        <button
          onClick={() => setSubTab('created')}
          id="profile-subtab-created"
          className={`flex items-center gap-1.5 pb-1 transition-all ${
            subTab === 'created' ? 'text-lime-300 border-b-2 border-lime-400 shadow-[0_2px_10px_rgba(163,230,53,0.5)]' : 'text-emerald-400/60 hover:text-emerald-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> My Created ({myCreatedStatuses.length})
        </button>

        <button
          onClick={() => setSubTab('saved')}
          id="profile-subtab-saved"
          className={`flex items-center gap-1.5 pb-1 transition-all ${
            subTab === 'saved' ? 'text-lime-300 border-b-2 border-lime-400 shadow-[0_2px_10px_rgba(163,230,53,0.5)]' : 'text-emerald-400/60 hover:text-emerald-200'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" /> Saved ({downloadedStatuses.length})
        </button>

        <button
          onClick={() => setSubTab('liked')}
          id="profile-subtab-liked"
          className={`flex items-center gap-1.5 pb-1 transition-all ${
            subTab === 'liked' ? 'text-lime-300 border-b-2 border-lime-400 shadow-[0_2px_10px_rgba(163,230,53,0.5)]' : 'text-emerald-400/60 hover:text-emerald-200'
          }`}
        >
          <Heart className="w-3.5 h-3.5" /> Liked ({likedStatuses.length})
        </button>
      </div>

      {/* Grid Gallery */}
      <div className="grid grid-cols-2 gap-2.5">
        {displayList.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-emerald-300/70 text-xs bg-[#07130e] rounded-2xl border border-emerald-500/30 p-4 space-y-2">
            <p>No {subTab} statuses found yet!</p>
            {subTab === 'created' && (
              <button
                onClick={onOpenMaker}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-lime-400 hover:text-black transition-all"
              >
                Create One Now!
              </button>
            )}
          </div>
        ) : (
          displayList.map((st) => (
            <div
              key={st.id}
              onClick={() => onSelectStatus(st)}
              id={`profile-grid-item-${st.id}`}
              className="group relative aspect-[9/14] rounded-2xl overflow-hidden border border-emerald-500/30 shadow-md cursor-pointer hover:border-lime-400 transition-all active:scale-95 bg-[#07130e]"
            >
              {st.type === 'video' || st.videoUrl ? (
                <video
                  src={st.videoUrl}
                  poster={st.imageUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img src={st.imageUrl} alt={st.quoteTamil} className="w-full h-full object-cover" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent p-2 flex flex-col justify-end pointer-events-none">
                <p className="text-[11px] font-bold text-white line-clamp-2 leading-tight">
                  {st.quoteTamil}
                </p>
                <div className="flex items-center justify-between text-[9px] text-lime-300 mt-1">
                  <span>@{st.userName || st.userHandle || 'You'}</span>
                  <span className="flex items-center gap-0.5">
                    <Heart className="w-2.5 h-2.5 fill-red-500 text-red-500" />
                    {st.likesCount}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
