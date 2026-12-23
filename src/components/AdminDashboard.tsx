import { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  FolderOpen,
  Boxes,
  ClipboardList,
  BarChart3,
  Plus,
  Pencil,
  Trash2,
  Download,
  LogOut,
  ShieldAlert,
  Minus,
} from 'lucide-react';
import {
  Category,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types/store';
import { IMAGE_PRESETS } from '../data/catalog';
import {
  exportOrdersToCSV,
  formatETB,
  generateId,
  getEffectivePrice,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface AdminDashboardProps {
  isAuthenticated: boolean;
  products: Product[];
  categories: Category[];
  orders: Order[];
  settings: StoreSettings;
  onLogin: () => void;
  onLogout: () => void;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateStock: (productId: string, newStock: number) => void;
  onAddCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onSaveSettings: (settings: StoreSettings) => void;
  onNotify: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

type AdminTab = 'overview' | 'products' | 'categories' | 'inventory' | 'orders' | 'reports';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function AdminDashboard({
  isAuthenticated,
  products,
  categories,
  orders,
  settings,
  onLogin,
  onLogout,
  onSaveProduct,
  onDeleteProduct,
  onUpdateStock,
  onAddCategory,
  onDeleteCategory,
  onUpdateOrderStatus,
  onSaveSettings,
  onNotify,
}: AdminDashboardProps) {
  const [loginEmail, setLoginEmail] = useState('admin@fafidesign.et');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);

  // Product Form State
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pDiscountPrice, setPDiscountPrice] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pMaterial, setPMaterial] = useState('Full-Grain Calfskin Leather');
  const [pDimensions, setPDimensions] = useState('28 cm × 21 cm × 11 cm');
  const [pDescription, setPDescription] = useState('');
  const [pImage, setPImage] = useState<string>(IMAGE_PRESETS[0].url);
  const [pFeatured, setPFeatured] = useState(false);
  const [pNew, setPNew] = useState(true);
  const [pBest, setPBest] = useState(false);

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Settings Form State
  const [waNumber, setWaNumber] = useState(settings.whatsappNumber);
  const [tgNumber, setTgNumber] = useState(settings.telegramNumber || '251913828275');
  const [tgUsername, setTgUsername] = useState(settings.telegramUsername || 'Fafifafina');
  const [tiktokHandle, setTiktokHandle] = useState(settings.tiktokHandle || 'fafidesign');
  const [shopAddress, setShopAddress] = useState(settings.storeAddress);
  const [freeThreshold, setFreeThreshold] = useState(String(settings.freeDeliveryThreshold));
  const [deliveryFee, setDeliveryFee] = useState(String(settings.standardDeliveryFee));

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      loginEmail.trim().toLowerCase() === 'admin@fafidesign.et' &&
      loginPassword === 'fafi2026'
    ) {
      setLoginError('');
      onLogin();
      onNotify('Signed in to Admin Demo Console.', 'success');
    } else {
      setLoginError('Use demo credentials: admin@fafidesign.et / fafi2026');
    }
  };

  const openAddProduct = () => {
    setEditingProduct(null);
    setPName('');
    const firstCat = categories[0]?.name || 'Bags';
    setPCategory(firstCat);
    setPPrice('');
    setPDiscountPrice('');
    setPStock('10');
    setPMaterial('Full-Grain Calfskin Leather');
    setPDimensions('28 cm × 21 cm × 11 cm');
    setPDescription('');
    setPImage(IMAGE_PRESETS[0].url);
    setPFeatured(false);
    setPNew(true);
    setPBest(false);
    setShowProductForm(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setPName(product.name);
    setPCategory(product.category);
    setPPrice(String(product.price));
    setPDiscountPrice(product.discountPrice ? String(product.discountPrice) : '');
    setPStock(String(product.stock));
    setPMaterial(product.material);
    setPDimensions(product.dimensions);
    setPDescription(product.description);
    setPImage(product.image);
    setPFeatured(Boolean(product.isFeatured));
    setPNew(Boolean(product.isNewArrival));
    setPBest(Boolean(product.isBestSeller));
    setShowProductForm(true);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(pPrice);
    const numericDiscount = pDiscountPrice.trim() ? Number(pDiscountPrice) : undefined;
    const numericStock = Math.max(0, Math.floor(Number(pStock) || 0));

    if (!pName.trim() || !numericPrice || numericPrice <= 0) {
      onNotify('Enter a valid product name and ETB price.', 'error');
      return;
    }

    const record: Product = {
      id: editingProduct ? editingProduct.id : generateId('lb'),
      name: pName.trim(),
      category: pCategory || categories[0]?.name || 'Bags',
      price: numericPrice,
      discountPrice:
        numericDiscount && numericDiscount > 0 && numericDiscount < numericPrice
          ? numericDiscount
          : undefined,
      description: pDescription.trim() || 'Hand-finished luxury leather carry by FAFI DESIGN.',
      details: editingProduct?.details || [
        'Full-grain selected leather exterior',
        'Brushed antique brass hardware',
        'Protective cotton dust bag included',
      ],
      material: pMaterial.trim() || 'Full-Grain Leather',
      dimensions: pDimensions.trim() || '28 cm × 21 cm × 11 cm',
      image: pImage,
      colors: editingProduct?.colors || [
        { name: 'Espresso Noir', hex: '#24211F' },
        { name: 'Warm Camel', hex: '#B08A5A' },
      ],
      stock: numericStock,
      sku: editingProduct?.sku || generateId('LB').slice(0, 9),
      isFeatured: pFeatured,
      isNewArrival: pNew,
      isBestSeller: pBest,
      createdAt: editingProduct?.createdAt || new Date().toISOString(),
    };

    onSaveProduct(record);
    setShowProductForm(false);
    setEditingProduct(null);
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      onNotify('Please enter a category name.', 'error');
      return;
    }
    if (
      categories.some(
        (c) => c.name.toLowerCase() === catName.trim().toLowerCase()
      )
    ) {
      onNotify('That category already exists.', 'error');
      return;
    }
    onAddCategory({
      id: generateId('cat'),
      name: catName.trim(),
      description: catDesc.trim() || 'Curated FAFI DESIGN collection.',
    });
    setCatName('');
    setCatDesc('');
  };

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...settings,
      whatsappNumber: waNumber.replace(/\D/g, '') || settings.whatsappNumber,
      telegramNumber: tgNumber.replace(/\D/g, '') || settings.telegramNumber || '251913828275',
      telegramUsername: tgUsername.replace(/^@/, '').trim() || 'Fafifafina',
      tiktokHandle: tiktokHandle.replace(/^@/, '').trim() || 'fafidesign',
      storeAddress: shopAddress.trim() || settings.storeAddress,
      freeDeliveryThreshold: Math.max(0, Number(freeThreshold) || 15000),
      standardDeliveryFee: Math.max(0, Number(deliveryFee) || 0),
    });
    onNotify('Store checkout & contact settings saved.', 'success');
  };

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalSales = validOrders.reduce((sum, o) => sum + o.total, 0);
    const lowStockCount = products.filter((p) => p.stock <= 5).length;

    const categorySales: Record<string, number> = {};
    validOrders.forEach((o) => {
      o.items.forEach((i) => {
        categorySales[i.category] = (categorySales[i.category] || 0) + i.price * i.quantity;
      });
    });

    const paymentBreakdown: Record<string, number> = {
      Telebirr: 0,
      'CBE Birr': 0,
      'Cash on Delivery': 0,
    };
    validOrders.forEach((o) => {
      paymentBreakdown[o.paymentMethod] = (paymentBreakdown[o.paymentMethod] || 0) + o.total;
    });

    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalSales,
      lowStockCount,
      categorySales: Object.entries(categorySales).sort((a, b) => b[1] - a[1]),
      paymentBreakdown,
    };
  }, [products, orders]);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 md:py-24">
        <div className="bg-[#FFFFFF] border border-[#E8DFD3] p-8 sm:p-10 space-y-6">
          <div className="text-center">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
              Store Operations
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-[#24211F]">Admin Sign In</h1>
          </div>

          <div className="p-3.5 bg-[#F5F1EB] border border-[#E8DFD3] flex items-start gap-2.5 text-xs text-[#24211F]/75">
            <ShieldAlert className="h-4 w-4 text-[#8F6D42] shrink-0 mt-0.5" />
            <p>
              <strong>Frontend Demo Login:</strong> Use{' '}
              <span className="font-mono">admin@fafidesign.et</span> and password{' '}
              <span className="font-mono">fafi2026</span>. Replace with real server-side RBAC
              authentication in production.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#24211F] mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#24211F] mb-1.5">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter fafi2026"
                className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
              />
            </div>
            {loginError && <p className="text-xs text-[#9E3A2F]">{loginError}</p>}
            <button
              type="submit"
              className="w-full h-12 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
            >
              Access Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const maxCatSale = Math.max(1, ...stats.categorySales.map(([, v]) => v));

  return (
    <div className="mx-auto max-w-[1360px] px-6 sm:px-10 py-10 md:py-14">
      {/* Header */}
      <div className="pb-6 border-b border-[#E8DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
            FAFI DESIGN Management
          </p>
          <h1 className="mt-1 font-serif text-4xl font-medium text-[#24211F]">Admin Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 h-10 px-4 border border-[#E8DFD3] bg-[#FFFFFF] text-xs font-medium text-[#24211F] hover:border-[#24211F] cursor-pointer self-start"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="py-5 flex items-center gap-2 overflow-x-auto border-b border-[#E8DFD3]">
        {(
          [
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'products', label: 'Products', icon: ShoppingBag },
            { id: 'categories', label: 'Categories', icon: FolderOpen },
            { id: 'inventory', label: 'Inventory', icon: Boxes },
            { id: 'orders', label: 'Orders', icon: ClipboardList },
            { id: 'reports', label: 'Reports & Settings', icon: BarChart3 },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`h-10 px-4 flex items-center gap-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === id
                ? 'bg-[#24211F] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#24211F]/75 border border-[#E8DFD3] hover:border-[#24211F]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="pt-8">
        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-[#FFFFFF] border border-[#E8DFD3] p-6">
                <p className="text-xs uppercase tracking-[0.08em] text-[#24211F]/60">
                  Total Sales
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#24211F] tabular-nums">
                  {formatETB(stats.totalSales)}
                </p>
              </div>
              <div className="bg-[#FFFFFF] border border-[#E8DFD3] p-6">
                <p className="text-xs uppercase tracking-[0.08em] text-[#24211F]/60">
                  Total Orders
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#24211F] tabular-nums">
                  {stats.totalOrders}
                </p>
              </div>
              <div className="bg-[#FFFFFF] border border-[#E8DFD3] p-6">
                <p className="text-xs uppercase tracking-[0.08em] text-[#24211F]/60">
                  Total Products
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#24211F] tabular-nums">
                  {stats.totalProducts}
                </p>
              </div>
              <div className="bg-[#FFFFFF] border border-[#E8DFD3] p-6">
                <p className="text-xs uppercase tracking-[0.08em] text-[#24211F]/60">
                  Low Stock Items
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#8F6D42] tabular-nums">
                  {stats.lowStockCount}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E8DFD3] p-6">
                <h2 className="font-serif text-2xl font-medium text-[#24211F] mb-5">
                  Sales by Category
                </h2>
                {stats.categorySales.length === 0 ? (
                  <p className="text-sm text-[#24211F]/60">No recorded sales yet.</p>
                ) : (
                  <div className="space-y-4">
                    {stats.categorySales.map(([cat, amount]) => (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="font-medium text-[#24211F]">{cat}</span>
                          <span className="tabular-nums text-[#24211F]/70">
                            {formatETB(amount)}
                          </span>
                        </div>
                        <div className="h-2 bg-[#F5F1EB]">
                          <div
                            className="h-full bg-[#B08A5A]"
                            style={{ width: `${(amount / maxCatSale) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E8DFD3] p-6">
                <h2 className="font-serif text-2xl font-medium text-[#24211F] mb-4">
                  Recent Orders
                </h2>
                <div className="divide-y divide-[#F5F1EB]">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#24211F] truncate">
                          #{order.id} · {order.customer.fullName}
                        </p>
                        <p className="text-xs text-[#24211F]/60">
                          {order.paymentMethod} · {order.status}
                        </p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-[#24211F]">
                        {formatETB(order.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#24211F]/70 tabular-nums">
                Managing {products.length} products in catalog
              </p>
              <button
                type="button"
                onClick={openAddProduct}
                className="h-10 px-5 bg-[#24211F] text-white text-xs font-semibold tracking-[0.06em] uppercase hover:bg-[#B08A5A] transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Add Product
              </button>
            </div>

            {showProductForm && (
              <form
                onSubmit={handleProductSubmit}
                className="bg-[#FFFFFF] border border-[#24211F] p-6 sm:p-8 space-y-5"
              >
                <h2 className="font-serif text-2xl font-medium text-[#24211F]">
                  {editingProduct ? `Edit: ${editingProduct.name}` : 'New Product'}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1">Product Name *</label>
                    <input
                      type="text"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Category</label>
                    <select
                      value={pCategory}
                      onChange={(e) => setPCategory(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Price (ETB) *</label>
                    <input
                      type="number"
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm tabular-nums"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Discount Price (ETB)
                    </label>
                    <input
                      type="number"
                      value={pDiscountPrice}
                      onChange={(e) => setPDiscountPrice(e.target.value)}
                      placeholder="Optional"
                      className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Stock Quantity</label>
                    <input
                      type="number"
                      value={pStock}
                      onChange={(e) => setPStock(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Material</label>
                    <input
                      type="text"
                      value={pMaterial}
                      onChange={(e) => setPMaterial(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Studio Image Preset</label>
                    <select
                      value={pImage}
                      onChange={(e) => setPImage(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                    >
                      {IMAGE_PRESETS.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-xs font-medium mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={pDescription}
                      onChange={(e) => setPDescription(e.target.value)}
                      className="w-full p-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 text-xs text-[#24211F]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pFeatured}
                      onChange={(e) => setPFeatured(e.target.checked)}
                      className="accent-[#24211F]"
                    />
                    Featured
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pNew}
                      onChange={(e) => setPNew(e.target.checked)}
                      className="accent-[#24211F]"
                    />
                    New Arrival
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pBest}
                      onChange={(e) => setPBest(e.target.checked)}
                      className="accent-[#24211F]"
                    />
                    Best Seller
                  </label>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="h-10 px-6 bg-[#24211F] text-white text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer"
                  >
                    Save Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="h-10 px-6 border border-[#E8DFD3] text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-[#FFFFFF] border border-[#E8DFD3] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E8DFD3] bg-[#F5F1EB]/70 text-xs uppercase tracking-[0.06em] text-[#24211F]/65">
                    <th className="py-3.5 px-4 font-semibold">Product</th>
                    <th className="py-3.5 px-4 font-semibold">Category</th>
                    <th className="py-3.5 px-4 font-semibold">Price</th>
                    <th className="py-3.5 px-4 font-semibold">Stock</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F1EB]">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-[#F5F1EB]/35">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="h-11 w-14 bg-[#F5F1EB] shrink-0 overflow-hidden">
                            <SafeImage
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-[#24211F]">{product.name}</p>
                            <p className="text-xs text-[#24211F]/55">
                              {product.sku}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#24211F]/75 whitespace-nowrap">
                        {product.category}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">
                        <span className="font-medium">
                          {formatETB(getEffectivePrice(product.price, product.discountPrice))}
                        </span>
                        {product.discountPrice && (
                          <span className="ml-2 text-xs text-[#24211F]/45 line-through">
                            {formatETB(product.price)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs">
                        {product.stock <= 5 ? (
                          <span className="text-[#9E3A2F] font-semibold">
                            {product.stock} (Low)
                          </span>
                        ) : (
                          <span>{product.stock}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditProduct(product)}
                          aria-label={`Edit ${product.name}`}
                          className="p-2 text-[#24211F]/70 hover:text-[#B08A5A] cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="p-2 text-[#24211F]/50 hover:text-[#9E3A2F] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCategorySubmit}
              className="lg:col-span-4 bg-[#FFFFFF] border border-[#E8DFD3] p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl font-medium text-[#24211F]">Add Category</h2>
              <div>
                <label className="block text-xs font-medium mb-1">Category Name</label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Weekender Bags"
                  className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full p-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full h-10 bg-[#24211F] text-white text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer"
              >
                Add Category
              </button>
            </form>

            <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#E8DFD3] divide-y divide-[#F5F1EB]">
              {categories.map((cat) => (
                <div key={cat.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-[#24211F]">
                      {cat.name}
                    </p>
                    <p className="text-xs text-[#24211F]/60 mt-0.5">{cat.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="p-2 text-[#24211F]/45 hover:text-[#9E3A2F] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INVENTORY */}
        {activeTab === 'inventory' && (
          <div className="bg-[#FFFFFF] border border-[#E8DFD3] divide-y divide-[#F5F1EB]">
            {products.map((p) => (
              <div
                key={p.id}
                className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="min-w-[200px]">
                  <p className="font-medium text-sm text-[#24211F]">{p.name}</p>
                  <p className="text-xs text-[#24211F]/55">
                    {p.category} · {p.sku}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`text-xs font-medium ${
                      p.stock === 0
                        ? 'text-[#9E3A2F]'
                        : p.stock <= 5
                        ? 'text-[#8F6D42]'
                        : 'text-[#24211F]/65'
                    }`}
                  >
                    {p.stock === 0 ? 'Out of Stock' : p.stock <= 5 ? 'Low Stock' : 'Healthy'}
                  </span>
                  <div className="inline-flex items-center border border-[#E8DFD3]">
                    <button
                      type="button"
                      onClick={() => onUpdateStock(p.id, Math.max(0, p.stock - 1))}
                      className="h-8 w-8 flex items-center justify-center hover:bg-[#F5F1EB] cursor-pointer"
                      aria-label="Decrease stock"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-10 text-center text-xs font-semibold tabular-nums">
                      {p.stock}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateStock(p.id, p.stock + 1)}
                      className="h-8 w-8 flex items-center justify-center hover:bg-[#F5F1EB] cursor-pointer"
                      aria-label="Increase stock"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="bg-[#FFFFFF] border border-[#E8DFD3] p-10 text-center text-sm text-[#24211F]/60">
                No customer orders recorded yet.
              </p>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="bg-[#FFFFFF] border border-[#E8DFD3] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#F5F1EB]">
                    <div>
                      <p className="font-semibold text-sm text-[#24211F] tabular-nums">
                        Order #{order.id} · {order.customer.fullName}
                      </p>
                      <p className="text-xs text-[#24211F]/60 mt-0.5">
                        {order.customer.phone} · {order.customer.city}, {order.customer.address}
                      </p>
                    </div>

                    <select
                      value={order.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Order status for ${order.id}`}
                      className="h-9 px-3 bg-[#F5F1EB] border border-[#E8DFD3] text-xs font-semibold text-[#24211F] cursor-pointer"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-xs text-[#24211F]/80 space-y-1">
                    {order.items.map((item) => (
                      <div key={`${item.productId}-${item.color}`} className="flex justify-between">
                        <span>
                          {item.name} ({item.color}) × {item.quantity}
                        </span>
                        <span className="tabular-nums">
                          {formatETB(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#F5F1EB] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[#24211F]/60">
                      {order.paymentMethod} · {order.channel} ·{' '}
                      {new Date(order.createdAt).toLocaleDateString('en-US')}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-[#24211F]">
                      {formatETB(order.total)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* REPORTS & SETTINGS */}
        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E8DFD3] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif text-2xl font-medium text-[#24211F]">Sales Report</h2>
                <button
                  type="button"
                  onClick={() => exportOrdersToCSV(orders)}
                  className="h-10 px-4 bg-[#24211F] text-white text-xs font-semibold tracking-[0.06em] uppercase flex items-center gap-2 hover:bg-[#B08A5A] transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <p className="text-xs uppercase tracking-[0.08em] text-[#8F6D42] font-semibold">
                  Revenue by Payment Method
                </p>
                {Object.entries(stats.paymentBreakdown).map(([method, amount]) => (
                  <div
                    key={method}
                    className="flex justify-between py-2.5 border-b border-[#F5F1EB]"
                  >
                    <span>{method}</span>
                    <span className="font-semibold tabular-nums">{formatETB(amount)}</span>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSettingsSubmit}
              className="lg:col-span-5 bg-[#FFFFFF] border border-[#E8DFD3] p-6 sm:p-8 space-y-4"
            >
              <h2 className="font-serif text-2xl font-medium text-[#24211F]">
                Checkout Configuration
              </h2>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Shop WhatsApp Number (with country code)
                </label>
                <input
                  type="text"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Shop Telegram Number (with country code)
                </label>
                <input
                  type="text"
                  value={tgNumber}
                  onChange={(e) => setTgNumber(e.target.value)}
                  placeholder="251913828275"
                  className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Telegram Username
                </label>
                <input
                  type="text"
                  value={tgUsername}
                  onChange={(e) => setTgUsername(e.target.value)}
                  placeholder="Fafifafina"
                  className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  TikTok Handle
                </label>
                <input
                  type="text"
                  value={tiktokHandle}
                  onChange={(e) => setTiktokHandle(e.target.value)}
                  placeholder="fafidesign"
                  className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Showroom Address
                </label>
                <input
                  type="text"
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Free Delivery Threshold (ETB)
                </label>
                <input
                  type="number"
                  value={freeThreshold}
                  onChange={(e) => setFreeThreshold(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Standard Delivery Fee (ETB)
                </label>
                <input
                  type="number"
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full h-10 bg-[#24211F] text-white text-xs font-semibold uppercase tracking-[0.06em] hover:bg-[#B08A5A] transition-colors cursor-pointer"
              >
                Save Configuration
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
