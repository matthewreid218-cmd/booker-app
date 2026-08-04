// MAPS INTEGRATION
// ----------------------------------------------------------------------
// Live maps (address autocomplete, service-area validation, real-time
// provider location on the tracking screen) requires a Google Maps
// Platform API key with Places, Geocoding and Maps JavaScript API
// enabled. Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in your environment.
//
// This file defines a small provider-agnostic interface so the map
// vendor can be swapped later (e.g. Mapbox) without touching booking or
// tracking page code. Until a key is present, isMapsConfigured() is
// false and the UI renders a clearly labelled "Simulation mode" static
// map with a moving marker driven by mock coordinates - never a real
// map pretending to show a real provider.
// ----------------------------------------------------------------------

export function isMapsConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
}

export interface LatLng {
  lat: number;
  lng: number;
}

export const LAUNCH_PARISH_CENTERS: Record<'May Pen' | 'Mandeville' | 'St. Catherine', LatLng> = {
  'May Pen': { lat: 17.9651, lng: -77.2413 },
  Mandeville: { lat: 18.0433, lng: -77.5058 },
  'St. Catherine': { lat: 17.9909, lng: -76.9526 }, // Spanish Town
};

// Simple simulated route interpolation for demo tracking, used only
// when isMapsConfigured() is false.
export function interpolateDemoRoute(from: LatLng, to: LatLng, progress: number): LatLng {
  const clamped = Math.max(0, Math.min(1, progress));
  return {
    lat: from.lat + (to.lat - from.lat) * clamped,
    lng: from.lng + (to.lng - from.lng) * clamped,
  };
}
