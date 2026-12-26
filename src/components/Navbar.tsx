import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  MapPin,
  Search,
  Bell,
  User,
  Heart,
  Store,
  Bike,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../services/auth';
import { useCart } from '../services/cart';
import { store } from '../services/store';
import { NotificationItem, UserRole } from '../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenCart?: () => void;
  onOpenLocationModal?: () => void;
  selectedAddressLabel?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  onOpenCart,
  onOpenLocationModal,
  selectedAddressLabel = 'Vesu Canal Road, Surat, Gujarat',
}) => {
  const { user, role, logout, switchDemoRole } = useAuth();
  const { itemCount } = useCart();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load and subscribe to real-time notifications
  useEffect(() => {
    const updateNotifs = () => {
      if (user) {
        setNotifications(store.getNotifications(user.id));
      } else {
        setNotifications([]);
      }
    };
    updateNotifs();
    const unsubscribe = store.subscribe('*', updateNotifs);
    return () => unsubscribe();
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleNotificationClick = (n: NotificationItem) => {
    if (user) {
      store.markNotificationAsRead(n.id, user.id);
    }
    if (n.orderId) {
      onNavigate(`/track/${n.orderId}`);
      setShowNotifs(false);
    }
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Our Menu', path: '/restaurants' },
    { label: 'Special Offers', path: '/offers' },
    { label: 'My Orders', path: '/orders' },
    { label: 'Admin Site', path: '/admin' },
    { label: 'Login', path: '/login' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs">
      {/* Top micro role test helper bar for fast evaluation */}
      <div className="bg-slate-900 text-slate-300 text-xs px-4 py-1.5 flex items-center justify-between overflow-x-auto">
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 font-semibold text-orange-400">
            <Sparkles className="w-3.5 h-3.5" /> FoodExpress Live Demo
          </span>
          <span className="text-slate-500">|</span>
          <span className="hidden sm:inline text-slate-400">Current Role:</span>
          <span className="capitalize font-bold text-white px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
            {role || 'Guest'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] text-slate-400 hidden md:inline">Switch Role:</span>
          {(['user', 'owner', 'delivery', 'admin'] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => {
                switchDemoRole(r);
                if (r === 'owner') onNavigate('/owner');
                else if (r === 'delivery') onNavigate('/delivery');
                else if (r === 'admin') onNavigate('/admin');
                else onNavigate('/');
              }}
              className={`text-[11px] font-medium px-2 py-0.5 rounded transition-colors ${
                role === r
                  ? 'bg-orange-600 text-white font-bold'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {r === 'user' ? 'Customer' : r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-6 shrink-0">
          <button
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 group text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
              F
            </div>
            <div>
              <div className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 leading-tight font-display">
                Surti Locho & Khaman
              </div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-orange-600">
                Official Online Delivery
              </div>
            </div>
          </button>

          {/* Location Trigger */}
          <button
            onClick={onOpenLocationModal}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium transition-colors max-w-[280px] cursor-pointer"
            title="Change Delivery Location"
          >
            <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span className="truncate">{selectedAddressLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-600 shrink-0" />
          </button>
        </div>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = currentPath === link.path;
            return (
              <button
                key={link.path}
                onClick={() => onNavigate(link.path)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search Shortcut */}
          <button
            onClick={() => onNavigate('/restaurants')}
            className="p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Search dishes & restaurants"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900">Notifications</span>
                  <span className="text-xs text-slate-600">
                    {unreadCount} unread
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-600">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`p-3 text-xs cursor-pointer hover:bg-slate-50 transition-colors ${
                          !n.isRead ? 'bg-orange-50/50' : ''
                        }`}
                      >
                        <div className="font-semibold text-slate-900 mb-0.5">{n.title}</div>
                        <div className="text-slate-600 leading-relaxed">{n.message}</div>
                        <div className="text-[10px] text-slate-600 mt-1">
                          {new Date(n.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Cart Trigger */}
          <button
            onClick={() => (onOpenCart ? onOpenCart() : onNavigate('/cart'))}
            className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm shadow-md shadow-orange-600/20 transition-all active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white text-orange-600 text-xs font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>

          {/* User Account / Profile */}
          <div className="relative">
            {user ? (
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
              >
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                  alt={user.name}
                  className="w-8 h-8 rounded-lg object-cover"
                />
                <span className="text-xs font-semibold text-slate-800 hidden lg:inline max-w-[100px] truncate">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-600 hidden lg:inline" />
              </button>
            ) : (
              <button
                onClick={() => onNavigate('/login')}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
              >
                Sign In
              </button>
            )}

            {showUserMenu && user && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="p-3 bg-slate-50 border-b border-slate-100">
                  <div className="font-bold text-sm text-slate-900 truncate">{user.name}</div>
                  <div className="text-xs text-slate-600 truncate">{user.email}</div>
                  <div className="mt-1.5 inline-block text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-800">
                    Role: {user.role}
                  </div>
                </div>

                <div className="p-1 text-xs">
                  <button
                    onClick={() => {
                      onNavigate('/profile');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors text-left cursor-pointer"
                  >
                    <User className="w-4 h-4 text-slate-600" />
                    My Profile
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('/orders');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors text-left cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 text-slate-600" />
                    My Orders
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('/favorites');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors text-left cursor-pointer"
                  >
                    <Heart className="w-4 h-4 text-slate-600" />
                    Favorites
                  </button>

                  {/* Role Specific Dashboards */}
                  <div className="my-1 border-t border-slate-100 pt-1">
                    <button
                      onClick={() => {
                        onNavigate('/owner');
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors text-left cursor-pointer"
                    >
                      <Store className="w-4 h-4 text-orange-600" />
                      Restaurant Owner Panel
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('/delivery');
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors text-left cursor-pointer"
                    >
                      <Bike className="w-4 h-4 text-blue-600" />
                      Delivery Partner Panel
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('/admin');
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors text-left cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 text-purple-600" />
                      Admin Control Panel
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setShowUserMenu(false);
                        onNavigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 font-medium transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-2">
          <button
            onClick={() => {
              onOpenLocationModal?.();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 text-xs font-medium text-slate-700"
          >
            <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
            <span className="truncate">{selectedAddressLabel}</span>
          </button>

          {navLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => {
                onNavigate(link.path);
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {link.label}
            </button>
          ))}

          <div className="border-t border-slate-100 pt-2 flex flex-col gap-1">
            <button
              onClick={() => {
                onNavigate('/owner');
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 text-xs font-semibold text-orange-600 hover:bg-orange-50 rounded-lg flex items-center gap-2"
            >
              <Store className="w-4 h-4" /> Owner Dashboard
            </button>
            <button
              onClick={() => {
                onNavigate('/delivery');
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg flex items-center gap-2"
            >
              <Bike className="w-4 h-4" /> Delivery Dashboard
            </button>
            <button
              onClick={() => {
                onNavigate('/admin');
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 text-xs font-semibold text-purple-600 hover:bg-purple-50 rounded-lg flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" /> Admin Dashboard
            </button>
          </div>
        </div>
      )}

    </header>
  );
};
