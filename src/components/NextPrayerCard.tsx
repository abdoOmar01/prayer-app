import { StyleSheet, View } from 'react-native';
import { useT } from '../hooks';
import { formatCountdown, formatTime } from '../lib/format';
import type { PrayerStatus } from '../lib/prayerWindows';
import type { DayEvent } from '../lib/types';
import { useSettings } from '../store/settings';
import { useTheme } from '../theme';
import { ProgressRing } from './ProgressRing';
import { Card, T } from './ui';

export function prayerLabel(t: (k: string) => string, event: DayEvent, date: Date) {
  return t(event === 'dhuhr' && date.getDay() === 5 ? 'prayers.jumuah' : `prayers.${event}`);
}

export function NextPrayerCard({ status }: { status: PrayerStatus }) {
  const t = useT();
  const c = useTheme();
  useSettings((s) => s.timeFormat + String(s.arabicNumerals)); // re-render on format changes
  const { now, next, current, progress } = status;
  const remaining = next.time.getTime() - now.getTime();
  const nextName = prayerLabel(t, next.prayer, next.time);

  return (
    <Card style={styles.card}>
      <ProgressRing size={228} stroke={12} progress={progress} color={c.primary} track={c.ring}>
        <T muted size={14}>
          {t('today.nextPrayer')}
        </T>
        <T size={30} weight="700" style={{ marginTop: 2 }}>
          {nextName}
        </T>
        <T size={15} muted>
          {formatTime(next.time)}
          {next.tomorrow ? ` · ${t('today.tomorrow')}` : ''}
        </T>
        <T size={24} weight="600" style={{ marginTop: 8, color: c.primary, fontVariant: ['tabular-nums'] }}>
          {formatCountdown(remaining)}
        </T>
      </ProgressRing>

      <View style={[styles.current, { backgroundColor: c.cardAlt }]}>
        {current ? (
          <>
            <T weight="700">{t('today.currentPrayer', { prayer: prayerLabel(t, current.prayer, current.start) })}</T>
            <T muted size={14} style={{ marginTop: 2 }}>
              {t('today.endsAt', { time: formatTime(current.end) })} {t(`today.endsWhen.${current.endsWith}`)}
              {' · '}
              {t('today.timeLeft', { time: formatCountdown(current.end.getTime() - now.getTime(), false) })}
            </T>
            {current.preferredEnd && now < current.preferredEnd ? (
              <T muted size={13} style={{ marginTop: 2 }}>
                {t('today.preferredUntil', { time: formatTime(current.preferredEnd) })}
              </T>
            ) : null}
          </>
        ) : (
          <>
            <T weight="700">{t('today.duha')}</T>
            <T muted size={14} style={{ marginTop: 2 }}>
              {t('today.duhaHint', { time: formatTime(status.today.dhuhr) })}
            </T>
          </>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingTop: 20 },
  current: { alignSelf: 'stretch', marginTop: 16, padding: 12, borderRadius: 12 },
});
