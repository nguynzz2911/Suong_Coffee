import { Check, Gift, Plus, Sparkles, Tag } from 'lucide-react';
import { formatVND } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export function ComboSection() {
  const { combos, promoCodes, addComboToCart, applyPromoCode, promoCode, showToast } = useStore();

  const handlePromoClick = async (code: string) => {
    const res = await applyPromoCode(code);
    if (!res.ok) showToast(res.message, 'info');
  };

  return (
    <section id="combo-uu-dai" className="py-16 lg:py-22 bg-[#F2ECE1] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C26D3D]">
              Combo &amp; Mã ưu đãi mỗi ngày
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E352F] mt-2">
              Uống cùng bạn bè, tiết kiệm hơn
            </h2>
          </div>
          <p className="text-sm text-[#5C564E] max-w-md">
            Chọn nhanh các bộ đôi được pha chế theo công thức chuẩn nhất từ barista SƯƠNG, hoặc lưu
            ngay mã giảm giá bên dưới.
          </p>
        </div>

        {/* Combos Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {combos.map((combo) => (
            <div
              key={combo.id}
              className="bg-[#FAF7F2] rounded-3xl border border-[#E2D8C8] p-5 flex flex-col justify-between hover:shadow-xl transition-all duration-300 group"
            >
              <div>
                <div className="relative h-48 rounded-2xl overflow-hidden bg-[#EAE1D3] mb-4">
                  <img
                    src={combo.image}
                    alt={combo.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#C26D3D] text-white text-xs font-semibold shadow-sm">
                    <Sparkles className="w-3 h-3" />
                    {combo.badge}
                  </span>
                </div>

                <p className="text-xs font-semibold text-[#C26D3D]">{combo.tagline}</p>
                <h3 className="font-editorial text-2xl font-semibold text-[#1E352F] mt-1">
                  {combo.name}
                </h3>
                <p className="text-sm text-[#5C564E] mt-2 leading-relaxed">{combo.description}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E6DDD0] flex items-center justify-between gap-3">
                <div>
                  <span className="text-xl font-bold text-[#1E352F]">{formatVND(combo.price)}</span>
                  <span className="text-xs text-[#9C9488] line-through ml-2">
                    {formatVND(combo.originalPrice)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => addComboToCart(combo)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1E352F] hover:bg-[#C26D3D] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Chọn combo</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Click-to-apply Promo Codes Strip */}
        <div className="mt-10 bg-[#1E352F] rounded-3xl p-6 sm:p-8 text-[#FAF7F2]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#FAF7F2]/12 flex items-center justify-center shrink-0">
                <Gift className="w-5.5 h-5.5 text-[#F3CFA0]" />
              </div>
              <div>
                <h3 className="font-editorial text-2xl font-semibold">Kho mã ưu đãi SƯƠNG</h3>
                <p className="text-sm text-[#C9D6D0] mt-0.5">
                  Nhấn trực tiếp vào mã để áp dụng nhanh cho giỏ hàng hiện tại của bạn.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 lg:max-w-3xl">
              {promoCodes.map((promo) => {
                const isApplied = promoCode === promo.code;
                return (
                  <button
                    key={promo.code}
                    type="button"
                    onClick={() => void handlePromoClick(promo.code)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isApplied
                        ? 'bg-[#FAF7F2] text-[#1E352F] border-[#FAF7F2]'
                        : 'bg-white/8 hover:bg-white/15 border-white/15 text-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono font-bold text-sm tracking-wider">
                        <Tag className="w-3.5 h-3.5 text-[#F3CFA0]" />
                        {promo.code}
                      </span>
                      {isApplied ? (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#2E7D5A]">
                          <Check className="w-3.5 h-3.5" /> Đã dùng
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#F3CFA0]">Áp dụng</span>
                      )}
                    </div>
                    <p
                      className={`text-xs font-semibold mt-1.5 ${
                        isApplied ? 'text-[#1E352F]' : 'text-white'
                      }`}
                    >
                      {promo.title}
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 leading-snug ${
                        isApplied ? 'text-[#5C564E]' : 'text-[#C9D6D0]'
                      }`}
                    >
                      {promo.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
