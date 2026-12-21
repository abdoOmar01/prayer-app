import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ProgressRing } from '../components/ProgressRing';
import { Button, Screen, Segmented, T } from '../components/ui';
import { useT } from '../hooks';
import { num } from '../lib/format';
import { dateKey } from '../store/tracker';
import { fonts, useTheme } from '../theme';

const PHRASES = ['سُبْحَانَ اللَّهِ', 'الْحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ', 'لَا إِلَهَ إِلَّا اللَّهُ', 'أَسْتَغْفِرُ اللَّهَ'];
const TARGETS = [33, 99, 100, 1000];
const STORAGE_KEY = 'tasbeeh-total';

export default function TasbeehScreen() {
  const t = useT();
  const c = useTheme();
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [phrase, setPhrase] = useState(0);
  const [total, setTotal] = useState(0);

  // Daily total survives leaving the screen.
  useEffect(() => {
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      const saved = raw ? (JSON.parse(raw) as { day: string; total: number }) : null;
      if (saved?.day === dateKey(new Date())) setTotal(saved.total);
    });
  }, []);

  const tap = () => {
    const next = count + 1;
    if (next % target === 0) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCount(next);
    const newTotal = total + 1;
    setTotal(newTotal);
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ day: dateKey(new Date()), total: newTotal }));
  };

  return (
    <Screen inStack scroll={false}>
      <Segmented
        value={target}
        onChange={(v) => {
          setTarget(v);
          setCount(0);
        }}
        options={TARGETS.map((n) => ({ value: n, label: num(n) }))}
      />
      <Pressable onPress={() => setPhrase((phrase + 1) % PHRASES.length)} style={{ marginTop: 24 }}>
        <Text style={[styles.phrase, { color: c.text, fontFamily: fonts.arabicBold }]}>{PHRASES[phrase]}</Text>
      </Pressable>
      <Pressable onPress={tap} style={styles.tapArea} accessibilityRole="button" accessibilityLabel={t('adhkar.tasbeeh')}>
        <ProgressRing size={260} stroke={14} progress={(count % target) / target || (count > 0 ? 1 : 0)} color={c.primary} track={c.ring}>
          <T size={64} weight="700" style={{ fontVariant: ['tabular-nums'] }}>
            {num(count)}
          </T>
          <T muted>
            {t('adhkar.target')}: {num(target)}
          </T>
        </ProgressRing>
      </Pressable>
      <View style={styles.footer}>
        <T muted>
          {t('adhkar.total')}: {num(total)}
        </T>
        <Button title={t('adhkar.reset')} icon="refresh" variant="secondary" onPress={() => setCount(0)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  phrase: { fontSize: 32, textAlign: 'center', lineHeight: 56 },
  tapArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 24 },
});
