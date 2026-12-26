import { distanceKm } from './geo';

/** Row in src/data/cities.json (built by scripts/gen-cities.mjs from GeoNames data). */
type CityRow = [en: string, ar: string | 0, country: string, lat: number, lon: number, timeZone: number, other?: string];

export interface City {
  /** Stable enough for a list key. */
  id: string;
  name: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

interface CityData {
  countries: Record<string, string[]>;
  timeZones: string[];
  cities: CityRow[];
}

let data: CityData | undefined;
let keys: string[][] | undefined;

/** The list is about 0.5 MB, so it's only loaded once something needs it. */
function load(): CityData {
  data ??= require('../data/cities.json') as CityData;
  return data;
}

/**
 * Folds a name for matching: ignores case, accents, Arabic vowel marks,
 * punctuation, and the spellings people mix up (أ إ آ / ا, ة / ه, ى / ي).
 */
export function foldName(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u0640]/g, '')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ىی]/g, 'ي')
    .replace(/ک/g, 'ك')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function searchKeys(): string[][] {
  keys ??= load().cities.map(([en, ar, , , , , other]) =>
    [en, ar, other].filter((n): n is string => !!n).map(foldName),
  );
  return keys;
}

function toCity(index: number, language: 'en' | 'ar'): City {
  const { cities, countries, timeZones } = load();
  const [en, ar, code, latitude, longitude, zone] = cities[index];
  const [countryEn, countryAr] = countries[code];
  return {
    id: `${code}-${latitude}-${longitude}`,
    name: (language === 'ar' && ar) || en,
    country: language === 'ar' ? countryAr : countryEn,
    countryCode: code,
    latitude,
    longitude,
    timeZone: timeZones[zone],
  };
}

/** Cities matching a typed name: exact names first, then names starting with it, larger cities first. */
export function searchCities(query: string, language: 'en' | 'ar', limit = 8): City[] {
  // "Cairo, Egypt" and "القاهرة، مصر" search for the city.
  const typed = foldName(query.split(/[,،]/)[0]);
  if (typed.length < 2) return [];
  // The article is optional: "منصورة", "المنصورة", "Mansurah" and "Al Mansurah" are the same.
  const bare = typed.replace(/^(ال(?=.)|(al|el) (?=.))/, '');
  const forms = [...new Set([typed, bare, `ال${bare}`, `al ${bare}`, `el ${bare}`])];
  const ranked: number[][] = [[], [], []];
  searchKeys().forEach((names, i) => {
    if (names.some((n) => forms.includes(n))) ranked[0].push(i);
    else if (names.some((n) => forms.some((f) => n.startsWith(f)))) ranked[1].push(i);
    else if (names.some((n) => n.includes(` ${typed}`))) ranked[2].push(i);
  });
  return ranked.flat().slice(0, limit).map((i) => toCity(i, language));
}

/** The closest listed city, or null if none is within `maxKm`. */
export function nearestCity(
  at: { latitude: number; longitude: number },
  language: 'en' | 'ar',
  maxKm = 60,
): City | null {
  const { cities } = load();
  let best = -1;
  let bestKm = maxKm;
  cities.forEach(([, , , latitude, longitude], i) => {
    if (Math.abs(latitude - at.latitude) > 1) return;
    const km = distanceKm(at, { latitude, longitude });
    if (km < bestKm) [best, bestKm] = [i, km];
  });
  return best < 0 ? null : toCity(best, language);
}

/** Time zone of the closest listed city, in the same country if there is one. Undefined far from any city. */
export function timeZoneNear(
  at: { latitude: number; longitude: number },
  countryCode: string | null,
  maxKm = 1000,
): string | undefined {
  const { cities, timeZones } = load();
  let zone: number | undefined;
  let bestKm = maxKm;
  let sameCountry = false;
  for (const [, , country, latitude, longitude, z] of cities) {
    const same = country === countryCode;
    if (sameCountry && !same) continue;
    const km = distanceKm(at, { latitude, longitude });
    if (km < bestKm || (same && !sameCountry && km < maxKm)) {
      zone = z;
      bestKm = km;
      sameCountry = same;
    }
  }
  return zone === undefined ? undefined : timeZones[zone];
}

export const cityLabel = (c: City, language: 'en' | 'ar') =>
  `${c.name}${language === 'ar' ? '، ' : ', '}${c.country}`;
