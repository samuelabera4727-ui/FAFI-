export type AppRoute =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'about'
  | 'contact'
  | 'login'
  | 'register'
  | 'wishlist'
  | 'orders'
  | 'admin';

export type PaymentMethod = 'Telebirr' | 'CBE Birr' | 'Cash on Delivery';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number; // ETB
  discountPrice?: number; // ETB
  description: string;
  details: string[];
  material: string;
  dimensions: string;
  image: string;
  imagePosition?: string;
  imageScale?: number;
  colors: ProductColor[];
  stock: number;
  sku: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  price: number; // effective unit price in ETB
  originalPrice: number;
  color: string;
  quantity: number;
  category: string;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string; // Demo only — replace with server-side bcrypt/Argon2 auth
  createdAt: string;
}

export interface OrderCustomerInfo {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  email?: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customer: OrderCustomerInfo;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  channel: 'Web Checkout' | 'WhatsApp';
}

export interface StoreSettings {
  whatsappNumber: string; // international digits only e.g. 251911000000
  telegramNumber?: string; // international digits only e.g. 251913828275
  telegramUsername?: string; // e.g. Fafifafina (without @)
  tiktokHandle?: string; // e.g. fafidesign (without @)
  freeDeliveryThreshold: number; // ETB
  standardDeliveryFee: number; // ETB
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}
