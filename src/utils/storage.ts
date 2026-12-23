import {
  CartItem,
  Category,
  CustomerAccount,
  Order,
  Product,
  StoreSettings,
} from '../types/store';

/**
 * Storage Repository Layer
 * Demo implementation backed by localStorage.
 * Designed with clean keys & typed helpers so each method can later be swapped
 * for REST / GraphQL calls to a secure production backend.
 */

const KEYS = {
  products: 'luxe_bags_products_v1',
  categories: 'luxe_bags_categories_v1',
  cart: 'luxe_bags_cart_v1',
  wishlist: 'luxe_bags_wishlist_v1',
  orders: 'luxe_bags_orders_v1',
  customers: 'luxe_bags_customers_v1',
  activeCustomer: 'luxe_bags_active_customer_v1',
  settings: 'luxe_bags_settings_v1',
  newsletter: 'luxe_bags_newsletter_v1',
  adminSession: 'luxe_bags_admin_session_v1',
} as const;

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully ignore storage quota issues in demo mode
  }
}

const LEGACY_CATEGORIES = new Set([
  'Luxury Handbags',
  'Shoulder Bags',
  'Ladies Shoulder Bags',
  'Crossbody Bags',
  'Tote Bags',
  'Mini Bags',
  'Evening Bags',
  'Clutch Bags',
  'Backpacks',
  'Ladies Backpacks',
  'Office Bags',
  'Travel Bags',
]);

function normalizeCategoryName(name: string): string {
  return LEGACY_CATEGORIES.has(name) ? 'Bags' : name;
}

export const storeStorage = {
  getProducts: (fallback: Product[]) => {
    const saved = readJSON<Array<Product & { gender?: string }>>(KEYS.products, fallback)
      .filter((p) => p.gender !== 'men')
      .map(({ gender: _gender, ...rest }) => ({
        ...rest,
        category: normalizeCategoryName(rest.category),
      }));
    const existingIds = new Set(saved.map((p) => p.id));
    const missingNew = fallback.filter(
      (p) => p.id.startsWith('fd-n-') && !existingIds.has(p.id)
    );
    return missingNew.length > 0 ? [...missingNew, ...saved] : saved;
  },
  saveProducts: (items: Product[]) => writeJSON(KEYS.products, items),

  getCategories: (fallback: Category[]) => {
    const saved = readJSON<Array<Category & { gender?: string }>>(KEYS.categories, fallback)
      .filter((c) => c.gender !== 'men')
      .filter((c) => !LEGACY_CATEGORIES.has(c.name))
      .map(({ gender: _gender, ...rest }) => rest);
    return saved.length > 0 ? saved : fallback;
  },
  saveCategories: (items: Category[]) => writeJSON(KEYS.categories, items),

  getCart: () =>
    readJSON<CartItem[]>(KEYS.cart, []).map((item) => ({
      ...item,
      category: normalizeCategoryName(item.category),
    })),
  saveCart: (items: CartItem[]) => writeJSON(KEYS.cart, items),

  getWishlist: () => readJSON<string[]>(KEYS.wishlist, []),
  saveWishlist: (ids: string[]) => writeJSON(KEYS.wishlist, ids),

  getOrders: (fallback: Order[]) =>
    readJSON<Order[]>(KEYS.orders, fallback).map((order) => ({
      ...order,
      items: order.items.map((item) => ({
        ...item,
        category: normalizeCategoryName(item.category),
      })),
    })),
  saveOrders: (items: Order[]) => writeJSON(KEYS.orders, items),

  getCustomers: () => readJSON<CustomerAccount[]>(KEYS.customers, []),
  saveCustomers: (items: CustomerAccount[]) => writeJSON(KEYS.customers, items),

  getActiveCustomerId: () => readJSON<string | null>(KEYS.activeCustomer, null),
  saveActiveCustomerId: (id: string | null) => writeJSON(KEYS.activeCustomer, id),

  getSettings: (fallback: StoreSettings) => {
    const saved = readJSON<Partial<StoreSettings>>(KEYS.settings, {});
    const merged: StoreSettings = {
      ...fallback,
      ...saved,
    };
    if (merged.storeAddress === 'Bole Medhanialem, Edna Mall Corridor, Suite 204, Addis Ababa') {
      merged.storeAddress = fallback.storeAddress;
    }
    if (merged.storePhone === '+251 911 245 678') {
      merged.storePhone = fallback.storePhone;
    }
    if (merged.storeEmail === 'concierge@luxebags.et') {
      merged.storeEmail = fallback.storeEmail;
    }
    return merged;
  },
  saveSettings: (settings: StoreSettings) => writeJSON(KEYS.settings, settings),

  getNewsletterSubscribers: () => readJSON<string[]>(KEYS.newsletter, []),
  saveNewsletterSubscribers: (emails: string[]) => writeJSON(KEYS.newsletter, emails),

  getAdminSession: () => readJSON<boolean>(KEYS.adminSession, false),
  saveAdminSession: (active: boolean) => writeJSON(KEYS.adminSession, active),
};
