export type CategoryId =
  | 'all'
  | 'fruit-tea'
  | 'coffee'
  | 'milk-tea'
  | 'cold-pressed'
  | 'signature';

export interface Category {
  id: CategoryId;
  label: string;
  subtitle: string;
}

export interface Drink {
  id: string;
  name: string;
  englishName: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  originalPrice?: number;
  description: string;
  ingredients: string[];
  image: string;
  calories: number;
  rating: number;
  reviewCount: number;
  prepMinutes: number;
  badges?: ('Bán chạy' | 'Mới' | 'Ít calo' | 'Đặc sản')[];
  caffeineLevel: 'Không' | 'Nhẹ' | 'Vừa' | 'Đậm';
  inStock?: boolean;
  recommendedOptions?: {
    size?: SizeId;
    sweetness?: SweetnessLevel;
    ice?: IceLevel;
    toppingIds?: string[];
  };
}

export type SizeId = 'M' | 'L' | 'XL';

export interface SizeOption {
  id: SizeId;
  label: string;
  volume: string;
  priceDelta: number;
}

export type SweetnessLevel = '0%' | '30%' | '50%' | '70%' | '100%';
export type IceLevel = 'Không đá' | 'Ít đá' | 'Đá vừa' | 'Đá riêng';

export interface ToppingOption {
  id: string;
  name: string;
  price: number;
  tag?: string;
}

export interface DrinkCustomization {
  size: SizeId;
  sweetness: SweetnessLevel;
  ice: IceLevel;
  toppingIds: string[];
  note: string;
}

export interface CartItem {
  cartKey: string;
  drinkId: string;
  name: string;
  image: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  customization: DrinkCustomization;
  isCombo?: boolean;
  comboDetail?: string;
}

export interface ComboDeal {
  id: string;
  name: string;
  tagline: string;
  description: string;
  drinkIds: string[];
  price: number;
  originalPrice: number;
  badge: string;
  image: string;
}

export interface PromoCode {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'fixed' | 'freeship';
  value: number;
  minOrder: number;
  maxDiscount?: number;
  active?: boolean;
  usedCount?: number;
}

export interface StoreBranch {
  id: string;
  name: string;
  district: string;
  address: string;
  hours: string;
  phone: string;
  features: string[];
  distanceLabel: string;
}

export interface CustomerReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  drinkName: string;
  comment: string;
  date: string;
}

export type DeliveryMethod = 'delivery' | 'pickup';
export type PaymentMethod = 'cod' | 'vietqr' | 'momo' | 'zalopay';
export type OrderStatus = 'confirmed' | 'brewing' | 'delivering' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  deliveryMethod: DeliveryMethod;
  branchId: string;
  customerName: string;
  customerPhone: string;
  address: string;
  deliveryNote: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  promoCode: string | null;
  total: number;
  estimatedMinutes: number;
}
