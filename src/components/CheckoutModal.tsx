import { useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  Smartphone,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { formatVND } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { Order, PaymentMethod } from '../types';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  onOrderComplete: (order: Order) => void;
}

export function CheckoutModal({ open, onClose, onOrderComplete }: CheckoutModalProps) {
  const {
    branches,
    cart,
    subtotal,
    shippingFee,
    discount,
    total,
    promoCode,
    deliveryMethod,
    setDeliveryMethod,
    selectedBranchId,
    setSelectedBranchId,
    placeOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('vietqr');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  if (!open) return null;

  const selectedBranch = branches.find((b) => b.id === selectedBranchId) ?? branches[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMsg('Vui lòng nhập họ tên người nhận.');
      return;
    }
    if (!/^0\d{8,10}$/.test(customerPhone.replace(/\s+/g, ''))) {
      setErrorMsg('Vui lòng nhập số điện thoại Việt Nam hợp lệ (bắt đầu bằng 0, 9–11 chữ số).');
      return;
    }
    if (deliveryMethod === 'delivery' && !address.trim()) {
      setErrorMsg('Vui lòng nhập địa chỉ giao hàng cụ thể.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const created = await placeOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        address:
          deliveryMethod === 'pickup'
            ? `Tự đến lấy tại ${selectedBranch.name}`
            : address.trim(),
        deliveryNote: deliveryNote.trim(),
        paymentMethod,
      });
      setPlacedOrder(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể đặt hàng, vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseAll = () => {
    const done = placedOrder;
    setPlacedOrder(null);
    onClose();
    if (done) {
      onOrderComplete(done);
    }
  };

  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    desc: string;
    icon: typeof QrCode;
  }[] = [
    {
      id: 'vietqr',
      label: 'Chuyển khoản VietQR',
      desc: 'Quét mã QR ngân hàng nhanh 0₫ phí',
      icon: QrCode,
    },
    {
      id: 'cod',
      label: 'Tiền mặt khi nhận hàng',
      desc: 'Thanh toán trực tiếp cho shipper',
      icon: Banknote,
    },
    {
      id: 'momo',
      label: 'Ví MoMo',
      desc: 'Thanh toán một chạm qua ứng dụng MoMo',
      icon: Smartphone,
    },
    {
      id: 'zalopay',
      label: 'ZaloPay',
      desc: 'Nhanh chóng & tích điểm ZaloPay',
      icon: Smartphone,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B19]/60 backdrop-blur-xs p-3 sm:p-4"
      onClick={handleCloseAll}
      role="dialog"
      aria-modal="true"
      aria-label="Thanh toán đơn hàng"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] bg-[#FAF7F2] rounded-3xl shadow-2xl border border-[#E6DDD0] flex flex-col overflow-hidden animate-fade-up"
      >
        {placedOrder ? (
          /* Order Success Confirmation */
          <div className="p-8 sm:p-10 text-center overflow-y-auto">
            <div className="w-16 h-16 rounded-full bg-[#EDF5F0] text-[#2E7D5A] flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C26D3D]">
              Đặt hàng thành công
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#1E352F] mt-2">
              Cảm ơn {placedOrder.customerName}!
            </h2>
            <p className="text-sm text-[#5C564E] mt-2 max-w-md mx-auto">
              Barista tại <strong>{selectedBranch.name}</strong> đã tiếp nhận đơn hàng{' '}
              <strong className="font-mono text-[#1E352F]">#{placedOrder.id}</strong> và đang chuẩn
              bị pha chế tươi mới ngay bây giờ.
            </p>

            <div className="mt-6 bg-white rounded-2xl border border-[#EAE1D3] p-5 max-w-md mx-auto text-left space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#686259]">Dự kiến hoàn thành</span>
                <span className="font-semibold text-[#1E352F] inline-flex items-center gap-1">
                  <Clock className="w-4 h-4 text-[#C26D3D]" />~{placedOrder.estimatedMinutes} phút
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#686259]">Hình thức</span>
                <span className="font-semibold text-[#1E352F]">
                  {placedOrder.deliveryMethod === 'pickup' ? 'Tự đến lấy' : 'Giao hàng tận nơi'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#686259] shrink-0">Địa chỉ</span>
                <span className="font-medium text-[#1E352F] text-right">{placedOrder.address}</span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-[#F2ECE1]">
                <span className="font-semibold text-[#1E352F]">Tổng thanh toán</span>
                <span className="font-bold text-lg text-[#C26D3D]">
                  {formatVND(placedOrder.total)}
                </span>
              </div>
            </div>

            {placedOrder.paymentMethod === 'vietqr' && (
              <div className="mt-5 p-4 rounded-2xl bg-[#F2ECE1] max-w-md mx-auto flex items-center gap-4 text-left">
                <div className="w-16 h-16 rounded-xl bg-white border border-[#E2D8C8] flex items-center justify-center shrink-0 text-[#1E352F]">
                  <QrCode className="w-10 h-10" />
                </div>
                <div className="text-xs space-y-0.5 text-[#4C4740]">
                  <p className="font-bold text-[#1E352F]">Thông tin VietQR nhanh</p>
                  <p>Ngân hàng Vietcombank • STK: 0071 0088 9926</p>
                  <p>
                    Nội dung CK: <strong className="font-mono text-[#C26D3D]">{placedOrder.id}</strong>
                  </p>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCloseAll}
                className="px-7 py-3 rounded-full bg-[#1E352F] hover:bg-[#2C4A42] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Theo dõi tiến trình đơn hàng
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlacedOrder(null);
                  onClose();
                }}
                className="px-6 py-3 rounded-full bg-white border border-[#DDD3C3] text-[#1E352F] text-sm font-semibold hover:bg-[#F2ECE1] transition-colors cursor-pointer"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <>
            <div className="px-6 py-5 bg-white border-b border-[#EAE1D3] flex items-center justify-between">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#1E352F]">
                  Xác nhận đơn hàng
                </h2>
                <p className="text-xs text-[#686259] mt-0.5">
                  Kiểm tra thông tin nhận hàng và phương thức thanh toán
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="w-9 h-9 rounded-full bg-[#F2ECE1] hover:bg-[#E6DDD0] text-[#1E352F] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Form Fields */}
              <div className="lg:col-span-7 space-y-5">
                {/* Delivery Method */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('delivery')}
                    className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      deliveryMethod === 'delivery'
                        ? 'bg-[#1E352F] text-white border-[#1E352F]'
                        : 'bg-white text-[#1E352F] border-[#E2D8C8]'
                    }`}
                  >
                    <Truck className="w-5 h-5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold">Giao tận nơi</div>
                      <div
                        className={`text-xs ${
                          deliveryMethod === 'delivery' ? 'text-[#C9D6D0]' : 'text-[#8C8478]'
                        }`}
                      >
                        Khoảng 25 phút
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      deliveryMethod === 'pickup'
                        ? 'bg-[#1E352F] text-white border-[#1E352F]'
                        : 'bg-white text-[#1E352F] border-[#E2D8C8]'
                    }`}
                  >
                    <Store className="w-5 h-5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold">Tự đến lấy</div>
                      <div
                        className={`text-xs ${
                          deliveryMethod === 'pickup' ? 'text-[#C9D6D0]' : 'text-[#8C8478]'
                        }`}
                      >
                        Sẵn sàng sau 12 phút
                      </div>
                    </div>
                  </button>
                </div>

                {/* Branch Selector */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#1E352F] mb-2">
                    {deliveryMethod === 'pickup' ? 'Chi nhánh đến lấy nước' : 'Chi nhánh pha chế gần bạn'}
                  </label>
                  <select
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E2D8C8] text-sm text-[#1E352F] focus:outline-none focus:border-[#1E352F]"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} — {b.district} ({b.distanceLabel})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Customer Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#4C4740] mb-1.5">
                      Họ và tên *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nguyễn Minh Anh"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E2D8C8] text-sm focus:outline-none focus:border-[#1E352F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4C4740] mb-1.5">
                      Số điện thoại *
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0901 234 567"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E2D8C8] text-sm focus:outline-none focus:border-[#1E352F]"
                    />
                  </div>
                </div>

                {deliveryMethod === 'delivery' ? (
                  <div>
                    <label className="block text-xs font-semibold text-[#4C4740] mb-1.5">
                      Địa chỉ giao hàng *
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#C26D3D] absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Số nhà, tên đường, phường, quận..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E2D8C8] text-sm focus:outline-none focus:border-[#1E352F]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-[#EDF5F0] border border-[#C6DFD0] text-xs text-[#1E352F]">
                    <strong>Địa chỉ quán:</strong> {selectedBranch.address} ({selectedBranch.hours})
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#4C4740] mb-1.5">
                    Ghi chú giao hàng (không bắt buộc)
                  </label>
                  <input
                    type="text"
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    placeholder="Gọi trước khi đến, gửi lễ tân sảnh A..."
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E2D8C8] text-sm focus:outline-none focus:border-[#1E352F]"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#1E352F] mb-2.5">
                    Phương thức thanh toán
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {paymentOptions.map((opt) => {
                      const Icon = opt.icon;
                      const active = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                            active
                              ? 'bg-[#EDF5F0] border-[#1E352F] text-[#1E352F]'
                              : 'bg-white border-[#E2D8C8] text-[#3D3A35] hover:border-[#1E352F]/40'
                          }`}
                        >
                          <Icon className="w-4.5 h-4.5 mt-0.5 shrink-0 text-[#C26D3D]" />
                          <div>
                            <div className="text-xs font-bold">{opt.label}</div>
                            <div className="text-[11px] text-[#686259] mt-0.5">{opt.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                    {errorMsg}
                  </p>
                )}
              </div>

              {/* Right Summary Column */}
              <div className="lg:col-span-5 flex flex-col justify-between bg-white rounded-2xl border border-[#EAE1D3] p-5">
                <div>
                  <h3 className="font-editorial text-xl font-semibold text-[#1E352F] pb-3 border-b border-[#F2ECE1]">
                    Tóm tắt đơn ({cart.reduce((s, i) => s + i.quantity, 0)} món)
                  </h3>

                  <div className="divide-y divide-[#F2ECE1] max-h-56 overflow-y-auto my-2">
                    {cart.map((item) => (
                      <div key={item.cartKey} className="py-2.5 flex justify-between gap-2 text-xs">
                        <div>
                          <span className="font-semibold text-[#1E352F]">
                            {item.quantity}x {item.name}
                          </span>
                          {!item.isCombo && (
                            <p className="text-[#8C8478]">
                              Size {item.customization.size} • {item.customization.sweetness} đường
                            </p>
                          )}
                        </div>
                        <span className="font-semibold text-[#1E352F] shrink-0">
                          {formatVND(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[#EAE1D3] text-sm">
                  <div className="flex justify-between text-[#686259]">
                    <span>Tạm tính</span>
                    <span>{formatVND(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#686259]">
                    <span>Phí giao hàng</span>
                    <span className={shippingFee === 0 ? 'text-[#2E7D5A] font-semibold' : ''}>
                      {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#2E7D5A]">
                      <span>Ưu đãi ({promoCode})</span>
                      <span>-{formatVND(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-[#1E352F] pt-2 border-t border-[#F2ECE1]">
                    <span>Tổng cộng</span>
                    <span className="text-xl text-[#C26D3D]">{formatVND(total)}</span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-4 py-3.5 rounded-full bg-[#1E352F] hover:bg-[#C26D3D] disabled:opacity-60 text-white font-semibold text-sm transition-colors shadow-md cursor-pointer"
                  >
                    {submitting ? 'Đang gửi đơn lên bếp...' : `Đặt hàng ngay • ${formatVND(total)}`}
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
