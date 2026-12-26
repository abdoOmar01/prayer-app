/*
 * Builds src/data/cities.json, the offline city list behind the location search.
 *
 *   node scripts/gen-cities.mjs path/to/cities15000.json
 *
 * The input is GeoNames data (https://www.geonames.org, CC BY 4.0) as packaged by
 * the Python library geonamescache: geonamescache/data/cities15000.json in its wheel
 * on PyPI. Output: cities ordered by population as
 * [English name, Arabic name or 0, country code, latitude, longitude, time zone, other spelling?],
 * plus [English, Arabic] country names and the time zones, which cities refer to by position.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/gen-cities.mjs path/to/cities15000.json');
  process.exit(1);
}

const ARAB = new Set(
  'EG SA AE KW QA BH OM YE JO PS LB SY IQ SD LY TN DZ MA MR SO DJ KM'.split(' '),
);
const MIN_POPULATION = 50_000;
const MIN_POPULATION_ARAB = 15_000;

/** Names to use instead of what GeoNames has or what the scoring below picks. */
const FIXES = JSON.parse(readFileSync(new URL('./city-fixes.json', import.meta.url), 'utf8'));

// Only letters used in Arabic itself, which drops most Persian, Urdu and Kurdish spellings.
const ARABIC_NAME = /^[ء-غف-ي][ء-غف-ي \-]+$/;

function arabicName(names, country) {
  const score = (n) =>
    (/ة( |$)/.test(n) ? 3 : 0) -
    (/ه( |$)/.test(n) ? 2 : 0) +
    (/(^| |ال)[أإآ]/.test(n) ? 1 : 0) -
    (/[^ ل][أإآ]/.test(n) ? 2 : 0) -
    (/ى( |$)/.test(n) ? 1 : 0) +
    (n.startsWith('ال') ? 2 : 0) -
    (/^(مدينة|محافظة|ولاية|مدينه|إمارة|امارة|منطقة|بلدية) /.test(n) ? 6 : 0) -
    (ARAB.has(country) ? 0 : n.split(' ').length - 1);
  const found = names.map((n) => n.replace(/[\u064b-\u0652\u0640]/g, '').trim()).filter((n) => ARABIC_NAME.test(n) && !/ى[ء-ي]/.test(n));
  return found.sort((a, b) => score(b) - score(a))[0] ?? 0;
}

/** "Al Manşūrah" → "Al Mansurah": GeoNames' scholarly spellings are hard to read in Arab countries. */
const plain = (name) => name.normalize('NFD').replace(/[\u0300-\u036f‘’]/g, '');

/** Zones renamed since 2020. Older phones only know the old name, and newer ones still accept it. */
const OLD_ZONE_NAMES = { 'Europe/Kyiv': 'Europe/Kiev', 'America/Nuuk': 'America/Godthab', 'Pacific/Kanton': 'Pacific/Enderbury' };

const near = (a, b) => Math.abs(a[3] - b[3]) < 0.15 && Math.abs(a[4] - b[4]) < 0.15;

const round = (n) => Math.round(n * 1000) / 1000;
const cities = Object.values(JSON.parse(readFileSync(input, 'utf8')))
  .filter((c) => c.population >= (ARAB.has(c.countrycode) ? MIN_POPULATION_ARAB : MIN_POPULATION))
  .sort((a, b) => b.population - a.population || a.geonameid - b.geonameid)
  .map((c) => {
    const fix = FIXES[`${c.countrycode}/${c.name}`] ?? {};
    const row = [
      ARAB.has(c.countrycode) ? plain(c.name) : c.name,
      fix.ar ?? arabicName(c.alternatenames, c.countrycode),
      c.countrycode,
      round(c.latitude),
      round(c.longitude),
      OLD_ZONE_NAMES[c.timezone] ?? c.timezone,
    ];
    return fix.other ? [...row, fix.other] : row;
  })
  // The same place is sometimes listed twice under two spellings.
  .filter((c, i, all) => !c[1] || !all.slice(0, i).some((o) => o[1] === c[1] && o[2] === c[2] && near(o, c)));

const en = new Intl.DisplayNames('en', { type: 'region' });
const ar = new Intl.DisplayNames('ar', { type: 'region' });
const countries = Object.fromEntries(
  [...new Set(cities.map((c) => c[2]))].sort().map((code) => [code, [en.of(code), ar.of(code)]]),
);

const timeZones = [...new Set(cities.map((c) => c[5]))].sort();
const lines = cities.map((c) => JSON.stringify(c.with(5, timeZones.indexOf(c[5])))).join(',\n');
writeFileSync(
  new URL('../src/data/cities.json', import.meta.url),
  `{"countries":${JSON.stringify(countries)},\n"timeZones":${JSON.stringify(timeZones)},\n"cities":[\n${lines}\n]}\n`,
);
console.log(`${cities.length} cities, ${cities.filter((c) => c[1]).length} with an Arabic name`);
