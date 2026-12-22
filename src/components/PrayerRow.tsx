import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useT } from '../hooks';
import { formatTime } from '../lib/format';
import type { DayEvent } from '../lib/types';
import { isPrayer, useSettings, type AlertMode } from '../store/settings';
import { dateKey, useTracker, type PrayerMark } from '../store/tracker';
import { useTheme } from '../theme';
import { prayerLabel } from './NextPrayerCard';
import { PickerModal } from './PickerModal';
import { T, type IconName } from './ui';

const PRAYER_MODES: AlertMode[] = ['azan', 'beep', 'silent', 'off'];
const SUNRISE_MODES: AlertMode[] = ['beep', 'silent', 'off'];
const MARKS: PrayerMark[] = ['onTime', 'late', 'missed'];

const ALERT_ICON: Record<AlertMode, IconName> = {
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
  started,
}: {
  event: DayEvent;
  time: Date;
  state: 'past' | 'current' | 'next' | 'upcoming';
  day: Date;
  /** Prayers that haven't started can't be marked. */
  started: boolean;
}) {
  const t = useT();
  const c = useTheme();
  const [picker, setPicker] = useState<'alert' | 'mark' | null>(null);
  const mode = useSettings((s) => s.alerts[event]);
  const setAlert = useSettings((s) => s.setAlert);
  useSettings((s) => s.timeFormat + String(s.arabicNumerals));
  const key = dateKey(day);
  const mark = useTracker((s) => (isPrayer(event) ? s.days[key]?.[event] : undefined));
  const setMark = useTracker((s) => s.mark);

  const name = prayerLabel(t, event, day);
  const highlighted = state === 'current' || state === 'next';
  const textStyle = state === 'past' ? { color: c.muted } : undefined;
  const markColor = mark === 'onTime' ? c.success : mark === 'late' ? c.warn : mark === 'missed' ? c.danger : c.muted;

  return (
    <View
      style={[
        styles.row,
        { borderColor: c.border },
        highlighted && { backgroundColor: c.cardAlt, borderRadius: 12, borderBottomWidth: 0 },
      ]}
    >
      <View style={styles.name}>
        <T size={18} weight={highlighted ? '700' : '500'} style={textStyle}>
          {name}
        </T>
        {highlighted ? (
          <View
            style={[
              styles.badge,
              { borderColor: c.primary },
              state === 'current' && { backgroundColor: c.primary },
            ]}
          >
            <T size={12} weight="600" style={{ color: state === 'current' ? c.primaryText : c.primary }}>
              {t(state === 'current' ? 'today.now' : 'today.next')}
            </T>
          </View>
        ) : null}
      </View>
      <T size={18} weight={highlighted ? '700' : '500'} style={[{ fontVariant: ['tabular-nums'] }, textStyle]}>
        {formatTime(time)}
      </T>
      <Pressable
        onPress={() => setPicker('alert')}
        hitSlop={8}
        style={styles.icon}
        accessibilityRole="button"
        accessibilityLabel={`${t('alert.title', { prayer: name })}: ${t(`alert.${mode}`)}`}
      >
        <Ionicons name={ALERT_ICON[mode]} size={22} color={mode === 'off' ? c.muted : c.primary} />
      </Pressable>
      {isPrayer(event) ? (
        <Pressable
          onPress={() => setPicker('mark')}
          disabled={!started}
          hitSlop={8}
          style={[styles.icon, !started && { opacity: 0.3 }]}
          accessibilityRole="button"
          accessibilityLabel={`${t('notif.trackerTitle', { prayer: name })} ${t(`tracker.${mark ?? 'clear'}`)}`}
        >
          <Ionicons name={mark ? MARK_ICON[mark] : 'ellipse-outline'} size={24} color={markColor} />
        </Pressable>
      ) : (
        <View style={styles.icon} />
      )}

      <PickerModal
        visible={picker === 'alert'}
        title={t('alert.title', { prayer: name })}
        value={mode}
        onSelect={(m: AlertMode) => setAlert(event, m)}
        onClose={() => setPicker(null)}
        options={(event === 'sunrise' ? SUNRISE_MODES : PRAYER_MODES).map((m) => ({
          value: m,
          label: t(`alert.${m}`),
          icon: ALERT_ICON[m],
        }))}
      />
      {isPrayer(event) ? (
        <PickerModal
          visible={picker === 'mark'}
          title={t('notif.trackerTitle', { prayer: name })}
          value={mark ?? 'clear'}
          onSelect={(m: PrayerMark | 'clear') => setMark(key, event, m === 'clear' ? null : m)}
          onClose={() => setPicker(null)}
          options={[
            ...MARKS.map((m) => ({ value: m, label: t(`tracker.${m}`), icon: MARK_ICON[m] })),
            { value: 'clear' as const, label: t('tracker.clear'), icon: 'ellipse-outline' as const },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  name: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1 },
  icon: { width: 38, alignItems: 'center' },
});
