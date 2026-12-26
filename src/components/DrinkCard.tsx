import { Flame, Heart, Plus, SlidersHorizontal, Star } from 'lucide-react';
import { formatVND } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { Drink } from '../types';

interface DrinkCardProps {
  drink: Drink;
  onCustomize: (drink: Drink) => void;
}

export function DrinkCard({ drink, onCustomize }: DrinkCardProps) {
  const { wishlist, toggleWishlist, addDrinkToCart } = useStore();
  const isFav = wishlist.includes(drink.id);
  const outOfStock = drink.inStock === false;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock) return;
    addDrinkToCart(drink, {
      size: drink.recommendedOptions?.size ?? 'M',
      sweetness: drink.recommendedOptions?.sweetness ?? '70%',
      ice: drink.recommendedOptions?.ice ?? 'Đá vừa',
      toppingIds: [],
      note: '',
    });
  };

  return (
    <article
      onClick={() => !outOfStock && onCustomize(drink)}
      className={`group bg-white rounded-3xl border border-[#EAE1D3] overflow-hidden shadow-[0_2px_12px_rgba(30,53,47,0.04)] transition-all duration-300 flex flex-col ${
        outOfStock
          ? 'opacity-70 cursor-not-allowed'
          : 'hover:shadow-[0_14px_34px_rgba(30,53,47,0.10)] hover:-translate-y-1 cursor-pointer'
      }`}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3.8] bg-[#F5EFE6] overflow-hidden">
        <img
          src={drink.image}
          alt={drink.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />

        {/* Top Left Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {drink.badges?.map((badge) => (
            <span
              key={badge}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-md shadow-xs ${
                badge === 'Bán chạy'
                  ? 'bg-[#1E352F]/90 text-[#FAF7F2]'
                  : badge === 'Mới'
                    ? 'bg-[#C26D3D]/92 text-white'
                    : badge === 'Ít calo'
                      ? 'bg-[#4E7A65]/90 text-white'
                      : 'bg-[#FAF7F2]/92 text-[#1E352F]'
              }`}
            >
              {badge}
            </span>
          ))}
        </div>

        {/* Favorite Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(drink.id);
          }}
          aria-label={isFav ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer ${
            isFav
              ? 'bg-[#C26D3D] text-white shadow-sm'
              : 'bg-white/85 text-[#3D3A35] hover:bg-white hover:text-[#C26D3D]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom rating & calories pill */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-xs font-semibold text-[#1E352F] shadow-xs">
            <Star className="w-3.5 h-3.5 fill-[#D99B43] text-[#D99B43]" />
            {drink.rating.toFixed(1)}
            <span className="text-[#686259] font-normal">({drink.reviewCount})</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1E352F]/78 backdrop-blur-sm text-[11px] font-medium text-[#FAF7F2]">
            <Flame className="w-3 h-3 text-[#F3CFA0]" />
            {drink.calories} kcal
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex-1">
          <p className="text-[11px] uppercase tracking-wider text-[#8C8478] font-medium">
            {drink.englishName}
          </p>
          <h3 className="font-editorial text-xl font-semibold text-[#1E352F] mt-0.5 group-hover:text-[#C26D3D] transition-colors">
            {drink.name}
          </h3>
          <p className="text-sm text-[#686259] mt-2 line-clamp-2 leading-relaxed">
            {drink.description}
          </p>
        </div>

        {/* Footer Price & Actions */}
        <div className="pt-4 mt-4 border-t border-[#F2ECE1] flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#1E352F]">{formatVND(drink.price)}</span>
              {drink.originalPrice && (
                <span className="text-xs text-[#9C9488] line-through">
                  {formatVND(drink.originalPrice)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#8C8478]">Caffeine: {drink.caffeineLevel}</span>
          </div>

          <div className="flex items-center gap-1.5">
            {outOfStock ? (
              <span className="px-3.5 py-2 rounded-full bg-[#F2ECE1] text-[#8C8478] text-xs font-semibold">
                Tạm hết hàng
              </span>
            ) : (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCustomize(drink);
                  }}
                  className="px-3 py-2 rounded-full bg-[#F2ECE1] hover:bg-[#E6DDD0] text-[#1E352F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Tùy chọn size, đường, đá, topping"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Tùy chọn</span>
                </button>
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="w-9 h-9 rounded-full bg-[#1E352F] hover:bg-[#C26D3D] text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                  title="Thêm nhanh vào giỏ hàng"
                  aria-label={`Thêm nhanh ${drink.name}`}
                >
                  <Plus className="w-4.5 h-4.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
