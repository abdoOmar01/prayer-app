import Constants from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Notifications from 'expo-notifications';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, Platform, View } from 'react-native';
import { PickerModal } from '../../components/PickerModal';
import { Button, Card, Row, Screen, SectionTitle, Segmented, Stepper, T, ToggleRow } from '../../components/ui';
import { useT } from '../../hooks';
import { formatHijri, num } from '../../lib/format';
import { toHijri } from '../../lib/hijri';
import { resolveMethod } from '../../lib/prayerTimes';
import {
  exactAlarmGranted,
  requestExactAlarm,
  requestNotificationPermission,
  scheduleTestAzan,
} from '../../lib/notifications/scheduler';
import { AZAN_VOICES, hasFajrRecording } from '../../lib/sounds';
import { DAY_EVENTS, METHODS, type DayEvent, type HighLatRule, type Method } from '../../lib/types';
import { useSettings, type AlertMode, type Language } from '../../store/settings';

type Picker = 'method' | 'highLat' | 'reminder' | 'voice' | null;

const PRAYER_MODES: AlertMode[] = ['azan', 'beep', 'silent', 'off'];
const SUNRISE_MODES: AlertMode[] = ['beep', 'silent', 'off'];
const signed = (n: number) => num(n > 0 ? `+${n}` : String(n));

