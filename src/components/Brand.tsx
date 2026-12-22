import { StyleSheet, Text, View } from 'react-native';
import { useT } from '../hooks';
import { fonts, useTheme } from '../theme';
import { T } from './ui';

/** The app's name in calligraphy, with the hadith it comes from. */
export function Brand({ size = 56 }: { size?: number }) {
  const t = useT();
  const c = useTheme();
  return (
    <View style={styles.wrap}>
      <Text
        accessibilityRole="header"
        style={{ fontFamily: fonts.arabicBold, fontSize: size, lineHeight: size * 1.9, color: c.primary }}
      >
        قُرَّة
      </Text>
      <Text style={[styles.hadith, { color: c.text, fontFamily: fonts.arabic }]}>{t('brand.hadith')}</Text>
      {t('brand.translation') ? (
        <T muted size={14} style={styles.center}>
          {t('brand.translation')}
        </T>
      ) : null}
      <T muted size={12} style={styles.center}>
        {t('brand.source')}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 4 },
  hadith: { fontSize: 20, lineHeight: 38, textAlign: 'center', writingDirection: 'rtl' },
  center: { textAlign: 'center' },
});
