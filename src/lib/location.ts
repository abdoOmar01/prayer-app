import * as Location from 'expo-location';
import { useSettings, type SavedLocation } from '../store/settings';
import { cityLabel, nearestCity, timeZoneNear } from './cities';
import { distanceKm } from './geo';

async function describe(latitude: number, longitude: number) {
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
    const name = [place?.city ?? place?.subregion ?? place?.region, place?.country].filter(Boolean).join(', ');
    if (name && place.isoCountryCode) return { name, countryCode: place.isoCountryCode };
  } catch {
    // Reverse geocoding needs a network on most devices; use the bundled city list instead.
  }
  // The country matters: it picks the calculation method.
  const { language } = useSettings.getState();
  const city = nearestCity({ latitude, longitude }, language);
  return city
    ? { name: cityLabel(city, language), countryCode: city.countryCode }
    : { name: `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`, countryCode: null };
}

/**
 * When Location Accuracy is off, Android can ask the user to turn it on. That
 * is on by default, so it must be refused for any lookup the user didn't ask for.
 */
async function currentPosition(mayShowUserSettingsDialog: boolean): Promise<Location.LocationObject | null> {
  try {
    return await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced, mayShowUserSettingsDialog });
  } catch {
    return Location.getLastKnownPositionAsync({ maxAge: 24 * 3600_000 });
  }
}

const toSaved = async ({ coords }: Location.LocationObject): Promise<SavedLocation> => ({
  latitude: coords.latitude,
  longitude: coords.longitude,
  ...(await describe(coords.latitude, coords.longitude)),
  source: 'gps',
  updatedAt: Date.now(),
});

/** Asks for permission if needed, then returns the current position via GPS. */
export async function getGpsLocation(): Promise<SavedLocation | 'denied' | null> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return 'denied';
  const pos = await currentPosition(true);
  return pos && toSaved(pos);
}

const CHECK_EVERY_MS = 3600_000;
const MOVED_KM = 10;
let lastCheck = 0;

/**
 * Follows the user when they travel: if the saved location came from GPS and
 * permission is already given, updates it after a move of more than 10 km.
 * Never shows a permission prompt or Android's Location Accuracy dialog, and
 * checks at most once an hour.
 */
export async function refreshGpsLocation(): Promise<void> {
  if (useSettings.getState().location?.source !== 'gps' || Date.now() - lastCheck < CHECK_EVERY_MS) return;
  lastCheck = Date.now();
  try {
    if (!(await Location.getForegroundPermissionsAsync()).granted) return;
    const pos = await currentPosition(false);
    const saved = useSettings.getState().location;
    if (!pos || saved?.source !== 'gps' || distanceKm(saved, pos.coords) < MOVED_KM) return;
    const next = await toSaved(pos);
    // The user may have picked a city while the position was being looked up.
    if (useSettings.getState().location === saved) useSettings.getState().set({ location: next });
  } catch {
    // No position right now; keep the saved one.
  }
}

/**
 * Looks up a place that isn't in the bundled city list with the phone's
 * geocoder. Android refuses this without location permission.
 */
export async function geocodePlace(query: string): Promise<SavedLocation | null> {
  const q = query.trim();
  if (!q) return null;
  const [hit] = await Location.geocodeAsync(q);
  if (!hit) return null;
  const { countryCode } = await describe(hit.latitude, hit.longitude);
  return {
    latitude: hit.latitude,
    longitude: hit.longitude,
    name: q,
    countryCode,
    timeZone: timeZoneNear(hit, countryCode),
    source: 'manual',
    updatedAt: Date.now(),
  };
}
