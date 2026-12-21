import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { useT } from '../hooks';
import { formatTime } from '../lib/format';
import type { DayEvent } from '../lib/types';
import { isPrayer, useSettings, type AlertMode } from '../store/settings';
import { dateKey, useTracker, type PrayerMark } from '../store/tracker';
import { useTheme } from '../theme';
import { prayerLabel } from './NextPrayerCard';
import { T, type IconName } from './ui';

const PRAYER_CYCLE: AlertMode[] = ['azan', 'beep', 'silent', 'off'];
const SUNRISE_CYCLE: AlertMode[] = ['beep', 'silent', 'off'];

export const ALERT_ICON: Record<AlertMode, IconName> = {
  azan: 'volume-high',
  beep: 'notifications',
  silent: 'notifications-outline',
  off: 'notifications-off-outline',
};

export const MARK_ICON: Record<PrayerMark, IconName> = {
  onTime: 'checkmark-circle',
  late: 'time',
  missed: 'close-circle',
};

export function PrayerRow({
  event,
  time,
  state,
  day,
}: {
  event: DayEvent;
  time: Date;
  state: 'past' | 'current' | 'next' | 'upcoming';
  day: Date;
}) {
  const t = useT();
  const c = useTheme();
  const mode = useSettings((s) => s.alerts[event]);
  const setAlert = useSettings((s) => s.setAlert);
  useSettings((s) => s.timeFormat + String(s.arabicNumerals));
  const key = dateKey(day);
  const mark = useTracker((s) => (isPrayer(event) ? s.days[key]?.[event] : undefined));
  const cycleMark = useTracker((s) => s.cycle);

  const highlighted = state === 'current' || state === 'next';
  const cycle = event === 'sunrise' ? SUNRISE_CYCLE : PRAYER_CYCLE;

  const onBell = () => {
    void Haptics.selectionAsync();
    setAlert(event, cycle[(cycle.indexOf(mode) + 1) % cycle.length]);
  };
  const onMark = () => {
    if (!isPrayer(event)) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    cycleMark(key, event);
  };

  const markColor = mark === 'onTime' ? c.success : mark === 'late' ? c.warn : mark === 'missed' ? c.danger : c.muted;

  return (
    <View
      style={[
        styles.row,
        { borderColor: c.border },
        highlighted && { backgroundColor: c.cardAlt, borderRadius: 12, borderBottomWidth: 0 },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: state === 'current' ? c.primary : state === 'next' ? c.accent : 'transparent' }]} />
      <View style={{ flex: 1 }}>
        <T weight={highlighted ? '700' : '500'} style={state === 'past' ? { color: c.muted } : undefined}>
          {prayerLabel(t, event, day)}
        </T>
      </View>
      <T
        weight={highlighted ? '700' : '500'}
        style={[{ fontVariant: ['tabular-nums'] }, state === 'past' ? { color: c.muted } : undefined]}
      >
        {formatTime(time)}
      </T>
      <Pressable
        onPress={onBell}
        hitSlop={8}
        style={styles.icon}
        accessibilityLabel={`${prayerLabel(t, event, day)}: ${t(`alert.${mode}`)}`}
      >
        <Ionicons name={ALERT_ICON[mode]} size={20} color={mode === 'off' ? c.muted : c.primary} />
      </Pressable>
      {isPrayer(event) ? (
        <Pressable
          onPress={onMark}
          disabled={state === 'upcoming' || state === 'next'}
          hitSlop={8}
          style={[styles.icon, (state === 'upcoming' || state === 'next') && { opacity: 0.3 }]}
          accessibilityLabel={mark ? t(`tracker.${mark}`) : t('tracker.tapHint')}
        >
          <Ionicons name={mark ? MARK_ICON[mark] : 'ellipse-outline'} size={22} color={markColor} />
        </Pressable>
      ) : (
        <View style={styles.icon} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dot: { width: 6, height: 6, borderRadius: 3, marginEnd: 10 },
  icon: { width: 36, alignItems: 'center' },
});
