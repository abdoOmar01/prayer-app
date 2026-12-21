import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import type { IconName } from '../../components/ui';
import { useT } from '../../hooks';
import { useSettings } from '../../store/settings';
import { useTheme, useUiFont } from '../../theme';

const TABS: { name: string; title: string; icon: IconName; iconActive: IconName }[] = [
  { name: 'index', title: 'tabs.today', icon: 'time-outline', iconActive: 'time' },
  { name: 'qibla', title: 'tabs.qibla', icon: 'compass-outline', iconActive: 'compass' },
  { name: 'tracker', title: 'tabs.tracker', icon: 'checkmark-done-outline', iconActive: 'checkmark-done' },
  { name: 'adhkar', title: 'tabs.adhkar', icon: 'book-outline', iconActive: 'book' },
  { name: 'settings', title: 'tabs.settings', icon: 'settings-outline', iconActive: 'settings' },
];

export default function TabLayout() {
  const t = useT();
  const c = useTheme();
  const font = useUiFont();
  const onboarded = useSettings((s) => s.onboarded);
  if (!onboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.muted,
        tabBarLabelStyle: { ...font('500'), lineHeight: 16 },
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.title),
            tabBarIcon: ({ color, focused, size }) => (
              <Ionicons name={focused ? tab.iconActive : tab.icon} color={color as string} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
