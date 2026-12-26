import { StyleSheet, View } from 'react-native';
import { useT } from '../hooks';
import { placeDay } from '../lib/clock';
import { formatCountdown, formatTime } from '../lib/format';
import { ringInfo, type PrayerStatus } from '../lib/prayerWindows';
import type { DayEvent } from '../lib/types';
import { useSettings } from '../store/settings';
import { useTheme } from '../theme';
import { Countdown } from './Countdown';
import { ProgressRing } from './ProgressRing';
import { Card, T } from './ui';

export function prayerLabel(t: (k: string) => string, event: DayEvent, day: Date) {
  return t(event === 'dhuhr' && day.getDay() === 5 ? 'prayers.jumuah' : `prayers.${event}`);
}

/**
 * The ring counts down to the end of the current prayer's time, with the next
 * prayer below. Between sunrise and Dhuhr no prayer is current, so the ring
 * shows the next one instead.
 */
export function NextPrayerCard({ status }: { status: PrayerStatus }) {
  const t = useT();
  const c = useTheme();
  useSettings((s) => s.timeFormat + String(s.arabicNumerals)); // re-render on format changes
  const { now, next } = status;
  const ring = ringInfo(status);
  const color = ring.endingSoon ? c.warn : c.primary;
  const nextName = prayerLabel(t, next.prayer, placeDay(next.time));

  return (
    <Card style={styles.card}>
      <ProgressRing size={236} stroke={12} progress={ring.progress} color={color} track={c.ring}>
        <T size={26} weight="700">
          {ring.kind === 'current' ? prayerLabel(t, ring.window.prayer, placeDay(ring.window.start)) : nextName}
        </T>
        <T muted size={15} style={{ marginTop: 4 }}>
          {t(ring.kind === 'current' ? 'today.endsIn' : 'today.beginsIn')}
        </T>
        <Countdown to={ring.target} size={29} weight="700" style={{ color, fontVariant: ['tabular-nums'] }} />
      </ProgressRing>

      {ring.kind === 'current' ? (
        <>
          <T size={16} weight="500" style={styles.caption}>
            {t('today.endsAt', { time: formatTime(ring.window.end) })} {t(`today.endsWhen.${ring.window.endsWith}`)}
          </T>
          {ring.window.preferredEnd && now < ring.window.preferredEnd ? (
            <T muted size={14} style={styles.note}>
              {t('today.preferredUntil', { time: formatTime(ring.window.preferredEnd) })}
            </T>
          ) : null}
          <View style={[styles.next, { backgroundColor: c.cardAlt }]}>
            <View style={{ flex: 1 }}>
              <T muted size={13}>
                {t('today.nextPrayer')}
              </T>
              <T size={20} weight="700">
                {nextName}
              </T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <T size={20} weight="700">
                {formatTime(next.time)}
              </T>
              <T muted size={14}>
                {t('today.in')} {formatCountdown(next.time.getTime() - now.getTime(), false)}
                {next.tomorrow ? ` · ${t('today.tomorrow')}` : ''}
              </T>
            </View>
          </View>
        </>
      ) : (
        <T muted size={15} style={styles.caption}>
          {t('today.duha')} · {t('today.duhaHint', { time: formatTime(next.time) })}
        </T>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingTop: 20 },
  caption: { marginTop: 14, textAlign: 'center' },
  note: { marginTop: 2, textAlign: 'center' },
  next: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
});
