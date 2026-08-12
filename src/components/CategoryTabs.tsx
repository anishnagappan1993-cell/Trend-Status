import React from 'react';
import { CategoryType } from '../types';

interface CategoryTabsProps {
  activeTab: CategoryType;
  onSelectTab: (tab: CategoryType) => void;
}

const TABS: { id: CategoryType; label: string }[] = [
  { id: 'for_you', label: 'For You' },
  { id: 'video', label: 'Video Status' },
  { id: 'photo', label: 'Photo Status' },
  { id: 'songs', label: 'Cinema Songs' },
  { id: 'following', label: 'Following' },
];

export const CategoryTabs: React.FC<CategoryTabsProps> = ({ activeTab, onSelectTab }) => {
  return (
    <div className="w-full bg-[#08120d]/80 border-b border-emerald-500/30 px-3 py-1.5 overflow-x-auto no-scrollbar scroll-smooth">
      <div className="flex items-center space-x-6 min-w-max px-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              id={`category-tab-${tab.id}`}
              className={`relative py-1.5 text-xs sm:text-sm font-semibold transition-all flex flex-col items-center ${
                isActive
                  ? 'text-lime-300 font-bold scale-105 drop-shadow-[0_0_8px_rgba(163,230,53,0.6)]'
                  : 'text-emerald-300/60 hover:text-emerald-100'
              }`}
            >
              <span>{tab.label}</span>
              {isActive && (
                <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 via-lime-300 to-teal-300 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.9)]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
