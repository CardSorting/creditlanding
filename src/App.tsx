import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Suspense, useEffect } from "react";
import { StackHandler, StackProvider, StackTheme } from "@stackframe/react";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LandingPageMinimal } from "./pages/LandingPageMinimal";
import AvatarForgeLanding from "./pages/AvatarForgeLanding";
import AvatarForge from "./pages/AvatarForge";
import CardDesigner from "./pages/CardDesigner";
import PersonalGallery from "./pages/PersonalGallery";
import AvatarDetail from "./pages/AvatarDetail";
import Marketplace from "./pages/Marketplace";
import AvatarMarketplace from "./pages/AvatarMarketplace";
import Drops from "./pages/Drops";
import DropsCreate from "./pages/DropsCreate";
import DropCollection from "./pages/DropCollection";
import TokenDetail from "./pages/TokenDetail";
import SecondaryMarketplace from "./pages/SecondaryMarketplace";
import SellerDrops from "./pages/SellerDrops";
import SellerDashboard from "./pages/SellerDashboard";
import Credits from "./pages/Credits";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Support from "./pages/Support";
import ArticleDetail from "./pages/ArticleDetail";
import AdminOrders from "./pages/AdminOrders";
import AdminOrderDetail from "./pages/AdminOrderDetail";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminUsers from "./pages/AdminUsers";
import AdminReports from "./pages/AdminReports";
import AdminSettings from "./pages/AdminSettings";
import { AdminLayout } from "./components/admin/AdminLayout";
import OrderDecal from "./pages/OrderDecal";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderHistory from "./pages/OrderHistory";
import OrderTracking from "./pages/OrderTracking";
import { stackClientApp } from "./lib/auth";
import { AuthProvider } from "./contexts/AuthContext";
import { WalletProvider } from "./contexts/WalletContext";
import { MarketplaceProvider } from "./contexts/MarketplaceContext";
import { CartProvider } from "./contexts/CartContext";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";

function HandlerRoutes() {
  const location = useLocation();
  return (
    <StackHandler app={stackClientApp} location={location.pathname} fullPage />
  );
}

function App() {
  // Ensure body is always visible (fixes black overlay during transitions)
  useEffect(() => {
    if (document.body && !document.body.classList.contains('loaded')) {
      document.body.classList.add('loaded');
    }
  }, []);

  return (
    <ErrorBoundary>
      <Suspense fallback={null}>
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <StackProvider app={stackClientApp}>
            <StackTheme>
              <AuthProvider>
                <WalletProvider>
                  <MarketplaceProvider>
                    <CartProvider>
              <Routes>
                <Route path="/handler/*" element={<HandlerRoutes />} />
                <Route path="/" element={<AvatarForgeLanding />} />
                <Route path="/avatarforge/create" element={<AvatarForge />} />
                <Route path="/home" element={<LandingPageMinimal />} />
                <Route path="/cardluxe" element={<LandingPageMinimal />} />
                <Route path="/signin" element={<SignInPage />} />
                <Route path="/signup" element={<SignUpPage />} />
                {/* Legacy routes - redirect to new pages */}
                <Route path="/sign-in" element={<SignIn />} />
                <Route path="/sign-up" element={<SignUp />} />
          <Route
            path="/designer"
            element={
              <ProtectedRoute>
                <CardDesigner />
              </ProtectedRoute>
            }
          />
          <Route
            path="/marketplace"
            element={
              <ProtectedRoute>
                <Marketplace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/avatarmarketplace"
            element={
              <ProtectedRoute>
                <AvatarMarketplace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/drops"
            element={
              <ProtectedRoute>
                <Drops />
              </ProtectedRoute>
            }
          />
          <Route
            path="/drops/create"
            element={
              <ProtectedRoute>
                <DropsCreate />
              </ProtectedRoute>
            }
          />
          <Route
            path="/drops/seller/:sellerId"
            element={<SellerDrops />}
          />
          <Route
            path="/drops/collection"
            element={
              <ProtectedRoute>
                <DropCollection />
              </ProtectedRoute>
            }
          />
          <Route
            path="/drops/collection/:tokenId"
            element={
              <ProtectedRoute>
                <TokenDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/drops/marketplace"
            element={
              <ProtectedRoute>
                <SecondaryMarketplace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller"
            element={
              <ProtectedRoute>
                <SellerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/gallery"
            element={
              <ProtectedRoute>
                <PersonalGallery />
              </ProtectedRoute>
            }
          />
          <Route
            path="/gallery/avatar/:id"
            element={
              <ProtectedRoute>
                <AvatarDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/credits"
            element={
              <ProtectedRoute>
                <Credits />
              </ProtectedRoute>
            }
          />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/support" element={<Support />} />
          <Route path="/support/article/:id" element={<ArticleDetail />} />
          
          {/* Admin Routes with Layout */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:orderId" element={<AdminOrderDetail />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
          <Route
            path="/order/:setId"
            element={
              <ProtectedRoute>
                <OrderDecal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:orderId/confirmation"
            element={
              <ProtectedRoute>
                <OrderConfirmation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrderHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:orderId/tracking"
            element={
              <ProtectedRoute>
                <OrderTracking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
              </Routes>
                    </CartProvider>
                  </MarketplaceProvider>
                </WalletProvider>
              </AuthProvider>
            </StackTheme>
          </StackProvider>
        </BrowserRouter>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
