import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ProgressRing } from '../components/ProgressRing';
import { Button, IconButton, nextIcon, prevIcon, Screen, Segmented, T } from '../components/ui';
import { useT } from '../hooks';
import { num } from '../lib/format';
import { useTasbeeh } from '../store/adhkar';
import { placeDay } from '../lib/clock';
import { dateKey } from '../store/tracker';
import { fonts, useTheme } from '../theme';

const PHRASES = ['سُبْحَانَ اللَّهِ', 'الْحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ', 'لَا إِلَهَ إِلَّا اللَّهُ', 'أَسْتَغْفِرُ اللَّهَ'];
const TARGETS = [33, 99, 100, 1000];

export default function TasbeehScreen() {
  const t = useT();
  const c = useTheme();
  const { count, target, phrase, day, total, tap, setTarget, setPhrase, reset } = useTasbeeh();
  const turn = (by: number) => setPhrase((phrase + by + PHRASES.length) % PHRASES.length);

  const onTap = () => {
    tap();
    if (useTasbeeh.getState().count % target === 0) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <Screen inStack scroll={false}>
      <Segmented
        value={target}
        onChange={setTarget}
        options={TARGETS.map((n) => ({ value: n, label: num(n) }))}
      />
      <View style={styles.phraseRow}>
        <IconButton icon={prevIcon()} label={t('common.previous')} onPress={() => turn(-1)} />
        <Text style={[styles.phrase, { color: c.text, fontFamily: fonts.arabicBold }]}>{PHRASES[phrase]}</Text>
        <IconButton icon={nextIcon()} label={t('common.next')} onPress={() => turn(1)} />
      </View>
      <Pressable onPress={onTap} style={styles.tapArea} accessibilityRole="button" accessibilityLabel={t('adhkar.tasbeeh')}>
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
          {t('adhkar.total')}: {num(day === dateKey(placeDay()) ? total : 0)}
        </T>
        <Button title={t('adhkar.reset')} icon="refresh" variant="secondary" onPress={reset} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  phraseRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24 },
  phrase: { flex: 1, fontSize: 32, textAlign: 'center', lineHeight: 60 },
  tapArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 24 },
});
