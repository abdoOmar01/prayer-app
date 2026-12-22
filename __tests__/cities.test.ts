import { cityLabel, foldName, nearestCity, searchCities } from '../src/lib/cities';

const first = (q: string, language: 'en' | 'ar' = 'en') => {
  const [city] = searchCities(q, language);
  return city && cityLabel(city, language);
};

describe('searchCities', () => {
  it.each([
    ['cairo', 'Cairo, Egypt'],
    ['Cairo, Egypt', 'Cairo, Egypt'],
    ['mecca', 'Makkah, Saudi Arabia'],
    ['mansurah', 'Al Mansurah, Egypt'],
    ['Al Mansurah', 'Al Mansurah, Egypt'],
    ['aswan', 'Aswan, Egypt'],
    ['istanbul', 'Istanbul, Türkiye'],
    ['sao paulo', 'São Paulo, Brazil'],
  ])('finds %s', (query, expected) => expect(first(query)).toBe(expected));

  it.each([
    ['القاهرة', 'القاهرة، مصر'],
    ['القاهره', 'القاهرة، مصر'],
    ['قاهرة', 'القاهرة، مصر'],
    ['اسكندرية', 'الإسكندرية، مصر'],
    ['مكة', 'مكة المكرمة، المملكة العربية السعودية'],
    ['عمان', 'عمّان، الأردن'],
    ['لندن', 'لندن، المملكة المتحدة'],
  ])('finds %s in Arabic', (query, expected) => expect(first(query, 'ar')).toBe(expected));

  it('suggests while typing, larger cities first', () => {
    expect(searchCities('alex', 'en')[0].name).toBe('Alexandria');
    expect(searchCities('الاسك', 'ar')[0].name).toBe('الإسكندرية');
    expect(searchCities('san', 'en')).toHaveLength(8);
  });

  it('returns nothing for one letter or an unknown place', () => {
    expect(searchCities('c', 'en')).toEqual([]);
    expect(searchCities('  ', 'en')).toEqual([]);
    expect(searchCities('qwxzzz', 'en')).toEqual([]);
  });

  it('folds accents, vowel marks and mixed-up letters', () => {
    expect(foldName('قُرَّة')).toBe(foldName('قره'));
    expect(foldName('Zürich')).toBe('zurich');
  });
});

describe('nearestCity', () => {
  it('names a position near a city and leaves the open sea alone', () => {
    expect(nearestCity({ latitude: 30.05, longitude: 31.25 }, 'en')?.countryCode).toBe('EG');
    expect(nearestCity({ latitude: 0, longitude: -30 }, 'en')).toBeNull();
  });
});
