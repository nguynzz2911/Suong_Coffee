import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Coffee,
  PackageCheck,
  RefreshCw,
  Search,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { formatVND } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { OrderStatus } from '../types';

interface OrderTrackerModalProps {
  open: boolean;
  onClose: () => void;
  onOpenCart: () => void;
}

const STEPS: { id: OrderStatus; label: string; icon: typeof Clock }[] = [
  { id: 'confirmed', label: 'Đã tiếp nhận', icon: CheckCircle2 },
  { id: 'brewing', label: 'Đang pha chế', icon: Coffee },
  { id: 'delivering', label: 'Đang giao', icon: Truck },
  { id: 'completed', label: 'Hoàn tất', icon: PackageCheck },
];

export function OrderTrackerModal({ open, onClose, onOpenCart }: OrderTrackerModalProps) {
  const { orders, reorderPastOrder, refreshOrders, lookupOrdersByPhone } = useStore();
  const [phoneSearch, setPhoneSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (open) {
      void refreshOrders();
    }
  }, [open, refreshOrders]);

  if (!open) return null;

  const handlePhoneLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setRefreshing(true);
    try {
      if (phoneSearch.trim()) {
        await lookupOrdersByPhone(phoneSearch.trim());
      } else {
        await refreshOrders();
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B19]/55 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Theo dõi và lịch sử đơn hàng"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] bg-[#FAF7F2] rounded-3xl shadow-2xl border border-[#E6DDD0] flex flex-col overflow-hidden animate-fade-up"
      >
        <div className="px-6 py-5 bg-white border-b border-[#EAE1D3] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1E352F]">
              Theo dõi đơn hàng trực tiếp
            </h2>
            <p className="text-xs text-[#686259] mt-0.5">
              Đồng bộ trực tiếp với hệ thống bếp SƯƠNG • Tra cứu theo số điện thoại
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

        {/* Phone lookup bar */}
        <form
          onSubmit={handlePhoneLookup}
          className="px-6 py-3 bg-[#F2ECE1]/70 border-b border-[#EAE1D3] flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8C8478] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              value={phoneSearch}
              onChange={(e) => setPhoneSearch(e.target.value)}
              placeholder="Tra cứu đơn bằng số điện thoại (VD: 0908123456)..."
              className="w-full pl-9 pr-3 py-2 rounded-full bg-white border border-[#E2D8C8] text-xs focus:outline-none focus:border-[#1E352F]"
            />
          </div>
          <button
            type="submit"
            disabled={refreshing}
            className="px-4 py-2 rounded-full bg-[#1E352F] text-white text-xs font-semibold hover:bg-[#2C4A42] transition-colors cursor-pointer"
          >
            {refreshing ? 'Đang tải...' : 'Tra cứu'}
          </button>
        </form>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {orders.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F2ECE1] text-[#8C8478] flex items-center justify-center mx-auto mb-4">
                <Clock className="w-7 h-7" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[#1E352F]">
                Không tìm thấy đơn hàng nào
              </h3>
              <p className="text-sm text-[#686259] mt-1.5 max-w-xs mx-auto">
                Sau khi đặt nước, tiến trình pha chế và giao hàng thực tế sẽ hiển thị tại đây.
              </p>
            </div>
          ) : (
            orders.map((order) => {
              const currentStepIdx = STEPS.findIndex((s) => s.id === order.status);
              const isCancelled = order.status === 'cancelled';
              const createdDate = new Date(order.createdAt).toLocaleString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
                day: '2-digit',
                month: '2-digit',
              });

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#EAE1D3] p-5 space-y-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F2ECE1]">
                    <div>
                      <span className="font-mono font-bold text-sm text-[#1E352F]">#{order.id}</span>
                      <span className="text-xs text-[#8C8478] ml-2">
                        • {createdDate} • {order.customerName}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-[#C26D3D]">
                      {formatVND(order.total)}
                    </span>
                  </div>

                  {/* Live Status Stepper */}
                  {isCancelled ? (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>Đơn hàng này đã bị hủy.</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {STEPS.map((step, idx) => {
                        const Icon = step.icon;
                        const reached = idx <= currentStepIdx;
                        return (
                          <div key={step.id} className="text-center">
                            <div
                              className={`w-9 h-9 rounded-full mx-auto flex items-center justify-center transition-colors ${
                                reached
                                  ? 'bg-[#1E352F] text-[#FAF7F2]'
                                  : 'bg-[#F2ECE1] text-[#A29A8E]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <p
                              className={`text-[11px] mt-1.5 font-medium ${
                                reached ? 'text-[#1E352F] font-semibold' : 'text-[#9C9488]'
                              }`}
                            >
                              {step.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Order Items Summary */}
                  <div className="bg-[#FAF7F2] rounded-xl p-3.5 text-xs space-y-1 text-[#4C4740]">
                    {order.items.map((item) => (
                      <div key={item.cartKey} className="flex justify-between gap-2">
                        <span>
                          <strong>{item.quantity}x</strong> {item.name}
                          {!item.isCombo && ` (Size ${item.customization.size})`}
                        </span>
                        <span className="font-medium">
                          {formatVND(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <p className="pt-2 border-t border-[#EAE1D3] text-[#686259]">
                      Nhận tại: <strong>{order.address}</strong>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-[#686259]">
                      {order.status === 'completed'
                        ? 'Đã giao thành công'
                        : isCancelled
                          ? 'Đã hủy'
                          : 'Trạng thái được cập nhật trực tiếp từ Quầy Quản trị'}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        reorderPastOrder(order);
                        onClose();
                        onOpenCart();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2ECE1] hover:bg-[#1E352F] text-[#1E352F] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Đặt lại đơn này</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
