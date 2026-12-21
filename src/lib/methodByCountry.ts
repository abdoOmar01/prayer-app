import type { Method } from './types';

/**
 * Default calculation method for a country (ISO 3166-1 alpha-2), following the
 * authority most commonly used there. Anything unlisted falls back to MWL.
 */
const BY_COUNTRY: Record<string, Method> = {
  // Egyptian General Authority of Survey
  EG: 'Egyptian', SD: 'Egyptian', LY: 'Egyptian', SY: 'Egyptian', LB: 'Egyptian',
  IQ: 'Egyptian', JO: 'Egyptian', PS: 'Egyptian', DZ: 'Egyptian',
  // Umm al-Qura
  SA: 'UmmAlQura', YE: 'UmmAlQura', BH: 'UmmAlQura', OM: 'UmmAlQura',
  // Gulf
  AE: 'Dubai', KW: 'Kuwait', QA: 'Qatar',
  // University of Islamic Sciences, Karachi
  PK: 'Karachi', IN: 'Karachi', BD: 'Karachi', AF: 'Karachi', LK: 'Karachi', NP: 'Karachi',
  // ISNA
  US: 'NorthAmerica', CA: 'NorthAmerica',
  // Moonsighting Committee is widely used in the UK
  GB: 'MoonsightingCommittee',
  // Diyanet
  TR: 'Turkey', AZ: 'Turkey',
  // Southeast Asia (MUIS / JAKIM / Kemenag use similar 20°/18° angles)
  SG: 'Singapore', MY: 'Singapore', ID: 'Singapore', BN: 'Singapore',
  // Institute of Geophysics, Tehran
  IR: 'Tehran',
};

export function methodForCountry(countryCode?: string | null): Method {
  if (!countryCode) return 'MuslimWorldLeague';
  return BY_COUNTRY[countryCode.toUpperCase()] ?? 'MuslimWorldLeague';
}
