import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Crosshair, MapPin, Loader2, Search, Navigation } from 'lucide-react';
import { createCustomMarker } from '../utils/mapIcons';

interface MapPickerProps {
  initialLat?: number;
  initialLng?: number;
  onLocationSelect?: (location: { lat: number; lng: number; address?: string }) => void;
  readOnly?: boolean;
  markerTitle?: string;
  markerType?: 'customer' | 'restaurant' | 'delivery' | 'pin';
  height?: string;
}

// Popular locations in Surat, Gujarat for 1-click teleporting
const SURAT_POPULAR_AREAS = [
  { name: 'Vesu', lat: 21.1445, lng: 72.7758 },
  { name: 'Adajan', lat: 21.1965, lng: 72.7932 },
  { name: 'Piplod', lat: 21.1558, lng: 72.7845 },
  { name: 'Athwa Lines', lat: 21.1742, lng: 72.8080 },
  { name: 'Varachha', lat: 21.2185, lng: 72.8550 },
  { name: 'Ghod Dod Road', lat: 21.1820, lng: 72.8020 },
  { name: 'Chowk Bazar', lat: 21.1920, lng: 72.8180 },
  { name: 'Katargam', lat: 21.2280, lng: 72.8340 },
  { name: 'Dumas Road', lat: 21.1280, lng: 72.7380 },
];

