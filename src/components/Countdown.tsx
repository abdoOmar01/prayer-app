import { useIsFocused } from 'expo-router';
import type { ComponentProps } from 'react';
import { useNow } from '../hooks';
import { formatCountdown } from '../lib/format';
import { T } from './ui';

/** Time left until `to`. Only this text updates every second, not the screen around it. */
export function Countdown({ to, ...text }: { to: Date } & Omit<ComponentProps<typeof T>, 'children'>) {
  const now = useNow(1000, useIsFocused());
  return <T {...text}>{formatCountdown(to.getTime() - now.getTime())}</T>;
}
