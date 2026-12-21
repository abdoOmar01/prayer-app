import { router } from 'expo-router';
import { LocationPicker } from '../components/LocationPicker';
import { Card, Screen, T } from '../components/ui';
import { useT } from '../hooks';
import { useSettings } from '../store/settings';

export default function LocationScreen() {
  const t = useT();
  const location = useSettings((s) => s.location);
  const set = useSettings((s) => s.set);

  return (
    <Screen inStack>
      {location ? (
        <Card>
          <T muted size={13}>
            {t('settings.location')}
          </T>
          <T weight="700" size={18}>
            {location.name}
          </T>
          <T muted size={13}>
            {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
          </T>
        </Card>
      ) : null}
      <LocationPicker
        onPicked={(loc) => {
          set({ location: loc });
          router.back();
        }}
      />
    </Screen>
  );
}
