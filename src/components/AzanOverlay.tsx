import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useT } from '../hooks';
import { useAzan } from '../lib/audio';
import { placeDay } from '../lib/clock';
import { fonts, useTheme } from '../theme';
import { prayerLabel } from './NextPrayerCard';
import { Button, T } from './ui';

/** Full-screen sheet shown at prayer time: Stop button while the Azan plays, then the dua. */
export function AzanOverlay() {
  const t = useT();
  const c = useTheme();
  const active = useAzan((s) => s.active);
  const stop = useAzan((s) => s.stop);
  const close = useAzan((s) => s.close);

  return (
    <Modal visible={!!active} animationType="slide" transparent onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: c.card }]}>
          {active ? (
            <>
              <Ionicons name="moon" size={36} color={c.accent} style={{ alignSelf: 'center' }} />
              <T size={24} weight="700" style={{ textAlign: 'center', marginTop: 8 }}>
                {t('azan.playing', { prayer: prayerLabel(t, active.event, placeDay()) })}
              </T>
              {active.playing ? (
                <Button title={t('common.stop')} icon="stop" onPress={stop} style={{ marginTop: 20 }} />
              ) : null}
              <T muted size={14} weight="700" style={{ marginTop: 24 }}>
                {t('azan.duaTitle')}
              </T>
              <Text style={[styles.arabic, { color: c.text, fontFamily: fonts.arabic }]}>{t('azan.dua')}</Text>
              {t('azan.duaTranslation') ? (
                <T muted size={14} style={{ marginTop: 8 }}>
                  {t('azan.duaTranslation')}
                </T>
              ) : null}
              <Button title={t('common.done')} variant="secondary" onPress={close} style={{ marginTop: 24 }} />
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  arabic: { fontSize: 22, lineHeight: 42, textAlign: 'center', marginTop: 8, writingDirection: 'rtl' },
});
