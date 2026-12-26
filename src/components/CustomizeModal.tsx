import { useEffect, useState } from 'react';
import { Check, Flame, Minus, Plus, Sparkles, Star, X } from 'lucide-react';
import {
  formatVND,
  ICE_OPTIONS,
  SIZE_OPTIONS,
  SWEETNESS_OPTIONS,
  TOPPING_OPTIONS,
} from '../data/catalog';
import { computeUnitPrice, useStore } from '../context/StoreContext';
import type { Drink, DrinkCustomization, IceLevel, SizeId, SweetnessLevel } from '../types';

interface CustomizeModalProps {
  drink: Drink | null;
  onClose: () => void;
}

export function CustomizeModal({ drink, onClose }: CustomizeModalProps) {
  const { addDrinkToCart } = useStore();
  const [size, setSize] = useState<SizeId>(() => drink?.recommendedOptions?.size ?? 'M');
  const [sweetness, setSweetness] = useState<SweetnessLevel>(
    () => drink?.recommendedOptions?.sweetness ?? '70%',
  );
  const [ice, setIce] = useState<IceLevel>(() => drink?.recommendedOptions?.ice ?? 'Đá vừa');
  const [toppingIds, setToppingIds] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!drink) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drink, onClose]);

  if (!drink) return null;

  const customization: DrinkCustomization = { size, sweetness, ice, toppingIds, note };
  const unitPrice = computeUnitPrice(drink.price, customization);
  const totalPrice = unitPrice * quantity;

  const toggleTopping = (id: string) => {
    setToppingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleConfirm = () => {
    addDrinkToCart(drink, customization, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1B19]/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-2xl max-h-[92vh] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E6DDD0] flex flex-col overflow-hidden animate-fade-up"
      >
        {/* Top Banner with Drink Preview */}
        <div className="relative flex flex-col sm:flex-row gap-4 p-5 sm:p-6 bg-white border-b border-[#EAE1D3]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F2ECE1] hover:bg-[#E6DDD0] text-[#1E352F] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>

          <img
            src={drink.image}
            alt={drink.name}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-[#EAE1D3] shrink-0"
          />

          <div className="pr-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#686259]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#1E352F]">
                <Star className="w-3.5 h-3.5 fill-[#D99B43] text-[#D99B43]" />
                {drink.rating.toFixed(1)} ({drink.reviewCount})
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#C26D3D]" />
                {drink.calories} kcal
              </span>
              <span>•</span>
              <span>Caffeine: {drink.caffeineLevel}</span>
            </div>

            <h3 id="customize-title" className="font-editorial text-2xl font-semibold text-[#1E352F] mt-1">
              {drink.name}
            </h3>
            <p className="text-sm text-[#5C564E] mt-1.5 leading-relaxed">{drink.description}</p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {drink.ingredients.map((ing) => (
                <span
                  key={ing}
                  className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F2ECE1] text-[#4C4740] font-medium"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable Customization Options */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Size */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#1E352F] uppercase tracking-wider">
                1. Chọn kích cỡ
              </h4>
              <span className="text-xs text-[#8C8478]">Bắt buộc</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {SIZE_OPTIONS.map((opt) => {
                const active = size === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSize(opt.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1E352F] text-[#FAF7F2] border-[#1E352F] shadow-sm'
                        : 'bg-white text-[#1E352F] border-[#E2D8C8] hover:border-[#1E352F]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{opt.label}</span>
                      <span className={`text-xs ${active ? 'text-[#C9D6D0]' : 'text-[#8C8478]'}`}>
                        {opt.volume}
                      </span>
                    </div>
                    <div
                      className={`text-xs mt-1 font-medium ${
                        active ? 'text-[#F3CFA0]' : 'text-[#C26D3D]'
                      }`}
                    >
                      {opt.priceDelta === 0 ? 'Giá tiêu chuẩn' : `+${formatVND(opt.priceDelta)}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sweetness */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#1E352F] uppercase tracking-wider">
                2. Mức đường
              </h4>
              {drink.recommendedOptions?.sweetness && (
                <span className="text-xs text-[#C26D3D] inline-flex items-center gap-1 font-medium">
                  <Sparkles className="w-3 h-3" />
                  Gợi ý: {drink.recommendedOptions.sweetness}
                </span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {SWEETNESS_OPTIONS.map((lvl) => {
                const active = sweetness === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSweetness(lvl)}
                    className={`py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1E352F] text-white border-[#1E352F]'
                        : 'bg-white text-[#3D3A35] border-[#E2D8C8] hover:border-[#1E352F]/50'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ice Level */}
          <div>
            <h4 className="text-sm font-bold text-[#1E352F] uppercase tracking-wider mb-3">
              3. Mức đá
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ICE_OPTIONS.map((lvl) => {
                const active = ice === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setIce(lvl)}
                    className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1E352F] text-white border-[#1E352F]'
                        : 'bg-white text-[#3D3A35] border-[#E2D8C8] hover:border-[#1E352F]/50'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toppings */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#1E352F] uppercase tracking-wider">
                4. Thêm Topping thủ công
              </h4>
              <span className="text-xs text-[#8C8478]">Chọn nhiều tùy thích</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TOPPING_OPTIONS.map((top) => {
                const selected = toppingIds.includes(top.id);
                return (
                  <button
                    key={top.id}
                    type="button"
                    onClick={() => toggleTopping(top.id)}
                    className={`flex items-center justify-between gap-2 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#EDF5F0] border-[#1E352F] text-[#1E352F]'
                        : 'bg-white border-[#E2D8C8] text-[#3D3A35] hover:border-[#1E352F]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                          selected
                            ? 'bg-[#1E352F] border-[#1E352F] text-white'
                            : 'border-[#C9BFAE] bg-white'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <span className="text-sm font-medium block truncate">{top.name}</span>
                        {top.tag && (
                          <span className="text-[10px] font-semibold text-[#C26D3D]">
                            {top.tag}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#1E352F] shrink-0">
                      +{formatVND(top.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Barista Note */}
          <div>
            <label
              htmlFor="barista-note"
              className="block text-sm font-bold text-[#1E352F] uppercase tracking-wider mb-2"
            >
              5. Ghi chú cho Barista
            </label>
            <input
              id="barista-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Ít sữa đặc, bỏ ống hút nhựa, giao kèm thêm đá..."
              className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E2D8C8] text-sm text-[#1C1B19] placeholder:text-[#9C9488] focus:outline-none focus:border-[#1E352F]"
            />
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#EAE1D3] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-[#F2ECE1] rounded-full p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-full bg-white text-[#1E352F] flex items-center justify-center shadow-2xs hover:bg-[#1E352F] hover:text-white transition-colors cursor-pointer"
              aria-label="Giảm số lượng"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-bold text-sm text-[#1E352F]">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-9 h-9 rounded-full bg-white text-[#1E352F] flex items-center justify-center shadow-2xs hover:bg-[#1E352F] hover:text-white transition-colors cursor-pointer"
              aria-label="Tăng số lượng"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-3.5 px-6 rounded-full bg-[#1E352F] hover:bg-[#2C4A42] text-[#FAF7F2] font-semibold text-sm sm:text-base flex items-center justify-between shadow-md transition-all cursor-pointer"
          >
            <span>Thêm vào giỏ hàng</span>
            <span className="font-bold text-[#F3CFA0]">{formatVND(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
