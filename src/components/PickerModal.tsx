import Ionicons from '@expo/vector-icons/Ionicons';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { useT } from '../hooks';
import { T, type IconName } from './ui';

export function PickerModal<V extends string | number>({
  visible,
  title,
  options,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: { value: V; label: string; hint?: string; icon?: IconName }[];
  value: V;
  onSelect: (v: V) => void;
  onClose: () => void;
}) {
  const c = useTheme();
  const t = useT();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('common.close')}>
        <Pressable style={[styles.sheet, { backgroundColor: c.card }]} onPress={(e) => e.stopPropagation()}>
          <T weight="700" size={17} style={{ marginBottom: 8 }}>
            {title}
          </T>
          <FlatList
            data={options}
            keyExtractor={(o) => String(o.value)}
            renderItem={({ item }) => {
              const selected = item.value === value;
              return (
                <Pressable
                  onPress={() => {
                    onSelect(item.value);
                    onClose();
                  }}
                  style={[styles.option, { borderColor: c.border }]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  {item.icon ? (
                    <Ionicons name={item.icon} size={22} color={selected ? c.primary : c.muted} style={{ marginEnd: 12 }} />
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <T weight={selected ? '700' : '400'} style={selected ? { color: c.primary } : undefined}>
                      {item.label}
                    </T>
                    {item.hint ? (
                      <T muted size={12}>
                        {item.hint}
                      </T>
                    ) : null}
                  </View>
                  {selected ? <Ionicons name="checkmark" size={20} color={c.primary} /> : null}
                </Pressable>
              );
            }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  sheet: { borderRadius: 18, padding: 18, maxHeight: '80%' },
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
});
