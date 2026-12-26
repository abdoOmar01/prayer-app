import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AddQadaModal } from '../../components/AddQadaModal';
import { DayBar } from '../../components/DayBar';
import { prayerLabel } from '../../components/NextPrayerCard';
import { MARK_ICON } from '../../components/PrayerRow';
import { Button, Card, IconButton, Screen, SectionTitle, T } from '../../components/ui';
import { useCalcSettings, useMinute, useT } from '../../hooks';
import { dayAt } from '../../lib/clock';
import { calcContextFor } from '../../lib/context';
import { formatGregorian, formatPercent, num } from '../../lib/format';
import { addDays, getDayTimes } from '../../lib/prayerTimes';
import { PRAYERS } from '../../lib/types';
import { currentStreak, dateKey, prayedCount, useTracker, type PrayerMark } from '../../store/tracker';
import { useSettings } from '../../store/settings';
import { useTheme, type Theme } from '../../theme';

const markColor = (c: Theme, m?: PrayerMark) =>
  m === 'onTime' ? c.success : m === 'late' ? c.warn : m === 'missed' ? c.danger : c.ring;

/** Whole days from `today` to a YYYY-MM-DD key: 0 is today, -1 yesterday. */
function offsetOf(key: string, today: Date): number {
  const [y, m, d] = key.split('-').map(Number);
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000);
  return Number.isFinite(days) ? Math.min(0, days) : 0;
}

