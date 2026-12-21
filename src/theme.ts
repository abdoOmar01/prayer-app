import { useColorScheme } from 'react-native';
import { useSettings } from './store/settings';

const light = {
  dark: false,
  bg: '#F5F2EA',
  card: '#FFFFFF',
  cardAlt: '#EEF3EF',
  text: '#13221E',
  muted: '#5E6E68',
  primary: '#0F5C4D',
  primaryText: '#FFFFFF',
  accent: '#B8901C',
  border: '#E2DDD0',
  warn: '#9A5B13',
  warnBg: '#FBF0DC',
  danger: '#B4442F',
  success: '#1E8A5F',
  ring: '#E3E9E5',
};

const dark: typeof light = {
  dark: true,
  bg: '#0A1613',
  card: '#12231E',
  cardAlt: '#173129',
  text: '#ECF1EE',
  muted: '#97A9A2',
  primary: '#4DB596',
  primaryText: '#062019',
  accent: '#E2C15C',
  border: '#22382F',
  warn: '#E7B566',
  warnBg: '#33280F',
  danger: '#E07A65',
  success: '#5BC796',
  ring: '#1E352D',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  const pref = useSettings((s) => s.theme);
  const system = useColorScheme();
  const isDark = pref === 'dark' || (pref === 'system' && system === 'dark');
  return isDark ? dark : light;
}

export const fonts = {
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
};

export const radius = { sm: 10, md: 16, lg: 24 };