export const MapPicker: React.FC<MapPickerProps> = ({
  initialLat = 21.1702, // Surat, Gujarat default latitude
  initialLng = 72.8311, // Surat, Gujarat default longitude
  onLocationSelect,
  readOnly = false,
  markerTitle,
  markerType = 'pin',
  height = '340px',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number }>({
    lat: initialLat,
    lng: initialLng,
  });
  const [detecting, setDetecting] = useState(false);
  const [addressPreview, setAddressPreview] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Fetch human readable address from OpenStreetMap Nominatim
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'Accept-Language': 'en,gu',
          },
        }
      );
      if (res.ok) {
        const data = await res.json();
        const full = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}, Surat, Gujarat`;
        setAddressPreview(full);
        return full;
      }
    } catch {
      // fallback
    }
    const fallback = `${lat.toFixed(4)}, ${lng.toFixed(4)}, Surat, Gujarat`;
    setAddressPreview(fallback);
    return fallback;
  };

  // Move marker and map view to a specific coordinate
  const moveToLocation = async (lat: number, lng: number, customAddr?: string) => {
    setCurrentCoords({ lat, lng });
    if (mapRef.current) {
      mapRef.current.flyTo([lat, lng], 16, { animate: true, duration: 1 });
    }
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
    const resolvedAddr = customAddr || (await reverseGeocode(lat, lng));
    onLocationSelect?.({ lat, lng, address: resolvedAddr });
  };

  // Search typed location in Surat / Gujarat
  const handleSearchLocation = async (queryToSearch?: string) => {
    const q = (queryToSearch !== undefined ? queryToSearch : searchQuery).trim();
    if (!q) return;

    setSearching(true);
    setShowDropdown(true);

    try {
      // First attempt: with Surat, Gujarat context
      let res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          q.toLowerCase().includes('surat') ? q : `${q}, Surat, Gujarat, India`
        )}&limit=5&addressdetails=1`,
        {
          headers: { 'Accept-Language': 'en,gu' },
        }
      );

      let data = await res.json();

      // Fallback: general query if specific context returned no results
      if (!data || data.length === 0) {
        res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5&addressdetails=1`,
          {
            headers: { 'Accept-Language': 'en,gu' },
          }
        );
        data = await res.json();
      }

      if (data && data.length > 0) {
        setSearchResults(data);
        // Automatically jump to the top result if enter was pressed
        const topResult = data[0];
        const newLat = parseFloat(topResult.lat);
        const newLng = parseFloat(topResult.lon);
        await moveToLocation(newLat, newLng, topResult.display_name);
      } else {
        setSearchResults([]);
      }
    } catch (e) {
      console.warn('Geocoding search failed:', e);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Destroy existing instance if any
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 14,
      scrollWheelZoom: !readOnly,
      dragging: !readOnly,
      touchZoom: !readOnly,
      doubleClickZoom: !readOnly,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([initialLat, initialLng], {
      icon: createCustomMarker((markerType || 'pin') as 'customer' | 'restaurant' | 'delivery' | 'pin', markerTitle),
      draggable: !readOnly,
    }).addTo(map);

    if (markerTitle) {
      marker.bindPopup(`<b>${markerTitle}</b>`).openPopup();
    }

    markerRef.current = marker;
    mapRef.current = map;

    // Handle marker drag
    if (!readOnly) {
      marker.on('dragend', async (e) => {
        const pos = (e.target as L.Marker).getLatLng();
        setCurrentCoords({ lat: pos.lat, lng: pos.lng });
        const addr = await reverseGeocode(pos.lat, pos.lng);
        onLocationSelect?.({ lat: pos.lat, lng: pos.lng, address: addr });
      });

      // Handle map click
      map.on('click', async (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        setCurrentCoords({ lat, lng });
        const addr = await reverseGeocode(lat, lng);
        onLocationSelect?.({ lat, lng, address: addr });
      });
    }

    // Initial reverse geocode
    reverseGeocode(initialLat, initialLng);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [initialLat, initialLng, readOnly, markerType, markerTitle]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      console.warn('Geolocation is not supported by your browser.');
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        await moveToLocation(latitude, longitude);
        setDetecting(false);
      },
      (err) => {
        console.warn('Geolocation error, fallback to Surat default:', err);
        moveToLocation(21.1702, 72.8311);
        setDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50 flex flex-col">
      {/* Interactive Location Search Bar (Typeable) */}
      {!readOnly && (
        <div className="p-3 bg-white border-b border-slate-200 z-10 space-y-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowDropdown(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearchLocation();
                  }
                }}
                placeholder="Type location in Surat (e.g. Vesu, Adajan, Athwa, Varachha...)"
                className="w-full pl-9 pr-3 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            </div>

            <button
              type="button"
              onClick={() => handleSearchLocation()}
              disabled={searching || !searchQuery.trim()}
              className="px-3 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
              <span>Find</span>
            </button>

            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={detecting}
              className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              title="Use current GPS location"
            >
              {detecting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-600" />
              ) : (
                <Crosshair className="w-3.5 h-3.5 text-orange-600" />
              )}
              <span className="hidden sm:inline">GPS</span>
            </button>
          </div>

          {/* Quick Surat Area Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            <span className="text-slate-400 font-medium shrink-0 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-orange-500" /> Surat:
            </span>
            {SURAT_POPULAR_AREAS.map((area) => (
              <button
                key={area.name}
                type="button"
                onClick={() => {
                  setSearchQuery(area.name);
                  moveToLocation(area.lat, area.lng, `${area.name}, Surat, Gujarat`);
                }}
                className="px-2 py-0.5 bg-slate-100 hover:bg-orange-100 hover:text-orange-700 text-slate-600 rounded-lg whitespace-nowrap font-medium transition-colors"
              >
                {area.name}
              </button>
            ))}
          </div>

          {/* Search Dropdown Results if any */}
          {showDropdown && searchResults.length > 1 && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-1 max-h-40 overflow-y-auto divide-y divide-slate-100">
              {searchResults.map((res, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const lLat = parseFloat(res.lat);
                    const lLng = parseFloat(res.lon);
                    moveToLocation(lLat, lLng, res.display_name);
                    setShowDropdown(false);
                  }}
                  className="w-full text-left p-2 text-xs hover:bg-orange-50 rounded-lg text-slate-700 flex items-start gap-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{res.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Map Container */}
      <div className="relative">
        <div ref={mapContainerRef} style={{ height, width: '100%' }} />
      </div>

      {/* Address & Surat Coordinates Bar with Direct Typing Option */}
      <div className="p-3 bg-white border-t border-slate-200 flex flex-col sm:flex-row sm:items-center gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
          <div className="flex-1 relative">
            <input
              type="text"
              value={addressPreview}
              onChange={(e) => {
                const val = e.target.value;
                setAddressPreview(val);
                onLocationSelect?.({
                  lat: currentCoords.lat,
                  lng: currentCoords.lng,
                  address: val,
                });
              }}
              placeholder="Type or customize your delivery address (e.g. Majura Taluka, Vesu, Flat/House no)..."
              className="w-full px-2.5 py-1.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-orange-500 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-orange-500/20 focus:outline-hidden transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <span className="text-[10px] uppercase font-bold tracking-wider text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
            Edit Address
          </span>
          <span className="text-slate-500 text-[11px] bg-slate-100 px-2 py-0.5 rounded-md font-mono font-medium">
            {currentCoords.lat.toFixed(4)}, {currentCoords.lng.toFixed(4)}
          </span>
        </div>
      </div>
    </div>
  );
};
