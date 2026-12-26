import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { Button, IconButton, nextIcon, prevIcon, Screen, T } from '../components/ui';
import { useCalcSettings, useT } from '../hooks';
import { placeDay } from '../lib/clock';
import { calcContextFor } from '../lib/context';
import { formatGregorian, formatHijri, formatTime, num } from '../lib/format';
import { toHijri } from '../lib/hijri';
import { getDayTimes } from '../lib/prayerTimes';
import { DAY_EVENTS, type DayTimes } from '../lib/types';
import { useSettings } from '../store/settings';
import { useTheme } from '../theme';

interface DayRow {
  date: Date;
  times: DayTimes;
  hijriDay: number;
  hijriLabel: string;
}

/** Prayer times for every day of the month starting at `monthStart`. */
function buildRows(monthStart: number, s: Parameters<typeof calcContextFor>[1] & { hijriOffset: number }): DayRow[] {
  const out: DayRow[] = [];
  const first = new Date(monthStart);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const date = new Date(first.getFullYear(), first.getMonth(), d);
    const ctx = calcContextFor(date, s);
    if (!ctx) return [];
    const h = toHijri(date, s.hijriOffset);
    out.push({ date, times: getDayTimes(date, ctx), hijriDay: h.day, hijriLabel: formatHijri(h) });
  }
  return out;
}

export default function TimetableScreen() {
  const t = useT();
  const c = useTheme();
  const s = useCalcSettings();
  const language = useSettings((x) => x.language);
  useSettings((x) => x.timeFormat + String(x.arabicNumerals));
  const [offset, setOffset] = useState(0);
  const list = useRef<ScrollViewInstance>(null);
  const [exporting, setExporting] = useState(false);

  const today = placeDay();
  const month = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const monthStart = month.getTime();

  const rows = buildRows(monthStart, s);

  const monthTitle = formatGregorian(month, { weekday: undefined, day: undefined });
  const hijriSpan = rows.length
    ? `${rows[0].hijriLabel} – ${rows[rows.length - 1].hijriLabel}`
    : '';

  const exportPdf = async () => {
    setExporting(true);
    try {
      const head = [t('timetable.date'), t('timetable.hijri'), ...DAY_EVENTS.map((e) => t(`prayers.${e}`))]
        .map((h) => `<th>${h}</th>`)
        .join('');
      const body = rows
        .map(
          (r) =>
            `<tr class="${r.date.getDay() === 5 ? 'fri' : ''}"><td>${formatGregorian(r.date, {
              weekday: 'short',
              month: undefined,
              year: undefined,
            })}</td><td>${num(r.hijriDay)}</td>${DAY_EVENTS.map((e) => `<td>${formatTime(r.times[e])}</td>`).join('')}</tr>`,
        )
        .join('');
      const html = `<!doctype html><html dir="${language === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">
<style>
  body{font-family:-apple-system,Roboto,'Segoe UI',Tahoma,sans-serif;margin:24px;color:#13221E}
  h1{font-size:20px;margin:0}h2{font-size:13px;color:#5E6E68;font-weight:normal;margin:4px 0 16px}
  table{width:100%;border-collapse:collapse;font-size:11px}
  th{background:#0F5C4D;color:#fff;padding:6px}td{padding:5px;text-align:center;border-bottom:1px solid #E2DDD0}
  tr.fri td{background:#F5F2EA;font-weight:bold}
</style></head><body>
<h1>${t('timetable.title')} · ${monthTitle}</h1>
<h2>${useSettings.getState().location?.name ?? ''} · ${hijriSpan}</h2>
<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`;
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: t('timetable.title') });
    } finally {
      setExporting(false);
    }
  };

  const cell = (key: string, text: string, style: object, weight: '400' | '700' = '400') => (
    <T key={key} size={12} weight={weight} numberOfLines={1} style={[styles.cell, style]}>
      {text}
    </T>
  );

  return (
    <Screen inStack scroll={false} padded={false}>
      <View style={styles.monthBar}>
        <IconButton icon={prevIcon()} label={t('timetable.previousMonth')} onPress={() => setOffset(offset - 1)} />
        <View style={{ alignItems: 'center', flex: 1 }}>
          <T weight="700" size={17}>{monthTitle}</T>
          <T muted size={12} style={{ textAlign: 'center' }}>{hijriSpan}</T>
        </View>
        <IconButton icon={nextIcon()} label={t('timetable.nextMonth')} onPress={() => setOffset(offset + 1)} />
      </View>

      <View style={[styles.row, { backgroundColor: c.primary }]}>
        {[t('timetable.date'), t('timetable.hijri'), ...DAY_EVENTS.map((e) => t(`prayers.${e}`))].map((h, i) => (
          <T
            key={h}
            size={10}
            weight="700"
            color="primaryText"
            numberOfLines={1}
            style={[styles.cell, i === 0 && styles.date, i === 1 && styles.hijri]}
          >
            {h}
          </T>
        ))}
      </View>
      <ScrollView ref={list} key={monthStart} style={{ flex: 1 }}>
        {rows.map((r) => {
          const isToday = r.date.toDateString() === today.toDateString();
          const color = isToday ? { color: c.primaryText } : {};
          return (
            <View
              key={r.date.getTime()}
              // Open on today instead of the 1st.
              onLayout={
                isToday
                  ? (e) => list.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 120), animated: false })
                  : undefined
              }
              style={[
                styles.row,
                { borderColor: c.border },
                r.date.getDay() === 5 && { backgroundColor: c.cardAlt },
                isToday && { backgroundColor: c.primary },
              ]}
            >
              {cell(
                'date',
                formatGregorian(r.date, { weekday: 'short', month: undefined, year: undefined }),
                [styles.date, color],
                isToday ? '700' : '400',
              )}
              {cell('hijri', num(r.hijriDay), [styles.hijri, isToday ? color : { color: c.muted }])}
              {DAY_EVENTS.map((e) => cell(e, formatTime(r.times[e], { short: true }), color))}
            </View>
          );
        })}
      </ScrollView>

      <View style={{ padding: 16 }}>
        <Button title={t('timetable.exportPdf')} icon="share-outline" onPress={exportPdf} disabled={exporting || !rows.length} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  monthBar: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cell: { flex: 1, textAlign: 'center', fontVariant: ['tabular-nums'] },
  date: { flex: 1.35, textAlign: 'left' },
  hijri: { flex: 0.8 },
});
