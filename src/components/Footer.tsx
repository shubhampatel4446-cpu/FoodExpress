import React from 'react';
import { Heart, MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';

export const Footer: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-orange-600 flex items-center justify-center text-white font-extrabold text-lg">
                F
              </div>
              <span className="text-lg font-black text-white tracking-tight">
                Food<span className="text-orange-500">Express</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Real-time food delivery with live GPS order tracking, open mapping, and delicious meals from top restaurants.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>100% Real Working Full-Stack System</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-[11px]">Discover</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('/restaurants')} className="hover:text-white transition-colors">
                  All Restaurants
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/offers')} className="hover:text-white transition-colors">
                  Deals & Coupons
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/favorites')} className="hover:text-white transition-colors">
                  Your Favorites
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/orders')} className="hover:text-white transition-colors">
                  Order History
                </button>
              </li>
            </ul>
          </div>

          {/* Partner with us */}
          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-[11px]">Dashboards</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('/owner')} className="hover:text-orange-400 transition-colors">
                  Restaurant Owner Portal
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/delivery')} className="hover:text-blue-400 transition-colors">
                  Delivery Partner Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/admin')} className="hover:text-purple-400 transition-colors">
                  Platform Admin Panel
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-[11px]">Support</h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-orange-500" />
                <span>+1 (800) 555-FOOD</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-orange-500" />
                <span>support@foodexpress.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-500" />
                <span>OpenStreetMap & Leaflet Powered</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <div>© {new Date().getFullYear()} FoodExpress Inc. All rights reserved.</div>
          <div className="flex items-center gap-1">
            <span>Engineered with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>for hungry foodies</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
