import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Search,
  Plus,
  LogOut,
  ExternalLink,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Menu,
  X,
  ChevronLeft,
  ArrowUpRight,
  ReceiptText,
  Eye,
  Download,
} from 'lucide-react';
import logo from '../assets/logo.png';
import adminHero from '../assets/gohard22.jpeg';
import {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct as apiDeleteProduct,
  listOrders,
  updateOrderStatus,
  uploadProductImage,
  adminLogin,
  adminLogout,
  getAdminSession,
} from '../lib/api';
import { Product } from '../types';
import { downloadReceiptPdf, ReceiptOrder } from '../lib/receipt';
import ReceiptPreviewModal from '../components/ReceiptPreviewModal';

const normalizeStatus = (status?: string) => {
  const normalized = (status || 'pending').toLowerCase();
  return normalized === 'canceled' ? 'cancelled' : normalized;
};
const formatStatus = (status?: string) => {
  const normalized = normalizeStatus(status);
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};
const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', dbValue: 'Pending' },
  { value: 'shipped', label: 'Shipped', dbValue: 'Shipped' },
  { value: 'delivered', label: 'Delivered', dbValue: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled', dbValue: 'Cancelled' },
];

const statusPillClass = (status?: string) => {
  const normalized = normalizeStatus(status);
  if (normalized === 'shipped') return 'border-sky-500/30 bg-sky-500/10 text-sky-300';
  if (normalized === 'delivered') return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
  if (normalized === 'cancelled') return 'border-red-500/30 bg-red-500/10 text-red-300';
  return 'border-amber-500/30 bg-amber-500/10 text-amber-300';
};

const CATEGORY_OPTIONS = ['Tops', 'Shorts', 'Caps', 'Jackets', 'Apparel', 'Accessories', 'Unisex'];

