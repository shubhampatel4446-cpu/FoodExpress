import React, { useState } from 'react';
import {
  Star,
  Clock,
  MapPin,
  Phone,
  Plus,
  Minus,
  Heart,
  ChevronLeft,
  Share2,
  Info,
  MessageSquare,
} from 'lucide-react';
import { store } from '../services/store';
import { useCart } from '../services/cart';
import { useAuth } from '../services/auth';
import { MapPicker } from '../components/MapPicker';
import { FoodItem } from '../types';
import { formatPrice } from '../utils/currency';

interface RestaurantDetailPageProps {
  restaurantId: string;
  onNavigate: (path: string) => void;
}

export const RestaurantDetailPage: React.FC<RestaurantDetailPageProps> = ({
  restaurantId,
  onNavigate,
}) => {
  const { addItem, items, updateQuantity } = useCart();
  const { user } = useAuth();

  const restaurant = store.getRestaurantById(restaurantId);
  const foodItems = store.getFoodItems(restaurantId);
  const reviews = store.getReviews(restaurantId);

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);

  // Review form state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  if (!restaurant) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Restaurant not found</h2>
        <button
          onClick={() => onNavigate('/restaurants')}
          className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold"
        >
          Back to Restaurants
        </button>
      </div>
    );
  }

  // Get distinct categories in this restaurant
  const menuCategories = ['All', ...Array.from(new Set(foodItems.map((f) => f.category)))];

  const filteredFoods = foodItems.filter((f) => {
    if (activeCategory !== 'All' && f.category !== activeCategory) return false;
    if (vegOnly && !f.isVeg) return false;
    return true;
  });

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate('/login');
      return;
    }
    if (!newComment.trim()) return;

    store.addReview({
      id: 'rev_' + Date.now(),
      orderId: 'user_review',
      userId: user.id,
      userName: user.name,
      restaurantId: restaurant.id,
      rating: newRating,
      comment: newComment.trim(),
      createdAt: new Date().toISOString(),
    });

    setNewComment('');
    setReviewSubmitted(true);
  };

  const getItemQuantity = (foodId: string) => {
    const found = items.find((i) => i.foodItem.id === foodId);
    return found ? found.quantity : 0;
  };

  return (
    <div className="pb-24">
      {/* Top Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <button
          onClick={() => onNavigate('/restaurants')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Restaurants</span>
        </button>
      </div>

      {/* Restaurant Banner Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-xl">
          <div className="h-64 sm:h-80 w-full relative">
            <img
              src={restaurant.coverImage}
              alt={restaurant.name}
              className="w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          </div>

          <div className="p-6 sm:p-8 absolute bottom-0 inset-x-0 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={restaurant.logo}
                alt={restaurant.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white shadow-xl bg-white shrink-0"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-3xl font-black tracking-tight font-display">
                    {restaurant.name}
                  </h1>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      restaurant.isOpen ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                    }`}
                  >
                    {restaurant.isOpen ? 'Open' : 'Closed'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300">
                  {restaurant.cuisine.join(' • ')}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
                  <button
                    onClick={() => setShowMapModal(true)}
                    className="flex items-center gap-1 hover:text-orange-400 underline decoration-dotted"
                  >
                    <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>{restaurant.address}</span>
                  </button>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>Hours: {restaurant.openingTime} - {restaurant.closingTime}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>{restaurant.phone}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Rating pill */}
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <div className="bg-white/10 backdrop-blur-md px-3 py-2 rounded-2xl border border-white/20 text-center">
                <div className="flex items-center gap-1 font-black text-amber-300 text-sm">
                  <Star className="w-4 h-4 fill-amber-300" />
                  <span>{restaurant.rating.toFixed(1)}</span>
                </div>
                <div className="text-[10px] text-slate-300 font-medium">
                  {restaurant.totalReviews} reviews
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Categories & Dishes */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left side: Category selector & Restaurant Map mini */}
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">
              Menu Categories
            </h3>
            <div className="space-y-1">
              {menuCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeCategory === cat
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Pure Vegetarian</span>
              <button
                type="button"
                onClick={() => setVegOnly(!vegOnly)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                  vegOnly ? 'bg-emerald-600' : 'bg-slate-200'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    vegOnly ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Restaurant Location Map Widget */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">
                Kitchen Location
              </h3>
              <span className="text-[11px] font-semibold text-orange-600">OpenStreetMap</span>
            </div>
            <MapPicker
              initialLat={restaurant.lat}
              initialLng={restaurant.lng}
              readOnly={true}
              markerType="restaurant"
              markerTitle={restaurant.name}
              height="180px"
            />
            <p className="text-[11px] text-slate-500 leading-relaxed">
              📍 {restaurant.address}
            </p>
          </div>
        </div>

        {/* Right side: Dishes List */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">
              {activeCategory} Dishes ({filteredFoods.length})
            </h2>
            {vegOnly && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                Filtered: Veg Only
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFoods.map((food) => {
              const qty = getItemQuantity(food.id);
              return (
                <div
                  key={food.id}
                  className="bg-white p-4 rounded-3xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all flex gap-4"
                >
                  <div className="flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-xs border shrink-0 ${
                            food.isVeg
                              ? 'border-emerald-600 bg-emerald-100'
                              : 'border-red-600 bg-red-100'
                          }`}
                        />
                        <span className="text-[10px] font-bold uppercase text-slate-400">
                          {food.category}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-sm text-slate-900 mt-1">{food.name}</h4>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                        {food.description}
                      </p>
                    </div>

                    <div className="text-sm font-extrabold text-slate-900">
                      {formatPrice(food.price)}
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-between shrink-0 w-28">
                    <img
                      src={food.image}
                      alt={food.name}
                      className="w-24 h-24 rounded-2xl object-cover"
                    />

                    {qty === 0 ? (
                      <button
                        onClick={() => addItem(food, 1)}
                        className="w-full mt-2 py-1.5 px-3 bg-white hover:bg-orange-50 text-orange-600 border border-orange-300 rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-all text-center flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    ) : (
                      <div className="w-full mt-2 flex items-center justify-between bg-orange-600 text-white rounded-xl px-2 py-1 shadow-xs">
                        <button
                          onClick={() => updateQuantity(food.id, qty - 1)}
                          className="hover:opacity-80 p-0.5"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold">{qty}</span>
                        <button
                          onClick={() => updateQuantity(food.id, qty + 1)}
                          className="hover:opacity-80 p-0.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Customer Reviews Section */}
          <div className="mt-12 bg-white p-6 rounded-3xl border border-slate-200 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-orange-600" />
                <h3 className="font-extrabold text-base text-slate-900">
                  Customer Reviews ({reviews.length})
                </h3>
              </div>
              <div className="flex items-center gap-1 text-sm font-bold text-amber-500">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{restaurant.rating.toFixed(1)} / 5.0</span>
              </div>
            </div>

            {/* Add Review Box */}
            <form onSubmit={handleAddReview} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="text-xs font-bold text-slate-700">Share your dining feedback</div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= newRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-semibold text-slate-600 ml-2">
                  {newRating} of 5 Stars
                </span>
              </div>

              <textarea
                required
                rows={2}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="How was the taste, packaging, and portion size?..."
                className="w-full p-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
              />

              <div className="flex items-center justify-between">
                {reviewSubmitted && (
                  <span className="text-xs text-emerald-600 font-semibold">
                    ✓ Review posted successfully!
                  </span>
                )}
                <button
                  type="submit"
                  className="ml-auto px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  Post Review
                </button>
              </div>
            </form>

            {/* Reviews List */}
            <div className="divide-y divide-slate-100 space-y-3 pt-2">
              {reviews.map((rev) => (
                <div key={rev.id} className="pt-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{rev.userName}</span>
                    <span className="text-slate-400 text-[11px]">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${
                          s <= rev.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
