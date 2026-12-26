import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Coffee,
  DollarSign,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CATEGORIES, formatVND } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { api, type AdminDashboardData } from '../services/api';
import type { OrderStatus } from '../types';

interface AdminDashboardProps {
  open: boolean;
  onClose: () => void;
}

const ADMIN_TOKEN_KEY = 'suong_admin_token';

const STATUS_META: Record<OrderStatus, { label: string; color: string }> = {
  confirmed: { label: 'Đã tiếp nhận', color: 'bg-amber-100 text-amber-800' },
  brewing: { label: 'Đang pha chế', color: 'bg-blue-100 text-blue-800' },
  delivering: { label: 'Đang giao', color: 'bg-purple-100 text-purple-800' },
  completed: { label: 'Hoàn tất', color: 'bg-emerald-100 text-emerald-800' },
  cancelled: { label: 'Đã hủy', color: 'bg-red-100 text-red-700' },
};

export function AdminDashboard({ open, onClose }: AdminDashboardProps) {
  const { refreshCatalog, refreshOrders, showToast } = useStore();
  const [token, setToken] = useState<string>(() => localStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('suong2026');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState<'orders' | 'drinks' | 'promos'>('orders');
  const [data, setData] = useState<AdminDashboardData | null>(null);

  // Add drink form
  const [newDrinkName, setNewDrinkName] = useState('');
  const [newDrinkEng, setNewDrinkEng] = useState('');
  const [newDrinkCat, setNewDrinkCat] = useState('fruit-tea');
  const [newDrinkPrice, setNewDrinkPrice] = useState('52000');
  const [newDrinkDesc, setNewDrinkDesc] = useState('');

  // Add promo form
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoTitle, setNewPromoTitle] = useState('');
  const [newPromoType, setNewPromoType] = useState<'percent' | 'fixed' | 'freeship'>('percent');
  const [newPromoVal, setNewPromoVal] = useState('10');
  const [newPromoMin, setNewPromoMin] = useState('60000');

  const loadDashboard = useCallback(async (authToken: string) => {
    setLoading(true);
    try {
      const dash = await api.getAdminDashboard(authToken);
      setData(dash);
    } catch {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      setToken('');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && token) {
      void loadDashboard(token);
    }
  }, [open, token, loadDashboard]);

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);
    try {
      const res = await api.adminLogin(username, password);
      localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      setToken(res.token);
      showToast(`Đăng nhập quản trị thành công (${res.adminName})`);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setData(null);
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    await api.updateOrderStatus(token, orderId, status);
    showToast(`Cập nhật đơn #${orderId} → ${STATUS_META[status].label}`);
    await Promise.all([loadDashboard(token), refreshOrders()]);
  };

  const handleToggleStock = async (drinkId: string, currentInStock: boolean) => {
    await api.updateDrink(token, drinkId, { inStock: !currentInStock });
    showToast(!currentInStock ? 'Đã mở bán lại sản phẩm' : 'Đã đánh dấu tạm hết hàng', 'info');
    await Promise.all([loadDashboard(token), refreshCatalog()]);
  };

  const handleAdjustPrice = async (drinkId: string, currentPrice: number, delta: number) => {
    const nextPrice = Math.max(15000, currentPrice + delta);
    await api.updateDrink(token, drinkId, { price: nextPrice });
    showToast(`Đã cập nhật giá mới: ${formatVND(nextPrice)}`);
    await Promise.all([loadDashboard(token), refreshCatalog()]);
  };

  const handleDeleteDrink = async (drinkId: string, name: string) => {
    await api.deleteDrink(token, drinkId);
    showToast(`Đã xóa "${name}" khỏi thực đơn`, 'info');
    await Promise.all([loadDashboard(token), refreshCatalog()]);
  };

  const handleCreateDrink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDrinkName.trim()) return;
    await api.createDrink(token, {
      name: newDrinkName.trim(),
      englishName: newDrinkEng.trim() || 'Seasonal Craft Beverage',
      category: newDrinkCat,
      price: Number(newDrinkPrice || 50000),
      description:
        newDrinkDesc.trim() || 'Món mới pha chế thủ công theo công thức riêng của SƯƠNG.',
      calories: 145,
      caffeineLevel: 'Nhẹ',
      image: '/images/tra-vai-hoa-hong.jpg',
    });
    setNewDrinkName('');
    setNewDrinkEng('');
    setNewDrinkDesc('');
    showToast('Đã thêm món nước mới vào cơ sở dữ liệu SQLite!');
    await Promise.all([loadDashboard(token), refreshCatalog()]);
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoCode.trim() || !newPromoTitle.trim()) return;
    try {
      await api.createPromo(token, {
        code: newPromoCode.trim().toUpperCase(),
        title: newPromoTitle.trim(),
        description: newPromoTitle.trim(),
        type: newPromoType,
        value: Number(newPromoVal || 10),
        minOrder: Number(newPromoMin || 0),
        maxDiscount: newPromoType === 'percent' ? 40000 : undefined,
      });
      setNewPromoCode('');
      setNewPromoTitle('');
      showToast('Đã tạo mã ưu đãi mới!');
      await Promise.all([loadDashboard(token), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể tạo mã', 'error');
    }
  };

  const handleTogglePromo = async (code: string, active: boolean) => {
    await api.togglePromo(token, code, !active);
    showToast(`Mã ${code}: ${!active ? 'Đang kích hoạt' : 'Đã tạm tắt'}`, 'info');
    await Promise.all([loadDashboard(token), refreshCatalog()]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B19]/65 backdrop-blur-xs p-2 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Hệ thống Quản trị SƯƠNG"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl max-h-[93vh] bg-[#FAF7F2] rounded-3xl shadow-2xl border border-[#E6DDD0] flex flex-col overflow-hidden animate-fade-up"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#1E352F] text-[#FAF7F2] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/12 flex items-center justify-center">
              <ShieldCheck className="w-5.5 h-5.5 text-[#F3CFA0]" />
            </div>
            <div>
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold">
                Quản trị Xưởng Pha Chế SƯƠNG
              </h2>
              <p className="text-xs text-[#C9D6D0]">
                Backend Express API + Cơ sở dữ liệu SQLite (server/data/suong.db)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {token && (
              <>
                <button
                  type="button"
                  onClick={() => void loadDashboard(token)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  title="Làm mới dữ liệu"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-red-500/80 text-xs font-medium cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Đăng xuất</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/22 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!token ? (
          <div className="p-8 sm:p-12 flex items-center justify-center">
            <form
              onSubmit={handleLogin}
              className="w-full max-w-sm bg-white rounded-3xl border border-[#EAE1D3] p-7 space-y-4 shadow-sm"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#F2ECE1] text-[#1E352F] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <div className="text-center">
                <h3 className="font-editorial text-2xl font-semibold text-[#1E352F]">
                  Đăng nhập Quản trị
                </h3>
                <p className="text-xs text-[#686259] mt-1">
                  Tài khoản mặc định: <code className="font-mono font-bold">admin</code> /{' '}
                  <code className="font-mono font-bold">suong2026</code>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4C4740] mb-1">
                  Tên đăng nhập
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-sm focus:outline-none focus:border-[#1E352F]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4C4740] mb-1">Mật khẩu</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-sm focus:outline-none focus:border-[#1E352F]"
                />
              </div>

              {loginError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#1E352F] hover:bg-[#C26D3D] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {loading ? 'Đang xác thực...' : 'Vào trang quản trị'}
              </button>
            </form>
          </div>
        ) : !data ? (
          <div className="p-12 text-center text-sm text-[#686259]">Đang tải dữ liệu từ SQLite...</div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-white rounded-2xl p-4 border border-[#EAE1D3]">
                <div className="flex items-center justify-between text-xs text-[#686259]">
                  <span>Tổng doanh thu</span>
                  <DollarSign className="w-4 h-4 text-[#C26D3D]" />
                </div>
                <p className="text-xl sm:text-2xl font-bold text-[#1E352F] mt-1.5">
                  {formatVND(data.stats.totalRevenue)}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-[#EAE1D3]">
                <div className="flex items-center justify-between text-xs text-[#686259]">
                  <span>Đơn đang xử lý</span>
                  <ShoppingBag className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-xl sm:text-2xl font-bold text-[#1E352F] mt-1.5">
                  {data.stats.activeOrders}{' '}
                  <span className="text-xs font-normal text-[#8C8478]">
                    / {data.stats.totalOrders} tổng đơn
                  </span>
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-[#EAE1D3]">
                <div className="flex items-center justify-between text-xs text-[#686259]">
                  <span>Thực đơn hiện có</span>
                  <Coffee className="w-4 h-4 text-[#2E7D5A]" />
                </div>
                <p className="text-xl sm:text-2xl font-bold text-[#1E352F] mt-1.5">
                  {data.stats.totalDrinks}{' '}
                  <span className="text-xs font-normal text-[#8C8478]">
                    ({data.stats.outOfStockDrinks} hết hàng)
                  </span>
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-[#EAE1D3]">
                <div className="flex items-center justify-between text-xs text-[#686259]">
                  <span>Thành viên Club</span>
                  <Users className="w-4 h-4 text-[#C26D3D]" />
                </div>
                <p className="text-xl sm:text-2xl font-bold text-[#1E352F] mt-1.5">
                  {data.stats.subscribersCount}
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-[#E6DDD0] pb-3">
              {[
                { id: 'orders' as const, label: `Đơn hàng (${data.orders.length})` },
                { id: 'drinks' as const, label: `Thực đơn (${data.drinks.length})` },
                {
                  id: 'promos' as const,
                  label: `Mã ưu đãi & Club (${data.promos.length})`,
                },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    tab === t.id
                      ? 'bg-[#1E352F] text-white'
                      : 'bg-white border border-[#E2D8C8] text-[#4C4740] hover:bg-[#F2ECE1]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB 1: ORDERS */}
            {tab === 'orders' && (
              <div className="space-y-3.5">
                {data.orders.map((order) => {
                  const meta = STATUS_META[order.status] ?? STATUS_META.confirmed;
                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl border border-[#EAE1D3] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono font-bold text-sm text-[#1E352F]">
                            #{order.id}
                          </span>
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${meta.color}`}>
                            {meta.label}
                          </span>
                          <span className="text-xs text-[#686259]">
                            {order.customerName} • {order.customerPhone}
                          </span>
                        </div>
                        <span className="font-bold text-base text-[#C26D3D]">
                          {formatVND(order.total)}
                        </span>
                      </div>

                      <div className="text-xs text-[#5C564E] bg-[#FAF7F2] rounded-xl p-3 space-y-1">
                        {order.items.map((it) => (
                          <div key={it.cartKey} className="flex justify-between">
                            <span>
                              <strong>{it.quantity}x</strong> {it.name}
                              {!it.isCombo &&
                                ` (Size ${it.customization.size}, ${it.customization.sweetness} đường, ${it.customization.ice})`}
                            </span>
                            <span>{formatVND(it.unitPrice * it.quantity)}</span>
                          </div>
                        ))}
                        <p className="pt-1.5 border-t border-[#EAE1D3] text-[#686259]">
                          Địa chỉ: <strong>{order.address}</strong> • Thanh toán:{' '}
                          <strong className="uppercase">{order.paymentMethod}</strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#686259] mr-1">
                          Đổi trạng thái:
                        </span>
                        {(['confirmed', 'brewing', 'delivering', 'completed', 'cancelled'] as OrderStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={order.status === st}
                              onClick={() => void handleStatusChange(order.id, st)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                                order.status === st
                                  ? 'bg-[#1E352F] text-white cursor-default'
                                  : 'bg-[#F2ECE1] text-[#3D3A35] hover:bg-[#1E352F] hover:text-white'
                              }`}
                            >
                              {STATUS_META[st].label}
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: DRINKS MENU MANAGEMENT */}
            {tab === 'drinks' && (
              <div className="space-y-5">
                {/* Add new drink form */}
                <form
                  onSubmit={handleCreateDrink}
                  className="bg-white rounded-2xl border border-[#EAE1D3] p-4 sm:p-5 space-y-3"
                >
                  <h3 className="text-sm font-bold text-[#1E352F] flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-[#C26D3D]" />
                    Thêm thức uống mới vào thực đơn
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      required
                      value={newDrinkName}
                      onChange={(e) => setNewDrinkName(e.target.value)}
                      placeholder="Tên món (VD: Trà Sen Vàng)"
                      className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs"
                    />
                    <input
                      type="text"
                      value={newDrinkEng}
                      onChange={(e) => setNewDrinkEng(e.target.value)}
                      placeholder="Tên tiếng Anh (tùy chọn)"
                      className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs"
                    />
                    <select
                      value={newDrinkCat}
                      onChange={(e) => setNewDrinkCat(e.target.value)}
                      className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs"
                    >
                      {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step={1000}
                      min={15000}
                      required
                      value={newDrinkPrice}
                      onChange={(e) => setNewDrinkPrice(e.target.value)}
                      placeholder="Giá bán (VNĐ)"
                      className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={newDrinkDesc}
                      onChange={(e) => setNewDrinkDesc(e.target.value)}
                      placeholder="Mô tả ngắn về hương vị & nguyên liệu..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-full bg-[#1E352F] hover:bg-[#C26D3D] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Lưu vào SQLite
                    </button>
                  </div>
                </form>

                {/* Drinks list */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.drinks.map((drink) => (
                    <div
                      key={drink.id}
                      className="bg-white rounded-2xl border border-[#EAE1D3] p-3.5 flex items-center gap-3.5"
                    >
                      <img
                        src={drink.image}
                        alt={drink.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#F2ECE1]"
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-sm text-[#1E352F] truncate">
                          {drink.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-bold text-xs text-[#C26D3D]">
                            {formatVND(drink.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleAdjustPrice(drink.id, drink.price, -3000)}
                            className="px-1.5 py-0.5 rounded bg-[#F2ECE1] text-[10px] font-bold hover:bg-[#E6DDD0] cursor-pointer"
                          >
                            -3k
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleAdjustPrice(drink.id, drink.price, 3000)}
                            className="px-1.5 py-0.5 rounded bg-[#F2ECE1] text-[10px] font-bold hover:bg-[#E6DDD0] cursor-pointer"
                          >
                            +3k
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            void handleToggleStock(drink.id, drink.inStock !== false)
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                            drink.inStock !== false
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {drink.inStock !== false ? 'Còn hàng' : 'Hết hàng'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteDrink(drink.id, drink.name)}
                          className="p-1.5 rounded-lg text-[#9C9488] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Xóa sản phẩm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: PROMOS & SUBSCRIBERS */}
            {tab === 'promos' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-4">
                  <form
                    onSubmit={handleCreatePromo}
                    className="bg-white rounded-2xl border border-[#EAE1D3] p-4 space-y-3"
                  >
                    <h3 className="text-sm font-bold text-[#1E352F] flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-[#C26D3D]" />
                      Tạo mã giảm giá mới
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        required
                        value={newPromoCode}
                        onChange={(e) => setNewPromoCode(e.target.value)}
                        placeholder="Mã (VD: HE2026)"
                        className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs uppercase"
                      />
                      <select
                        value={newPromoType}
                        onChange={(e) =>
                          setNewPromoType(e.target.value as 'percent' | 'fixed' | 'freeship')
                        }
                        className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs"
                      >
                        <option value="percent">Giảm %</option>
                        <option value="fixed">Giảm tiền cố định</option>
                        <option value="freeship">Freeship</option>
                      </select>
                      <input
                        type="number"
                        value={newPromoVal}
                        onChange={(e) => setNewPromoVal(e.target.value)}
                        placeholder="Giá trị"
                        className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs"
                      />
                      <input
                        type="number"
                        value={newPromoMin}
                        onChange={(e) => setNewPromoMin(e.target.value)}
                        placeholder="Đơn tối thiểu"
                        className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={newPromoTitle}
                        onChange={(e) => setNewPromoTitle(e.target.value)}
                        placeholder="Mô tả ưu đãi (VD: Giảm 10% đơn mùa hè)"
                        className="flex-1 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D8C8] text-xs"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-full bg-[#1E352F] text-white text-xs font-semibold hover:bg-[#C26D3D] cursor-pointer"
                      >
                        Tạo mã
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2.5">
                    {data.promos.map((p) => (
                      <div
                        key={p.code}
                        className="bg-white rounded-2xl border border-[#EAE1D3] p-4 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-[#1E352F]">
                              {p.code}
                            </span>
                            <span className="text-xs text-[#686259]">
                              • Đã dùng {p.usedCount ?? 0} lần
                            </span>
                          </div>
                          <p className="text-xs text-[#5C564E] mt-0.5">{p.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleTogglePromo(p.code, p.active !== false)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                            p.active !== false
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {p.active !== false ? 'Đang bật' : 'Đã tắt'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EAE1D3] p-4 space-y-3 h-fit">
                  <h3 className="text-sm font-bold text-[#1E352F] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#2E7D5A]" />
                    Danh sách SƯƠNG Club ({data.subscribers.length})
                  </h3>
                  <div className="divide-y divide-[#F2ECE1] max-h-72 overflow-y-auto">
                    {data.subscribers.map((sub) => (
                      <div key={sub.id} className="py-2 flex items-center justify-between text-xs">
                        <span className="font-medium text-[#1E352F]">{sub.email}</span>
                        <span className="text-[#8C8478]">{sub.created_at.slice(0, 10)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
