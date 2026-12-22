import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager, Platform } from 'react-native';
import { reloadAppAsync } from 'expo';
import en from './en';
import ar from './ar';
import type { Language } from '../store/settings';

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
  // Arabic leaves translations of Arabic texts empty; without this they fall back to English.
  returnEmptyString: true,
});

export default i18n;

/**
 * Applies a language. Arabic needs a right-to-left layout, which React Native
 * can only switch on a restart, so this reloads the app when the direction changes.
 * Returns true if a reload was triggered.
 */
export async function applyLanguage(lang: Language): Promise<boolean> {
  if (i18n.language !== lang) await i18n.changeLanguage(lang);
  const rtl = lang === 'ar';
  if (Platform.OS !== 'web' && I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
    await reloadAppAsync('Layout direction changed');
    return true;
  }
  return false;
}
