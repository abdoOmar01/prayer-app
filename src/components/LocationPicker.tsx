import { useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';
import { useT } from '../hooks';
import { getGpsLocation, searchCity } from '../lib/location';
import type { SavedLocation } from '../store/settings';
import { useTheme, useUiFont } from '../theme';
import { Button, T } from './ui';

/** Shared by onboarding and settings: GPS button + city search. */
export function LocationPicker({ onPicked }: { onPicked: (loc: SavedLocation) => void }) {
  const t = useT();
  const c = useTheme();
  const font = useUiFont();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<'gps' | 'search' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const useGps = async () => {
    setBusy('gps');
    setError(null);
    try {
      const loc = await getGpsLocation();
      if (loc) onPicked(loc);
      else setError(t('onboarding.locationFailed'));
    } catch {
      setError(t('onboarding.locationFailed'));
    } finally {
      setBusy(null);
    }
  };

  const search = async () => {
    setBusy('search');
    setError(null);
    try {
      const loc = await searchCity(query);
      if (loc) onPicked(loc);
      else setError(t('settings.noResults'));
    } catch {
      setError(t('onboarding.locationFailed'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      <Button title={t('settings.useGps')} icon="navigate" onPress={useGps} disabled={!!busy} />
      {busy === 'gps' ? (
        <View style={styles.busy}>
          <ActivityIndicator color={c.primary} />
          <T muted>{t('onboarding.locating')}</T>
        </View>
      ) : null}
      <T muted style={{ textAlign: 'center' }}>
        {t('onboarding.orSearch')}
      </T>
      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('settings.searchPlaceholder')}
          placeholderTextColor={c.muted}
          returnKeyType="search"
          onSubmitEditing={search}
          style={[styles.input, { borderColor: c.border, color: c.text, backgroundColor: c.card }, font()]}
        />
        <Button title="" icon="search" onPress={search} disabled={!!busy || !query.trim()} style={{ paddingHorizontal: 16 }} />
      </View>
      {busy === 'search' ? <ActivityIndicator color={c.primary} /> : null}
      {error ? <T style={{ color: c.danger }}>{error}</T> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  busy: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  searchRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 16, minHeight: 48 },
});
