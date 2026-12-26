import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { createCustomMarker } from '../utils/mapIcons';

interface LiveTrackingMapProps {
  restaurantLat: number;
  restaurantLng: number;
  restaurantName: string;
  customerLat: number;
  customerLng: number;
  customerName?: string;
  deliveryLat?: number;
  deliveryLng?: number;
  deliveryName?: string;
  height?: string;
}

export const LiveTrackingMap: React.FC<LiveTrackingMapProps> = ({
  restaurantLat,
  restaurantLng,
  restaurantName,
  customerLat,
  customerLng,
  customerName = 'Delivery Location',
  deliveryLat,
  deliveryLng,
  deliveryName = 'Delivery Partner',
  height = '380px',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const deliveryMarkerRef = useRef<L.Marker | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Restaurant marker
    const restMarker = L.marker([restaurantLat, restaurantLng], {
      icon: createCustomMarker('restaurant', restaurantName),
    }).addTo(map);
    restMarker.bindPopup(`<b>${restaurantName}</b><br/>Pickup Origin`);

    // Customer marker
    const custMarker = L.marker([customerLat, customerLng], {
      icon: createCustomMarker('customer', customerName),
    }).addTo(map);
    custMarker.bindPopup(`<b>${customerName}</b><br/>Destination`);

    const points: L.LatLngExpression[] = [
      [restaurantLat, restaurantLng],
      [customerLat, customerLng],
    ];

    // Delivery rider marker if active
    if (deliveryLat && deliveryLng) {
      const riderMarker = L.marker([deliveryLat, deliveryLng], {
        icon: createCustomMarker('delivery', `${deliveryName} 🛵`),
      }).addTo(map);
      riderMarker.bindPopup(`<b>${deliveryName}</b><br/>On the way!`);
      deliveryMarkerRef.current = riderMarker;

      // Polyline goes Restaurant -> Rider -> Customer
      points.splice(1, 0, [deliveryLat, deliveryLng]);
    }

    // Draw routing dashed line
    const line = L.polyline(points, {
      color: '#ea580c',
      weight: 4,
      opacity: 0.8,
      dashArray: '8, 8',
      lineCap: 'round',
    }).addTo(map);
    polylineRef.current = line;

    // Fit map bounds to encompass all points with padding
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [
    restaurantLat,
    restaurantLng,
    restaurantName,
    customerLat,
    customerLng,
    customerName,
    deliveryLat,
    deliveryLng,
    deliveryName,
  ]);

  // Handle dynamic coordinate updates for rider without destroying map
  useEffect(() => {
    if (deliveryLat && deliveryLng && deliveryMarkerRef.current) {
      deliveryMarkerRef.current.setLatLng([deliveryLat, deliveryLng]);
      if (polylineRef.current) {
        polylineRef.current.setLatLngs([
          [restaurantLat, restaurantLng],
          [deliveryLat, deliveryLng],
          [customerLat, customerLng],
        ]);
      }
    }
  }, [deliveryLat, deliveryLng, restaurantLat, restaurantLng, customerLat, customerLng]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
      <div ref={containerRef} style={{ height, width: '100%' }} />
      <div className="absolute top-3 left-3 z-[400] bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold shadow-md flex items-center gap-3">
        <span className="flex items-center gap-1.5 text-orange-700">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-600 inline-block"></span>
          Kitchen
        </span>
        {deliveryLat && deliveryLng && (
          <span className="flex items-center gap-1.5 text-blue-700">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse inline-block"></span>
            Courier
          </span>
        )}
        <span className="flex items-center gap-1.5 text-emerald-700">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block"></span>
          You
        </span>
      </div>
    </div>
  );
};