const labelClass = 'block font-mono text-[9px] uppercase tracking-[0.22em] text-ash';
const fieldClass =
  'w-full bg-carbon border border-graphite px-4 py-3 font-mono text-[11px] uppercase tracking-[0.04em] text-optic placeholder:text-ash/40 focus:border-optic outline-none transition-colors';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [productSearch, setProductSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');

  // Auth states — session is an HttpOnly cookie issued by /api/auth/login (nothing trusted from localStorage)
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Form states
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Tops');
  const [newPrice, setNewPrice] = useState('');
  const [newCompareAtPrice, setNewCompareAtPrice] = useState('');
  const [newStock, setNewStock] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');

  const resetForm = () => {
    setNewName('');
    setNewCategory('Tops');
    setNewPrice('');
    setNewCompareAtPrice('');
    setNewStock('');
    setNewImageUrl('');
    setSelectedFile(null);
    setSelectedFileName(null);
    setImagePreview(null);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || (!selectedFile && !newImageUrl)) {
      alert('Product name and image are required');
      return;
    }

    try {
      setIsSubmitting(true);
      let finalImageUrl = newImageUrl;

      // 1. Upload image to Neon Object Storage if a file is selected (via /api/upload)
      if (selectedFile) {
        const uploaded = await uploadProductImage(selectedFile);
        finalImageUrl = uploaded.url;
      }

      // 2. Insert into products table (via /api/products)
      await createProduct({
        name: newName,
        category: newCategory,
        price: parseFloat(newPrice) || 0,
        compare_at_price: newCompareAtPrice ? parseFloat(newCompareAtPrice) : null,
        image_url: finalImageUrl,
        stock_quantity: parseInt(newStock) || 0,
      });

      alert('Product dropped successfully!');
      setIsAddModalOpen(false);
      resetForm();
      fetchProducts();
    } catch (error: any) {
      console.error('Error adding product:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const data = await listProducts();
      setProducts(data);
    } catch (error: any) {
      console.error('Error fetching products:', error);
      if (error?.status === 401) setIsLoggedIn(false);
      setProducts([]);
    }
  };

  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!newName) {
      alert('Product name is required');
      return;
    }

    try {
      setIsSubmitting(true);
      let finalImageUrl = newImageUrl || editingProduct.image_url || editingProduct.image;

      if (selectedFile) {
        const uploaded = await uploadProductImage(selectedFile);
        finalImageUrl = uploaded.url;
      }

      await updateProduct(String(editingProduct.id), {
        name: newName,
        category: newCategory,
        price: parseFloat(newPrice) || 0,
        compare_at_price: newCompareAtPrice ? parseFloat(newCompareAtPrice) : null,
        image_url: finalImageUrl,
        stock_quantity: parseInt(newStock) || 0,
      });

      alert('Product updated successfully!');
      setIsEditModalOpen(false);
      resetForm();
      setEditingProduct(null);
      fetchProducts();
    } catch (error: any) {
      console.error('Error updating product:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: string | number) => {
    if (!window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    try {
      await apiDeleteProduct(String(id));

      alert('Product deleted successfully');
      fetchProducts();
    } catch (error: any) {
      console.error('Error deleting product:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const fetchOrders = async () => {
    try {
      const data = await listOrders();
      setOrders(data);
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      if (error?.status === 401) setIsLoggedIn(false);
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    await Promise.all([fetchProducts(), fetchOrders()]);
    setLoading(false);
  };

  // Restore session on load (asks the server if the HttpOnly cookie is still valid)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await getAdminSession();
        if (!cancelled) setIsLoggedIn(!!session.authenticated);
      } catch {
        if (!cancelled) setIsLoggedIn(false);
      } finally {
        if (!cancelled) setAuthChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchDashboardData();
    }
  }, [isLoggedIn]);

  const handleSignOut = async () => {
    try {
      await adminLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    setIsLoggedIn(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      await adminLogin(usernameInput.trim(), passwordInput);
      setPasswordInput('');
      setIsLoggedIn(true);
    } catch (error: any) {
      setAuthError(error?.status === 401 ? 'Access Denied: Invalid Credentials' : error?.message || 'Login failed. Try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setSelectedFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const sidebarItems = [
    { id: 'Overview', icon: LayoutDashboard, label: 'OVERVIEW' },
    { id: 'Products', icon: Package, label: 'PRODUCTS' },
    { id: 'Orders', icon: ShoppingCart, label: 'ORDERS' },
  ];

  const exportOrdersCsv = () => {
    const headers = ['Order ID', 'Date', 'Customer', 'Email', 'Phone', 'WhatsApp', 'Address', 'State', 'Total (NGN)', 'Status'];
    const rows = orders.map((order) => [
      order.id,
      order.created_at || '',
      order.customer_name || '',
      order.email || '',
      order.phone || '',
      order.whatsapp || '',
      order.address || '',
      order.state || '',
      order.total_amount ?? 0,
      order.status || '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GOHARDREPUBLIC-ORDERS-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  /* ---------- Derived lists ---------- */
  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    if (!query) return products;
    return products.filter(
      (product) =>
        (product.name || '').toLowerCase().includes(query) ||
        (product.category || '').toLowerCase().includes(query) ||
        String(product.id).toLowerCase().includes(query),
    );
  }, [products, productSearch]);

  const orderCounts = useMemo(() => {
    const map: Record<string, number> = { All: orders.length };
    orders.forEach((order) => {
      const key = normalizeStatus(order.status);
      map[key] = (map[key] || 0) + 1;
    });
    return map;
  }, [orders]);

  const filteredOrders = useMemo(
    () => (orderFilter === 'All' ? orders : orders.filter((order) => normalizeStatus(order.status) === orderFilter.toLowerCase())),
    [orders, orderFilter],
  );

  const renderOverview = () => {
    const totalRevenue = orders.reduce((acc, order) => acc + (order.total_amount || 0), 0);

    const stats = [
      { label: 'Revenue', value: `₦${totalRevenue.toLocaleString()}`, featured: true },
      { label: 'Live Inventory', value: products.length.toString(), featured: false },
      { label: 'Total Sales', value: orders.length.toString(), featured: false },
    ];

    return (
      <div className="space-y-6 animate-fade-up">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={`flex flex-col justify-between gap-5 sm:gap-8 border p-4 sm:p-6 ${
                stat.featured ? 'border-optic bg-optic text-carbon' : 'border-graphite bg-charcoal text-optic'
              }`}
            >
              <div className="flex items-start justify-between">
                <p className={`font-mono text-[10px] tracking-[0.22em] uppercase ${stat.featured ? 'text-carbon/60' : 'text-ash'}`}>
                  {stat.label}
                </p>
                <ArrowUpRight className={`w-3.5 h-3.5 ${stat.featured ? 'text-carbon' : 'text-ash'}`} />
              </div>
              <div>
                <p className="font-display font-bold text-[clamp(1.4rem,6vw,2.7rem)] leading-none tracking-tight break-words">
                  {stat.value}
                </p>
                <p className={`mt-3 flex items-center gap-2 font-mono text-[9px] tracking-[0.2em] uppercase ${stat.featured ? 'text-carbon/60' : 'text-ash'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${stat.featured ? 'bg-carbon' : 'bg-emerald-400'}`} />
                  real-time
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Recent Sales Activity */}
          <section className="border border-graphite bg-charcoal">
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 sm:py-5 border-b border-graphite">
              <h3 className="font-display font-bold text-base sm:text-lg uppercase tracking-tight text-optic">Recent Sales Activity</h3>
              <button
                type="button"
                onClick={() => setActiveTab('Orders')}
                className="font-mono text-[10px] tracking-[0.2em] uppercase text-ash hover:text-optic transition-colors underline underline-offset-4"
              >
                View All
              </button>
            </div>
            <div className="px-4 sm:px-6 divide-y divide-graphite">
              {orders.slice(0, 5).map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => {
                    setSelectedOrder(order);
                    setIsOrderModalOpen(true);
                  }}
                  className="w-full flex items-center justify-between gap-3 sm:gap-4 py-3.5 sm:py-4 text-left hover:bg-carbon/50 transition-colors -mx-4 sm:-mx-6 px-4 sm:px-6"
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 border border-graphite bg-carbon flex items-center justify-center font-mono text-[10px] text-titanium shrink-0">
                      {(order.customer_name || '??').substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-[0.06em] text-optic truncate">{order.customer_name}</p>
                      <p className="font-mono text-[9px] text-ash uppercase tracking-[0.2em] mt-1">
                        Order #GHR-{order.id.substring(0, 4)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs text-titanium">₦{(order.total_amount || 0).toLocaleString()}</p>
                    <p className="font-mono text-[9px] text-ash uppercase tracking-[0.18em] mt-1">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </button>
              ))}
              {orders.length === 0 && (
                <p className="font-mono text-[10px] text-ash uppercase tracking-[0.24em] text-center py-12">
                  No sales activity yet.
                </p>
              )}
            </div>
          </section>

          {/* Top Selling Drops */}
          <section className="border border-graphite bg-charcoal">
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 sm:py-5 border-b border-graphite">
              <h3 className="font-display font-bold text-base sm:text-lg uppercase tracking-tight text-optic">Top Selling Drops</h3>
              <span className="border border-graphite px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-ash">
                {products.length} Live
              </span>
            </div>
            <div className="p-4 sm:p-6 space-y-3">
              {products.slice(0, 4).map((product) => {
                const stock = product.stock_quantity ?? 0;
                const width = stock <= 0 ? 0 : Math.min(100, Math.max(8, stock * 4));
                return (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 sm:gap-4 border border-graphite bg-carbon/60 p-2.5 sm:p-3 hover:border-optic/60 transition-colors"
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 photo-paper border border-graphite overflow-hidden shrink-0">
                      <img
                        src={product.image_url || product.image}
                        alt=""
                        className="w-full h-full object-contain photo-blend grayscale"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-optic truncate">{product.name}</p>
                      <div className="w-full bg-graphite h-[2px] mt-2 overflow-hidden">
                        <div className="bg-optic h-full" style={{ width: `${width}%` }} />
                      </div>
                    </div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-titanium shrink-0">
                      {stock <= 0 ? 'Sold Out' : 'Live'}
                    </p>
                  </div>
                );
              })}
              {products.length === 0 && (
                <p className="font-mono text-[10px] text-ash uppercase tracking-[0.24em] text-center py-12">
                  No drops released yet.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    );
  };

  const renderProducts = () => (
    <div className="border border-graphite bg-charcoal animate-fade-up">
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-graphite flex flex-col sm:flex-row justify-between sm:items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <Package className="w-4 h-4 text-ash shrink-0" strokeWidth={1.5} />
          <h3 className="font-display font-bold text-base sm:text-lg uppercase tracking-tight text-optic">Inventory Management</h3>
          <span className="font-mono text-[10px] text-ash tracking-[0.16em]">({filteredProducts.length})</span>
        </div>
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full bg-carbon border border-graphite pl-9 pr-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-optic placeholder:text-ash/50 focus:border-optic outline-none transition-colors"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ash" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left">
          <thead>
            <tr className="border-b border-graphite bg-carbon">
              <th className="px-4 sm:px-6 py-3.5 sm:py-4 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-ash">Item Details</th>
              <th className="px-4 sm:px-6 py-3.5 sm:py-4 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-ash">Category</th>
              <th className="px-4 sm:px-6 py-3.5 sm:py-4 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-ash">Price</th>
              <th className="px-4 sm:px-6 py-3.5 sm:py-4 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-ash">Stock</th>
              <th className="px-4 sm:px-6 py-3.5 sm:py-4 text-right font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-ash">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-graphite">
            {filteredProducts.map((product) => {
              const stock = product.stock_quantity ?? 0;
              return (
                <tr key={product.id} className="hover:bg-carbon/60 transition-colors group">
                  <td className="px-4 sm:px-6 py-3.5 sm:py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-12 sm:w-12 sm:h-14 photo-paper border border-graphite shrink-0 overflow-hidden">
                        <img
                          src={product.image_url || product.image}
                          alt={product.name}
                          className="w-full h-full object-contain photo-blend grayscale"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-[0.06em] text-optic group-hover:text-titanium transition-colors truncate">
                          {product.name}
                        </p>
                        <p className="font-mono text-[9px] text-ash uppercase tracking-[0.2em] mt-1">SKU-GHR-{product.id}00</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-3.5 sm:py-4">
                    <span className="border border-graphite px-2 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-titanium">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-3.5 sm:py-4">
                    <div>
                      {product.compare_at_price && product.compare_at_price > product.price && (
                        <p className="font-mono text-[10px] text-ash line-through">₦{product.compare_at_price.toLocaleString()}</p>
                      )}
                      <p className="font-mono text-xs text-optic">₦{product.price.toLocaleString()}</p>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-3.5 sm:py-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${stock > 0 ? 'bg-emerald-400' : 'bg-red-400'}`} />
                      <span className={`font-mono text-[10px] uppercase tracking-[0.16em] ${stock > 0 ? 'text-titanium' : 'text-red-300'}`}>
                        {stock > 0 ? `${stock} In Stock` : 'Out of Stock'}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-3.5 sm:py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${product.name}`}
                        onClick={() => {
                          setEditingProduct(product);
                          setNewName(product.name);
                          setNewCategory(product.category);
                          setNewPrice(product.price.toString());
                          setNewCompareAtPrice(product.compare_at_price?.toString() || '');
                          setNewStock(product.stock_quantity?.toString() || '0');
                          setNewImageUrl(product.image_url || product.image || '');
                          setImagePreview(product.image_url || product.image || '');
                          setIsEditModalOpen(true);
                        }}
                        className="p-2 border border-graphite text-ash hover:text-optic hover:border-optic transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${product.name}`}
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-2 border border-graphite text-ash hover:text-red-300 hover:border-red-400/60 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center font-mono text-[10px] uppercase tracking-[0.24em] text-ash">
                  {products.length === 0 ? 'No drops released yet.' : 'No products match your search.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-graphite pb-5">
        <div className="flex items-center gap-3">
          <ShoppingCart className="w-4 h-4 text-ash shrink-0" strokeWidth={1.5} />
          <h3 className="font-display font-bold text-base sm:text-lg uppercase tracking-tight text-optic">Fulfillment Queue</h3>
        </div>
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {['All', 'Pending', 'Shipped', 'Delivered', 'Cancelled'].map((status) => {
            const active = orderFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setOrderFilter(status)}
                className={`shrink-0 inline-flex items-center gap-2 border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'border-optic bg-optic text-carbon font-medium'
                    : 'border-graphite text-ash hover:text-optic hover:border-optic'
                }`}
              >
                {status}
                <span className={`text-[9px] ${active ? 'opacity-70' : 'opacity-50'}`}>
                  {orderCounts[status.toLowerCase()] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border border-graphite bg-charcoal">
        {filteredOrders.map((order) => {
          const statusLabel = formatStatus(order.status);
          const itemCount = order.items ? (Array.isArray(order.items) ? order.items.length : '1') : '0';
          return (
            <div
              key={order.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                setSelectedOrder(order);
                setIsOrderModalOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedOrder(order);
                  setIsOrderModalOpen(true);
                }
              }}
              className="p-4 sm:p-5 md:px-6 border-b border-graphite last:border-b-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-3.5 sm:gap-4 hover:bg-carbon/60 transition-colors cursor-pointer focus:outline-none focus:bg-carbon/60"
              aria-label={`Open order ${order.id}`}
            >
              <div className="flex items-center gap-3 sm:gap-5 min-w-0">
                <div className="text-center bg-carbon border border-graphite px-2.5 sm:px-3 py-2 min-w-[64px] sm:min-w-[78px] shrink-0">
                  <p className="font-mono text-[8px] text-ash uppercase tracking-[0.2em]">Order</p>
                  <p className="font-display font-bold text-sm sm:text-base text-optic leading-tight">#GHR-{order.id.substring(0, 4)}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-[0.06em] text-optic truncate">{order.customer_name}</p>
                  <p className="font-mono text-[10px] text-ash uppercase tracking-[0.18em] mt-1.5">
                    {itemCount} Items • ₦{(order.total_amount || 0).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-6 md:gap-10 w-full md:w-auto">
                <div>
                  <p className="font-mono text-[8px] text-ash uppercase tracking-[0.2em] mb-1.5">Status</p>
                  <span className={`inline-block border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] ${statusPillClass(order.status)}`}>
                    {statusLabel}
                  </span>
                </div>
                <div>
                  <p className="font-mono text-[8px] text-ash uppercase tracking-[0.2em] mb-1.5">Date</p>
                  <p className="font-mono text-[10px] text-titanium">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <span className="hidden md:inline font-mono text-[9px] uppercase tracking-[0.2em] text-ash">
                  View details →
                </span>
              </div>
            </div>
          );
        })}
        {filteredOrders.length === 0 && (
          <div className="p-20 text-center">
            <p className="font-mono text-[10px] text-ash uppercase tracking-[0.3em]">Fulfillment Queue Empty.</p>
          </div>
        )}
      </div>
    </div>
  );

  /* ==================== SESSION CHECK ==================== */
  if (authChecking) {
    return (
      <div className="min-h-screen bg-carbon text-optic font-body antialiased flex flex-col items-center justify-center gap-4">
        <span className="w-1.5 h-1.5 rounded-full bg-optic animate-pulse" />
        <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-ash">Verifying Session…</p>
      </div>
    );
  }

  /* ==================== LOGIN ==================== */
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-carbon text-optic font-body antialiased flex">
        {/* Visual panel */}
        <div className="relative hidden lg:flex w-[46%] shrink-0 flex-col justify-between overflow-hidden border-r border-graphite p-12">
          <img src={adminHero} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 brightness-[0.32]" />
          <div className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/60 to-carbon/30" />
          <div className="absolute inset-0 film-grain" />

          <Link to="/" className="relative z-10 inline-flex items-center gap-3">
            <img src={logo} alt="GOHARDREPUBLIC" className="h-9 w-auto invert" />
            <span className="font-display font-bold text-base tracking-[0.18em] uppercase">
              REPUBLIC
            </span>
          </Link>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2.5 border border-graphite bg-charcoal/80 px-3.5 py-1.5 rounded-full font-mono text-[9px] tracking-[0.22em] uppercase text-titanium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-optic" />
              <span>Brand Admin</span>
            </div>
            <p className="font-syne font-extrabold uppercase text-[clamp(2.6rem,4.6vw,4.4rem)] leading-[0.88] tracking-[-0.04em]">
              Go Hard,
              <span className="block text-ash/90 font-display font-bold tracking-[-0.03em] mt-2">Or Don’t Go At All.</span>
            </p>
            <p className="mt-7 max-w-sm text-sm text-ash leading-relaxed font-light">
              “We wear our struggle like a badge, and our progress like a crown.”
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] uppercase text-ash/70">
            <span>LAGOS / NGA</span>
            <span>EST. 2026</span>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-10 sm:py-14">
          <div className="w-full max-w-sm">
            <Link to="/" className="mb-8 sm:mb-12 inline-flex items-center gap-3 lg:hidden">
              <img src={logo} alt="GOHARDREPUBLIC" className="h-8 w-auto invert" />
              <span className="font-display font-bold text-sm tracking-[0.18em] uppercase">
                REPUBLIC
              </span>
            </Link>

            <div className="mb-8 sm:mb-10">
              <div className="inline-flex items-center gap-2.5 border border-graphite bg-charcoal px-3 py-1 rounded-full font-mono text-[9px] tracking-[0.22em] uppercase text-titanium">
                <span className="w-1.5 h-1.5 rounded-full bg-optic" />
                <span>Authorized Access Only.</span>
              </div>
              <h1 className="mt-5 sm:mt-6 font-syne font-extrabold uppercase text-optic text-[clamp(2.1rem,9vw,4.2rem)] leading-[0.88] tracking-[-0.04em]">
                Admin
                <span className="block text-ash/90 font-display font-bold tracking-[-0.03em] mt-1">Command.</span>
              </h1>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {authError && (
                <div className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-red-300">
                  {authError}
                </div>
              )}

              <div className="space-y-2">
                <label className={labelClass} htmlFor="admin-username">Admin Username</label>
                <input
                  id="admin-username"
                  type="text"
                  required
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className={fieldClass}
                  placeholder="E.G. GOHARD"
                  autoComplete="username"
                />
              </div>

              <div className="space-y-2">
                <label className={labelClass} htmlFor="admin-password">Security Key</label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className={fieldClass}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full bg-optic text-carbon py-3.5 sm:py-4 rounded-full font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.24em] uppercase hover:bg-titanium transition-colors disabled:opacity-50 disabled:cursor-wait"
              >
                {isLoggingIn ? 'Authenticating…' : 'Enter Dashboard'}
              </button>
            </form>

            <div className="mt-10 border-t border-graphite pt-6">
              <Link
                to="/"
                className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-ash hover:text-optic transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Return to Public Site
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ==================== SIDEBAR CONTENT ==================== */
  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-6 pt-7 pb-9">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="GOHARDREPUBLIC" className="h-8 w-auto invert" />
          <div>
            <span className="block font-display font-bold text-sm tracking-[0.18em] uppercase text-optic">
              REPUBLIC
            </span>
            <span className="block font-mono text-[8px] tracking-[0.22em] uppercase text-ash mt-1">Brand Admin</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-3 space-y-1" aria-label="Admin sections">
        <p className="px-3 pb-3 font-mono text-[9px] uppercase tracking-[0.3em] text-ash/60">Workspace</p>
        {sidebarItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                active ? 'bg-optic text-carbon font-medium' : 'text-ash hover:text-optic hover:bg-white/[0.04]'
              }`}
            >
              <span className="flex items-center gap-4">
                <item.icon className="w-4 h-4" strokeWidth={1.5} />
                {item.label}
              </span>
              {active && <span className="w-1.5 h-1.5 rounded-full bg-carbon" />}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-graphite px-3 py-4 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-4 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ash hover:text-optic transition-colors"
        >
          <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
          Go to Site
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-4 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ash hover:text-optic transition-colors"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.5} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-carbon text-optic font-body antialiased lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen w-[270px] shrink-0 border-r border-graphite bg-charcoal">
        {sidebarContent}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 lg:hidden h-16 flex items-center justify-between border-b border-graphite bg-carbon px-5">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="GOHARDREPUBLIC" className="h-8 w-auto invert" />
          <span className="font-display font-bold text-sm tracking-[0.18em] uppercase">
            REPUBLIC
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open admin menu"
          className="p-2 border border-graphite text-optic hover:border-optic transition-colors"
        >
          <Menu className="w-5 h-5" strokeWidth={1.6} />
        </button>
      </div>

      {/* Mobile sidebar overlay */}
      <div className={`fixed inset-0 z-[70] lg:hidden ${isSidebarOpen ? '' : 'pointer-events-none'}`} aria-hidden={!isSidebarOpen}>
        <button
          type="button"
          aria-label="Close admin menu"
          onClick={() => setIsSidebarOpen(false)}
          className={`absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-[280px] bg-charcoal border-r border-graphite shadow-2xl transition-transform duration-500 ease-out ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <button
            type="button"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close admin menu"
            className="absolute top-5 right-4 z-10 p-2 border border-graphite text-ash hover:text-optic"
          >
            <X className="w-4 h-4" />
          </button>
          {sidebarContent}
        </aside>
      </div>

      {/* Main */}
      <main className="flex-1 min-w-0">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-8 lg:px-12 py-6 sm:py-8 lg:py-12">
          {/* Header */}
          <header className="mb-6 sm:mb-8 lg:mb-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-ash">
                <span>Republic</span>
                <span className="text-graphite">/</span>
                <span className="text-optic">{activeTab}</span>
              </div>
              <span className="inline-flex items-center gap-2 border border-graphite bg-charcoal px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-titanium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Systems Live
              </span>
            </div>

            <div className="mt-3 sm:mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6">
              <h1 className="font-syne font-extrabold uppercase text-optic text-[clamp(2rem,8.5vw,4.6rem)] leading-[0.88] tracking-[-0.04em]">
                {activeTab}
              </h1>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {activeTab === 'Products' && (
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto bg-optic text-carbon px-5 py-3 sm:px-6 sm:py-3.5 rounded-full font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-titanium transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    New Drop
                  </button>
                )}
                {activeTab === 'Orders' && (
                  <button
                    type="button"
                    onClick={exportOrdersCsv}
                    disabled={orders.length === 0}
                    className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto border border-graphite text-optic px-5 py-3 sm:px-6 sm:py-3.5 rounded-full font-mono text-[10px] sm:text-[11px] tracking-[0.18em] uppercase hover:border-optic hover:bg-charcoal transition-colors disabled:opacity-40"
                  >
                    <Download className="w-4 h-4" />
                    Export List
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="pb-16">
            {loading ? (
              <div className="space-y-4 animate-pulse">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-32 sm:h-40 border border-graphite bg-charcoal" />
                  ))}
                </div>
                <div className="h-56 sm:h-72 border border-graphite bg-charcoal" />
              </div>
            ) : (
              <>
                {activeTab === 'Overview' && renderOverview()}
                {activeTab === 'Products' && renderProducts()}
                {activeTab === 'Orders' && renderOrders()}
              </>
            )}
          </div>

          <p className="pb-8 text-center font-mono text-[9px] uppercase tracking-[0.3em] text-ash/60">
            GOHARDREPUBLIC — WEAR YOUR CONFIDENCE
          </p>
        </div>
      </main>

      {/* Modals */}
      {isAddModalOpen && (
        <ProductModal
          mode="add"
          onClose={() => {
            setIsAddModalOpen(false);
            resetForm();
          }}
          newName={newName}
          setNewName={setNewName}
          newCategory={newCategory}
          setNewCategory={setNewCategory}
          newPrice={newPrice}
          setNewPrice={setNewPrice}
          newCompareAtPrice={newCompareAtPrice}
          setNewCompareAtPrice={setNewCompareAtPrice}
          newStock={newStock}
          setNewStock={setNewStock}
          newImageUrl={newImageUrl}
          setNewImageUrl={setNewImageUrl}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
          selectedFileName={selectedFileName}
          setSelectedFileName={setSelectedFileName}
          setSelectedFile={setSelectedFile}
          handleFileChange={handleFileChange}
          onSubmit={handleAddProduct}
          isSubmitting={isSubmitting}
        />
      )}

      {isEditModalOpen && editingProduct && (
        <ProductModal
          mode="edit"
          product={editingProduct}
          onClose={() => {
            setIsEditModalOpen(false);
            resetForm();
            setEditingProduct(null);
          }}
          newName={newName}
          setNewName={setNewName}
          newCategory={newCategory}
          setNewCategory={setNewCategory}
          newPrice={newPrice}
          setNewPrice={setNewPrice}
          newCompareAtPrice={newCompareAtPrice}
          setNewCompareAtPrice={setNewCompareAtPrice}
          newStock={newStock}
          setNewStock={setNewStock}
          newImageUrl={newImageUrl}
          setNewImageUrl={setNewImageUrl}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
          selectedFileName={selectedFileName}
          setSelectedFileName={setSelectedFileName}
          setSelectedFile={setSelectedFile}
          handleFileChange={handleFileChange}
          onSubmit={handleEditProduct}
          isSubmitting={isSubmitting}
        />
      )}

      {isOrderModalOpen && (
        <OrderDetailsModal
          isOpen={isOrderModalOpen}
          order={selectedOrder}
          onClose={() => {
            setIsOrderModalOpen(false);
            setSelectedOrder(null);
          }}
          onStatusUpdate={async (newStatus: string) => {
            if (!selectedOrder) return;
            const normalizedStatus = normalizeStatus(newStatus);
            const statusOption = STATUS_OPTIONS.find(o => o.value === normalizedStatus) || STATUS_OPTIONS[0];
            try {
              const updated = await updateOrderStatus(String(selectedOrder.id), statusOption.dbValue);
              const updatedStatus = updated?.status || statusOption.dbValue;
              setOrders(orders.map(o => o.id === selectedOrder.id ? { ...o, status: updatedStatus } : o));
              setSelectedOrder({ ...selectedOrder, status: updatedStatus });
            } catch (error: any) {
              console.error('Order status update failed:', error);
              alert(`Failed to update status: ${error.message}`);
            }
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;

/* ==================== PRODUCT MODAL (Add / Edit) ==================== */
interface ProductModalProps {
  mode: 'add' | 'edit';
  product?: Product | null;
  onClose: () => void;
  newName: string;
  setNewName: (val: string) => void;
  newCategory: string;
  setNewCategory: (val: string) => void;
  newPrice: string;
  setNewPrice: (val: string) => void;
  newCompareAtPrice: string;
  setNewCompareAtPrice: (val: string) => void;
  newStock: string;
  setNewStock: (val: string) => void;
  newImageUrl: string;
  setNewImageUrl: (val: string) => void;
  imagePreview: string | null;
  setImagePreview: (val: string | null) => void;
  selectedFileName: string | null;
  setSelectedFileName: (val: string | null) => void;
  setSelectedFile: (file: File | null) => void;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}

const ProductModal: React.FC<ProductModalProps> = ({
  mode,
  product,
  onClose,
  newName,
  setNewName,
  newCategory,
  setNewCategory,
  newPrice,
  setNewPrice,
  newCompareAtPrice,
  setNewCompareAtPrice,
  newStock,
  setNewStock,
  newImageUrl,
  setNewImageUrl,
  imagePreview,
  setImagePreview,
  selectedFileName,
  setSelectedFileName,
  setSelectedFile,
  handleFileChange,
  onSubmit,
  isSubmitting,
}) => {
  const isEdit = mode === 'edit';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 font-body antialiased">
      <button type="button" aria-label="Close modal" onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-md animate-fade-in" />
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto md:overflow-hidden bg-charcoal border border-graphite grid grid-cols-1 md:grid-cols-[38%_1fr] animate-fade-up text-optic">
        {/* Preview side */}
        <div className="hidden md:flex bg-carbon border-b md:border-b-0 md:border-r border-graphite p-6 flex-col justify-between gap-6">
          <div className="relative aspect-square w-full photo-paper border border-graphite overflow-hidden">
            {imagePreview ? (
              <img src={imagePreview} alt="Product preview" className="w-full h-full object-contain photo-blend grayscale" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-ash/60">
                <ImageIcon className="w-10 h-10" strokeWidth={1.25} />
                <p className="font-mono text-[9px] uppercase tracking-[0.22em]">No Asset Loaded</p>
              </div>
            )}
          </div>
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-ash">
              {isEdit ? 'Live Drop Update' : 'New Release'}
            </p>
            <p className="mt-2 font-display font-bold text-xl uppercase tracking-tight truncate">
              {newName || 'Unnamed Drop'}
            </p>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-ash truncate">
              {isEdit && product ? `ID: ${product.id?.toString().substring(0, 8)}` : selectedFileName || 'Awaiting asset'}
            </p>
          </div>
        </div>

        {/* Form side */}
        <div className="p-5 sm:p-7 md:p-8 md:overflow-y-auto relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 font-mono text-[10px] tracking-[0.16em] uppercase text-ash hover:text-optic border border-graphite px-3 py-1.5 hover:border-optic transition-colors"
          >
            Close [×]
          </button>

          <div className="mb-6 sm:mb-8 pr-24">
            <h2 className="font-display font-bold text-2xl sm:text-3xl uppercase tracking-tight text-optic">
              {isEdit ? 'Edit Drop Specs' : 'Initialize New Drop'}
            </h2>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
              {isEdit ? 'Adjust technical details for release.' : 'Enter technical specs for release.'}
            </p>
          </div>

          <form className="space-y-5" onSubmit={ onSubmit}>
            <div className="space-y-2">
              <label className={labelClass}>Product Name</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className={fieldClass}
                placeholder="E.G. REPUBLIC HEAVYWEIGHT HOODIE"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={labelClass}>Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className={`${fieldClass} appearance-none cursor-pointer`}
                >
                  {CATEGORY_OPTIONS.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>{isEdit ? 'Inventory Supply' : 'Initial Stock'}</label>
                <input
                  type="number"
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  className={fieldClass}
                  placeholder="100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={labelClass}>Active Price (₦)</label>
                <input
                  type="number"
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className={fieldClass}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Compare-at Price (₦) - Optional</label>
                <input
                  type="number"
                  value={newCompareAtPrice}
                  onChange={(e) => setNewCompareAtPrice(e.target.value)}
                  className={fieldClass}
                  placeholder="E.G. 10000"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className={labelClass}>Product Image Assets</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="file"
                  id={isEdit ? 'edit-product-image-upload' : 'product-image-upload'}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <label
                  htmlFor={isEdit ? 'edit-product-image-upload' : 'product-image-upload'}
                  className="flex items-center justify-between border border-dashed border-graphite px-4 py-3 cursor-pointer hover:border-optic transition-colors"
                >
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ash truncate max-w-[130px]">
                    {selectedFileName || (isEdit ? 'Upload New' : 'Upload Asset')}
                  </span>
                  <Plus className="w-3.5 h-3.5 text-ash" />
                </label>
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => {
                    setNewImageUrl(e.target.value);
                    if (e.target.value) setImagePreview(e.target.value);
                  }}
                  className={fieldClass}
                  placeholder="OR PASTE URL"
                />
              </div>
              {imagePreview && (
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setSelectedFileName(null);
                    setSelectedFile(null);
                    setNewImageUrl('');
                  }}
                  className="font-mono text-[9px] uppercase tracking-[0.18em] text-ash hover:text-optic underline underline-offset-4"
                >
                  Clear Asset
                </button>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-optic text-carbon py-4 rounded-full font-mono text-[11px] font-medium tracking-[0.22em] uppercase hover:bg-titanium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSubmitting
                  ? (isEdit ? 'Updating Core Logic...' : 'Processing Drop...')
                  : (isEdit ? 'Synchronize Drop' : 'Confirm Drop')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ==================== ORDER DETAILS MODAL ==================== */
const OrderDetailsModal: React.FC<{
  isOpen: boolean;
  order: any;
  onClose: () => void;
  onStatusUpdate: (status: string) => void;
}> = ({ isOpen, order, onClose, onStatusUpdate }) => {
  const [receiptPreviewOrder, setReceiptPreviewOrder] = useState<ReceiptOrder | null>(null);
  if (!order) return null;
  const normalizedStatus = normalizeStatus(order.status);
  const statusLabel = formatStatus(order.status);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-6 font-body antialiased">
      <button type="button" aria-label="Close order details" onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-md animate-fade-in" />
      <div className="relative w-full max-w-5xl h-full sm:h-auto sm:max-h-[92vh] bg-charcoal border border-graphite flex flex-col overflow-hidden animate-fade-up text-optic">
        {/* Header */}
        <div className="px-5 sm:px-6 md:px-8 py-5 sm:py-6 border-b border-graphite bg-carbon flex justify-between items-start gap-3 sm:gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2.5">
              <span className="font-mono text-[10px] text-ash uppercase tracking-[0.3em]">Operational Intel</span>
              <span className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] ${statusPillClass(order.status)}`}>
                {statusLabel}
              </span>
            </div>
            <h2 className="font-display font-bold text-lg sm:text-2xl md:text-3xl uppercase tracking-tight text-optic break-words">
              Order #GHR-{order.id.substring(0, 8)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 font-mono text-[10px] tracking-[0.16em] uppercase text-ash hover:text-optic border border-graphite px-3 py-1.5 hover:border-optic transition-colors"
          >
            Close [×]
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12">
            {/* Left Column */}
            <div className="space-y-7 sm:space-y-9">
              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.3em] text-ash mb-5 pb-3 border-b border-graphite">Customer Profile</h3>
                <div className="space-y-4">
                  <div>
                    <p className="font-mono text-[9px] text-ash uppercase tracking-[0.2em] mb-1">Full Name</p>
                    <p className="text-sm font-medium text-optic uppercase tracking-[0.04em]">{order.customer_name}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="font-mono text-[9px] text-ash uppercase tracking-[0.2em] mb-1">Email Source</p>
                      <p className="text-xs text-titanium break-all">{order.email}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] text-ash uppercase tracking-[0.2em] mb-1">Comm Line</p>
                      <p className="text-xs text-titanium">{order.phone}</p>
                    </div>
                  </div>
                  <div>
                    <p className="font-mono text-[9px] text-emerald-300 uppercase tracking-[0.2em] mb-1 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> WhatsApp Verified
                    </p>
                    <p className="text-xs text-titanium">{order.whatsapp}</p>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.3em] text-ash mb-5 pb-3 border-b border-graphite">Drop Location</h3>
                <div className="space-y-4">
                  <div>
                    <p className="font-mono text-[9px] text-ash uppercase tracking-[0.2em] mb-1">Destination Address</p>
                    <p className="text-xs text-titanium uppercase leading-relaxed">{order.address}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[9px] text-ash uppercase tracking-[0.2em] mb-1">State Sector</p>
                    <p className="text-sm font-medium text-optic uppercase tracking-[0.04em]">{order.state}</p>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.3em] text-ash mb-5 pb-3 border-b border-graphite">Operational Controls</h3>
                <div className="flex flex-wrap gap-2.5">
                  {STATUS_OPTIONS.map((status) => (
                    <button
                      key={status.value}
                      type="button"
                      onClick={() => onStatusUpdate(status.value)}
                      className={`px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] border transition-colors ${
                        normalizedStatus === status.value
                          ? 'bg-optic border-optic text-carbon font-medium'
                          : 'border-graphite text-ash hover:border-optic hover:text-optic'
                      }`}
                    >
                      Set {status.label}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.3em] text-ash mb-5 pb-3 border-b border-graphite">Receipt Generator</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setReceiptPreviewOrder(order)}
                    className="bg-optic text-carbon px-4 py-3.5 rounded-full font-mono text-[10px] font-medium uppercase tracking-[0.18em] hover:bg-titanium transition-colors flex items-center justify-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    View PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadReceiptPdf(order, 'admin')}
                    className="border border-graphite text-titanium px-4 py-3.5 rounded-full font-mono text-[10px] uppercase tracking-[0.18em] hover:border-optic hover:text-optic transition-colors flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </button>
                </div>
                <p className="mt-3 font-mono text-[9px] text-ash uppercase tracking-[0.18em] leading-relaxed flex items-center gap-2">
                  <ReceiptText className="w-3.5 h-3.5 text-titanium" />
                  PDF includes buyer, delivery, items, total, and status.
                </p>
              </section>
            </div>

            {/* Right Column: Order Items */}
            <div className="border border-graphite bg-carbon/60 p-5 sm:p-8">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.3em] text-ash mb-6 sm:mb-7 pb-3 border-b border-graphite">Arsenal Manifest</h3>
              <div className="space-y-6">
                {(Array.isArray(order.items) ? order.items : []).map((item: any, idx: number) => (
                  <div key={idx} className="flex gap-4 items-center">
                    <div className="w-14 h-16 sm:w-16 sm:h-20 photo-paper border border-graphite shrink-0 overflow-hidden">
                      <img src={item.image_url || item.image} className="w-full h-full object-contain photo-blend grayscale" alt="" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium uppercase tracking-[0.04em] text-optic truncate">{item.name}</p>
                      <p className="font-mono text-[10px] text-ash uppercase tracking-[0.16em] mt-1.5">
                        Qty: {item.quantity} • ₦{item.price.toLocaleString()}
                      </p>
                    </div>
                    <p className="font-mono text-xs text-titanium shrink-0">₦{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                ))}

                <div className="mt-8 pt-6 border-t border-graphite space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash">Subtotal Asset Value</span>
                    <span className="font-display font-bold text-xl text-optic">₦{order.total_amount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash">Logistics Fee</span>
                    <span className="font-mono text-[9px] text-titanium uppercase tracking-[0.16em]">Calculated on Delivery</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="px-4 py-3.5 border-t border-graphite text-center">
          <p className="font-mono text-[8px] text-ash uppercase tracking-[0.22em] sm:tracking-[0.44em]">GOHARDREPUBLIC SECURE FULFILLMENT SYSTEMS v2.0</p>
        </div>
      </div>

      <ReceiptPreviewModal
        order={receiptPreviewOrder}
        audience="admin"
        onClose={() => setReceiptPreviewOrder(null)}
      />
    </div>
  );
};
