import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Clock,
  Star,
  Plus,
  Check,
  Heart,
  Tag,
  ArrowRight,
  SlidersHorizontal,
  Flame,
} from 'lucide-react';
import { store } from '../services/store';
import { useCart } from '../services/cart';
import { useAuth } from '../services/auth';
import { FoodItem, Restaurant } from '../types';
import { formatPrice } from '../utils/currency';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onOpenLocationModal: () => void;
  selectedAddressLabel: string;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenLocationModal,
  selectedAddressLabel,
}) => {
  const { addItem } = useCart();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);

  const categories = store.getCategories();
  const allRestaurants = store.getRestaurants();
  const allFoods = store.getFoodItems();

  const [favorites, setFavorites] = useState<string[]>(() => {
    if (!user) return [];
    return store.getFavorites(user.id).map((f) => f.targetId);
  });

  const toggleFav = (id: string, type: 'restaurant' | 'food') => {
    if (!user) {
      onNavigate('/login');
      return;
    }
    const isNowFav = store.toggleFavorite(user.id, id, type);
    if (isNowFav) {
      setFavorites([...favorites, id]);
    } else {
      setFavorites(favorites.filter((fId) => fId !== id));
    }
  };

  // Filtered foods if searching or category selected
  const recommendedFoods = allFoods
    .filter((f) => {
      if (selectedCategory && f.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q);
      }
      return true;
    })
    .slice(0, 8);

  const popularRestaurants = allRestaurants.filter((r) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.name.toLowerCase().includes(q) ||
        r.cuisine.some((c) => c.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const coupons = store.getCoupons();

  return (
    <div className="space-y-12 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-amber-600 to-orange-700 text-white py-16 px-4 sm:px-6 lg:px-8 rounded-b-3xl shadow-xl shadow-orange-950/10">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold tracking-wide border border-white/20">
            <Flame className="w-4 h-4 text-amber-300" />
            <span>Over 10,000+ happy orders delivered daily</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight font-display">
            Delicious Food Delivered <br />
            <span className="text-amber-200 underline decoration-wavy decoration-amber-300">To Your Door</span>
          </h1>

          <p className="text-base sm:text-lg text-orange-100 max-w-2xl mx-auto font-normal">
            Order from top gourmet restaurants, craft smokehouses, and artisan kitchens with live interactive GPS tracking.
          </p>

          {/* Unified Search & Location Bar */}
          <div className="max-w-3xl mx-auto bg-white p-2 sm:p-2.5 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center gap-2 text-slate-800">
            {/* Location Pill */}
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="w-full sm:w-auto flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors text-left max-w-xs truncate"
            >
              <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
              <span className="truncate">{selectedAddressLabel.split(',')[0]}</span>
            </button>

            {/* Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search for restaurants, cuisines, dishes (e.g. Pizza, Burger)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm font-medium border-none focus:outline-hidden text-slate-800 placeholder-slate-400"
              />
            </div>

            {/* Action */}
            <button
              type="button"
              onClick={() => onNavigate('/restaurants')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-orange-600/25 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Search</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* POPULAR CATEGORIES */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Popular Categories</h2>
              <p className="text-xs text-slate-500">Explore curated delicacies by craving</p>
            </div>
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory(null)}
                className="text-xs text-orange-600 font-bold hover:underline"
              >
                Clear filter
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 sm:gap-4">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(isSelected ? null : cat.name)}
                  className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-600/20 scale-105'
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 hover:border-orange-300'
                  }`}
                >
                  <span className="text-2xl sm:text-3xl mb-1.5">{cat.icon}</span>
                  <span className="text-xs font-bold truncate w-full">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SPECIAL OFFERS / COUPON BANNERS */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-orange-600" />
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Special Deals & Offers</h2>
            </div>
            <button
              onClick={() => onNavigate('/offers')}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
            >
              <span>View all offers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {coupons.map((coupon) => (
              <div
                key={coupon.id}
                className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-200 flex items-center justify-between relative overflow-hidden"
              >
                <div className="space-y-1">
                  <div className="text-[10px] uppercase font-bold text-orange-700 tracking-wider">
                    {coupon.discountType === 'PERCENTAGE'
                      ? `${coupon.discountValue}% OFF`
                      : `${formatPrice(coupon.discountValue)} OFF`}
                  </div>
                  <h3 className="font-extrabold text-sm text-slate-900">{coupon.title}</h3>
                  <p className="text-[11px] text-slate-500">Min. order {formatPrice(coupon.minOrder)}</p>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(coupon.code);
                    setCopiedCoupon(coupon.code);
                    setTimeout(() => setCopiedCoupon(null), 3000);
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold tracking-wider uppercase transition-colors shadow-xs ${
                    copiedCoupon === coupon.code
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white hover:bg-orange-600 hover:text-white text-orange-600 border-orange-300'
                  }`}
                  title="Click to copy coupon code"
                >
                  {copiedCoupon === coupon.code ? 'Copied!' : coupon.code}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* POPULAR RESTAURANTS */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Featured Restaurants</h2>
              <p className="text-xs text-slate-500">Top rated food spots near your area</p>
            </div>
            <button
              onClick={() => onNavigate('/restaurants')}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
            >
              <span>Explore all ({allRestaurants.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {popularRestaurants.map((restaurant) => {
              const isFav = favorites.includes(restaurant.id);
              return (
                <div
                  key={restaurant.id}
                  className="group bg-white rounded-3xl border border-slate-200 hover:border-slate-300 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
                >
                  {/* Image Cover */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <img
                      src={restaurant.coverImage}
                      alt={restaurant.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Offer pill */}
                    {restaurant.offerText && (
                      <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                        {restaurant.offerText}
                      </div>
                    )}

                    {/* Favorite button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFav(restaurant.id, 'restaurant');
                      }}
                      className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white text-slate-600 shadow-md backdrop-blur-sm transition-transform active:scale-90"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav ? 'text-red-500 fill-red-500' : 'text-slate-600'
                        }`}
                      />
                    </button>

                    {/* Open/Closed Badge */}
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

                  {/* Info */}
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

                      <button
                        onClick={() => onNavigate(`/restaurant/${restaurant.id}`)}
                        className="px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-600 hover:text-white text-orange-600 text-xs font-bold transition-all"
                      >
                        View Menu
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* RECOMMENDED DISHES */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Recommended Dishes</h2>
              <p className="text-xs text-slate-500">Popular chef selections prepared fresh to order</p>
            </div>
            <button
              onClick={() => onNavigate('/restaurants')}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
            >
              <span>See more</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommendedFoods.map((food) => {
              const isFav = favorites.includes(food.id);
              const rest = allRestaurants.find((r) => r.id === food.restaurantId);

              return (
                <div
                  key={food.id}
                  className="bg-white rounded-3xl border border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-40 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={food.image}
                      alt={food.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />

                    {/* Veg / NonVeg Tag */}
                    <div className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-md p-1 rounded-md shadow-xs flex items-center gap-1 text-[10px] font-bold">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          food.isVeg ? 'bg-emerald-500' : 'bg-red-500'
                        }`}
                      />
                      <span className={food.isVeg ? 'text-emerald-700' : 'text-red-700'}>
                        {food.isVeg ? 'Veg' : 'Non-Veg'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFav(food.id, 'food')}
                      className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 text-slate-600 hover:text-red-500 shadow-xs"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isFav ? 'text-red-500 fill-red-500' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <span className="text-[10px] font-bold text-orange-600 block uppercase tracking-wider">
                        {allRestaurants[0]?.name || 'Surti Locho & Khaman Center'}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 line-clamp-1 mt-0.5">
                        {food.name}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                        {food.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-sm font-extrabold text-slate-900">
                        {formatPrice(food.price)}
                      </div>

                      <button
                        onClick={() => addItem(food, 1)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-xs active:scale-95 transition-transform"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
