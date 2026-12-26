import { useState } from 'react';
import {
  Clock,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { formatVND } from '../data/catalog';
import { useStore } from '../context/StoreContext';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenAdmin: () => void;
  onOpenSearch: () => void;
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
}

export function Navbar({
  onOpenCart,
  onOpenOrders,
  onOpenAdmin,
  onOpenSearch,
  showFavoritesOnly,
  onToggleFavoritesOnly,
}: NavbarProps) {
  const { cartCount, total, wishlist, orders } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '#thuc-don', label: 'Thực đơn' },
    { href: '#combo-uu-dai', label: 'Combo ưu đãi' },
    { href: '#cau-chuyen', label: 'Câu chuyện' },
    { href: '#cua-hang', label: 'Cửa hàng' },
  ];

  const activeOrdersCount = orders.filter((o) => o.status !== 'completed').length;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DDD0]/90 bg-[#FAF7F2]/92 backdrop-blur-md">
      {/* Top micro announcement bar */}
      <div className="bg-[#1E352F] text-[#FAF7F2] text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D99B43] shrink-0" />
            <span>
              Miễn phí giao nhanh 25 phút cho đơn từ <strong>100.000₫</strong> • Nhập mã{' '}
              <strong className="text-[#F3CFA0] tracking-wider">SUONG15</strong> giảm 15%
            </span>
          </div>
          <span className="hidden sm:inline text-[#C9D6D0]">
            Giờ mở cửa: 07:00 – 23:00 • Hotline: 1900 6886
          </span>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Brand */}
        <a href="#" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#1E352F] flex items-center justify-center shadow-sm group-hover:bg-[#2C4A42] transition-colors">
            <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" aria-hidden="true">
              <path
                d="M18 5C12.5 12 9.5 17 9.5 22a8.5 8.5 0 0 0 17 0c0-5-3-10-8.5-17Z"
                fill="#FAF7F2"
              />
              <circle cx="15.5" cy="22.5" r="2.2" fill="#C26D3D" />
            </svg>
          </div>
          <div className="leading-none">
            <span className="font-editorial text-2xl font-bold tracking-wider text-[#1E352F] block">
              SƯƠNG
            </span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#686259] font-medium">
              Xưởng Pha Chế
            </span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Điều hướng chính">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#3D3A35] hover:text-[#1E352F] relative py-1 transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#C26D3D] hover:after:w-full after:transition-all"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="p-2.5 rounded-full text-[#3D3A35] hover:bg-[#F2ECE1] hover:text-[#1E352F] transition-colors cursor-pointer"
            title="Tìm kiếm món uống"
            aria-label="Tìm kiếm món uống"
          >
            <Search className="w-4.5 h-4.5" />
          </button>

          <button
            type="button"
            onClick={onToggleFavoritesOnly}
            className={`relative p-2.5 rounded-full transition-colors cursor-pointer ${
              showFavoritesOnly
                ? 'bg-[#C26D3D]/15 text-[#C26D3D]'
                : 'text-[#3D3A35] hover:bg-[#F2ECE1] hover:text-[#1E352F]'
            }`}
            title="Món yêu thích"
            aria-label="Lọc món yêu thích"
          >
            <Heart className={`w-4.5 h-4.5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#C26D3D] text-white text-[10px] font-semibold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenOrders}
            className="relative flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-[#3D3A35] hover:bg-[#F2ECE1] hover:text-[#1E352F] transition-colors cursor-pointer"
            title="Theo dõi đơn hàng"
          >
            <Clock className="w-4.5 h-4.5" />
            <span className="hidden lg:inline">Đơn hàng</span>
            {activeOrdersCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#C26D3D] animate-pulse" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="p-2.5 rounded-full text-[#3D3A35] hover:bg-[#F2ECE1] hover:text-[#1E352F] transition-colors cursor-pointer"
            title="Trang Quản trị (Admin)"
            aria-label="Mở trang quản trị"
          >
            <ShieldCheck className="w-4.5 h-4.5" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2.5 pl-3.5 pr-4 py-2.5 rounded-full bg-[#1E352F] text-[#FAF7F2] hover:bg-[#2C4A42] transition-all shadow-sm hover:shadow cursor-pointer"
            aria-label="Mở giỏ hàng"
          >
            <div className="relative">
              <ShoppingBag className="w-4.5 h-4.5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-4.5 h-4.5 px-1 rounded-full bg-[#C26D3D] text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-sm font-semibold hidden sm:inline">
              {cartCount > 0 ? formatVND(total) : 'Giỏ hàng'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-[#1E352F] hover:bg-[#F2ECE1] cursor-pointer"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E6DDD0] bg-[#FAF7F2] px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 rounded-xl text-sm font-medium text-[#1E352F] hover:bg-[#F2ECE1]"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
