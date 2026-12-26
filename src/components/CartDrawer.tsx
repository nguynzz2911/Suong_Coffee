import { useState } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  formatVND,
  FREE_SHIPPING_THRESHOLD,
  TOPPING_OPTIONS,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export function CartDrawer({ open, onClose, onCheckout }: CartDrawerProps) {
  const {
    promoCodes,
    cart,
    cartCount,
    subtotal,
    shippingFee,
    discount,
    total,
    promoCode,
    deliveryMethod,
    setDeliveryMethod,
    updateCartQuantity,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (!open) return null;

  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShipProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await applyPromoCode(promoInput);
    setPromoFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1B19]/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ hàng của bạn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FAF7F2] h-full shadow-2xl flex flex-col animate-slide-right border-l border-[#E6DDD0]"
      >
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-[#EAE1D3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#1E352F]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#1E352F]">
              Giỏ hàng <span className="text-base font-sans text-[#686259]">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng giỏ hàng"
            className="w-9 h-9 rounded-full bg-[#F2ECE1] hover:bg-[#E6DDD0] text-[#1E352F] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Delivery Mode Toggle + Free Shipping Bar */}
        <div className="px-6 py-3.5 bg-[#F2ECE1]/70 border-b border-[#EAE1D3] space-y-3">
          <div className="grid grid-cols-2 p-1 rounded-full bg-[#E6DDD0]/80">
            <button
              type="button"
              onClick={() => setDeliveryMethod('delivery')}
              className={`py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                deliveryMethod === 'delivery'
                  ? 'bg-[#1E352F] text-white shadow-2xs'
                  : 'text-[#4C4740] hover:text-[#1E352F]'
              }`}
            >
              Giao tận nơi (25p)
            </button>
            <button
              type="button"
              onClick={() => setDeliveryMethod('pickup')}
              className={`py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                deliveryMethod === 'pickup'
                  ? 'bg-[#1E352F] text-white shadow-2xs'
                  : 'text-[#4C4740] hover:text-[#1E352F]'
              }`}
            >
              Tự đến lấy (0₫ ship)
            </button>
          </div>

          {deliveryMethod === 'delivery' && cart.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#1E352F] font-medium">
                  <Truck className="w-3.5 h-3.5 text-[#C26D3D]" />
                  {remainingForFreeShip > 0 ? (
                    <>
                      Mua thêm <strong>{formatVND(remainingForFreeShip)}</strong> để được{' '}
                      <strong className="text-[#2E7D5A]">Freeship</strong>
                    </>
                  ) : (
                    <span className="text-[#2E7D5A] font-semibold">
                      Đơn hàng của bạn đã được Miễn phí giao hàng!
                    </span>
                  )}
                </span>
                <span className="text-[#686259] font-semibold">{freeShipProgress}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E2D8C8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2E7D5A] transition-all duration-300"
                  style={{ width: `${freeShipProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-14">
              <div className="w-16 h-16 rounded-full bg-[#F2ECE1] text-[#8C8478] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[#1E352F]">
                Giỏ hàng đang trống
              </h3>
              <p className="text-sm text-[#686259] mt-1.5 max-w-xs">
                Khám phá thực đơn trà trái cây, cà phê muối và matcha đánh tay của SƯƠNG nhé!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#1E352F] text-white text-sm font-semibold hover:bg-[#2C4A42] transition-colors cursor-pointer"
              >
                Xem thực đơn ngay
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const toppingNames = item.customization.toppingIds
                .map((id) => TOPPING_OPTIONS.find((t) => t.id === id)?.name)
                .filter(Boolean);

              return (
                <div
                  key={item.cartKey}
                  className="bg-white rounded-2xl p-3.5 border border-[#EAE1D3] flex gap-3.5 shadow-2xs"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-18 h-18 rounded-xl object-cover shrink-0 border border-[#F2ECE1]"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm text-[#1E352F] leading-snug">
                        {item.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartKey)}
                        aria-label={`Xóa ${item.name}`}
                        className="text-[#9C9488] hover:text-red-600 transition-colors p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {item.isCombo ? (
                      <p className="text-xs text-[#686259] mt-1 leading-snug">{item.comboDetail}</p>
                    ) : (
                      <div className="text-xs text-[#686259] mt-1 space-y-0.5">
                        <p>
                          Size {item.customization.size} • {item.customization.sweetness} đường •{' '}
                          {item.customization.ice}
                        </p>
                        {toppingNames.length > 0 && (
                          <p className="text-[#C26D3D] font-medium">
                            + {toppingNames.join(', ')}
                          </p>
                        )}
                        {item.customization.note && (
                          <p className="italic text-[#8C8478]">“{item.customization.note}”</p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-3">
                      <span className="font-bold text-sm text-[#1E352F]">
                        {formatVND(item.unitPrice * item.quantity)}
                      </span>

                      <div className="flex items-center gap-1.5 bg-[#F2ECE1] rounded-full p-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartKey, -1)}
                          className="w-7 h-7 rounded-full bg-white text-[#1E352F] flex items-center justify-center hover:bg-[#1E352F] hover:text-white transition-colors cursor-pointer"
                          aria-label="Giảm số lượng"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-[#1E352F]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartKey, 1)}
                          className="w-7 h-7 rounded-full bg-white text-[#1E352F] flex items-center justify-center hover:bg-[#1E352F] hover:text-white transition-colors cursor-pointer"
                          aria-label="Tăng số lượng"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Promo & Summary */}
        {cart.length > 0 && (
          <div className="bg-white border-t border-[#EAE1D3] p-5 space-y-4">
            {/* Promo Code Form */}
            <div className="space-y-2">
              {promoCode ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#EDF5F0] border border-[#BBD6C6]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E352F]">
                    <Tag className="w-4 h-4 text-[#2E7D5A]" />
                    <span>
                      Đang dùng mã <strong className="font-mono">{promoCode}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removePromoCode();
                      setPromoFeedback(null);
                    }}
                    className="text-xs font-semibold text-[#C26D3D] hover:underline cursor-pointer"
                  >
                    Gỡ mã
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Nhập mã ưu đãi (VD: SUONG15)"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs uppercase tracking-wider focus:outline-none focus:border-[#1E352F]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#F2ECE1] hover:bg-[#1E352F] text-[#1E352F] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </form>
              )}

              {!promoCode && (
                <div className="flex flex-wrap gap-1.5">
                  {promoCodes.map((p) => (
                    <button
                      key={p.code}
                      type="button"
                      onClick={async () => {
                        const res = await applyPromoCode(p.code);
                        setPromoFeedback({ ok: res.ok, text: res.message });
                      }}
                      className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#F2ECE1] text-[#5C564E] hover:bg-[#1E352F] hover:text-white transition-colors cursor-pointer"
                    >
                      {p.code}
                    </button>
                  ))}
                </div>
              )}

              {promoFeedback && (
                <p
                  className={`text-xs font-medium ${
                    promoFeedback.ok ? 'text-[#2E7D5A]' : 'text-[#C26D3D]'
                  }`}
                >
                  {promoFeedback.text}
                </p>
              )}
            </div>

            {/* Pricing Breakdown */}
            <div className="space-y-1.5 text-sm border-t border-[#F2ECE1] pt-3">
              <div className="flex justify-between text-[#5C564E]">
                <span>Tạm tính</span>
                <span>{formatVND(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C564E]">
                <span>Phí giao hàng</span>
                <span className={shippingFee === 0 ? 'text-[#2E7D5A] font-semibold' : ''}>
                  {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#2E7D5A] font-medium">
                  <span>Giảm giá ({promoCode})</span>
                  <span>-{formatVND(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#1E352F] pt-2 border-t border-[#F2ECE1]">
                <span>Tổng thanh toán</span>
                <span className="text-lg">{formatVND(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 px-6 rounded-full bg-[#1E352F] hover:bg-[#2C4A42] text-[#FAF7F2] font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <span>Tiến hành đặt hàng</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
