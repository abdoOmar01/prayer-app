import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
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
        <ScrollView contentContainerStyle={[inner, { paddingBottom: 32 }]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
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
  color,
  size = 16,
  weight,
  numberOfLines,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  muted?: boolean;
  /** A theme color; `style` can still override it. */
  color?: 'primary' | 'primaryText' | 'success' | 'warn' | 'danger' | 'accent';
  size?: number;
  weight?: FontWeight;
  numberOfLines?: number;
  onPress?: () => void;
}) {
  const c = useTheme();
  const font = useUiFont();
  return (
    <Text
      numberOfLines={numberOfLines}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={[
        { color: color ? c[color] : muted ? c.muted : c.text, fontSize: size, textAlign: 'left' },
        font(weight),
        style,
      ]}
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
  compact = false,
  disabled,
  style,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost';
  /** Smaller, for buttons inside a list row. */
  compact?: boolean;
  /** For screen readers, when the title alone isn't clear. */
  accessibilityLabel?: string;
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
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      hitSlop={compact ? 4 : undefined}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compact,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text style={[{ color: fg, fontSize: compact ? 14 : 16 }, font('600')]}>{title}</Text>
    </Pressable>
  );
}

/** A round button with only an icon, so `label` is what screen readers say. */
export function IconButton({
  icon,
  label,
  onPress,
  disabled,
  filled = true,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  filled?: boolean;
}) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.iconButton,
        filled && { backgroundColor: c.cardAlt },
        { opacity: disabled ? 0.35 : pressed ? 0.6 : 1 },
      ]}
    >
      <Ionicons name={icon} size={filled ? 18 : 22} color={c.primary} />
    </Pressable>
  );
}

/** Arrows for the previous and next item, pointing the right way in Arabic. */
export const prevIcon = (): IconName => (I18nManager.isRTL ? 'chevron-forward' : 'chevron-back');
export const nextIcon = (): IconName => (I18nManager.isRTL ? 'chevron-back' : 'chevron-forward');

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
      accessibilityRole={onPress ? 'button' : undefined}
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
          name={nextIcon()}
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
  label,
  value,
  onChange,
  min = -30,
  max = 30,
  format = String,
}: {
  /** What is being changed, for screen readers. */
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  format?: (v: number) => string;
}) {
  const { t } = useTranslation();
  const step = (delta: number) => onChange(Math.min(max, Math.max(min, value + delta)));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <IconButton icon="remove" label={`${label}: ${t('common.less')}`} onPress={() => step(-1)} disabled={value <= min} />
      <T style={{ minWidth: 34, textAlign: 'center' }} weight="600">
        {format(value)}
      </T>
      <IconButton icon="add" label={`${label}: ${t('common.more')}`} onPress={() => step(1)} disabled={value >= max} />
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
  compact: { paddingVertical: 8, paddingHorizontal: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  segmented: { flexDirection: 'row', borderRadius: radius.sm, padding: 3 },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 6, borderRadius: 8 },
  iconButton: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
