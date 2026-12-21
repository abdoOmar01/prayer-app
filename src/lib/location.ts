import * as Location from 'expo-location';
import type { SavedLocation } from '../store/settings';

async function describe(latitude: number, longitude: number) {
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (place) {
      const name = [place.city ?? place.subregion ?? place.region, place.country].filter(Boolean).join(', ');
      return { name: name || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`, countryCode: place.isoCountryCode ?? null };
    }
  } catch {
    // Reverse geocoding needs a network on some devices; fall back to coordinates.
  }
  return { name: `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`, countryCode: null };
}

export async function requestLocationPermission(): Promise<boolean> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  return granted;
}

/** Current position via GPS, or null if permission is denied or it fails. */
export async function getGpsLocation(): Promise<SavedLocation | null> {
  if (!(await requestLocationPermission())) return null;
  let pos: Location.LocationObject | null = null;
  try {
    pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  } catch {
    pos = await Location.getLastKnownPositionAsync({ maxAge: 24 * 3600_000 });
  }
  if (!pos) return null;
  const { latitude, longitude } = pos.coords;
  return { latitude, longitude, ...(await describe(latitude, longitude)), source: 'gps', updatedAt: Date.now() };
}

/** Looks up a typed city name. Returns null if nothing matches. */
export async function searchCity(query: string): Promise<SavedLocation | null> {
  const q = query.trim();
  if (!q) return null;
  const [hit] = await Location.geocodeAsync(q);
  if (!hit) return null;
  const desc = await describe(hit.latitude, hit.longitude);
  return {
    latitude: hit.latitude,
    longitude: hit.longitude,
    name: desc.countryCode ? desc.name : q,
    countryCode: desc.countryCode,
    source: 'manual',
    updatedAt: Date.now(),
  };
}

/** Great-circle distance in km. */
export function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const KAABA = { latitude: 21.4225, longitude: 39.8262 };
