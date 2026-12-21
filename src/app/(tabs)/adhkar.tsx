import { router } from 'expo-router';
import { Card, Row, Screen, T } from '../../components/ui';
import { useNow, useT } from '../../hooks';
import { ADHKAR, CATEGORY_ICONS, type AdhkarCategory } from '../../data/adhkar';
import { num } from '../../lib/format';
import type { IconName } from '../../components/ui';

export default function AdhkarScreen() {
  const t = useT();
  const hour = useNow(60_000).getHours();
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
        {order.map((cat) => (
          <Row
            key={cat}
            icon={CATEGORY_ICONS[cat] as IconName}
            label={t(`adhkar.categories.${cat}`)}
            value={num(ADHKAR[cat].length)}
            onPress={() => router.push({ pathname: '/adhkar/[category]', params: { category: cat } })}
          />
        ))}
      </Card>
      <Card style={{ paddingVertical: 4 }}>
        <Row icon="finger-print-outline" label={t('adhkar.tasbeeh')} onPress={() => router.push('/tasbeeh')} />
      </Card>
    </Screen>
  );
}
