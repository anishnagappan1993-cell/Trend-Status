import React, { useState } from 'react';
import { TopNav } from './components/TopNav';
import { CategoryTabs } from './components/CategoryTabs';
import { QuickCategoryGrid } from './components/QuickCategoryGrid';
import { StatusCard } from './components/StatusCard';
import { SectionGrid } from './components/SectionGrid';
import { PopularCategories } from './components/PopularCategories';
import { BottomNav } from './components/BottomNav';
import { StatusDetailModal } from './components/StatusDetailModal';
import { StatusMakerModal } from './components/StatusMakerModal';
import { ShareModal } from './components/ShareModal';
import { SearchModal } from './components/SearchModal';
import { DrawerMenu } from './components/DrawerMenu';
import { TrendingView } from './components/TrendingView';
import { ProfileView } from './components/ProfileView';
import { UploadView } from './components/UploadView';

import { INITIAL_STATUSES, INITIAL_CREATED_STATUSES } from './data/sampleStatuses';
import { StatusItem, CategoryType, ActiveTab } from './types';
import { Check, Sparkles } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'trend_status_user_uploads_v1';

const getStoredUploadedStatuses = (): StatusItem[] => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Failed to parse uploaded statuses from localStorage', e);
  }
  return [];
};

export default function App() {
  const [statuses, setStatuses] = useState<StatusItem[]>(() => {
    const stored = getStoredUploadedStatuses();
    return [...stored, ...INITIAL_STATUSES];
  });
  const [activeNavTab, setActiveNavTab] = useState<ActiveTab>('home');
  const [activeCategoryTab, setActiveCategoryTab] = useState<CategoryType>('for_you');
  const [quickFilter, setQuickFilter] = useState<string | null>(null);

  // Fullscreen layout toggle ("புல் ஸ்க்ரீன் அ காட்டு மச்சி")
  const [isFullScreen, setIsFullScreen] = useState(true);

  // Modals & Drawers State
  const [selectedStatusForDetail, setSelectedStatusForDetail] = useState<StatusItem | null>(null);
  const [makerStatusTarget, setMakerStatusTarget] = useState<StatusItem | null>(null);
  const [isMakerOpen, setIsMakerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [shareStatusTarget, setShareStatusTarget] = useState<StatusItem | null>(null);

  // Collections
  const [myCreatedStatuses, setMyCreatedStatuses] = useState<StatusItem[]>(() => {
    const stored = getStoredUploadedStatuses();
    return [...stored, ...INITIAL_CREATED_STATUSES];
  });
  const [downloadedStatuses, setDownloadedStatuses] = useState<StatusItem[]>([]);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Like Toggle Handler
  const handleLikeStatus = (statusId: string) => {
    setStatuses((prev) =>
      prev.map((item) => {
        if (item.id === statusId) {
          const isLiked = !item.isLiked;
          const newLikes = isLiked ? item.likesCount + 1 : item.likesCount - 1;
          if (isLiked) {
            showToast('Liked status! Saved to favorites ❤️');
          }
          return { ...item, isLiked, likesCount: newLikes };
        }
        return item;
      })
    );

    // Keep active detail modal in sync
    if (selectedStatusForDetail && selectedStatusForDetail.id === statusId) {
      setSelectedStatusForDetail((prev) =>
        prev
          ? {
              ...prev,
              isLiked: !prev.isLiked,
              likesCount: !prev.isLiked ? prev.likesCount + 1 : prev.likesCount - 1,
            }
          : null
      );
    }
  };

  // Download Handler
  const handleDownloadStatus = (status: StatusItem) => {
    // Increment downloads count visually
    setStatuses((prev) =>
      prev.map((item) =>
        item.id === status.id
          ? { ...item, downloadsCount: item.downloadsCount + 1 }
          : item
      )
    );

    if (!downloadedStatuses.some((d) => d.id === status.id)) {
      setDownloadedStatuses((prev) => [status, ...prev]);
    }

    showToast('HD Status saved to your downloads gallery! 📥');
  };

  // Delete Handler
  const handleDeleteStatus = (statusId: string) => {
    setStatuses((prev) => prev.filter((s) => s.id !== statusId));
    setMyCreatedStatuses((prev) => prev.filter((s) => s.id !== statusId));

    try {
      const stored = getStoredUploadedStatuses().filter((s) => s.id !== statusId);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stored));
    } catch (e) {
      console.error('Failed to update localStorage on delete', e);
    }

    showToast('Status removed successfully');
  };

  // Add Published Status
  const handlePublishNewStatus = (newStatus: StatusItem) => {
    setStatuses((prev) => [newStatus, ...prev]);
    setMyCreatedStatuses((prev) => [newStatus, ...prev]);

    try {
      const stored = getStoredUploadedStatuses();
      const updated = [newStatus, ...stored];
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save published status to localStorage', e);
    }

    showToast('Your new Tamil Status is published to feed! 🎉');
  };

  // Filtered List Logic
  const getFilteredStatuses = () => {
    let list = [...statuses];

    // Filter by quick category grid selection
    if (quickFilter) {
      list = list.filter((s) => s.quickCategory === quickFilter || s.category === quickFilter);
    }

    // Filter by top category tabs
    if (activeCategoryTab === 'video') {
      list = list.filter((s) => s.type === 'video');
    } else if (activeCategoryTab === 'photo') {
      list = list.filter((s) => s.type === 'photo' || s.type === 'quote');
    } else if (activeCategoryTab === 'songs') {
      list = list.filter((s) => s.type === 'song' || s.songTitle);
    } else if (activeCategoryTab === 'following') {
      list = list.filter((s) => s.isVerified);
    }

    return list;
  };

  const filteredStatuses = getFilteredStatuses();

  return (
    <div className="min-h-screen bg-[#050a07] text-[#f0fdf4] flex flex-col items-center justify-center p-0 font-sans antialiased selection:bg-emerald-500 selection:text-black">
      {/* Toast Banner Alert */}
      {toastMessage && (
        <div className="fixed top-4 z-50 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 border border-emerald-400/40 animate-slideUp">
          <Check className="w-4 h-4 text-lime-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Outer Layout Container - Supports Full Screen Mode */}
      <div className={`w-full bg-[#06100b] min-h-screen flex flex-col relative transition-all duration-300 ${
        isFullScreen ? 'max-w-full sm:max-w-2xl lg:max-w-5xl mx-auto border-x border-emerald-500/20 shadow-2xl' : 'max-w-md mx-auto sm:rounded-[36px] overflow-hidden border-0 sm:border-[4px] sm:border-emerald-500/40 my-0 sm:my-4 shadow-[0_0_60px_rgba(16,185,129,0.25)]'
      }`}>
        
        {/* Animated Background Aura Meshes */}
        <div className="absolute top-10 -left-20 w-72 h-72 bg-emerald-600/15 rounded-full blur-[80px] pointer-events-none animate-floatAura" />
        <div className="absolute bottom-20 -right-20 w-80 h-80 bg-teal-600/20 rounded-full blur-[90px] pointer-events-none animate-floatAura" style={{ animationDelay: '3s' }} />
        
        {/* Fixed Top Navigation Bar - KALAI STATUS */}
        <TopNav
          onOpenMenu={() => setIsMenuOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenMaker={() => {
            setMakerStatusTarget(null);
            setIsMakerOpen(true);
          }}
          activeQuickFilter={quickFilter}
          onClearFilter={() => setQuickFilter(null)}
          isFullScreen={isFullScreen}
          onToggleFullScreen={() => setIsFullScreen(!isFullScreen)}
        />

        {/* Main Body View Switching based on Active Bottom Nav Tab */}
        {activeNavTab === 'home' && (
          <main className="flex-1 overflow-y-auto pb-24 space-y-1">
            {/* Top Category Tabs (For You, Video Status, Photo Status, Cinema Songs, Following) */}
            <CategoryTabs
              activeTab={activeCategoryTab}
              onSelectTab={(tab) => {
                setActiveCategoryTab(tab);
                setQuickFilter(null);
              }}
            />

            {/* Quick Category Grid Pills (காலை, இரவு, பிறந்தநாள், காதல், கடவுள், விழாக்கள், நண்பர்கள்) */}
            <QuickCategoryGrid
              selectedCategory={quickFilter}
              onSelectCategory={(catId) => {
                setQuickFilter(quickFilter === catId ? null : catId);
              }}
            />

            {/* If 'For You' with no active filter -> Show Image-Model Section Grid */}
            {activeCategoryTab === 'for_you' && !quickFilter && (
              <SectionGrid
                statuses={statuses}
                onOpenDetail={(s) => setSelectedStatusForDetail(s)}
                onLike={handleLikeStatus}
                onDownload={handleDownloadStatus}
                onSelectCategoryFilter={(cat) => {
                  if (cat === 'video') setActiveCategoryTab('video');
                  else if (cat === 'photo') setActiveCategoryTab('photo');
                  else if (cat === 'love') setQuickFilter('love');
                  else if (cat === 'songs') setActiveCategoryTab('songs');
                }}
              />
            )}

            {/* Main Vertical Feed of Status Cards */}
            <div className="space-y-4 pt-1">
              {filteredStatuses.length === 0 ? (
                <div className="text-center py-16 px-4 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-950/60 border border-emerald-700/50 flex items-center justify-center mx-auto text-lime-400 font-bold">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-emerald-200">
                    No statuses found for this category!
                  </p>
                  <p className="text-xs text-emerald-400/80">
                    Try switching tabs or clear the active filter.
                  </p>
                  <button
                    onClick={() => {
                      setQuickFilter(null);
                      setActiveCategoryTab('for_you');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500 transition-colors"
                  >
                    View All Statuses
                  </button>
                </div>
              ) : (
                <div className={isFullScreen ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 max-w-4xl mx-auto px-2" : "space-y-4"}>
                  {filteredStatuses.map((statusItem, idx) => (
                    <StatusCard
                      key={statusItem.id}
                      status={statusItem}
                      currentIndex={idx}
                      totalCount={filteredStatuses.length}
                      onOpenDetail={(s) => setSelectedStatusForDetail(s)}
                      onLike={handleLikeStatus}
                      onDownload={handleDownloadStatus}
                      onShare={(s) => setShareStatusTarget(s)}
                      onOpenMakerWithStatus={(s) => {
                        setMakerStatusTarget(s);
                        setIsMakerOpen(true);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Popular Categories Section */}
            <PopularCategories
              onSelectPopularCategory={(catId) => {
                setQuickFilter(catId as any);
              }}
              onViewAll={() => {
                setIsSearchOpen(true);
              }}
            />
          </main>
        )}

        {activeNavTab === 'trending' && (
          <main className="flex-1 overflow-y-auto pb-24">
            <TrendingView
              statuses={statuses}
              onSelectStatus={(s) => setSelectedStatusForDetail(s)}
              onLikeStatus={(id) => handleLikeStatus(id)}
              onDownloadStatus={(s) => handleDownloadStatus(s)}
              onShareStatus={(s) => setShareStatusTarget(s)}
            />
          </main>
        )}

        {activeNavTab === 'upload' && (
          <main className="flex-1 overflow-y-auto pb-24">
            <UploadView
              onPublish={(newStatus) => {
                handlePublishNewStatus(newStatus);
                setActiveNavTab('trending');
              }}
              onOpenMaker={() => {
                setMakerStatusTarget(null);
                setIsMakerOpen(true);
              }}
            />
          </main>
        )}

        {activeNavTab === 'profile' && (
          <main className="flex-1 overflow-y-auto pb-24">
            <ProfileView
              statuses={statuses}
              myCreatedStatuses={myCreatedStatuses}
              downloadedStatuses={downloadedStatuses}
              onOpenMaker={() => {
                setMakerStatusTarget(null);
                setIsMakerOpen(true);
              }}
              onSelectStatus={(s) => setSelectedStatusForDetail(s)}
            />
          </main>
        )}

        {/* Fixed Bottom Navigation Bar */}
        <BottomNav
          activeTab={activeNavTab}
          onSelectTab={(tab) => setActiveNavTab(tab)}
          onOpenMaker={() => {
            setMakerStatusTarget(null);
            setIsMakerOpen(true);
          }}
          isFullScreen={isFullScreen}
        />

        {/* Status Detail Modal & Action Toolbar */}
        {selectedStatusForDetail && (
          <StatusDetailModal
            status={selectedStatusForDetail}
            onClose={() => setSelectedStatusForDetail(null)}
            onOpenMakerWithStatus={(st) => {
              setMakerStatusTarget(st);
              setIsMakerOpen(true);
            }}
            onLike={handleLikeStatus}
            onDownload={handleDownloadStatus}
            onShare={(s) => setShareStatusTarget(s)}
            onDelete={handleDeleteStatus}
          />
        )}

        {/* Status Maker Studio Modal */}
        {isMakerOpen && (
          <StatusMakerModal
            initialStatus={makerStatusTarget}
            onClose={() => {
              setIsMakerOpen(false);
              setMakerStatusTarget(null);
            }}
            onPublish={handlePublishNewStatus}
          />
        )}

        {/* Share Modal */}
        {shareStatusTarget && (
          <ShareModal
            status={shareStatusTarget}
            onClose={() => setShareStatusTarget(null)}
          />
        )}

        {/* Search Modal */}
        {isSearchOpen && (
          <SearchModal
            statuses={statuses}
            onClose={() => setIsSearchOpen(false)}
            onSelectStatus={(s) => setSelectedStatusForDetail(s)}
            onSelectQuickCategory={(catId) => {
              setQuickFilter(catId);
            }}
          />
        )}

        {/* Hamburger Drawer Menu */}
        <DrawerMenu
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          onOpenMaker={() => {
            setMakerStatusTarget(null);
            setIsMakerOpen(true);
          }}
          onOpenSaved={() => {
            setActiveNavTab('profile');
          }}
        />
      </div>
    </div>
  );
}
