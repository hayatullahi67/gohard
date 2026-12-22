import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Download,
    ExternalLink,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    Plus,
    ShoppingCart,
    X,
} from 'lucide-react';
import logo from '@/assets/logo.png';
import { supabase } from '@/lib/supabase';
import { MOCK_PRODUCTS } from '@/data/products';
import type { Product } from '@/types';
import { STATUS_OPTIONS, normalizeStatus, type OrderRecord } from '@/lib/orders';
import { SITE } from '@/config/site';
import OverviewPanel from './OverviewPanel';
import ProductsPanel from './ProductsPanel';
import OrdersPanel from './OrdersPanel';
import ProductFormModal from './ProductFormModal';
import OrderDetailsModal from './OrderDetailsModal';
import type { AdminTab } from './types';

interface AdminShellProps {
    onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ElementType }> = [
    { id: 'Overview', label: 'OVERVIEW', icon: LayoutDashboard },
    { id: 'Products', label: 'PRODUCTS', icon: Package },
    { id: 'Orders', label: 'ORDERS', icon: ShoppingCart },
];

const AdminShell: React.FC<AdminShellProps> = ({ onSignOut }) => {
    const [activeTab, setActiveTab] = useState<AdminTab>('Overview');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<OrderRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [dataOffline, setDataOffline] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

    const fetchProducts = useCallback(async () => {
        try {
            const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
            if (error) throw error;
            setProducts(data || []);
            return true;
        } catch (error) {
            console.error('Error fetching products:', error);
            setProducts(MOCK_PRODUCTS);
            return false;
        }
    }, []);

    const fetchOrders = useCallback(async () => {
        try {
            const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
            if (error) throw error;
            setOrders(data || []);
            return true;
        } catch (error) {
            console.error('Error fetching orders:', error);
            return false;
        }
    }, []);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        const [productsOk, ordersOk] = await Promise.all([fetchProducts(), fetchOrders()]);
        setDataOffline(!(productsOk && ordersOk));
        setLoading(false);
    }, [fetchProducts, fetchOrders]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    useEffect(() => {
        if (!isSidebarOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, [isSidebarOpen]);

    const handleDeleteProduct = async (id: string | number) => {
        if (!window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            return;
        }

        try {
            const { error } = await supabase.from('products').delete().eq('id', id);
            if (error) throw error;
            alert('Product deleted successfully');
            fetchProducts();
        } catch (error: any) {
            console.error('Error deleting product:', error);
            alert(`Error: ${error.message}`);
        }
    };

    const handleStatusUpdate = async (newStatus: string) => {
        if (!selectedOrder) return;
        const normalizedStatus = normalizeStatus(newStatus);
        const statusOption = STATUS_OPTIONS.find((o) => o.value === normalizedStatus) || STATUS_OPTIONS[0];

        const { data, error } = await supabase
            .from('orders')
            .update({ status: statusOption.dbValue })
            .eq('id', selectedOrder.id)
            .select('id, status');

        if (error) {
            console.error('Order status update failed:', error);
            alert(`Failed to update status: ${error.message}`);
            return;
        }
        if (!data || data.length === 0) {
            console.warn('No rows updated. Check RLS/policies or ID match.');
            alert('No rows updated. Check Supabase RLS/policies or the order ID.');
            return;
        }

        const updatedStatus = Array.isArray(data) && data[0]?.status ? data[0].status : statusOption.dbValue;
        setOrders((prev) => prev.map((o) => (o.id === selectedOrder.id ? { ...o, status: updatedStatus } : o)));
        setSelectedOrder((prev) => (prev ? { ...prev, status: updatedStatus } : prev));
    };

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

    const selectTab = (tab: AdminTab) => {
        setActiveTab(tab);
        setIsSidebarOpen(false);
    };

    const SidebarContent = (
        <div className="flex h-full flex-col">
            <div className="px-7 pb-10 pt-8">
                <Link to="/" className="flex items-center gap-3">
                    <img src={logo} alt="" className="h-9 w-auto invert" />
                    <div>
                        <span className="block font-display text-sm uppercase leading-none tracking-[0.18em] text-paper">
                            GOHARD<span className="text-gold">REPUBLIC</span>
                        </span>
                        <span className="mt-1.5 block font-mono text-[9px] uppercase tracking-[0.22em] text-paper/40">
                            BRAND ADMIN
                        </span>
                    </div>
                </Link>
            </div>

            <nav className="flex-1 space-y-1 px-4" aria-label="Admin sections">
                <p className="px-3 pb-3 font-mono text-[9px] uppercase tracking-[0.3em] text-paper/30">Workspace</p>
                {NAV_ITEMS.map((item) => {
                    const active = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => selectTab(item.id)}
                            className={`flex w-full items-center justify-between px-4 py-3.5 text-left font-mono text-[11px] uppercase tracking-[0.22em] transition-colors duration-300 ${
                                active ? 'bg-gold text-ink' : 'text-paper/55 hover:bg-white/[0.05] hover:text-paper'
                            }`}
                        >
                            <span className="flex items-center gap-4">
                                <item.icon className="h-4 w-4" strokeWidth={1.75} />
                                {item.label}
                            </span>
                            {active && <span className="h-1.5 w-1.5 rounded-full bg-ink" />}
                        </button>
                    );
                })}
            </nav>

            <div className="space-y-1 border-t border-white/10 px-4 py-5">
                <Link
                    to="/"
                    className="flex items-center gap-4 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/50 transition-colors hover:text-gold"
                >
                    <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
                    Go to Site
                </Link>
                <button
                    type="button"
                    onClick={onSignOut}
                    className="flex w-full items-center gap-4 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/50 transition-colors hover:text-gold"
                >
                    <LogOut className="h-4 w-4" strokeWidth={1.75} />
                    Logout
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-bone text-ink lg:flex">
            {/* Desktop sidebar */}
            <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 border-r border-white/10 bg-ink text-paper lg:block">
                {SidebarContent}
            </aside>

            {/* Mobile top bar */}
            <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/10 bg-ink px-5 text-paper lg:hidden">
                <Link to="/" className="flex items-center gap-3">
                    <img src={logo} alt="" className="h-8 w-auto invert" />
                    <span className="font-display text-sm uppercase leading-none tracking-[0.18em]">
                        GOHARD<span className="text-gold">REPUBLIC</span>
                    </span>
                </Link>
                <button
                    type="button"
                    onClick={() => setIsSidebarOpen(true)}
                    aria-label="Open admin menu"
                    className="flex h-10 w-10 items-center justify-center border border-white/15 text-paper"
                >
                    <Menu className="h-5 w-5" strokeWidth={1.75} />
                </button>
            </div>

            {/* Mobile sidebar overlay */}
            <div
                className={`fixed inset-0 z-[90] lg:hidden ${isSidebarOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
                aria-hidden={!isSidebarOpen}
            >
                <button
                    type="button"
                    aria-label="Close admin menu"
                    onClick={() => setIsSidebarOpen(false)}
                    className={`absolute inset-0 cursor-default bg-ink/70 backdrop-blur-sm transition-opacity duration-300 ${
                        isSidebarOpen ? 'opacity-100' : 'opacity-0'
                    }`}
                />
                <aside
                    className={`absolute inset-y-0 left-0 w-[280px] bg-ink text-paper shadow-2xl transition-transform duration-500 ease-luxe ${
                        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                >
                    <button
                        type="button"
                        onClick={() => setIsSidebarOpen(false)}
                        aria-label="Close admin menu"
                        className="absolute right-4 top-5 flex h-9 w-9 items-center justify-center border border-white/15 text-paper"
                    >
                        <X className="h-4 w-4" />
                    </button>
                    {SidebarContent}
                </aside>
            </div>

            {/* Main content */}
            <main className="min-w-0 flex-1">
                <div className="mx-auto max-w-[1320px] px-5 pb-20 pt-7 md:px-10 md:pt-10">
                    {/* Page header */}
                    <header className="mb-8 md:mb-10">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-clay">
                                REPUBLIC <span className="mx-1 text-ink/25">/</span>{' '}
                                <span className="text-gold-deep">{activeTab}</span>
                            </p>
                            <span
                                title={dataOffline ? 'Supabase could not be reached — showing fallback data.' : 'Connected to Supabase.'}
                                className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] ${
                                    dataOffline
                                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-800'
                                        : 'border-ink/10 bg-paper text-clay'
                                }`}
                            >
                                <span
                                    className={`h-1.5 w-1.5 animate-pulse rounded-full ${
                                        dataOffline ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`}
                                />
                                {dataOffline ? 'Offline — Local Fallback' : 'Systems Live'}
                            </span>
                        </div>

                        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                            <h1 className="font-display text-[clamp(2.8rem,6vw,4.9rem)] uppercase leading-[0.88] tracking-[0.01em] text-ink">
                                {activeTab}
                            </h1>

                            <div className="flex items-center gap-3">
                                {activeTab === 'Products' && (
                                    <button
                                        type="button"
                                        onClick={() => setIsAddModalOpen(true)}
                                        className="inline-flex items-center gap-2.5 bg-ink px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-paper transition-colors duration-300 hover:bg-gold hover:text-ink"
                                    >
                                        <Plus className="h-4 w-4" />
                                        New Drop
                                    </button>
                                )}
                                {activeTab === 'Orders' && (
                                    <button
                                        type="button"
                                        onClick={exportOrdersCsv}
                                        disabled={orders.length === 0}
                                        className="inline-flex items-center gap-2.5 border border-ink/20 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink transition-colors duration-300 hover:border-ink disabled:opacity-40"
                                    >
                                        <Download className="h-4 w-4" />
                                        Export List
                                    </button>
                                )}
                            </div>
                        </div>
                    </header>

                    {loading ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <div key={i} className="skeleton h-40 w-full" />
                                ))}
                            </div>
                            <div className="skeleton h-72 w-full" />
                        </div>
                    ) : (
                        <>
                            {activeTab === 'Overview' && (
                                <OverviewPanel orders={orders} products={products} onNavigate={selectTab} />
                            )}
                            {activeTab === 'Products' && (
                                <ProductsPanel
                                    products={products}
                                    onEdit={(product) => setEditingProduct(product)}
                                    onDelete={handleDeleteProduct}
                                />
                            )}
                            {activeTab === 'Orders' && (
                                <OrdersPanel orders={orders} onSelect={(order) => setSelectedOrder(order)} />
                            )}
                        </>
                    )}

                    <p className="mt-14 text-center font-mono text-[9px] uppercase tracking-[0.3em] text-clay/70">
                        {SITE.name} — {SITE.tagline}
                    </p>
                </div>
            </main>

            {/* Modals */}
            {isAddModalOpen && (
                <ProductFormModal
                    mode="add"
                    onClose={() => setIsAddModalOpen(false)}
                    onSaved={fetchProducts}
                />
            )}
            {editingProduct && (
                <ProductFormModal
                    key={editingProduct.id}
                    mode="edit"
                    product={editingProduct}
                    onClose={() => setEditingProduct(null)}
                    onSaved={fetchProducts}
                />
            )}
            {selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                    onStatusUpdate={handleStatusUpdate}
                />
            )}
        </div>
    );
};

export default AdminShell;