export default function SettingsScreen() {
  const t = useT();
  const s = useSettings();
  const [picker, setPicker] = useState<Picker>(null);
  const [notifGranted, setNotifGranted] = useState(true);
  const [exactGranted, setExactGranted] = useState(true);

  useFocusEffect(
    useCallback(() => {
      void Notifications.getPermissionsAsync().then((p) => setNotifGranted(p.granted));
      void exactAlarmGranted().then(setExactGranted);
    }, []),
  );

  const changeLanguage = (language: Language) => {
    if (language === s.language) return;
    const apply = () => s.set({ language, arabicNumerals: language === 'ar' });
    if (Platform.OS === 'web') return apply();
    Alert.alert(t('settings.language'), t('settings.restartNotice'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.ok'), onPress: apply },
    ]);
  };

  const autoMethod = resolveMethod({ calc: { ...s.calc, method: 'auto' }, countryCode: s.location?.countryCode });
  const methodLabel =
    s.calc.method === 'auto' ? t('methods.autoFor', { method: t(`methods.${autoMethod}`) }) : t(`methods.${s.calc.method}`);
  const voiceName = (id: string) => {
    const v = AZAN_VOICES.find((x) => x.id === id) ?? AZAN_VOICES[0];
    return v.name[s.language];
  };

  return (
    <Screen>
      <T size={22} weight="700" style={{ marginTop: 8 }}>
        {t('settings.title')}
      </T>

      {/* General */}
      <SectionTitle>{t('settings.general')}</SectionTitle>
      <Card>
        <T weight="600" style={{ marginBottom: 8 }}>{t('settings.language')}</T>
        <Segmented
          value={s.language}
          onChange={changeLanguage}
          options={[
            { value: 'en', label: 'English' },
            { value: 'ar', label: 'العربية' },
          ]}
        />
        <T weight="600" style={{ marginTop: 16, marginBottom: 8 }}>{t('settings.theme')}</T>
        <Segmented
          value={s.theme}
          onChange={(theme) => s.set({ theme })}
          options={[
            { value: 'system', label: t('settings.themeSystem') },
            { value: 'light', label: t('settings.themeLight') },
            { value: 'dark', label: t('settings.themeDark') },
          ]}
        />
        <T weight="600" style={{ marginTop: 16, marginBottom: 8 }}>{t('settings.timeFormat')}</T>
        <Segmented
          value={s.timeFormat}
          onChange={(timeFormat) => s.set({ timeFormat })}
          options={[
            { value: '12h', label: num('12h') },
            { value: '24h', label: num('24h') },
          ]}
        />
        <ToggleRow
          label={t('settings.arabicNumerals')}
          value={s.arabicNumerals}
          onChange={(arabicNumerals) => s.set({ arabicNumerals })}
        />
      </Card>

      {/* Location */}
      <SectionTitle>{t('settings.location')}</SectionTitle>
      <Card style={{ paddingVertical: 4 }}>
        <Row
          icon={s.location?.source === 'gps' ? 'navigate' : 'location'}
          label={s.location?.name ?? t('today.setLocation')}
          onPress={() => router.push('/location')}
        />
      </Card>

      {/* Calculation */}
      <SectionTitle>{t('settings.calculation')}</SectionTitle>
      <Card>
        <Row label={t('settings.method')} hint={methodLabel} onPress={() => setPicker('method')} />
        <T weight="600" style={{ marginTop: 14 }}>{t('settings.madhab')}</T>
        <T muted size={13} style={{ marginBottom: 8 }}>{t('settings.madhabHint')}</T>
        <Segmented
          value={s.calc.madhab}
          onChange={(madhab) => s.setCalc({ madhab })}
          options={[
            { value: 'shafi', label: t('settings.shafi') },
            { value: 'hanafi', label: t('settings.hanafi') },
          ]}
        />
        <Row
          label={t('settings.highLat')}
          value={t(`settings.highLatOptions.${s.calc.highLatRule}`)}
          onPress={() => setPicker('highLat')}
        />
        <T weight="600" style={{ marginTop: 14, marginBottom: 4 }}>{t('settings.adjustments')}</T>
        {DAY_EVENTS.map((e) => (
          <Row
            key={e}
            label={t(`prayers.${e}`)}
            right={
              <Stepper
                value={s.calc.adjustments[e]}
                format={signed}
                onChange={(v) => s.setCalc({ adjustments: { ...s.calc.adjustments, [e]: v } })}
              />
            }
          />
        ))}
      </Card>

      {/* Notifications */}
      <SectionTitle>{t('settings.notifications')}</SectionTitle>
      <Card>
        {!notifGranted ? (
          <Row
            icon="warning-outline"
            label={t('settings.notifPermission')}
            onPress={async () => {
              const granted = await requestNotificationPermission();
              setNotifGranted(granted);
              if (!granted) void Linking.openSettings();
            }}
          />
        ) : null}
        {Platform.OS === 'android' && !exactGranted ? (
          <Row
            icon="alarm-outline"
            label={t('settings.exactAlarm')}
            hint={t('settings.exactAlarmHint')}
            onPress={async () => setExactGranted(await requestExactAlarm())}
          />
        ) : null}

        <T weight="600" style={{ marginTop: 6, marginBottom: 4 }}>{t('settings.alertFor')}</T>
        {DAY_EVENTS.map((e: DayEvent) => (
          <View key={e} style={{ marginBottom: 10 }}>
            <T size={14} style={{ marginBottom: 4 }}>{t(`prayers.${e}`)}</T>
            <Segmented
              value={s.alerts[e]}
              onChange={(mode) => s.setAlert(e, mode)}
              options={(e === 'sunrise' ? SUNRISE_MODES : PRAYER_MODES).map((m) => ({
                value: m,
                label: t(`alert.${m}`),
              }))}
            />
          </View>
        ))}

        {AZAN_VOICES.length > 1 ? (
          <Row label={t('settings.voice')} value={voiceName(s.voice)} onPress={() => setPicker('voice')} />
        ) : null}
        {hasFajrRecording(s.voice) ? (
          <ToggleRow label={t('settings.fajrVoice')} value={s.fajrVoice} onChange={(fajrVoice) => s.set({ fajrVoice })} />
        ) : null}
        <Row
          label={t('settings.reminder')}
          value={s.reminderMinutes ? t('common.minutes', { count: s.reminderMinutes }) : t('common.off')}
          onPress={() => setPicker('reminder')}
        />
        {Platform.OS === 'android' ? (
          <>
            <ToggleRow
              label={t('settings.preciseAlarms')}
              hint={t('settings.preciseAlarmsHint')}
              value={s.preciseAlarms}
              onChange={(preciseAlarms) => s.set({ preciseAlarms })}
            />
            <Row
              icon="battery-charging-outline"
              label={t('settings.batteryOpt')}
              hint={t('settings.batteryOptHint')}
              onPress={() =>
                void IntentLauncher.startActivityAsync(
                  IntentLauncher.ActivityAction.IGNORE_BATTERY_OPTIMIZATION_SETTINGS,
                ).catch(() => Linking.openSettings())
              }
            />
          </>
        ) : null}
        <Button
          title={t('settings.testAzan')}
          icon="play"
          variant="secondary"
          style={{ marginTop: 12 }}
          onPress={async () => {
            if (!(await requestNotificationPermission())) return;
            await scheduleTestAzan();
            Alert.alert(t('settings.testAzan'), t('settings.testScheduled'));
          }}
        />
      </Card>

      {/* Hijri & Ramadan */}
      <SectionTitle>{t('settings.hijri')}</SectionTitle>
      <Card>
        <Row
          label={t('settings.hijriOffset')}
          hint={formatHijri(toHijri(new Date(), s.hijriOffset))}
          right={<Stepper value={s.hijriOffset} min={-2} max={2} format={signed} onChange={(hijriOffset) => s.set({ hijriOffset })} />}
        />
        <T weight="600" style={{ marginTop: 14, marginBottom: 8 }}>{t('settings.ramadan')}</T>
        <Segmented
          value={s.ramadan}
          onChange={(ramadan) => s.set({ ramadan })}
          options={[
            { value: 'auto', label: t('common.auto') },
            { value: 'on', label: t('common.on') },
            { value: 'off', label: t('common.off') },
          ]}
        />
        <Row
          label={t('settings.imsak')}
          right={
            <Stepper
              value={s.imsakMinutes}
              min={0}
              max={30}
              format={(v) => num(v)}
              onChange={(imsakMinutes) => s.set({ imsakMinutes })}
            />
          }
        />
        <ToggleRow label={t('settings.suhoorAlert')} value={s.suhoorAlert} onChange={(suhoorAlert) => s.set({ suhoorAlert })} />
      </Card>

      {/* Reminders */}
      <SectionTitle>{t('tabs.tracker')} · {t('tabs.adhkar')}</SectionTitle>
      <Card style={{ paddingVertical: 4 }}>
        <ToggleRow label={t('settings.trackerPrompt')} value={s.trackerPrompt} onChange={(trackerPrompt) => s.set({ trackerPrompt })} />
        <ToggleRow
          label={t('settings.adhkarReminders')}
          value={s.adhkarReminders}
          onChange={(adhkarReminders) => s.set({ adhkarReminders })}
        />
      </Card>

      {/* About */}
      <SectionTitle>{t('settings.about')}</SectionTitle>
      <Card>
        <T muted size={14}>{t('settings.aboutText')}</T>
        <T muted size={12} style={{ marginTop: 8 }}>
          {t('appName')} {Constants.expoConfig?.version ?? ''}
        </T>
      </Card>

      <PickerModal
        visible={picker === 'method'}
        title={t('settings.method')}
        value={s.calc.method}
        onClose={() => setPicker(null)}
        onSelect={(method: Method | 'auto') => s.setCalc({ method })}
        options={[
          { value: 'auto', label: t('methods.autoFor', { method: t(`methods.${autoMethod}`) }) },
          ...METHODS.map((m) => ({ value: m, label: t(`methods.${m}`) })),
        ]}
      />
      <PickerModal
        visible={picker === 'highLat'}
        title={t('settings.highLat')}
        value={s.calc.highLatRule}
        onClose={() => setPicker(null)}
        onSelect={(highLatRule: HighLatRule) => s.setCalc({ highLatRule })}
        options={(['auto', 'middleofthenight', 'seventhofthenight', 'twilightangle'] as const).map((v) => ({
          value: v,
          label: t(`settings.highLatOptions.${v}`),
        }))}
      />
      <PickerModal
        visible={picker === 'reminder'}
        title={t('settings.reminder')}
        value={s.reminderMinutes}
        onClose={() => setPicker(null)}
        onSelect={(reminderMinutes: number) => s.set({ reminderMinutes })}
        options={[0, 5, 10, 15, 20, 30].map((m) => ({
          value: m,
          label: m ? t('common.minutes', { count: m }) : t('common.off'),
        }))}
      />
      <PickerModal
        visible={picker === 'voice'}
        title={t('settings.voice')}
        value={s.voice}
        onClose={() => setPicker(null)}
        onSelect={(voice: string) => s.set({ voice })}
        options={AZAN_VOICES.map((v) => ({ value: v.id, label: v.name[s.language] }))}
      />
    </Screen>
  );
}

