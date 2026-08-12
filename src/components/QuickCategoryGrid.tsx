import React from 'react';
import { QUICK_CATEGORIES } from '../data/sampleStatuses';

interface QuickCategoryGridProps {
  selectedCategory: string | null;
  onSelectCategory: (catId: any) => void;
}

export const QuickCategoryGrid: React.FC<QuickCategoryGridProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div className="px-2 sm:px-4 py-3 bg-[#08120d]/90 border-b border-emerald-500/30 overflow-x-auto no-scrollbar">
      <div className="grid grid-cols-8 min-w-[440px] gap-1 sm:gap-2">
        {QUICK_CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              id={`quick-cat-${cat.id}`}
              className={`flex flex-col items-center justify-between p-1.5 sm:p-2 rounded-2xl border transition-all duration-200 active:scale-95 text-center ${
                isSelected
                  ? 'bg-gradient-to-b from-emerald-900/90 to-teal-950/90 border-lime-400 shadow-[0_0_15px_rgba(16,185,129,0.6)] scale-105'
                  : 'bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-400/50 hover:bg-emerald-900/30'
              }`}
            >
              {/* Icon Container with Emoji & Neon Glow */}
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-lg sm:text-xl shadow-inner bg-emerald-950/80 border ${
                  isSelected ? 'border-lime-300 text-lime-300' : 'border-emerald-500/30'
                }`}
              >
                <span>{cat.icon}</span>
              </div>

              {/* Labels */}
              <div className="mt-1 flex flex-col items-center leading-tight w-full">
                <span className="text-[11px] font-bold text-emerald-100 truncate w-full">
                  {cat.labelTamil}
                </span>
                <span className="text-[9px] text-emerald-300/70 font-medium truncate w-full -mt-0.5">
                  {cat.labelEnglish}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
