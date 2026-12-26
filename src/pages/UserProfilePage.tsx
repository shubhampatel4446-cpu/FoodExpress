import React, { useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  ShoppingBag,
  Heart,
  Save,
} from 'lucide-react';
import { useAuth } from '../services/auth';
import { store } from '../services/store';
import { MapPicker } from '../components/MapPicker';
import { Address } from '../types';

export const UserProfilePage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const { user, role, switchDemoRole } = useAuth();
  const userId = user?.id || 'usr_demo_customer';

  // Load persistent customer contact
  const savedContact = store.getCustomerContact();
  const [name, setName] = useState(savedContact.name || user?.name || '');
  const [email, setEmail] = useState(savedContact.email || user?.email || '');
  const [phone, setPhone] = useState(savedContact.phone || user?.phone || '');
  const [avatar, setAvatar] = useState(
    user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
  );
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Address states
  const [addresses, setAddresses] = useState<Address[]>(() => store.getAddresses(userId));
  const [isAddingAddr, setIsAddingAddr] = useState(false);
  const [newLabel, setNewLabel] = useState('Home');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('Surat, Gujarat');
  const [newCoords, setNewCoords] = useState({ lat: 21.1702, lng: 72.8311 });

  // Stats
  const orders = store.getOrders(userId);
  const favorites = store.getFavorites(userId);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    store.saveCustomerContact({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: addresses[0]?.street || savedContact.address || '',
    });

    if (user) {
      store.updateUserProfile(user.id, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        avatar,
      });
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  const handleClearForm = () => {
    setName('');
    setEmail('');
    setPhone('');
  };

  const handleAddNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet.trim()) return;

    const addr: Address = {
      id: 'addr_' + Date.now(),
      userId,
      label: newLabel,
      street: newStreet.trim(),
      city: newCity.trim(),
      lat: newCoords.lat,
      lng: newCoords.lng,
      isDefault: addresses.length === 0,
    };

    store.saveAddress(addr);
    setAddresses(store.getAddresses(userId));
    setIsAddingAddr(false);
    setNewStreet('');
  };

  const handleDeleteAddress = (id: string) => {
    store.deleteAddress(id);
    setAddresses(store.getAddresses(userId));
  };

  const handleSetDefault = (id: string) => {
    store.setDefaultAddress(userId, id);
    setAddresses(store.getAddresses(userId));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          My Profile & Settings
        </h1>
        <p className="text-xs text-slate-500 mt-1">Manage personal details, addresses, and account role</p>
      </div>

      {/* Profile Overview Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-6">
        <img
          src={avatar}
          alt={name}
          className="w-24 h-24 rounded-3xl object-cover border-4 border-orange-100 shadow-md shrink-0"
        />

        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <h2 className="text-xl font-black text-slate-900">{name}</h2>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[11px] font-extrabold uppercase tracking-wider self-center md:self-auto">
              Role: {role}
            </span>
          </div>

          <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-orange-600" />
              {email}
            </span>
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-orange-600" />
              {phone}
            </span>
          </div>

          <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-4 text-xs text-slate-700 font-semibold">
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
              <ShoppingBag className="w-4 h-4 text-orange-600" />
              <span>{orders.length} Total Orders</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
              <Heart className="w-4 h-4 text-red-500" />
              <span>{favorites.length} Saved Favorites</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Personal Details Form */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-orange-600" />
              <span>Customer Profile Details</span>
            </h3>
            <button
              type="button"
              onClick={handleClearForm}
              className="text-xs font-bold text-slate-500 hover:text-orange-600 cursor-pointer"
            >
              Clear
            </button>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98250 12345"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 font-bold"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">Avatar Image URL</label>
              <input
                type="url"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              {saveSuccess && (
                <span className="text-emerald-600 font-bold text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Saved Permanently!
                </span>
              )}
              <button
                type="submit"
                className="ml-auto px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>

        {/* Saved Addresses Manager */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-orange-600" />
              Saved Addresses ({addresses.length})
            </h3>
            <button
              onClick={() => setIsAddingAddr(!isAddingAddr)}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAddingAddr ? 'Close Map' : 'Add New'}</span>
            </button>
          </div>

          {isAddingAddr && (
            <form onSubmit={handleAddNewAddress} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-700 block">Pin address location:</span>
              <MapPicker
                initialLat={newCoords.lat}
                initialLng={newCoords.lng}
                height="180px"
                onLocationSelect={(l) => {
                  setNewCoords({ lat: l.lat, lng: l.lng });
                  if (l.address && !newStreet) setNewStreet(l.address.split(',')[0]);
                }}
              />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Label (e.g. Home, Office)"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl"
                  required
                />
                <input
                  type="text"
                  placeholder="City"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl"
                  required
                />
              </div>
              <input
                type="text"
                placeholder="Street address line"
                value={newStreet}
                onChange={(e) => setNewStreet(e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl"
                required
              />
              <button
                type="submit"
                className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs"
              >
                Save Location
              </button>
            </form>
          )}

          <div className="space-y-3">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-3.5 rounded-2xl border border-slate-200 flex items-start justify-between text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600">{addr.street}</p>
                  <p className="text-slate-400">{addr.city}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!addr.isDefault && (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-orange-600 hover:underline font-bold text-[11px]"
                    >
                      Make Default
                    </button>
                  )}
                  {addresses.length > 1 && (
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
