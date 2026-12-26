import { useRef, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { formatVND } from './data/catalog';
import type { Drink } from './types';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MenuSection } from './components/MenuSection';
import { ComboSection } from './components/ComboSection';
import { StoryAndStores } from './components/StoryAndStores';
import { CustomizeModal } from './components/CustomizeModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';

function StorefrontApp() {
  const { cartCount, total, setSelectedBranchId, setDeliveryMethod, showToast } = useStore();
  const [selectedDrink, setSelectedDrink] = useState<Drink | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const handleOpenSearch = () => {
    const el = document.getElementById('thuc-don');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => searchInputRef.current?.focus(), 350);
  };

  const handleToggleFavoritesOnly = () => {
    setShowFavoritesOnly((prev) => {
      const next = !prev;
      if (next) {
        const el = document.getElementById('thuc-don');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
      return next;
    });
  };

  const handleSelectPickupBranch = (branchId: string) => {
    setSelectedBranchId(branchId);
    setDeliveryMethod('pickup');
    showToast('Đã chọn hình thức Tự đến lấy tại chi nhánh này');
    const el = document.getElementById('thuc-don');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Navbar
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenSearch={handleOpenSearch}
        showFavoritesOnly={showFavoritesOnly}
        onToggleFavoritesOnly={handleToggleFavoritesOnly}
      />

      <main className="flex-1">
        <Hero onSelectFeaturedDrink={(drink) => setSelectedDrink(drink)} />

        <MenuSection
          onCustomizeDrink={(drink) => setSelectedDrink(drink)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          showFavoritesOnly={showFavoritesOnly}
          onClearFavoritesOnly={() => setShowFavoritesOnly(false)}
          searchInputRef={searchInputRef}
        />

        <ComboSection />

        <StoryAndStores onSelectPickupBranch={handleSelectPickupBranch} />
      </main>

      <Footer onOpenAdmin={() => setAdminOpen(true)} />

      {/* Mobile Floating Cart Pill */}
      {cartCount > 0 && !cartOpen && !checkoutOpen && (
        <div className="fixed bottom-4 left-4 right-4 sm:hidden z-30">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full py-3.5 px-5 rounded-full bg-[#1E352F] text-[#FAF7F2] shadow-2xl flex items-center justify-between font-semibold text-sm cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="w-4.5 h-4.5 text-[#F3CFA0]" />
              Xem giỏ hàng ({cartCount} món)
            </span>
            <span className="font-bold text-[#F3CFA0]">{formatVND(total)}</span>
          </button>
        </div>
      )}

      {/* Interactive Modals & Drawers */}
      <CustomizeModal
        key={selectedDrink?.id ?? 'closed'}
        drink={selectedDrink}
        onClose={() => setSelectedDrink(null)}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onOrderComplete={() => {
          setOrdersOpen(true);
        }}
      />

      <OrderTrackerModal
        open={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        onOpenCart={() => setCartOpen(true)}
      />

      <AdminDashboard open={adminOpen} onClose={() => setAdminOpen(false)} />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StorefrontApp />
    </StoreProvider>
  );
}
