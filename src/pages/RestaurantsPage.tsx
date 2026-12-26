import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  Star,
  Clock,
  Heart,
  Store,
  X,
  Filter,
} from 'lucide-react';
import { store } from '../services/store';
import { useAuth } from '../services/auth';
import { Restaurant } from '../types';
import { formatPrice } from '../utils/currency';

interface RestaurantsPageProps {
  onNavigate: (path: string) => void;
}

export const RestaurantsPage: React.FC<RestaurantsPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const allRestaurants = store.getRestaurants();

  const [search, setSearch] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [openOnly, setOpenOnly] = useState(false);
  const [maxDeliveryFee, setMaxDeliveryFee] = useState<number>(100);
  const [sortBy, setSortBy] = useState<'rating' | 'fee' | 'time'>('rating');

  const [favorites, setFavorites] = useState<string[]>(() => {
    if (!user) return [];
    return store.getFavorites(user.id).map((f) => f.targetId);
  });

  const toggleFav = (id: string) => {
    if (!user) {
      onNavigate('/login');
      return;
    }
    const isNowFav = store.toggleFavorite(user.id, id, 'restaurant');
    if (isNowFav) {
      setFavorites([...favorites, id]);
    } else {
      setFavorites(favorites.filter((fId) => fId !== id));
    }
  };

  // Collect unique cuisines
  const cuisines = useMemo(() => {
    const set = new Set<string>();
    allRestaurants.forEach((r) => r.cuisine.forEach((c) => set.add(c)));
    return Array.from(set);
  }, [allRestaurants]);

  // Filter and sort
  const filteredRestaurants = useMemo(() => {
    return allRestaurants
      .filter((r) => {
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchName = r.name.toLowerCase().includes(q);
          const matchCuisine = r.cuisine.some((c) => c.toLowerCase().includes(q));
          if (!matchName && !matchCuisine) return false;
        }

        if (selectedCuisine !== 'all' && !r.cuisine.includes(selectedCuisine)) {
          return false;
        }

        if (r.rating < minRating) {
          return false;
        }

        if (openOnly && !r.isOpen) {
          return false;
        }

        if (r.deliveryFee > maxDeliveryFee) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'fee') return a.deliveryFee - b.deliveryFee;
        return parseInt(a.deliveryTime) - parseInt(b.deliveryTime);
      });
  }, [allRestaurants, search, selectedCuisine, minRating, openOnly, maxDeliveryFee, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          All Restaurants
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Discover handpicked kitchens, top rated food spots, and fast delivery
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by restaurant name or cuisine..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-slate-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden text-slate-800"
            >
              <option value="rating">Highest Rated</option>
              <option value="fee">Lowest Delivery Fee</option>
              <option value="time">Fastest Delivery</option>
            </select>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-bold text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filters:
          </span>

          {/* Cuisine Pill */}
          <select
            value={selectedCuisine}
            onChange={(e) => setSelectedCuisine(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-700"
          >
            <option value="all">All Cuisines</option>
            {cuisines.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Rating filter */}
          <button
            onClick={() => setMinRating(minRating === 4.5 ? 0 : 4.5)}
            className={`px-3 py-1.5 rounded-xl font-semibold border flex items-center gap-1 transition-colors ${
              minRating === 4.5
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>Rating 4.5+</span>
          </button>

          {/* Open Now filter */}
          <button
            onClick={() => setOpenOnly(!openOnly)}
            className={`px-3 py-1.5 rounded-xl font-semibold border transition-colors ${
              openOnly
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Open Now
          </button>

          {/* Free / Low Delivery */}
          <button
            onClick={() => setMaxDeliveryFee(maxDeliveryFee === 30 ? 100 : 30)}
            className={`px-3 py-1.5 rounded-xl font-semibold border transition-colors ${
              maxDeliveryFee === 30
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Under ₹30 Delivery
          </button>

          {(selectedCuisine !== 'all' || minRating > 0 || openOnly || maxDeliveryFee < 100) && (
            <button
              onClick={() => {
                setSelectedCuisine('all');
                setMinRating(0);
                setOpenOnly(false);
                setMaxDeliveryFee(100);
              }}
              className="text-orange-600 hover:underline font-bold ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Restaurants Grid */}
      {filteredRestaurants.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <Store className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No restaurants match your filters</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search criteria or clearing active filters to see available food partners.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((restaurant) => {
            const isFav = favorites.includes(restaurant.id);
            return (
              <div
                key={restaurant.id}
                onClick={() => onNavigate(`/restaurant/${restaurant.id}`)}
                className="group bg-white rounded-3xl border border-slate-200 hover:border-slate-300 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Cover Image */}
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <img
                    src={restaurant.coverImage}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {restaurant.offerText && (
                    <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                      {restaurant.offerText}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFav(restaurant.id);
                    }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white text-slate-600 shadow-md backdrop-blur-sm"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isFav ? 'text-red-500 fill-red-500' : 'text-slate-600'
                      }`}
                    />
                  </button>

                  <div className="absolute top-3 left-3">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full backdrop-blur-md text-white ${
                        restaurant.isOpen ? 'bg-emerald-600/90' : 'bg-red-600/90'
                      }`}
                    >
                      {restaurant.isOpen ? 'Open Now' : 'Closed'}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-extrabold text-base text-slate-900 group-hover:text-orange-600 transition-colors">
                        {restaurant.name}
                      </h3>
                      <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-md font-extrabold text-xs shrink-0">
                        <Star className="w-3.5 h-3.5 fill-emerald-600" />
                        <span>{restaurant.rating.toFixed(1)}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                      {restaurant.cuisine.join(' • ')}
                    </p>

                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {restaurant.address}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <div className="flex items-center gap-1 text-slate-700 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-orange-600" />
                      <span>{restaurant.deliveryTime}</span>
                    </div>

                    <div className="text-slate-500 font-medium">
                      {formatPrice(restaurant.deliveryFee)} delivery fee
                    </div>

                    <span className="px-3 py-1.5 rounded-xl bg-orange-50 group-hover:bg-orange-600 group-hover:text-white text-orange-600 text-xs font-bold transition-all">
                      View Menu
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
