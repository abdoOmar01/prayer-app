import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Countdown } from '../../components/Countdown';
import { DayBar } from '../../components/DayBar';
import { NextPrayerCard } from '../../components/NextPrayerCard';
import { PrayerRow } from '../../components/PrayerRow';
import { Button, Card, nextIcon, Screen, T, type IconName } from '../../components/ui';
import { useCalcSettings, useMinute, usePrayerStatus, useT } from '../../hooks';
import { differsFromPhone } from '../../lib/clock';
import { calcContextFor } from '../../lib/context';
import { formatGregorian, formatHijri, formatTime, num } from '../../lib/format';
import { useAlertPermissions } from '../../lib/notifications/usePermissions';
import { addDays, getDayTimes } from '../../lib/prayerTimes';
import { DAY_EVENTS } from '../../lib/types';
import { useSettings } from '../../store/settings';
import { useTheme } from '../../theme';

/** How far the prayer list can be moved from today. */
const MAX_DAYS = 7;

export default function TodayScreen() {
  const t = useT();
  const c = useTheme();
  const now = useMinute();
  const status = usePrayerStatus(now);
  const location = useSettings((s) => s.location);
  const imsakMinutes = useSettings((s) => s.imsakMinutes);
  const calcSettings = useCalcSettings();
  const alertsOn = useSettings((s) => Object.values(s.alerts).some((m) => m !== 'off'));
  const permissions = useAlertPermissions();
  const [offset, setOffset] = useState(0);
  useSettings((s) => s.language + s.timeFormat + String(s.arabicNumerals));

  if (!status || !location) {
    return (
      <Screen>
        <Card style={{ alignItems: 'center', gap: 12, marginTop: 40 }}>
          <Ionicons name="location-outline" size={40} color={c.primary} />
          <T style={{ textAlign: 'center' }}>{t('today.noLocation')}</T>
          <Button title={t('today.setLocation')} onPress={() => router.push('/location')} />
        </Card>
      </Screen>
    );
  }

  const { today, current, next, forbidden, hijri, ramadan } = status;
  const nightTimes = now < today.fajr ? status.yesterday : today;

  const shownDay = addDays(today.date, offset);
  const shown = getDayTimes(shownDay, calcContextFor(shownDay, calcSettings)!);

  const rowState = (event: (typeof DAY_EVENTS)[number], time: Date) => {
    if (current && current.prayer === event && current.start.getTime() === time.getTime()) return 'current';
    if (next.time.getTime() === time.getTime()) return 'next';
    return time <= now ? 'past' : 'upcoming';
  };

  // Ramadan: count down to whichever of imsak / iftar comes next.
  const imsak = new Date(today.fajr.getTime() - imsakMinutes * 60_000);
  const ramadanTarget =
    now < imsak
      ? { label: t('ramadan.suhoorIn'), time: imsak }
      : now < today.maghrib
        ? { label: t('ramadan.iftarIn'), time: today.maghrib }
        : { label: t('ramadan.suhoorIn'), time: new Date(status.tomorrow.fajr.getTime() - imsakMinutes * 60_000) };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <T size={22} weight="700">
            {formatHijri(hijri)}
          </T>
          <T muted size={14}>
            {formatGregorian(today.date)}
          </T>
        </View>
      </View>
      <Pressable
        onPress={() => router.push('/location')}
        style={styles.location}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={`${t('settings.location')}: ${location.name}`}
      >
        <Ionicons name={location.source === 'gps' ? 'navigate' : 'location'} size={15} color={c.primary} />
        <T size={14} style={{ color: c.primary }} numberOfLines={1}>
          {location.name}
        </T>
        {differsFromPhone(now) ? (
          <T muted size={14} numberOfLines={1}>
            · {t('today.localTime', { time: formatTime(now) })}
          </T>
        ) : null}
      </Pressable>

      {alertsOn && !permissions.notifications ? (
        <Warning icon="notifications-off-outline" text={t('today.notificationsOff')} onPress={permissions.allowNotifications} />
      ) : alertsOn && !permissions.exact ? (
        <Warning icon="alarm-outline" text={t('today.exactOff')} onPress={permissions.allowExact} />
      ) : null}

      {forbidden ? (
        <View style={[styles.banner, { backgroundColor: c.warnBg }]}>
          <Ionicons name="sunny-outline" size={18} color={c.warn} />
          <T size={14} style={{ color: c.warn, flex: 1 }}>
            {t(`today.forbidden.${forbidden.kind}`, { time: formatTime(forbidden.end) })}
          </T>
        </View>
      ) : null}

      {ramadan ? (
        <Card style={{ backgroundColor: c.primary, borderColor: c.primary }}>
          <T weight="700" style={{ color: c.primaryText }}>
            {t('ramadan.title')}
            {hijri.month === 9 ? ` · ${t('ramadan.fastingDay', { day: num(hijri.day) })}` : ''}
          </T>
          <View style={styles.ramadanRow}>
            <View>
              <T size={12} style={{ color: c.primaryText, opacity: 0.8 }}>{t('ramadan.suhoor')}</T>
              <T size={16} weight="700" style={{ color: c.primaryText }}>{formatTime(imsak)}</T>
            </View>
            <View style={{ alignItems: 'center' }}>
              <T size={12} style={{ color: c.primaryText, opacity: 0.8 }}>{ramadanTarget.label}</T>
              <Countdown
                to={ramadanTarget.time}
                size={16}
                weight="700"
                color="primaryText"
                style={{ fontVariant: ['tabular-nums'] }}
              />
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <T size={12} style={{ color: c.primaryText, opacity: 0.8 }}>{t('ramadan.iftar')}</T>
              <T size={16} weight="700" style={{ color: c.primaryText }}>{formatTime(today.maghrib)}</T>
            </View>
          </View>
        </Card>
      ) : null}

      <NextPrayerCard status={status} />

      <Card style={{ paddingVertical: 6, paddingHorizontal: 8 }}>
        <View style={{ paddingVertical: 8, paddingHorizontal: 6 }}>
          <DayBar today={today.date} offset={offset} onChange={setOffset} min={-MAX_DAYS} max={MAX_DAYS} />
        </View>
        {DAY_EVENTS.map((event) => (
          <PrayerRow
            key={event}
            event={event}
            time={shown[event]}
            day={shown.date}
            started={shown[event] <= now}
            state={rowState(event, shown[event])}
          />
        ))}
      </Card>

      <Card>
        <View style={styles.nightRow}>
          <Ionicons name="moon-outline" size={18} color={c.accent} />
          <T style={{ flex: 1 }}>{t('today.midnight')}</T>
          <T weight="600">{formatTime(nightTimes.midnight)}</T>
        </View>
        <View style={[styles.nightRow, { marginTop: 10 }]}>
          <Ionicons name="star-outline" size={18} color={c.accent} />
          <T style={{ flex: 1 }}>{t('today.lastThird')}</T>
          <T weight="600">{formatTime(nightTimes.lastThird)}</T>
        </View>
      </Card>

      <Button
        title={t('today.timetable')}
        icon="calendar-outline"
        variant="secondary"
        onPress={() => router.push('/timetable')}
      />
    </Screen>
  );
}

function Warning({ icon, text, onPress }: { icon: IconName; text: string; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.banner, { backgroundColor: c.warnBg, opacity: pressed ? 0.7 : 1 }]}
    >
      <Ionicons name={icon} size={18} color={c.warn} />
      <T size={14} color="warn" style={{ flex: 1 }}>
        {text}
      </T>
      <Ionicons name={nextIcon()} size={16} color={c.warn} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, marginBottom: 14 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, marginBottom: 12 },
  ramadanRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 10 },
  nightRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
