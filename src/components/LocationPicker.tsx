import Ionicons from '@expo/vector-icons/Ionicons';
import { useDeferredValue, useMemo, useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, TextInput, View } from 'react-native';
import { useT } from '../hooks';
import { cityLabel, searchCities, type City } from '../lib/cities';
import { geocodePlace, getGpsLocation } from '../lib/location';
import { useSettings, type SavedLocation } from '../store/settings';
import { useTheme, useUiFont } from '../theme';
import { Button, Card, Row, T } from './ui';

/** Shared by onboarding and settings: GPS button + city search, which works offline and without permission. */
export function LocationPicker({ onPicked }: { onPicked: (loc: SavedLocation) => void }) {
  const t = useT();
  const c = useTheme();
  const font = useUiFont();
  const language = useSettings((s) => s.language);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<'gps' | 'search' | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Deferred, so typing stays smooth while the list is searched.
  const searched = useDeferredValue(query.trim());
  const cities = useMemo(() => searchCities(searched, language), [searched, language]);

  const run = async (kind: 'gps' | 'search', work: () => Promise<void>, failed: string) => {
    setBusy(kind);
    setError(null);
    try {
      await work();
    } catch {
      setError(failed);
    } finally {
      setBusy(null);
    }
  };

  const locate = () =>
    run(
      'gps',
      async () => {
        const loc = await getGpsLocation();
        if (loc === 'denied') setError(t('settings.locationDenied'));
        else if (loc) onPicked(loc);
        else setError(t('onboarding.locationFailed'));
      },
      t('onboarding.locationFailed'),
    );

  const pickCity = (city: City) => {
    Keyboard.dismiss();
    onPicked({
      latitude: city.latitude,
      longitude: city.longitude,
      name: cityLabel(city, language),
      countryCode: city.countryCode,
      timeZone: city.timeZone,
      source: 'manual',
      updatedAt: Date.now(),
    });
  };

  const searchOnline = () =>
    run(
      'search',
      async () => {
        const loc = await geocodePlace(query);
        if (loc) onPicked(loc);
        else setError(t('settings.noResults'));
      },
      t('settings.searchFailed'),
    );

  return (
    <View style={{ gap: 12 }}>
      <Button title={t('settings.useGps')} icon="navigate" onPress={locate} disabled={!!busy} />
      {busy === 'gps' ? (
        <View style={styles.busy}>
          <ActivityIndicator color={c.primary} />
          <T muted>{t('onboarding.locating')}</T>
        </View>
      ) : null}
      {error ? <T color="danger">{error}</T> : null}
      <T muted style={{ textAlign: 'center' }}>
        {t('onboarding.orSearch')}
      </T>
      <View style={[styles.search, { borderColor: c.border, backgroundColor: c.card }]}>
        <Ionicons name="search" size={18} color={c.muted} />
        <TextInput
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            setError(null);
          }}
          placeholder={t('settings.searchPlaceholder')}
          placeholderTextColor={c.muted}
          accessibilityLabel={t('settings.searchCity')}
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={() => cities.length === 1 && pickCity(cities[0])}
          style={[styles.input, { color: c.text }, font()]}
        />
      </View>
      {cities.length ? (
        <Card style={{ paddingVertical: 4 }}>
          {cities.map((city) => (
            <Row key={city.id} icon="location-outline" label={city.name} value={city.country} onPress={() => pickCity(city)} />
          ))}
        </Card>
      ) : searched.length > 1 ? (
        <>
          <T muted style={{ textAlign: 'center' }}>
            {t('settings.noResults')}
          </T>
          <Button
            title={t('settings.searchPhone', { query: searched })}
            icon="globe-outline"
            variant="secondary"
            onPress={searchOnline}
            disabled={!!busy}
          />
        </>
      ) : null}
      {busy === 'search' ? <ActivityIndicator color={c.primary} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  busy: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  input: { flex: 1, minWidth: 0, fontSize: 16, minHeight: 48 },
});
