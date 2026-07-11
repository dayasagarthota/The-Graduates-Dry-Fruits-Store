import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { AuthProvider } from "@/hooks/useAuth";
import { CartProvider } from "@/hooks/useCart";
import { OrdersProvider } from "@/hooks/useOrders";
import { AuthModal } from "@/components/AuthModal";
import { CartDrawer } from "@/components/CartDrawer";
import { CheckoutModal } from "@/components/CheckoutModal";
import { OrderTrackingModal } from "@/components/OrderTrackingModal";

// Admin Panel Components Imports
import { AdminAuthProvider } from "@/hooks/useAdminAuth";
import { AdminLogin } from "@/pages/admin/AdminLogin";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import Dashboard from "@/pages/admin/Dashboard";
import Products from "@/pages/admin/Products";
import Categories from "@/pages/admin/Categories";
import Inventory from "@/pages/admin/Inventory";
import Orders from "@/pages/admin/Orders";
import Customers from "@/pages/admin/Customers";
import Payments from "@/pages/admin/Payments";
import Coupons from "@/pages/admin/Coupons";
import Banners from "@/pages/admin/Banners";
import Reviews from "@/pages/admin/Reviews";
import Reports from "@/pages/admin/Reports";
import Settings from "@/pages/admin/Settings";
import AdminProfile from "@/pages/admin/AdminProfile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <AdminAuthProvider>
        <OrdersProvider>
          <CartProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <AuthModal />
              <CartDrawer />
              <CheckoutModal />
              <OrderTrackingModal />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Index />} />
                  
                  {/* Admin Console Section */}
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="products" element={<Products />} />
                    <Route path="categories" element={<Categories />} />
                    <Route path="inventory" element={<Inventory />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="customers" element={<Customers />} />
                    <Route path="payments" element={<Payments />} />
                    <Route path="coupons" element={<Coupons />} />
                    <Route path="banners" element={<Banners />} />
                    <Route path="reviews" element={<Reviews />} />
                    <Route path="reports" element={<Reports />} />
                    <Route path="settings" element={<Settings />} />
                    <Route path="profile" element={<AdminProfile />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </CartProvider>
        </OrdersProvider>
      </AdminAuthProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