export default function TrackerScreen() {
  const t = useT();
  const c = useTheme();
  const now = useMinute();
  useSettings((s) => s.language + String(s.arabicNumerals));
  const calcSettings = useCalcSettings();
  const today = dayAt(now, calcSettings.location?.timeZone);
  const days = useTracker((s) => s.days);
  const qada = useTracker((s) => s.qada);
  const cycle = useTracker((s) => s.cycle);
  const adjustQada = useTracker((s) => s.adjustQada);
  const addQadaDays = useTracker((s) => s.addQadaDays);
  const [adding, setAdding] = useState(false);

  // The "Did you pray …?" notification opens the day it asked about.
  const { day: linkedDay } = useLocalSearchParams<{ day?: string }>();
  const [offset, setOffset] = useState(() => (linkedDay ? offsetOf(linkedDay, today) : 0));
  const [seenDay, setSeenDay] = useState(linkedDay);
  if (linkedDay !== seenDay) {
    setSeenDay(linkedDay);
    if (linkedDay) setOffset(offsetOf(linkedDay, today));
  }

  const shownDay = addDays(today, offset);
  const shownKey = dateKey(shownDay);
  const shown = days[shownKey] ?? {};
  const ctx = calcContextFor(shownDay, calcSettings);
  const times = ctx && getDayTimes(shownDay, ctx);

  const daysUpTo = (last: number, n: number) => Array.from({ length: n }, (_, i) => addDays(today, last - (n - 1 - i)));
  const week = daysUpTo(0, 7);
  const month = daysUpTo(0, 30);
  // The grid follows the chosen day once it's more than a week back.
  const grid = daysUpTo(Math.min(0, offset + 6), 7);
  /** Share of prayers prayed, or a dash before anything has been logged. */
  const pct = (list: Date[]) =>
    list.some((d) => Object.keys(days[dateKey(d)] ?? {}).length > 0)
      ? formatPercent(Math.round((list.reduce((n, d) => n + prayedCount(days[dateKey(d)]), 0) / (list.length * 5)) * 100))
      : '—';
  const streak = currentStreak(days, today);
  const owed = PRAYERS.reduce((n, p) => n + qada[p], 0);

  return (
    <Screen>
      <T size={22} weight="700" style={{ marginTop: 8, marginBottom: 12 }}>
        {t('tracker.title')}
      </T>

      <Card>
        <DayBar today={today} offset={offset} onChange={setOffset} max={0} />
        <View style={styles.dayRow}>
          {PRAYERS.map((p) => {
            const m = shown[p];
            const started = !times || times[p] <= now;
            const name = prayerLabel(t, p, shownDay);
            return (
              <Pressable
                key={p}
                style={[styles.dayItem, !started && { opacity: 0.3 }]}
                disabled={!started}
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  cycle(shownKey, p);
                }}
                accessibilityRole="button"
                accessibilityLabel={`${name}: ${t(`tracker.${m ?? 'clear'}`)}`}
              >
                <Ionicons name={m ? MARK_ICON[m] : 'ellipse-outline'} size={34} color={m ? markColor(c, m) : c.muted} />
                <T size={13} style={{ marginTop: 4 }}>
                  {name}
                </T>
              </Pressable>
            );
          })}
        </View>
        <T muted size={12} style={{ marginTop: 10, textAlign: 'center' }}>
          {t('tracker.tapHint')}
        </T>
      </Card>

      <View style={styles.stats}>
        <Card style={styles.stat}>
          <T size={28} weight="700" color="accent">
            {streak ? num(streak) : '—'}
          </T>
          <T muted size={13}>{t('tracker.streak')}</T>
        </Card>
        <Card style={styles.stat}>
          <T size={28} weight="700" color="primary">
            {pct(week)}
          </T>
          <T muted size={13}>{t('tracker.last7')}</T>
        </Card>
        <Card style={styles.stat}>
          <T size={28} weight="700" color="primary">
            {pct(month)}
          </T>
          <T muted size={13}>{t('tracker.last30')}</T>
        </Card>
      </View>

      <SectionTitle>{t('tracker.week')}</SectionTitle>
      <Card>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ width: 64 }}>
            {PRAYERS.map((p) => (
              <View key={p} style={styles.gridLabel}>
                <T size={13}>{t(`prayers.${p}`)}</T>
              </View>
            ))}
          </View>
          {grid.map((d) => {
            const key = dateKey(d);
            const selected = key === shownKey;
            return (
              <Pressable
                key={key}
                onPress={() => setOffset(offsetOf(key, today))}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={formatGregorian(d, { year: undefined })}
                style={[styles.column, selected && { backgroundColor: c.cardAlt, borderColor: c.primary }]}
              >
                {PRAYERS.map((p) => (
                  <View key={p} style={[styles.cell, { backgroundColor: markColor(c, days[key]?.[p]) }]} />
                ))}
                <T size={11} weight={selected ? '700' : '400'} muted={!selected} style={{ textAlign: 'center' }}>
                  {formatGregorian(d, { weekday: 'narrow', day: undefined, month: undefined, year: undefined })}
                </T>
                <T size={11} weight={selected ? '700' : '400'} muted={!selected} style={{ textAlign: 'center' }}>
                  {num(d.getDate())}
                </T>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.legend}>
          {(['onTime', 'late', 'missed'] as const).map((m) => (
            <View key={m} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: markColor(c, m) }]} />
              <T size={12} muted>{t(`tracker.${m}`)}</T>
            </View>
          ))}
        </View>
        <T muted size={12} style={{ marginTop: 8, textAlign: 'center' }}>
          {t('tracker.weekHint')}
        </T>
      </Card>

      <SectionTitle>{t('tracker.qada')}</SectionTitle>
      <Card>
        <T weight="600" style={{ marginBottom: 4 }}>
          {owed ? t('tracker.qadaOwed', { n: num(owed) }) : t('tracker.qadaNone')}
        </T>
        {PRAYERS.map((p) => {
          const name = t(`prayers.${p}`);
          return (
            <View key={p} style={[styles.qadaRow, { borderColor: c.border }]}>
              <T style={{ flex: 1 }}>{name}</T>
              <T weight="700" style={{ minWidth: 36, textAlign: 'center' }}>
                {num(qada[p])}
              </T>
              <Button
                title={t('tracker.qadaDone')}
                accessibilityLabel={`${name}: ${t('tracker.qadaDone')}`}
                variant="secondary"
                compact
                disabled={qada[p] === 0}
                onPress={() => {
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  adjustQada(p, -1);
                }}
              />
              <IconButton icon="add" label={t('tracker.qadaMore', { prayer: name })} onPress={() => adjustQada(p, 1)} />
            </View>
          );
        })}
        <Button title={t('tracker.qadaAdd')} icon="add-circle-outline" variant="ghost" onPress={() => setAdding(true)} />
      </Card>
      {adding ? <AddQadaModal onAdd={addQadaDays} onClose={() => setAdding(false)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  dayItem: { alignItems: 'center', flex: 1 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 4 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 6 },
  gridLabel: { height: 22, marginVertical: 3, justifyContent: 'center' },
  column: {
    flex: 1,
    paddingHorizontal: 2,
    paddingBottom: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    marginTop: -1,
  },
  cell: { height: 22, marginVertical: 3, borderRadius: 5 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  qadaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
