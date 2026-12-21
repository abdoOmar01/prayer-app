import Ionicons from '@expo/vector-icons/Ionicons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { I18nManager, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Screen, T } from '../components/ui';
import { useCalcSettings, useT } from '../hooks';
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

const COL = 64;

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
  const [exporting, setExporting] = useState(false);

  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const monthStart = month.getTime();

  const rows = buildRows(monthStart, s);

  const isToday = (d: Date) => d.toDateString() === now.toDateString();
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

  const prevIcon = I18nManager.isRTL ? 'chevron-forward' : 'chevron-back';
  const nextIcon = I18nManager.isRTL ? 'chevron-back' : 'chevron-forward';

  return (
    <Screen inStack scroll={false} padded={false}>
      <View style={styles.monthBar}>
        <Pressable onPress={() => setOffset(offset - 1)} hitSlop={10}>
          <Ionicons name={prevIcon} size={24} color={c.primary} />
        </Pressable>
        <View style={{ alignItems: 'center', flex: 1 }}>
          <T weight="700" size={17}>{monthTitle}</T>
          <T muted size={12}>{hijriSpan}</T>
        </View>
        <Pressable onPress={() => setOffset(offset + 1)} hitSlop={10}>
          <Ionicons name={nextIcon} size={24} color={c.primary} />
        </Pressable>
      </View>

      <ScrollView horizontal style={{ flex: 1 }} contentContainerStyle={{ flexDirection: 'column' }}>
        <View style={[styles.row, { backgroundColor: c.primary }]}>
          <T size={12} weight="700" style={[styles.dateCell, { color: c.primaryText }]}>{t('timetable.date')}</T>
          <T size={12} weight="700" style={[styles.cell, { width: 44, color: c.primaryText }]}>{t('timetable.hijri')}</T>
          {DAY_EVENTS.map((e) => (
            <T key={e} size={12} weight="700" style={[styles.cell, { color: c.primaryText }]}>
              {t(`prayers.${e}`)}
            </T>
          ))}
        </View>
        <ScrollView>
          {rows.map((r) => {
            const today = isToday(r.date);
            return (
              <View
                key={r.date.getTime()}
                style={[
                  styles.row,
                  { borderColor: c.border },
                  r.date.getDay() === 5 && { backgroundColor: c.cardAlt },
                  today && { backgroundColor: c.primary },
                ]}
              >
                <T size={12} weight={today ? '700' : '400'} style={[styles.dateCell, today && { color: c.primaryText }]}>
                  {formatGregorian(r.date, { weekday: 'short', month: undefined, year: undefined })}
                </T>
                <T size={12} style={[styles.cell, { width: 44 }, today ? { color: c.primaryText } : { color: c.muted }]}>
                  {num(r.hijriDay)}
                </T>
                {DAY_EVENTS.map((e) => (
                  <T key={e} size={12} style={[styles.cell, today && { color: c.primaryText }]}>
                    {formatTime(r.times[e])}
                  </T>
                ))}
              </View>
            );
          })}
        </ScrollView>
      </ScrollView>

      <View style={{ padding: 16 }}>
        <Button title={t('timetable.exportPdf')} icon="share-outline" onPress={exportPdf} disabled={exporting || !rows.length} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  monthBar: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  dateCell: { width: 76, paddingHorizontal: 8 },
  cell: { width: COL, textAlign: 'center' },
});
