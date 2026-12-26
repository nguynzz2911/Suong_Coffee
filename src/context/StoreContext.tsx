import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  COMBO_DEALS,
  DRINKS,
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODES,
  SIZE_OPTIONS,
  STANDARD_SHIPPING_FEE,
  STORE_BRANCHES,
  TOPPING_OPTIONS,
} from '../data/catalog';
import { api } from '../services/api';
import type {
  CartItem,
  ComboDeal,
  DeliveryMethod,
  Drink,
  DrinkCustomization,
  Order,
  PaymentMethod,
  PromoCode,
  StoreBranch,
} from '../types';

interface ToastMessage {
  id: number;
  message: string;
  type?: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  drinks: Drink[];
  combos: ComboDeal[];
  promoCodes: PromoCode[];
  branches: StoreBranch[];
  backendOnline: boolean;

  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  promoCode: string | null;
  selectedBranchId: string;
  deliveryMethod: DeliveryMethod;
  toasts: ToastMessage[];

  cartCount: number;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;

  refreshCatalog: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  addDrinkToCart: (drink: Drink, customization: DrinkCustomization, quantity?: number) => void;
  addComboToCart: (combo: ComboDeal) => void;
  updateCartQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;

  toggleWishlist: (drinkId: string) => void;
  applyPromoCode: (code: string) => Promise<{ ok: boolean; message: string }>;
  removePromoCode: () => void;

  setSelectedBranchId: (id: string) => void;
  setDeliveryMethod: (method: DeliveryMethod) => void;

