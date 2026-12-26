import type {
  CartItem,
  ComboDeal,
  DeliveryMethod,
  Drink,
  Order,
  OrderStatus,
  PaymentMethod,
  PromoCode,
  StoreBranch,
} from '../types';

export interface CatalogResponse {
  drinks: Drink[];
  combos: ComboDeal[];
  promoCodes: PromoCode[];
  branches: StoreBranch[];
}

export interface AdminDashboardData {
  stats: {
    totalRevenue: number;
    totalOrders: number;
    activeOrders: number;
    completedOrders: number;
    totalDrinks: number;
    outOfStockDrinks: number;
    subscribersCount: number;
  };
  orders: Order[];
  drinks: Drink[];
  promos: PromoCode[];
  subscribers: Array<{ id: number; email: string; created_at: string }>;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string; message?: string };
  if (!res.ok) {
    throw new Error(data.error || data.message || `HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  getCatalog: () => request<CatalogResponse>('/api/catalog'),

  validatePromo: (code: string, subtotal: number) =>
    request<{
      valid: boolean;
      promo: PromoCode;
      discount: number;
      freeShipping: boolean;
      message: string;
    }>('/api/promos/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),

  getOrders: (params?: { ids?: string[]; phone?: string }) => {
    const query = new URLSearchParams();
    if (params?.ids?.length) query.set('ids', params.ids.join(','));
    if (params?.phone) query.set('phone', params.phone);
    const qs = query.toString();
    return request<{ orders: Order[] }>(`/api/orders${qs ? `?${qs}` : ''}`);
  },

  createOrder: (payload: {
    customerName: string;
    customerPhone: string;
    address: string;
    deliveryNote: string;
    deliveryMethod: DeliveryMethod;
    branchId: string;
    paymentMethod: PaymentMethod;
    promoCode: string | null;
    items: CartItem[];
  }) =>
    request<{ order: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  subscribeNewsletter: (email: string) =>
    request<{ ok: boolean; email: string }>('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  // Admin APIs
  adminLogin: (username: string, password: string) =>
    request<{ token: string; adminName: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  getAdminDashboard: (token: string) =>
    request<AdminDashboardData>('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  updateOrderStatus: (token: string, orderId: string, status: OrderStatus) =>
    request<{ order: Order }>(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    }),

  createDrink: (
    token: string,
    payload: {
      name: string;
      englishName: string;
      category: string;
      price: number;
      description: string;
      calories: number;
      caffeineLevel: string;
      image: string;
    },
  ) =>
    request<{ drink: Drink }>('/api/admin/drinks', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  updateDrink: (
    token: string,
    drinkId: string,
    payload: { name?: string; price?: number; description?: string; inStock?: boolean },
  ) =>
    request<{ drink: Drink }>(`/api/admin/drinks/${encodeURIComponent(drinkId)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  deleteDrink: (token: string, drinkId: string) =>
    request<{ ok: boolean }>(`/api/admin/drinks/${encodeURIComponent(drinkId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),

  createPromo: (
    token: string,
    payload: {
      code: string;
      title: string;
      description: string;
      type: 'percent' | 'fixed' | 'freeship';
      value: number;
      minOrder: number;
      maxDiscount?: number;
    },
  ) =>
    request<{ promo: PromoCode }>('/api/admin/promos', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  togglePromo: (token: string, code: string, active: boolean) =>
    request<{ promo: PromoCode }>(`/api/admin/promos/${encodeURIComponent(code)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ active }),
    }),
};
