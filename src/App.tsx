import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './services/auth';
import { CartProvider, useCart } from './services/cart';
import { store } from './services/store';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { LocationModal } from './components/LocationModal';
import { HomePage } from './pages/HomePage';
import { RestaurantsPage } from './pages/RestaurantsPage';
import { RestaurantDetailPage } from './pages/RestaurantDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { OffersPage } from './pages/OffersPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { AuthPages } from './pages/AuthPages';
import { OwnerDashboard } from './pages/dashboards/OwnerDashboard';
import { DeliveryDashboard } from './pages/dashboards/DeliveryDashboard';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';
import { Address } from './types';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { formatPrice } from './utils/currency';

function AppContent() {
  const { user, role } = useAuth();
  const { itemCount, grandTotal } = useCart();

  // Browser-compatible SPA routing
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  // Selected address
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(() => {
    const saved = store.getAddresses(user?.id || 'usr_demo_customer');
    return saved.find((a) => a.isDefault) || saved[0] || null;
  });

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Route matching
  const renderView = () => {
    // Dynamic /restaurant/:id
    if (currentPath.startsWith('/restaurant/')) {
      const restId = currentPath.replace('/restaurant/', '');
      return <RestaurantDetailPage restaurantId={restId} onNavigate={navigate} />;
    }

    // Dynamic /track/:orderId
    if (currentPath.startsWith('/track/')) {
      const orderId = currentPath.replace('/track/', '');
      return <OrderTrackingPage orderId={orderId} onNavigate={navigate} />;
    }

    // Dynamic /owner/order/:orderId
    if (currentPath.startsWith('/owner/order/')) {
      const orderId = currentPath.replace('/owner/order/', '');
      return <OwnerDashboard onNavigate={navigate} initialOrderId={orderId} />;
    }

    switch (currentPath) {
      case '/':
        return (
          <HomePage
            onNavigate={navigate}
            onOpenLocationModal={() => setLocationModalOpen(true)}
            selectedAddressLabel={
              selectedAddress
                ? `${selectedAddress.street}, ${selectedAddress.city}`
                : 'Select delivery address'
            }
          />
        );

      case '/restaurants':
        return <RestaurantsPage onNavigate={navigate} />;

      case '/checkout':
        return <CheckoutPage onNavigate={navigate} />;

      case '/orders':
        return <OrdersPage onNavigate={navigate} />;

      case '/favorites':
        return <FavoritesPage onNavigate={navigate} />;

      case '/offers':
        return <OffersPage onNavigate={navigate} />;

      case '/profile':
        return <UserProfilePage onNavigate={navigate} />;

      case '/login':
        return <AuthPages initialMode="login" onNavigate={navigate} />;

      case '/register':
        return <AuthPages initialMode="register" onNavigate={navigate} />;

      case '/owner':
        return <OwnerDashboard onNavigate={navigate} />;

      case '/delivery':
        return <DeliveryDashboard onNavigate={navigate} />;

      case '/admin':
        return <AdminDashboard onNavigate={navigate} />;

      case '/cart':
        return <CheckoutPage onNavigate={navigate} />;

      default:
        return (
          <HomePage
            onNavigate={navigate}
            onOpenLocationModal={() => setLocationModalOpen(true)}
            selectedAddressLabel={
              selectedAddress
                ? `${selectedAddress.street}, ${selectedAddress.city}`
                : 'Select delivery address'
            }
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-orange-500 selection:text-white">
      {/* Navigation Bar */}
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenLocationModal={() => setLocationModalOpen(true)}
        selectedAddressLabel={
          selectedAddress
            ? `${selectedAddress.street}, ${selectedAddress.city}`
            : 'Select Location'
        }
      />

      {/* Main Page View */}
      <main className="flex-1">{renderView()}</main>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        onNavigate={navigate}
      />

      {/* Location Modal */}
      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        selectedAddress={selectedAddress}
        onSelectAddress={(addr) => setSelectedAddress(addr)}
      />

      {/* Floating Bottom Bar for Mobile/Tablet if Cart has items and not on checkout */}
      {itemCount > 0 && currentPath !== '/checkout' && !cartDrawerOpen && (
        <div className="fixed bottom-4 inset-x-4 max-w-lg mx-auto z-40 sm:hidden">
          <button
            onClick={() => setCartDrawerOpen(true)}
            className="w-full py-3.5 px-5 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl shadow-xl shadow-orange-600/30 flex items-center justify-between font-bold text-xs active:scale-98 transition-all"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              <span>
                {itemCount} {itemCount === 1 ? 'item' : 'items'} in Cart
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>{formatPrice(grandTotal)}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Footer */}
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}
