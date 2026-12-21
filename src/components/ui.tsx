import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import {
  I18nManager,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../store/settings';
import { radius, useTheme, useUiFont, type FontWeight } from '../theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Screen({
  children,
  scroll = true,
  padded = true,
  inStack = false,
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /** Screens under a Stack header don't need the top safe-area inset. */
  inStack?: boolean;
}) {
  const c = useTheme();
  const inner = padded ? styles.padded : undefined;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={inStack ? ['left', 'right'] : ['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={[inner, { paddingBottom: 32 }]}>{children}</ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }, style]}>{children}</View>
  );
}

export function T({
  children,
  style,
  muted,
  size = 16,
  weight,
  numberOfLines,
}: {
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  muted?: boolean;
  size?: number;
  weight?: FontWeight;
  numberOfLines?: number;
}) {
  const c = useTheme();
  const font = useUiFont();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[{ color: muted ? c.muted : c.text, fontSize: size, textAlign: 'left' }, font(weight), style]}
    >
      {children}
    </Text>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  const c = useTheme();
  const font = useUiFont();
  // Letter spacing breaks the joins between Arabic letters.
  const letterSpacing = useSettings((s) => (s.language === 'ar' ? 0 : 0.6));
  return (
    <Text style={[styles.section, { color: c.muted, letterSpacing }, font('700')]} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Button({
  title,
  onPress,
  icon,
  variant = 'primary',
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useTheme();
  const font = useUiFont();
  const bg = variant === 'primary' ? c.primary : variant === 'secondary' ? c.cardAlt : 'transparent';
  const fg = variant === 'primary' ? c.primaryText : c.primary;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text style={[{ color: fg, fontSize: 16 }, font('600')]}>{title}</Text>
    </Pressable>
  );
}

/** A tappable settings-style row. */
export function Row({
  label,
  value,
  hint,
  icon,
  onPress,
  right,
}: {
  label: string;
  value?: string;
  hint?: string;
  icon?: IconName;
  onPress?: () => void;
  right?: ReactNode;
}) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, { borderColor: c.border, opacity: pressed ? 0.7 : 1 }]}
    >
      {icon && <Ionicons name={icon} size={20} color={c.primary} style={{ marginEnd: 12 }} />}
      <View style={{ flex: 1 }}>
        <T>{label}</T>
        {hint ? (
          <T muted size={13} style={{ marginTop: 2 }}>
            {hint}
          </T>
        ) : null}
      </View>
      {value ? (
        <T muted size={14} style={{ marginStart: 8, maxWidth: '50%', textAlign: 'right' }} numberOfLines={2}>
          {value}
        </T>
      ) : null}
      {right}
      {onPress && !right ? (
        <Ionicons
          name={I18nManager.isRTL ? 'chevron-back' : 'chevron-forward'}
          size={18}
          color={c.muted}
          style={{ marginStart: 6 }}
        />
      ) : null}
    </Pressable>
  );
}

export function ToggleRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const c = useTheme();
  return (
    <Row
      label={label}
      hint={hint}
      right={
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ true: c.primary, false: c.border }}
          thumbColor={c.card}
        />
      }
    />
  );
}

export function Segmented<V extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: V; label: string }[];
  value: V;
  onChange: (v: V) => void;
}) {
  const c = useTheme();
  const font = useUiFont();
  return (
    <View style={[styles.segmented, { backgroundColor: c.cardAlt }]}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={[styles.segment, selected && { backgroundColor: c.primary }]}
          >
            <Text
              style={[{ color: selected ? c.primaryText : c.text, fontSize: 14 }, font(selected ? '700' : '400')]}
              numberOfLines={1}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** − value + control for small integers. */
export function Stepper({
  value,
  onChange,
  min = -30,
  max = 30,
  format = String,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  format?: (v: number) => string;
}) {
  const c = useTheme();
  const btn = (delta: number, icon: IconName) => (
    <Pressable
      hitSlop={8}
      onPress={() => onChange(Math.min(max, Math.max(min, value + delta)))}
      style={[styles.stepBtn, { backgroundColor: c.cardAlt }]}
    >
      <Ionicons name={icon} size={18} color={c.primary} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      {btn(-1, 'remove')}
      <T style={{ minWidth: 34, textAlign: 'center' }} weight="600">
        {format(value)}
      </T>
      {btn(1, 'add')}
    </View>
  );
}

const styles = StyleSheet.create({
  padded: { paddingHorizontal: 16, paddingTop: 8 },
  card: { borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: 16, marginBottom: 12 },
  section: {
    fontSize: 13,
    textTransform: 'uppercase',
    marginTop: 20,
    marginBottom: 8,
    marginHorizontal: 4,
    textAlign: 'left',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: radius.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  segmented: { flexDirection: 'row', borderRadius: radius.sm, padding: 3 },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 6, borderRadius: 8 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
