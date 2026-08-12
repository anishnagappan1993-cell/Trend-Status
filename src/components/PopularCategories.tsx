import React from 'react';
import { POPULAR_CATEGORIES_DATA } from '../data/sampleStatuses';

interface PopularCategoriesProps {
  onSelectPopularCategory: (catId: string) => void;
  onViewAll: () => void;
}

export const PopularCategories: React.FC<PopularCategoriesProps> = ({
  onSelectPopularCategory,
  onViewAll,
}) => {
  return (
    <div className="py-4 px-3 bg-[#0a0718]/90 border-t border-purple-900/30">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
          Popular Categories
        </h3>
        <button
          onClick={onViewAll}
          id="btn-view-all-categories"
          className="text-xs text-pink-400 hover:text-pink-300 font-semibold transition-colors flex items-center gap-1 active:scale-95"
        >
          View all ➔
        </button>
      </div>

      <div className="flex space-x-3 overflow-x-auto pb-2 pt-1 no-scrollbar scroll-smooth">
        {POPULAR_CATEGORIES_DATA.map((popCat) => (
          <div
            key={popCat.id}
            onClick={() => onSelectPopularCategory(popCat.id)}
            id={`pop-cat-${popCat.id}`}
            className="group relative flex-shrink-0 w-28 h-36 rounded-2xl overflow-hidden cursor-pointer border border-purple-700/30 shadow-md hover:border-pink-500/60 transition-all duration-300 active:scale-95"
          >
            {/* Background Thumbnail Image */}
            <img
              src={popCat.imageUrl}
              alt={popCat.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              loading="lazy"
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-2">
              <span className="text-[10px] text-pink-300/90 font-medium">
                {popCat.count}
              </span>
              <h4 className="text-xs font-bold text-white leading-snug drop-shadow-sm">
                {popCat.title}
              </h4>
              <span className="text-[10px] text-purple-200 font-semibold truncate">
                {popCat.titleTamil}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
