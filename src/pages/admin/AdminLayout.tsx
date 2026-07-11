import React, { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { getAdminInventory, getAdminOrders, getAdminReviews, AdminOrder, InventoryItem, AdminReview } from "@/services/adminApi";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Box,
  Tags,
  Warehouse,
  ShoppingBag,
  Users,
  CreditCard,
  Ticket,
  Image as ImageIcon,
  MessageSquare,
  BarChart3,
  Settings,
  User,
  LogOut,
  Bell,
  Menu,
  ChevronDown,
  ChevronRight,
  Search,
  CheckCircle,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";

export const AdminLayout: React.FC = () => {
  const { adminUser, logoutAdmin, isAdminLoggedIn } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Real-time notifications state
  const [notifications, setNotifications] = useState<{ id: string; text: string; time: string; type: "order" | "stock" | "review"; read: boolean }[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Load notifications from simulated background queries
  useEffect(() => {
    if (!isAdminLoggedIn) return;
    const fetchNotifications = async () => {
      try {
        const orders = await getAdminOrders();
        const inventory = await getAdminInventory();
        const reviews = await getAdminReviews();
        
        const list: typeof notifications = [];
        
        // Low Stock warnings
        inventory.forEach((item, idx) => {
          if (item.currentStock <= item.lowStockAlert) {
            list.push({
              id: `n-stock-${idx}`,
              text: `Low Stock warning for SKU ${item.sku}. Only ${item.currentStock} units remain.`,
              time: "Just Now",
              type: "stock",
              read: false
            });
          }
        });

        // New Orders
        orders.forEach((ord, idx) => {
          if (ord.orderStatus === "Pending") {
            list.push({
              id: `n-ord-${idx}`,
              text: `New order ${ord.id} received from ${ord.customerName} (Total ₹${ord.totalAmount}).`,
              time: "10 mins ago",
              type: "order",
              read: false
            });
          }
        });

        // Reviews pending
        reviews.forEach((rev, idx) => {
          if (rev.status === "Pending") {
            list.push({
              id: `n-rev-${idx}`,
              text: `New pending product review on ${rev.productName} by ${rev.customerName}.`,
              time: "1 hour ago",
              type: "review",
              read: false
            });
          }
        });

        setNotifications(list);
      } catch (err) {
        console.error("Failed to load notifications", err);
      }
    };
    fetchNotifications();
  }, [isAdminLoggedIn]);

  // Protect route check
  useEffect(() => {
    // If not logged in, redirect to login page
    // Using a micro-timeout to let the context load tokens from storage
    const timer = setTimeout(() => {
      if (!isAdminLoggedIn) {
        navigate("/admin/login");
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [isAdminLoggedIn, navigate]);

  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-500 font-body">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700 mb-2" />
        <span>Authenticating administrator console...</span>
      </div>
    );
  }

  const handleLogout = () => {
    logoutAdmin();
    navigate("/admin/login");
  };

  const navItems = [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Categories", path: "/admin/categories", icon: Tags },
    { label: "Inventory", path: "/admin/inventory", icon: Warehouse },
    { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
    { label: "Customers", path: "/admin/customers", icon: Users },
    { label: "Payments", path: "/admin/payments", icon: CreditCard },
    { label: "Coupons & Offers", path: "/admin/coupons", icon: Ticket },
    { label: "Banner Management", path: "/admin/banners", icon: ImageIcon },
    { label: "Reviews", path: "/admin/reviews", icon: MessageSquare },
    { label: "Reports", path: "/admin/reports", icon: BarChart3 },
    { label: "Settings", path: "/admin/settings", icon: Settings },
    { label: "Admin Profile", path: "/admin/profile", icon: User },
  ];

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    // Redirect to relevant lists based on query type
    const query = searchQuery.toLowerCase();
    if (query.startsWith("ord-") || query.match(/^\d+$/)) {
      navigate(`/admin/orders?search=${searchQuery}`);
    } else if (query.includes("badam") || query.includes("almond") || query.includes("kaju") || query.includes("cashew") || query.includes("nuts")) {
      navigate(`/admin/products?search=${searchQuery}`);
    } else if (query.includes("daya") || query.includes("ganesh") || query.includes("ramesh")) {
      navigate(`/admin/customers?search=${searchQuery}`);
    } else {
      navigate(`/admin/products?search=${searchQuery}`);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-body">
      
      {/* SIDEBAR NAVIGATION */}
      <aside
        className={`bg-white border-r border-slate-200 shadow-sm flex flex-col transition-all duration-300 z-30 ${
          sidebarOpen ? "w-64" : "w-20"
        } shrink-0 fixed h-full`}
      >
        {/* Brand logo header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 flex items-center justify-center font-bold text-white shadow-md">
              G
            </div>
            {sidebarOpen && (
              <span className="font-display font-bold text-slate-800 text-sm whitespace-nowrap">
                Graduates Admin
              </span>
            )}
          </div>
        </div>

        {/* Navigation list */}
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {/* Custom Products Menu Wrapper with view products & add product paths */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setProductsMenuOpen(!productsMenuOpen);
                  if (!sidebarOpen) setSidebarOpen(true);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  location.pathname.includes("/admin/products")
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Box size={18} className="flex-shrink-0" />
                  {sidebarOpen && <span>Products</span>}
                </div>
                {sidebarOpen && (
                  productsMenuOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                )}
              </button>
              
              {sidebarOpen && productsMenuOpen && (
                <div className="pl-9 space-y-1">
                  <Link
                    to="/admin/products"
                    className={`block w-full text-[11px] font-medium py-1.5 px-3 rounded-lg ${
                      location.pathname === "/admin/products" ? "text-emerald-700 font-semibold" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    • View Products
                  </Link>
                  <Link
                    to="/admin/products?action=add"
                    className={`block w-full text-[11px] font-medium py-1.5 px-3 rounded-lg text-slate-500 hover:text-slate-800`}
                  >
                    • Add Product
                  </Link>
                </div>
              )}
            </div>

            {/* Standard Nav Items */}
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-emerald-700 text-white shadow-md shadow-emerald-700/10"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={18} className="flex-shrink-0" />
                  {sidebarOpen && <span>{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        {/* User profile footer */}
        <div className="p-4 border-t border-slate-100 flex-shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut size={18} />
            {sidebarOpen && <span>Log Out</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? "pl-64" : "pl-20"}`}>
        
        {/* TOP NAVBAR HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-6 sticky top-0 z-20">
          
          {/* Collapse sidebar toggle */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors"
            >
              <Menu size={20} />
            </button>

            {/* Global Admin Search */}
            <form onSubmit={handleGlobalSearch} className="hidden sm:flex items-center relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search orders, products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 h-9 bg-slate-50/50 border border-slate-200 rounded-xl text-xs w-64 focus:outline-none focus:border-emerald-600 focus:bg-white transition-all font-body"
              />
            </form>
          </div>

          {/* User & Notification Controls */}
          <div className="flex items-center gap-3 relative">
            
            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors relative"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 border-2 border-white text-[8px] font-bold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Overlay Menu */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-4 space-y-3 font-body">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="font-semibold text-xs text-slate-800">Notifications</span>
                    <button
                      onClick={markAllAsRead}
                      className="text-[10px] text-emerald-600 hover:underline font-semibold"
                    >
                      Mark read
                    </button>
                  </div>
                  
                  {notifications.length === 0 ? (
                    <div className="text-center py-4 text-xs text-slate-400">
                      No notifications to display
                    </div>
                  ) : (
                    <ScrollArea className="max-h-60 space-y-2.5">
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-2 rounded-xl border text-[11px] leading-relaxed transition-colors flex gap-2 ${
                            notif.read
                              ? "bg-slate-50 border-slate-100 text-slate-500"
                              : "bg-emerald-50/20 border-emerald-50 text-slate-800"
                          }`}
                        >
                          <div className="mt-0.5">
                            {notif.type === "stock" && <AlertTriangle size={12} className="text-amber-600" />}
                            {notif.type === "order" && <CheckCircle size={12} className="text-emerald-700" />}
                            {notif.type === "review" && <MessageSquare size={12} className="text-blue-500" />}
                          </div>
                          <div className="flex-1 space-y-0.5">
                            <p>{notif.text}</p>
                            <span className="text-[9px] text-slate-400 block">{notif.time}</span>
                          </div>
                        </div>
                      ))}
                    </ScrollArea>
                  )}
                </div>
              )}
            </div>

            <Separator orientation="vertical" className="h-5 bg-slate-200" />

            {/* Profile Avatar Trigger */}
            <Link
              to="/admin/profile"
              className="flex items-center gap-2 hover:bg-slate-50 p-1.5 rounded-xl transition-colors"
            >
              <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                <span className="text-xs font-bold text-slate-700">BG</span>
              </div>
              <div className="hidden md:block text-left text-xs leading-none">
                <span className="font-semibold text-slate-800 block">{adminUser?.name || "Bhaviri Ganesh"}</span>
                <span className="text-[9px] text-slate-400">Store Owner</span>
              </div>
            </Link>
          </div>
        </header>

        {/* VIEW DETAILS AREA */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>

    </div>
  );
};
