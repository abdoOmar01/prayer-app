import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Card, Row, Screen, T } from '../../components/ui';
import { useMinute, usePrayerStatus, useT } from '../../hooks';
import { ADHKAR, adhkarAfter, adhkarKey, CATEGORY_ICONS, type AdhkarCategory } from '../../data/adhkar';
import { placeTime } from '../../lib/clock';
import { num } from '../../lib/format';
import type { IconName } from '../../components/ui';
import { countsOn, useAdhkar } from '../../store/adhkar';
import { useTheme } from '../../theme';

export default function AdhkarScreen() {
  const t = useT();
  const c = useTheme();
  const now = useMinute();
  const hour = placeTime(now).hour;
  const counts = useAdhkar(countsOn(now));
  const prayer = usePrayerStatus(now)?.current?.prayer ?? 'fajr';
  /** How many of a list are finished today; after-prayer adhkar count for the current prayer. */
  const progress = (cat: AdhkarCategory) => {
    const list = cat === 'afterPrayer' ? adhkarAfter(prayer) : ADHKAR[cat];
    const of = cat === 'afterPrayer' ? prayer : undefined;
    return { total: list.length, done: list.filter((d) => (counts[adhkarKey(d, of)] ?? 0) >= d.count).length };
  };
  // Put the adhkar that fit the time of day first.
  const order: AdhkarCategory[] =
    hour >= 3 && hour < 12
      ? ['morning', 'afterPrayer', 'evening', 'azan', 'sleep']
      : hour >= 12 && hour < 20
        ? ['evening', 'afterPrayer', 'morning', 'azan', 'sleep']
        : ['sleep', 'afterPrayer', 'evening', 'morning', 'azan'];

  return (
    <Screen>
      <T size={22} weight="700" style={{ marginTop: 8, marginBottom: 12 }}>
        {t('adhkar.title')}
      </T>
      <Card style={{ paddingVertical: 4 }}>
        {order.map((cat) => {
          const { done, total } = progress(cat);
          return (
            <Row
              key={cat}
              icon={CATEGORY_ICONS[cat] as IconName}
              label={t(`adhkar.categories.${cat}`)}
              value={done === total ? undefined : done ? `${num(done)} / ${num(total)}` : num(total)}
              right={
                done === total ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={c.success}
                    accessibilityLabel={t('adhkar.completed')}
                  />
                ) : undefined
              }
              onPress={() => router.push({ pathname: '/adhkar/[category]', params: { category: cat } })}
            />
          );
        })}
      </Card>
      <Card style={{ paddingVertical: 4 }}>
        <Row icon="finger-print-outline" label={t('adhkar.tasbeeh')} onPress={() => router.push('/tasbeeh')} />
      </Card>
    </Screen>
  );
}
