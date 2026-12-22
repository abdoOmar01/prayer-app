import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, I18nManager, Pressable, StyleSheet, Text, View } from 'react-native';
import { ProgressRing } from '../../components/ProgressRing';
import { IconButton, Segmented, T } from '../../components/ui';
import { ADHKAR, adhkarAfter, adhkarKey, sourceLabel, type AdhkarCategory, type Dhikr } from '../../data/adhkar';
import { usePrayerStatus, useT } from '../../hooks';
import { num } from '../../lib/format';
import { PRAYERS, type Prayer } from '../../lib/types';
import { countsOn, useAdhkar } from '../../store/adhkar';
import { useSettings } from '../../store/settings';
import { fonts, radius, useTheme } from '../../theme';

const FONT_SIZES = [22, 26, 30, 35, 40];

export default function AdhkarCategoryScreen() {
  const t = useT();
  const c = useTheme();
  const { category } = useLocalSearchParams<{ category: AdhkarCategory }>();

  // After-prayer adhkar depend on the prayer; start on the one just prayed.
  const [openedAt] = useState(() => new Date());
  const status = usePrayerStatus(openedAt);
  const [picked, setPicked] = useState<Prayer | null>(null);
  const prayer = picked ?? status?.current?.prayer ?? 'fajr';
  const byPrayer = category === 'afterPrayer';
  const list = byPrayer ? adhkarAfter(prayer) : (ADHKAR[category] ?? []);

  const counts = useAdhkar(countsOn(openedAt));
  const setCount = useAdhkar((s) => s.setCount);
  const reset = useAdhkar((s) => s.reset);
  const keyOf = (d: Dhikr) => adhkarKey(d, byPrayer ? prayer : undefined);
  const countOf = (d: Dhikr) => counts[keyOf(d)] ?? 0;
  const done = list.filter((d) => countOf(d) >= d.count).length;

  const listRef = useRef<FlatList<Dhikr>>(null);
  const tap = (item: Dhikr, index: number) => {
    // Read the store, not this render: quick taps can arrive before the screen updates.
    const saved = countsOn(openedAt)(useAdhkar.getState())[keyOf(item)] ?? 0;
    if (saved >= item.count) return;
    const n = saved + 1;
    setCount(keyOf(item), n, openedAt);
    if (n < item.count) return void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (index + 1 < list.length) {
      setTimeout(() => listRef.current?.scrollToIndex({ index: index + 1, viewOffset: 12, animated: true }), 350);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ title: t(`adhkar.categories.${category}`) }} />
      <View style={[styles.header, { borderColor: c.border }]}>
        {byPrayer ? (
          <Segmented
            value={prayer}
            onChange={(p) => {
              setPicked(p);
              listRef.current?.scrollToOffset({ offset: 0, animated: false });
            }}
            options={PRAYERS.map((p) => ({ value: p, label: t(`prayers.${p}`) }))}
          />
        ) : null}
        <View style={styles.progressRow}>
          <T size={15} weight="700">
            {num(done)} / {num(list.length)}
          </T>
          <T muted size={13} style={{ flex: 1 }} numberOfLines={1}>
            {t('adhkar.tapToCount')}
          </T>
          {done > 0 ? (
            <IconButton icon="refresh" label={t('adhkar.resetAll')} onPress={() => reset(list.map(keyOf))} />
          ) : null}
          <FontSizeButtons />
        </View>
        <View style={[styles.track, { backgroundColor: c.ring }]}>
          <View
            style={[styles.fill, { backgroundColor: c.primary, width: `${(done / Math.max(1, list.length)) * 100}%` }]}
          />
        </View>
      </View>
      <FlatList
        ref={listRef}
        contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
        data={list}
        extraData={counts}
        keyExtractor={keyOf}
        // Cards have different heights, so a far-off one may not be measured yet: go near it, then try again.
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          listRef.current?.scrollToOffset({ offset: index * averageItemLength, animated: true });
          setTimeout(() => listRef.current?.scrollToIndex({ index, viewOffset: 12, animated: true }), 300);
        }}
        renderItem={({ item, index }) => (
          <DhikrCard
            dhikr={item}
            count={countOf(item)}
            onTap={() => tap(item, index)}
            onReset={() => reset([keyOf(item)])}
          />
        )}
      />
    </View>
  );
}

function FontSizeButtons() {
  const t = useT();
  const c = useTheme();
  const size = useSettings((s) => s.adhkarFontSize);
  const set = useSettings((s) => s.set);
  const index = Math.max(0, FONT_SIZES.indexOf(size));
  return (
    <View style={styles.sizes}>
      <IconButton
        icon="remove"
        label={t('adhkar.smaller')}
        disabled={index === 0}
        onPress={() => set({ adhkarFontSize: FONT_SIZES[index - 1] })}
      />
      <Ionicons name="text" size={18} color={c.muted} />
      <IconButton
        icon="add"
        label={t('adhkar.larger')}
        disabled={index === FONT_SIZES.length - 1}
        onPress={() => set({ adhkarFontSize: FONT_SIZES[index + 1] })}
      />
    </View>
  );
}

function DhikrCard({
  dhikr,
  count,
  onTap,
  onReset,
}: {
  dhikr: Dhikr;
  count: number;
  onTap: () => void;
  onReset: () => void;
}) {
  const t = useT();
  const c = useTheme();
  const language = useSettings((s) => s.language);
  const fontSize = useSettings((s) => s.adhkarFontSize);
  const complete = count >= dhikr.count;

  return (
    <Pressable
      onPress={complete ? undefined : onTap}
      onLongPress={onReset}
      accessibilityRole="button"
      accessibilityHint={t('adhkar.tapToCount')}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: complete ? c.cardAlt : c.card,
          borderColor: complete ? c.success : c.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {dhikr.note ? (
        <T size={14} weight="600" style={{ marginBottom: 8, color: c.accent }}>
          {dhikr.note[language]}
        </T>
      ) : null}
      <Text
        style={[styles.arabic, { color: c.text, fontFamily: fonts.arabic, fontSize, lineHeight: Math.round(fontSize * 1.95) }]}
      >
        {dhikr.arabic}
      </Text>
      {language === 'en' ? (
        <T muted size={15} style={{ marginTop: 10, lineHeight: 22 }}>
          {dhikr.translation}
        </T>
      ) : null}
      <View style={styles.footer}>
        <T muted size={12} style={{ flex: 1 }}>
          {sourceLabel(dhikr.source, language)}
        </T>
        {complete ? (
          <T size={14} weight="700" style={{ color: c.success }}>
            {t('adhkar.completed')}
          </T>
        ) : dhikr.count > 1 ? (
          <T muted size={14}>
            {t('adhkar.of', { n: num(dhikr.count) })}
          </T>
        ) : null}
        <ProgressRing
          size={56}
          stroke={5}
          progress={count / dhikr.count}
          color={complete ? c.success : c.primary}
          track={c.ring}
        >
          {complete ? (
            <Ionicons name="checkmark" size={26} color={c.success} />
          ) : (
            <T size={20} weight="700" style={{ color: c.primary }}>
              {/* Arabic zero is just a dot, so show what's left to say instead of what's done. */}
              {num(dhikr.count - count)}
            </T>
          )}
        </ProgressRing>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, gap: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  sizes: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  card: { borderWidth: 1, borderRadius: radius.md, padding: 16, marginBottom: 12 },
  // In a right-to-left layout React Native swaps left and right, so 'left' is the right-hand side.
  arabic: { textAlign: I18nManager.isRTL ? 'left' : 'right', writingDirection: 'rtl' },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 14, gap: 10 },
});
