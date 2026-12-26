import React, { useState } from 'react';
import { X, MapPin, Plus, Check } from 'lucide-react';
import { MapPicker } from './MapPicker';
import { Address } from '../types';
import { useAuth } from '../services/auth';
import { store } from '../services/store';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedAddress: Address | null;
  onSelectAddress: (addr: Address) => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  selectedAddress,
  onSelectAddress,
}) => {
  const { user } = useAuth();
  const userId = user?.id || 'usr_demo_customer';

  const [addresses, setAddresses] = useState<Address[]>(() => store.getAddresses(userId));
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newLabel, setNewLabel] = useState('Home');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('Surat, Gujarat');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 21.1702,
    lng: 72.8311,
  });

  if (!isOpen) return null;

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet.trim()) return;

    const newAddr: Address = {
      id: 'addr_' + Date.now(),
      userId,
      label: newLabel,
      street: newStreet.trim(),
      city: newCity.trim(),
      lat: coords.lat,
      lng: coords.lng,
      isDefault: addresses.length === 0,
    };

    const saved = store.saveAddress(newAddr);
    setAddresses(store.getAddresses(userId));
    onSelectAddress(saved);
    setIsAddingNew(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose} />

      <div className="relative bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 z-10">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-orange-600" />
            <h3 className="font-bold text-slate-900">Select Delivery Location</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 max-h-[80vh] overflow-y-auto space-y-4">
          {!isAddingNew ? (
            <>
              {/* Existing Addresses */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Saved Addresses
                </span>
                {addresses.map((addr) => {
                  const isSelected = selectedAddress?.id === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => {
                        onSelectAddress(addr);
                        onClose();
                      }}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between ${
                        isSelected
                          ? 'border-orange-500 bg-orange-50/40 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900">{addr.label}</span>
                            {addr.isDefault && (
                              <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-1.5 py-0.5 rounded">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{addr.street}</p>
                          <p className="text-[11px] text-slate-400">{addr.city}</p>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-orange-600 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsAddingNew(true)}
                className="w-full py-3 px-4 rounded-2xl border-2 border-dashed border-orange-200 hover:border-orange-400 bg-orange-50/50 hover:bg-orange-50 text-orange-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add New Delivery Location with Map
              </button>
            </>
          ) : (
            <form onSubmit={handleSaveNew} className="space-y-4">
              <div>
                <span className="text-xs font-bold text-slate-700 mb-2 block">
                  1. Pin Location on Leaflet Map
                </span>
                <MapPicker
                  initialLat={coords.lat}
                  initialLng={coords.lng}
                  height="220px"
                  onLocationSelect={(loc) => {
                    setCoords({ lat: loc.lat, lng: loc.lng });
                    if (loc.address && !newStreet) {
                      setNewStreet(loc.address.split(',')[0]);
                    }
                  }}
                />
              </div>

              <div className="space-y-3">
                <span className="text-xs font-bold text-slate-700 block">2. Address Details</span>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Label</label>
                  <div className="flex gap-2">
                    {['Home', 'Work', 'Other'].map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setNewLabel(l)}
                        className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                          newLabel === l
                            ? 'bg-orange-600 text-white border-orange-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Street / Flat / Door No.
                  </label>
                  <input
                    type="text"
                    required
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    placeholder="e.g. Flat 302, Royal Residency, Vesu"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">City / Area</label>
                  <input
                    type="text"
                    required
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="e.g. Surat, Gujarat"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md shadow-orange-600/20"
                >
                  Save & Select
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
