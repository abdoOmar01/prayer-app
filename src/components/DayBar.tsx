import { StyleSheet, View } from 'react-native';
import { useT } from '../hooks';
import { formatGregorian } from '../lib/format';
import { addDays } from '../lib/prayerTimes';
import { IconButton, nextIcon, prevIcon, T } from './ui';

/** Steps through days. `offset` counts from today: -1 is yesterday. */
export function DayBar({
  today,
  offset,
  onChange,
  min = -Infinity,
  max = Infinity,
}: {
  /** Calendar day (see clock.ts). */
  today: Date;
  offset: number;
  onChange: (offset: number) => void;
  min?: number;
  max?: number;
}) {
  const t = useT();
  const date = addDays(today, offset);
  const relative = { '-1': 'day.yesterday', '0': 'day.today', '1': 'day.tomorrow' }[String(offset)];
  const short = formatGregorian(date, { weekday: relative ? undefined : 'long', month: 'long', year: undefined });

  return (
    <View style={styles.bar}>
      <IconButton
        icon={prevIcon()}
        label={t('day.previous')}
        onPress={() => onChange(offset - 1)}
        disabled={offset <= min}
      />
      <View style={styles.label}>
        <T weight="600" numberOfLines={1}>
          {relative ? `${t(relative)} · ${short}` : short}
        </T>
        {Math.abs(offset) > 1 ? (
          <T size={13} onPress={() => onChange(0)} color="primary">
            {t('day.back')}
          </T>
        ) : null}
      </View>
      <IconButton
        icon={nextIcon()}
        label={t('day.next')}
        onPress={() => onChange(offset + 1)}
        disabled={offset >= max}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { flex: 1, alignItems: 'center' },
});
