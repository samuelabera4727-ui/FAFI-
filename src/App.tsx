import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppRoute,
  CartItem,
  Category,
  CustomerAccount,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  StoreSettings,
  ToastMessage,
} from './types/store';
import {
  DEFAULT_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from './data/catalog';
import { storeStorage } from './utils/storage';
import { generateId, getEffectivePrice } from './utils/format';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ToastContainer } from './components/ToastContainer';
import { StorefrontHome } from './components/StorefrontHome';
import { CatalogView } from './components/CatalogView';
import { ProductDetailView } from './components/ProductDetailView';
import { CartPageView } from './components/CartPageView';
import { CheckoutView } from './components/CheckoutView';
import {
  LoginView,
  OrderHistoryView,
  RegisterView,
  WishlistView,
} from './components/AccountViews';
import { AboutView, ContactView } from './components/EditorialPages';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    storeStorage.getProducts(INITIAL_PRODUCTS)
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    storeStorage.getCategories(INITIAL_CATEGORIES)
  );
  const [cart, setCart] = useState<CartItem[]>(() => storeStorage.getCart());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    storeStorage.getWishlist()
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    storeStorage.getOrders(INITIAL_ORDERS)
  );
  const [customers, setCustomers] = useState<CustomerAccount[]>(() =>
    storeStorage.getCustomers()
  );
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(() =>
    storeStorage.getActiveCustomerId()
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    storeStorage.getSettings(DEFAULT_SETTINGS)
  );
  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(() =>
    storeStorage.getAdminSession()
  );

  // Navigation & UI state
  const [route, setRoute] = useState<AppRoute>('home');
  const [previousCatalogRoute, setPreviousCatalogRoute] = useState<AppRoute>('shop');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist changes to localStorage
  useEffect(() => storeStorage.saveProducts(products), [products]);
  useEffect(() => storeStorage.saveCategories(categories), [categories]);
  useEffect(() => storeStorage.saveCart(cart), [cart]);
  useEffect(() => storeStorage.saveWishlist(wishlistIds), [wishlistIds]);
  useEffect(() => storeStorage.saveOrders(orders), [orders]);
  useEffect(() => storeStorage.saveCustomers(customers), [customers]);
  useEffect(() => storeStorage.saveActiveCustomerId(activeCustomerId), [activeCustomerId]);
  useEffect(() => storeStorage.saveSettings(settings), [settings]);
  useEffect(() => storeStorage.saveAdminSession(adminAuthenticated), [adminAuthenticated]);

  const activeCustomer = useMemo(
    () => customers.find((c) => c.id === activeCustomerId) || null,
    [customers, activeCustomerId]
  );

  const notify = useCallback(
    (message: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, category?: string) => {
    if (nextRoute === 'shop') {
      setPreviousCatalogRoute(nextRoute);
      setSelectedCategory(category || 'all');
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleViewProduct = useCallback(
    (productId: string) => {
      if (route === 'shop') {
        setPreviousCatalogRoute(route);
      }
      setSelectedProductId(productId);
      setRoute('product');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route]
  );

  const handleAddToCart = useCallback(
    (product: Product, color: string, quantity = 1) => {
      if (product.stock <= 0) {
        notify('This item is currently out of stock.', 'error');
        return;
      }

      const unitPrice = getEffectivePrice(product.price, product.discountPrice);
      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (i) => i.productId === product.id && i.color === color
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(product.stock, updated[existingIndex].quantity + quantity);
          updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            image: product.image,
            price: unitPrice,
            originalPrice: product.price,
            color,
            quantity: Math.min(product.stock, quantity),
            category: product.category,
          },
        ];
      });

      notify(`Added ${product.name} (${color}) to your bag.`, 'success');
      setCartOpen(true);
    },
    [notify]
  );

  const handleUpdateCartQty = useCallback(
    (productId: string, color: string, delta: number) => {
      const product = products.find((p) => p.id === productId);
      const maxStock = product?.stock ?? 99;
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.productId !== productId || item.color !== color) return item;
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            return { ...item, quantity: Math.min(maxStock, nextQty) };
          })
          .filter((x): x is CartItem => x !== null)
      );
    },
    [products]
  );

  const handleRemoveCartItem = useCallback(
    (productId: string, color: string) => {
      setCart((prev) =>
        prev.filter((item) => !(item.productId === productId && item.color === color))
      );
      notify('Item removed from your bag.', 'info');
    },
    [notify]
  );

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        notify(
          exists ? 'Removed from your wishlist.' : 'Saved to your wishlist.',
          'info'
        );
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [notify]
  );

  const handleSubscribeNewsletter = useCallback(
    (email: string) => {
      const existing = storeStorage.getNewsletterSubscribers();
      if (!existing.includes(email.toLowerCase())) {
        storeStorage.saveNewsletterSubscribers([...existing, email.toLowerCase()]);
      }
      notify('Welcome to the FAFI DESIGN private list.', 'success');
    },
    [notify]
  );

  const handlePlaceOrder = useCallback(
    (params: {
      customer: {
        fullName: string;
        phone: string;
        city: string;
        address: string;
        notes?: string;
        email?: string;
      };
      paymentMethod: PaymentMethod;
      channel: 'Web Checkout' | 'WhatsApp';
    }): Order => {
      const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const deliveryFee =
        subtotal >= settings.freeDeliveryThreshold ? 0 : settings.standardDeliveryFee;

      const order: Order = {
        id: generateId('LB').slice(0, 8),
        customerId: activeCustomer?.id,
        customer: params.customer,
        items: cart,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        paymentMethod: params.paymentMethod,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        channel: params.channel,
      };

      setOrders((prev) => [order, ...prev]);

      // Decrement demo stock counts
      setProducts((prev) =>
        prev.map((prod) => {
          const orderedQty = cart
            .filter((item) => item.productId === prod.id)
            .reduce((sum, item) => sum + item.quantity, 0);
          if (orderedQty === 0) return prod;
          return { ...prod, stock: Math.max(0, prod.stock - orderedQty) };
        })
      );

      setCart([]);
      notify(`Order #${order.id} placed (demo confirmation).`, 'success');
      return order;
    },
    [cart, settings, activeCustomer, notify]
  );

  // Customer Demo Auth
  const handleCustomerRegister = useCallback(
    (params: { fullName: string; email: string; phone: string; password: string }) => {
      if (customers.some((c) => c.email.toLowerCase() === params.email.toLowerCase())) {
        return 'An account with this email already exists.';
      }
      const account: CustomerAccount = {
        id: generateId('CUST'),
        fullName: params.fullName,
        email: params.email.toLowerCase(),
        phone: params.phone,
        passwordHash: btoa(params.password), // Demo encoding only
        createdAt: new Date().toISOString(),
      };
      setCustomers((prev) => [...prev, account]);
      setActiveCustomerId(account.id);
      notify(`Welcome, ${account.fullName}. Your account is ready.`, 'success');
      navigate('orders');
      return null;
    },
    [customers, navigate, notify]
  );

  const handleCustomerLogin = useCallback(
    (email: string, password: string) => {
      const account = customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
      if (!account || account.passwordHash !== btoa(password)) {
        return 'Invalid email or password. Please register first if you are new.';
      }
      setActiveCustomerId(account.id);
      notify(`Welcome back, ${account.fullName}.`, 'success');
      navigate('orders');
      return null;
    },
    [customers, navigate, notify]
  );

  const handleCustomerLogout = useCallback(() => {
    setActiveCustomerId(null);
    notify('You have signed out.', 'info');
    navigate('home');
  }, [navigate, notify]);

  // Admin Handlers
  const handleSaveProduct = useCallback(
    (product: Product) => {
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        return exists ? prev.map((p) => (p.id === product.id ? product : p)) : [product, ...prev];
      });
      notify(`Saved "${product.name}".`, 'success');
    },
    [notify]
  );

  const handleDeleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      notify('Product removed from catalog.', 'info');
    },
    [notify]
  );

  const handleUpdateStock = useCallback((productId: string, newStock: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
    );
  }, []);

  const handleAddCategory = useCallback(
    (category: Category) => {
      setCategories((prev) => [...prev, category]);
      notify(`Added category "${category.name}".`, 'success');
    },
    [notify]
  );

  const handleDeleteCategory = useCallback(
    (categoryId: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      notify('Category removed.', 'info');
    },
    [notify]
  );

  const handleUpdateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
      notify(`Order #${orderId} updated to ${status}.`, 'success');
    },
    [notify]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [products, selectedProductId]
  );

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return products
      .filter((p) => p.id !== selectedProduct.id)
      .slice(0, 3);
  }, [products, selectedProduct]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1EB] text-[#24211F]">
      <Navbar
        route={route}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        activeCustomer={activeCustomer}
        searchQuery={searchQuery}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => navigate('shop')}
      />

      <main className="flex-1">
        {route === 'home' && (
          <StorefrontHome
            products={products}
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onViewProduct={handleViewProduct}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            onSubscribe={handleSubscribeNewsletter}
          />
        )}

        {route === 'shop' && (
          <CatalogView
            title="All Collections"
            subtitle="Explore every handbag, shoulder bag, evening clutch, office tote, and travel carry in Ethiopian Birr (ETB)."
            products={products}
            categories={categories}
            wishlistIds={wishlistIds}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            onSearchChange={setSearchQuery}
            onSelectCategory={setSelectedCategory}
            onViewProduct={handleViewProduct}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {route === 'product' && selectedProduct && (
          <ProductDetailView
            key={selectedProduct.id}
            product={selectedProduct}
            relatedProducts={relatedProducts}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            wishlistIds={wishlistIds}
            settings={settings}
            onBack={() => navigate(previousCatalogRoute)}
            onViewProduct={handleViewProduct}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {route === 'cart' && (
          <CartPageView
            items={cart}
            settings={settings}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onNavigate={navigate}
          />
        )}

        {route === 'checkout' && (
          <CheckoutView
            items={cart}
            activeCustomer={activeCustomer}
            settings={settings}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={navigate}
          />
        )}

        {route === 'about' && <AboutView onNavigate={navigate} />}

        {route === 'contact' && (
          <ContactView settings={settings} onNotify={(msg) => notify(msg, 'success')} />
        )}

        {route === 'wishlist' && (
          <WishlistView
            products={products}
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onViewProduct={handleViewProduct}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {route === 'login' && (
          <LoginView onLogin={handleCustomerLogin} onNavigate={navigate} />
        )}

        {route === 'register' && (
          <RegisterView onRegister={handleCustomerRegister} onNavigate={navigate} />
        )}

        {route === 'orders' && (
          <OrderHistoryView
            activeCustomer={activeCustomer}
            orders={orders}
            onLogout={handleCustomerLogout}
            onNavigate={navigate}
          />
        )}

        {route === 'admin' && (
          <AdminDashboard
            isAuthenticated={adminAuthenticated}
            products={products}
            categories={categories}
            orders={orders}
            settings={settings}
            onLogin={() => setAdminAuthenticated(true)}
            onLogout={() => setAdminAuthenticated(false)}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateStock={handleUpdateStock}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onSaveSettings={setSettings}
            onNotify={notify}
          />
        )}
      </main>

      <Footer
        settings={settings}
        onNavigate={navigate}
        onSubscribe={handleSubscribeNewsletter}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onContinueShopping={() => navigate('shop')}
        onCheckout={() => {
          setCartOpen(false);
          navigate('checkout');
        }}
        onViewCartPage={() => navigate('cart')}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
