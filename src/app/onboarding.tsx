import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Brand } from '../components/Brand';
import { LocationPicker } from '../components/LocationPicker';
import { Button, Card, Screen, Segmented, T } from '../components/ui';
import { useT } from '../hooks';
import { exactAlarmGranted, requestExactAlarm, requestNotificationPermission } from '../lib/notifications/scheduler';
import { useSettings, type Language } from '../store/settings';
import { useTheme } from '../theme';

type Step = 'welcome' | 'location' | 'notifications';

export default function Onboarding() {
  const t = useT();
  const c = useTheme();
  const s = useSettings();
  const [step, setStep] = useState<Step>('welcome');

  const finish = () => {
    s.set({ onboarded: true });
    router.replace('/');
  };

  const allowNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted && Platform.OS === 'android' && !(await exactAlarmGranted())) {
      await requestExactAlarm();
    }
    finish();
  };

  const setLanguage = (language: Language) =>
    // Arabic speakers usually expect Arabic-Indic digits; this can be changed in settings.
    s.set({ language, arabicNumerals: language === 'ar' });

  return (
    <Screen>
      {step === 'welcome' ? (
        <View style={{ marginTop: 24, marginBottom: 28 }}>
          <Brand size={72} />
        </View>
      ) : (
        <View style={styles.hero}>
          <View style={[styles.badge, { backgroundColor: c.primary }]}>
            <Ionicons name={step === 'location' ? 'location' : 'notifications'} size={34} color={c.primaryText} />
          </View>
        </View>
      )}

      {step === 'welcome' ? (
        <>
          <T size={24} weight="700" style={styles.center}>
            {t('onboarding.welcome')}
          </T>
          <T muted style={[styles.center, { marginTop: 8, marginBottom: 28 }]}>
            {t('onboarding.intro')}
          </T>
          <Card>
            <T weight="600" style={{ marginBottom: 10 }}>
              {t('onboarding.chooseLanguage')}
            </T>
            <Segmented
              value={s.language}
              onChange={setLanguage}
              options={[
                { value: 'en', label: 'English' },
                { value: 'ar', label: 'العربية' },
              ]}
            />
          </Card>
          <Button title={t('common.continue')} onPress={() => setStep('location')} style={{ marginTop: 12 }} />
        </>
      ) : null}

      {step === 'location' ? (
        <>
          <T size={24} weight="700" style={styles.center}>
            {t('onboarding.locationTitle')}
          </T>
          <T muted style={[styles.center, { marginTop: 8, marginBottom: 24 }]}>
            {t('onboarding.locationText')}
          </T>
          <LocationPicker
            onPicked={(location) => {
              s.set({ location });
              setStep('notifications');
            }}
          />
        </>
      ) : null}

      {step === 'notifications' ? (
        <>
          <T size={24} weight="700" style={styles.center}>
            {t('onboarding.notifTitle')}
          </T>
          {s.location ? (
            <T style={[styles.center, { color: c.primary, marginTop: 6 }]}>{s.location.name}</T>
          ) : null}
          <T muted style={[styles.center, { marginTop: 8, marginBottom: 24 }]}>
            {t('onboarding.notifText')}
          </T>
          <Button title={t('onboarding.allowNotif')} icon="notifications" onPress={allowNotifications} />
          <Button title={t('common.skip')} variant="ghost" onPress={finish} style={{ marginTop: 8 }} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginTop: 48, marginBottom: 24 },
  badge: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});
