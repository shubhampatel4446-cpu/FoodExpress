import React, { useState } from 'react';
import { Heart, Star, Clock, Plus, Trash2, Store } from 'lucide-react';
import { store } from '../services/store';
import { useAuth } from '../services/auth';
import { useCart } from '../services/cart';
import { formatPrice } from '../utils/currency';

export const FavoritesPage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { addItem } = useCart();
  const userId = user?.id || 'usr_demo_customer';

  const [favRecords, setFavRecords] = useState(() => store.getFavorites(userId));

  const allRestaurants = store.getRestaurants();
  const allFoods = store.getFoodItems();

  const favRestaurants = allRestaurants.filter((r) =>
    favRecords.some((f) => f.targetType === 'restaurant' && f.targetId === r.id)
  );

  const favFoods = allFoods.filter((fd) =>
    favRecords.some((f) => f.targetType === 'food' && f.targetId === fd.id)
  );

  const handleRemove = (targetId: string, type: 'restaurant' | 'food') => {
    store.toggleFavorite(userId, targetId, type);
    setFavRecords(store.getFavorites(userId));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Heart className="w-6 h-6 text-red-500 fill-red-500" />
          <span>My Favorites</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">Your saved restaurants and beloved cravings</p>
      </div>

      {/* Favorite Restaurants */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-slate-900">Saved Restaurants ({favRestaurants.length})</h2>
        {favRestaurants.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
            No favorite restaurants yet. Click the heart icon on any restaurant to save it here!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favRestaurants.map((r) => (
              <div
                key={r.id}
                onClick={() => onNavigate(`/restaurant/${r.id}`)}
                className="group bg-white rounded-3xl border border-slate-200 hover:shadow-lg transition-all overflow-hidden cursor-pointer flex flex-col justify-between"
              >
                <div className="relative h-44 w-full bg-slate-100">
                  <img src={r.coverImage} alt={r.name} className="w-full h-full object-cover" />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(r.id, 'restaurant');
                    }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-red-500 hover:bg-white shadow-xs"
                    title="Remove from favorites"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-sm text-slate-900">{r.name}</h3>
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{r.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">{r.cuisine.join(' • ')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Favorite Food Items */}
      <div className="space-y-4 pt-4">
        <h2 className="text-lg font-black text-slate-900">Saved Dishes ({favFoods.length})</h2>
        {favFoods.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
            No favorite dishes saved yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {favFoods.map((f) => (
              <div
                key={f.id}
                className="bg-white rounded-3xl border border-slate-200 p-4 flex flex-col justify-between space-y-3"
              >
                <div className="relative h-36 w-full rounded-2xl overflow-hidden bg-slate-100">
                  <img src={f.image} alt={f.name} className="w-full h-full object-cover" />
                  <button
                    onClick={() => handleRemove(f.id, 'food')}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-red-500 shadow-xs hover:bg-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{f.name}</h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{f.description}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="font-extrabold text-xs text-slate-900">{formatPrice(f.price)}</span>
                  <button
                    onClick={() => addItem(f, 1)}
                    className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
