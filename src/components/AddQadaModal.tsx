import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, TextInput, View } from 'react-native';
import { useT } from '../hooks';
import { fromArabicDigits } from '../lib/digits';
import { useTheme, useUiFont } from '../theme';
import { Button, T } from './ui';

/** Asks how many days of older prayers to add to the qada count. */
export function AddQadaModal({ onAdd, onClose }: { onAdd: (days: number) => void; onClose: () => void }) {
  const t = useT();
  const c = useTheme();
  const font = useUiFont();
  const [text, setText] = useState('');
  const days = Number(fromArabicDigits(text).replace(/\D/g, ''));

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.sheet, { backgroundColor: c.card }]}>
          <T weight="700" size={17}>
            {t('tracker.qadaAdd')}
          </T>
          <T muted size={14}>
            {t('tracker.qadaAddText')}
          </T>
          <TextInput
            value={text}
            onChangeText={setText}
            autoFocus
            keyboardType="number-pad"
            maxLength={5}
            placeholder={t('tracker.qadaAddDays')}
            placeholderTextColor={c.muted}
            accessibilityLabel={t('tracker.qadaAddDays')}
            style={[styles.input, { borderColor: c.border, color: c.text, backgroundColor: c.bg }, font()]}
          />
          <View style={styles.buttons}>
            <Button title={t('common.cancel')} variant="secondary" onPress={onClose} style={{ flex: 1 }} />
            <Button
              title={t('tracker.qadaAddButton')}
              disabled={!days}
              onPress={() => {
                onAdd(days);
                onClose();
              }}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  sheet: { borderRadius: 18, padding: 18, gap: 12 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 18, minHeight: 48 },
  buttons: { flexDirection: 'row', gap: 10 },
});
