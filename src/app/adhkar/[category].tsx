import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { T } from '../../components/ui';
import { ADHKAR, type AdhkarCategory, type Dhikr } from '../../data/adhkar';
import { useT } from '../../hooks';
import { num } from '../../lib/format';
import { useSettings } from '../../store/settings';
import { fonts, radius, useTheme } from '../../theme';

export default function AdhkarCategoryScreen() {
  const t = useT();
  const { category } = useLocalSearchParams<{ category: AdhkarCategory }>();
  const list = ADHKAR[category] ?? [];
  const [counts, setCounts] = useState<Record<string, number>>({});
  const c = useTheme();

  const done = list.filter((d) => (counts[d.id] ?? 0) >= d.count).length;

  return (
    <>
      <Stack.Screen options={{ title: t(`adhkar.categories.${category}`) }} />
      <FlatList
        style={{ backgroundColor: c.bg }}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        data={list}
        keyExtractor={(d) => d.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <T muted size={13}>{t('adhkar.tapToCount')}</T>
            <T muted size={13} weight="700">
              {num(done)} / {num(list.length)}
            </T>
          </View>
        }
        renderItem={({ item }) => (
          <DhikrCard
            dhikr={item}
            count={counts[item.id] ?? 0}
            onTap={() =>
              setCounts((prev) => {
                const n = Math.min(item.count, (prev[item.id] ?? 0) + 1);
                void (n === item.count
                  ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                  : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
                return { ...prev, [item.id]: n };
              })
            }
            onReset={() => setCounts((prev) => ({ ...prev, [item.id]: 0 }))}
          />
        )}
      />
    </>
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
  const complete = count >= dhikr.count;

  return (
    <Pressable
      onPress={complete ? undefined : onTap}
      onLongPress={onReset}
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
        <T muted size={13} style={{ marginBottom: 6 }}>
          {dhikr.note[language]}
        </T>
      ) : null}
      <Text style={[styles.arabic, { color: c.text, fontFamily: fonts.arabic }]}>{dhikr.arabic}</Text>
      {language === 'en' ? (
        <T muted size={14} style={{ marginTop: 8 }}>
          {dhikr.translation}
        </T>
      ) : null}
      <View style={styles.footer}>
        <T muted size={12} style={{ flex: 1 }}>
          {dhikr.source}
        </T>
        {complete ? (
          <View style={styles.done}>
            <Ionicons name="checkmark-circle" size={18} color={c.success} />
            <T size={13} style={{ color: c.success }} weight="700">
              {t('adhkar.completed')}
            </T>
          </View>
        ) : (
          <View style={[styles.counter, { backgroundColor: c.primary }]}>
            <T size={14} weight="700" style={{ color: c.primaryText }}>
              {num(count)} / {num(dhikr.count)}
            </T>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: radius.md, padding: 16, marginBottom: 12 },
  arabic: { fontSize: 22, lineHeight: 44, textAlign: 'right', writingDirection: 'rtl' },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  counter: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  done: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