  placeOrder: (payload: {
    customerName: string;
    customerPhone: string;
    address: string;
    deliveryNote: string;
    paymentMethod: PaymentMethod;
  }) => Promise<Order>;
  reorderPastOrder: (order: Order) => void;
  lookupOrdersByPhone: (phone: string) => Promise<Order[]>;
  subscribeNewsletter: (email: string) => Promise<void>;
  showToast: (message: string, type?: ToastMessage['type']) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'suong_cart_v1';
const WISHLIST_STORAGE_KEY = 'suong_wishlist_v1';
const MY_ORDER_IDS_STORAGE_KEY = 'suong_my_order_ids_v1';

export function computeUnitPrice(basePrice: number, customization: DrinkCustomization): number {
  const sizeDelta = SIZE_OPTIONS.find((s) => s.id === customization.size)?.priceDelta ?? 0;
  const toppingTotal = customization.toppingIds.reduce((sum, id) => {
    const found = TOPPING_OPTIONS.find((t) => t.id === id);
    return sum + (found ? found.price : 0);
  }, 0);
  return basePrice + sizeDelta + toppingTotal;
}

function buildCartKey(drinkId: string, c: DrinkCustomization): string {
  const toppingsSorted = [...c.toppingIds].sort().join(',');
  return `${drinkId}|${c.size}|${c.sweetness}|${c.ice}|${toppingsSorted}|${c.note.trim()}`;
}

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [drinks, setDrinks] = useState<Drink[]>(DRINKS);
  const [combos, setCombos] = useState<ComboDeal[]>(COMBO_DEALS);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(PROMO_CODES);
  const [branches, setBranches] = useState<StoreBranch[]>(STORE_BRANCHES);
  const [backendOnline, setBackendOnline] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => loadJSON(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadJSON(WISHLIST_STORAGE_KEY, ['matcha-latte-kem-muoi', 'ca-phe-muoi']),
  );
  const [myOrderIds, setMyOrderIds] = useState<string[]>(() =>
    loadJSON(MY_ORDER_IDS_STORAGE_KEY, []),
  );
  const [orders, setOrders] = useState<Order[]>([]);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<string>(STORE_BRANCHES[0].id);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(MY_ORDER_IDS_STORAGE_KEY, JSON.stringify(myOrderIds));
  }, [myOrderIds]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const data = await api.getCatalog();
      setDrinks(data.drinks);
      setCombos(data.combos);
      setPromoCodes(data.promoCodes);
      setBranches(data.branches);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const res =
        myOrderIds.length > 0 ? await api.getOrders({ ids: myOrderIds }) : await api.getOrders();
      setOrders(res.orders);
    } catch {
      // Keep existing state if backend unreachable
    }
  }, [myOrderIds]);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    void refreshOrders();
  }, [refreshOrders]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart],
  );

  const activePromo = useMemo(
    () => (promoCode ? promoCodes.find((p) => p.code === promoCode) ?? null : null),
    [promoCode, promoCodes],
  );

  const shippingFee = useMemo(() => {
    if (cart.length === 0 || deliveryMethod === 'pickup') return 0;
    if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
    if (activePromo?.type === 'freeship' && subtotal >= activePromo.minOrder) return 0;
    return STANDARD_SHIPPING_FEE;
  }, [cart.length, deliveryMethod, subtotal, activePromo]);

  const discount = useMemo(() => {
    if (!activePromo || subtotal < activePromo.minOrder) return 0;
    if (activePromo.type === 'percent') {
      const raw = Math.round((subtotal * activePromo.value) / 100);
      return activePromo.maxDiscount ? Math.min(raw, activePromo.maxDiscount) : raw;
    }
    if (activePromo.type === 'fixed') {
      return Math.min(activePromo.value, subtotal);
    }
    return 0;
  }, [activePromo, subtotal]);

  const total = Math.max(0, subtotal + shippingFee - discount);

  const addDrinkToCart = (drink: Drink, customization: DrinkCustomization, quantity = 1) => {
    if (drink.inStock === false) {
      showToast(`"${drink.name}" hiện đang tạm hết hàng`, 'error');
      return;
    }
    const unitPrice = computeUnitPrice(drink.price, customization);
    const cartKey = buildCartKey(drink.id, customization);

    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + quantity } : i,
        );
      }
      return [
        ...prev,
        {
          cartKey,
          drinkId: drink.id,
          name: drink.name,
          image: drink.image,
          basePrice: drink.price,
          unitPrice,
          quantity,
          customization,
        },
      ];
    });

    showToast(`Đã thêm "${drink.name}" (Size ${customization.size}) vào giỏ hàng`);
  };

  const addComboToCart = (combo: ComboDeal) => {
    const cartKey = `combo|${combo.id}`;
    const defaultCustom: DrinkCustomization = {
      size: 'M',
      sweetness: '70%',
      ice: 'Đá vừa',
      toppingIds: [],
      note: '',
    };

    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) => (i.cartKey === cartKey ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          cartKey,
          drinkId: combo.id,
          name: combo.name,
          image: combo.image,
          basePrice: combo.price,
          unitPrice: combo.price,
          quantity: 1,
          customization: defaultCustom,
          isCombo: true,
          comboDetail: combo.description,
        },
      ];
    });

    showToast(`Đã thêm "${combo.name}" vào giỏ hàng`);
  };

  const updateCartQuantity = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode(null);
  };

  const toggleWishlist = (drinkId: string) => {
    const drink = drinks.find((d) => d.id === drinkId);
    setWishlist((prev) => {
      const exists = prev.includes(drinkId);
      if (exists) {
        if (drink) showToast(`Đã bỏ "${drink.name}" khỏi yêu thích`, 'info');
        return prev.filter((id) => id !== drinkId);
      }
      if (drink) showToast(`Đã lưu "${drink.name}" vào mục yêu thích`);
      return [...prev, drinkId];
    });
  };

  const applyPromoCode = async (rawCode: string): Promise<{ ok: boolean; message: string }> => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, message: 'Vui lòng nhập mã ưu đãi.' };

    try {
      const res = await api.validatePromo(code, subtotal);
      setPromoCode(res.promo.code);
      showToast(res.message);
      return { ok: true, message: res.message };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Mã ưu đãi không hợp lệ.';
      return { ok: false, message };
    }
  };

  const removePromoCode = () => {
    setPromoCode(null);
    showToast('Đã gỡ mã ưu đãi', 'info');
  };

  const placeOrder = async (payload: {
    customerName: string;
    customerPhone: string;
    address: string;
    deliveryNote: string;
    paymentMethod: PaymentMethod;
  }): Promise<Order> => {
    const { order } = await api.createOrder({
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      address: payload.address,
      deliveryNote: payload.deliveryNote,
      deliveryMethod,
      branchId: selectedBranchId,
      paymentMethod: payload.paymentMethod,
      promoCode,
      items: cart,
    });

    setMyOrderIds((prev) => [order.id, ...prev.filter((id) => id !== order.id)]);
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
    clearCart();
    showToast(`Đặt hàng thành công! Mã đơn #${order.id}`);
    return order;
  };

  const reorderPastOrder = (order: Order) => {
    setCart((prev) => {
      const next = [...prev];
      for (const item of order.items) {
        const idx = next.findIndex((i) => i.cartKey === item.cartKey);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
        } else {
          next.push({ ...item });
        }
      }
      return next;
    });
    showToast(`Đã thêm lại ${order.items.length} món từ đơn #${order.id} vào giỏ hàng`);
  };

  const lookupOrdersByPhone = async (phone: string): Promise<Order[]> => {
    const { orders: found } = await api.getOrders({ phone: phone.trim() });
    setOrders(found);
    return found;
  };

  const subscribeNewsletter = async (email: string): Promise<void> => {
    await api.subscribeNewsletter(email);
    showToast('Chào mừng bạn đến SƯƠNG Club! Email của bạn đã được lưu.');
  };

  return (
    <StoreContext.Provider
      value={{
        drinks,
        combos,
        promoCodes,
        branches,
        backendOnline,
        cart,
        wishlist,
        orders,
        promoCode,
        selectedBranchId,
        deliveryMethod,
        toasts,
        cartCount,
        subtotal,
        shippingFee,
        discount,
        total,
        refreshCatalog,
        refreshOrders,
        addDrinkToCart,
        addComboToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        applyPromoCode,
        removePromoCode,
        setSelectedBranchId,
        setDeliveryMethod,
        placeOrder,
        reorderPastOrder,
        lookupOrdersByPhone,
        subscribeNewsletter,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
