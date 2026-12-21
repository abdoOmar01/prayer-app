import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { NextPrayerCard } from '../../components/NextPrayerCard';
import { PrayerRow } from '../../components/PrayerRow';
import { Button, Card, Screen, T } from '../../components/ui';
import { useNow, usePrayerStatus, useT } from '../../hooks';
import { formatCountdown, formatGregorian, formatHijri, formatTime, num } from '../../lib/format';
import { DAY_EVENTS } from '../../lib/types';
import { useSettings } from '../../store/settings';
import { useTheme } from '../../theme';

export default function TodayScreen() {
  const t = useT();
  const c = useTheme();
  const now = useNow(1000);
  const status = usePrayerStatus(now);
  const location = useSettings((s) => s.location);
  const imsakMinutes = useSettings((s) => s.imsakMinutes);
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
            {formatGregorian(now)}
          </T>
        </View>
      </View>
      <Pressable onPress={() => router.push('/location')} style={styles.location} hitSlop={6}>
        <Ionicons name={location.source === 'gps' ? 'navigate' : 'location'} size={15} color={c.primary} />
        <T size={14} style={{ color: c.primary }} numberOfLines={1}>
          {location.name}
        </T>
      </Pressable>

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
              <T size={13} style={{ color: c.primaryText, opacity: 0.8 }}>{t('ramadan.suhoor')}</T>
              <T size={18} weight="700" style={{ color: c.primaryText }}>{formatTime(imsak)}</T>
            </View>
            <View style={{ alignItems: 'center' }}>
              <T size={13} style={{ color: c.primaryText, opacity: 0.8 }}>{ramadanTarget.label}</T>
              <T size={18} weight="700" style={{ color: c.primaryText, fontVariant: ['tabular-nums'] }}>
                {formatCountdown(ramadanTarget.time.getTime() - now.getTime())}
              </T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <T size={13} style={{ color: c.primaryText, opacity: 0.8 }}>{t('ramadan.iftar')}</T>
              <T size={18} weight="700" style={{ color: c.primaryText }}>{formatTime(today.maghrib)}</T>
            </View>
          </View>
        </Card>
      ) : null}

      <NextPrayerCard status={status} />

      <Card style={{ paddingVertical: 6, paddingHorizontal: 8 }}>
        {DAY_EVENTS.map((event) => (
          <PrayerRow
            key={event}
            event={event}
            time={today[event]}
            day={today.date}
            state={rowState(event, today[event])}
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

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, marginBottom: 14 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, marginBottom: 12 },
  ramadanRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  nightRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
