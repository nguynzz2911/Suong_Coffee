import { useMemo, useState } from 'react';
import { Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { CategoryId, Drink } from '../types';
import { DrinkCard } from './DrinkCard';

interface MenuSectionProps {
  onCustomizeDrink: (drink: Drink) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  showFavoritesOnly: boolean;
  onClearFavoritesOnly: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'rating' | 'calories';

export function MenuSection({
  onCustomizeDrink,
  searchQuery,
  onSearchChange,
  showFavoritesOnly,
  onClearFavoritesOnly,
  searchInputRef,
}: MenuSectionProps) {
  const { drinks, wishlist } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [lowCalOnly, setLowCalOnly] = useState(false);

  const filteredDrinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = drinks.filter((drink) => {
      if (showFavoritesOnly && !wishlist.includes(drink.id)) return false;
      if (selectedCategory !== 'all' && drink.category !== selectedCategory) return false;
      if (lowCalOnly && drink.calories > 150) return false;
      if (q) {
        const hay =
          `${drink.name} ${drink.englishName} ${drink.description} ${drink.ingredients.join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'calories':
        sorted.sort((a, b) => a.calories - b.calories);
        break;
      default:
        sorted.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
    }
    return sorted;
  }, [drinks, searchQuery, selectedCategory, sortBy, lowCalOnly, showFavoritesOnly, wishlist]);

  return (
    <section id="thuc-don" className="py-16 lg:py-22 bg-[#FAF7F2] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C26D3D]">
              Thực đơn pha chế thủ công
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E352F] mt-2">
              Hôm nay bạn muốn uống gì?
            </h2>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-none sm:w-72">
              <Search className="w-4 h-4 text-[#8C8478] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm trà đào, matcha, cà phê..."
                className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white border border-[#E2D8C8] text-sm text-[#1C1B19] placeholder:text-[#9C9488] focus:outline-none focus:border-[#1E352F] focus:ring-2 focus:ring-[#1E352F]/10 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C8478] hover:text-[#1E352F] cursor-pointer"
                  aria-label="Xóa tìm kiếm"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-[#686259] absolute left-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sắp xếp thực đơn"
                className="pl-9 pr-8 py-2.5 rounded-full bg-white border border-[#E2D8C8] text-sm font-medium text-[#1E352F] focus:outline-none focus:border-[#1E352F] cursor-pointer"
              >
                <option value="popular">Phổ biến nhất</option>
                <option value="rating">Đánh giá cao nhất</option>
                <option value="price-asc">Giá: Thấp → Cao</option>
                <option value="price-desc">Giá: Cao → Thấp</option>
                <option value="calories">Ít calo nhất</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills + Quick Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-9">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 px-4.5 py-2.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1E352F] text-[#FAF7F2] shadow-sm'
                      : 'bg-white text-[#4C4740] border border-[#E6DDD0] hover:border-[#1E352F]/40 hover:bg-[#F2ECE1]/60'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLowCalOnly((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                lowCalOnly
                  ? 'bg-[#4E7A65] text-white border-[#4E7A65]'
                  : 'bg-white text-[#4E7A65] border-[#C9DDD2] hover:bg-[#EDF5F0]'
              }`}
            >
              Ít calo (&le; 150 kcal)
            </button>

            {showFavoritesOnly && (
              <button
                type="button"
                onClick={onClearFavoritesOnly}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#C26D3D] text-white cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span>Đang lọc yêu thích</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filteredDrinks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDrinks.map((drink) => (
              <DrinkCard key={drink.id} drink={drink} onCustomize={onCustomizeDrink} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E6DDD0] p-12 text-center max-w-lg mx-auto">
            <p className="font-editorial text-2xl font-semibold text-[#1E352F]">
              Không tìm thấy thức uống phù hợp
            </p>
            <p className="text-sm text-[#686259] mt-2">
              Thử đổi từ khóa hoặc xóa bộ lọc để xem toàn bộ 12 món nước thủ công của SƯƠNG nhé.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setSelectedCategory('all');
                setLowCalOnly(false);
                onClearFavoritesOnly();
              }}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#1E352F] text-white text-sm font-semibold hover:bg-[#2C4A42] transition-colors cursor-pointer"
            >
              Xem tất cả thực đơn
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
