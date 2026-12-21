import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { MARK_ICON } from '../../components/PrayerRow';
import { Button, Card, Screen, SectionTitle, T } from '../../components/ui';
import { useNow, useT } from '../../hooks';
import { formatGregorian, formatPercent, num } from '../../lib/format';
import { PRAYERS } from '../../lib/types';
import { currentStreak, dateKey, missedTotal, prayedCount, useTracker, type PrayerMark } from '../../store/tracker';
import { useSettings } from '../../store/settings';
import { useTheme, type Theme } from '../../theme';

const markColor = (c: Theme, m?: PrayerMark) =>
  m === 'onTime' ? c.success : m === 'late' ? c.warn : m === 'missed' ? c.danger : c.ring;

export default function TrackerScreen() {
  const t = useT();
  const c = useTheme();
  const now = useNow(60_000);
  useSettings((s) => s.language + String(s.arabicNumerals));
  const days = useTracker((s) => s.days);
  const cycle = useTracker((s) => s.cycle);
  const qadaDone = useTracker((s) => s.qadaDone);
  const addQada = useTracker((s) => s.addQada);

  const todayKey = dateKey(now);
  const today = days[todayKey] ?? {};
  const lastDays = (n: number) =>
    Array.from({ length: n }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (n - 1 - i));
      return d;
    });
  const week = lastDays(7);
  const month = lastDays(30);
  /** Share of prayers prayed, or a dash before anything has been logged. */
  const pct = (list: Date[]) =>
    list.some((d) => Object.keys(days[dateKey(d)] ?? {}).length > 0)
      ? formatPercent(Math.round((list.reduce((n, d) => n + prayedCount(days[dateKey(d)]), 0) / (list.length * 5)) * 100))
      : '—';
  const streak = currentStreak(days, now);
  const owed = Math.max(0, missedTotal(days) - qadaDone);

  return (
    <Screen>
      <T size={22} weight="700" style={{ marginTop: 8 }}>
        {t('tracker.title')}
      </T>

      <SectionTitle>{t('tracker.today')}</SectionTitle>
      <Card>
        <View style={styles.todayRow}>
          {PRAYERS.map((p) => {
            const m = today[p];
            return (
              <Pressable
                key={p}
                style={styles.todayItem}
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  cycle(todayKey, p);
                }}
                accessibilityLabel={`${t(`prayers.${p}`)}: ${m ? t(`tracker.${m}`) : '—'}`}
              >
                <Ionicons name={m ? MARK_ICON[m] : 'ellipse-outline'} size={34} color={m ? markColor(c, m) : c.muted} />
                <T size={13} style={{ marginTop: 4 }}>
                  {t(`prayers.${p}`)}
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
          <T size={28} weight="700" style={{ color: c.accent }}>
            {streak ? num(streak) : '—'}
          </T>
          <T muted size={13}>{t('tracker.streak')}</T>
        </Card>
        <Card style={styles.stat}>
          <T size={28} weight="700" style={{ color: c.primary }}>
            {pct(week)}
          </T>
          <T muted size={13}>{t('tracker.last7')}</T>
        </Card>
        <Card style={styles.stat}>
          <T size={28} weight="700" style={{ color: c.primary }}>
            {pct(month)}
          </T>
          <T muted size={13}>{t('tracker.last30')}</T>
        </Card>
      </View>

      <SectionTitle>{t('tracker.last7')}</SectionTitle>
      <Card>
        {PRAYERS.map((p) => (
          <View key={p} style={styles.gridRow}>
            <T size={13} style={{ width: 70 }}>
              {t(`prayers.${p}`)}
            </T>
            {week.map((d) => (
              <View key={dateKey(d)} style={[styles.cell, { backgroundColor: markColor(c, days[dateKey(d)]?.[p]) }]} />
            ))}
          </View>
        ))}
        <View style={styles.gridRow}>
          <View style={{ width: 70 }} />
          {week.map((d) => (
            <T key={dateKey(d)} muted size={11} style={styles.dayLabel}>
              {formatGregorian(d, { weekday: 'narrow', day: undefined, month: undefined, year: undefined })}
            </T>
          ))}
        </View>
        <View style={styles.legend}>
          {(['onTime', 'late', 'missed'] as const).map((m) => (
            <View key={m} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: markColor(c, m) }]} />
              <T size={12} muted>{t(`tracker.${m}`)}</T>
            </View>
          ))}
        </View>
      </Card>

      <SectionTitle>{t('tracker.qada')}</SectionTitle>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <T style={{ flex: 1 }} weight="600">
          {owed ? t('tracker.qadaOwed', { n: num(owed) }) : t('tracker.qadaNone')}
        </T>
        <Button
          title={t('tracker.qadaDone')}
          variant="secondary"
          disabled={owed === 0}
          onPress={() => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            addQada(1);
          }}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  todayRow: { flexDirection: 'row', justifyContent: 'space-between' },
  todayItem: { alignItems: 'center', flex: 1 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 4 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  gridRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 3 },
  cell: { flex: 1, height: 22, marginHorizontal: 2, borderRadius: 5 },
  dayLabel: { flex: 1, textAlign: 'center' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
