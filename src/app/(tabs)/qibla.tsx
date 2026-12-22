import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useIsFocused } from 'expo-router';
import { Coordinates, Qibla } from 'adhan';
import * as Haptics from 'expo-haptics';
import { memo, useEffect, useMemo, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { Button, Card, Screen, T } from '../../components/ui';
import { useT } from '../../hooks';
import { angleDiff, isAligned } from '../../lib/compass';
import { num } from '../../lib/format';
import { distanceKm, KAABA } from '../../lib/geo';
import { useCompass } from '../../lib/useCompass';
import { useSettings } from '../../store/settings';
import { useTheme } from '../../theme';

const SIZE = 290;
const R = SIZE / 2;
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const CARDINALS = [
  { deg: 0, key: 'north' },
  { deg: 90, key: 'east' },
  { deg: 180, key: 'south' },
  { deg: 270, key: 'west' },
];
const rad = (d: number) => ((d - 90) * Math.PI) / 180;
const onDial = (deg: number, radius: number) => ({
  x: R + radius * Math.cos(rad(deg)),
  y: R + radius * Math.sin(rad(deg)),
});

/** The compass drawing. It only redraws when alignment changes; turning it is a transform on its parent. */
const Dial = memo(function Dial({ bearing, aligned }: { bearing: number; aligned: boolean }) {
  const t = useT();
  const c = useTheme();
  const kaaba = onDial(bearing, R - 34);
  return (
    <Svg width={SIZE} height={SIZE}>
      <Circle cx={R} cy={R} r={R - 2} fill={c.card} stroke={aligned ? c.success : c.border} strokeWidth={3} />
      {TICKS.map((d) => {
        const major = d % 30 === 0;
        const from = onDial(d, R - (major ? 18 : 10));
        const to = onDial(d, R - 4);
        return (
          <Line
            key={d}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={major ? c.text : c.muted}
            strokeWidth={major ? 2 : 1}
          />
        );
      })}
      {CARDINALS.map(({ deg, key }) => {
        const p = onDial(deg, R - 36);
        return (
          <SvgText
            key={key}
            x={p.x}
            y={p.y + 6}
            fontSize={18}
            fontWeight="bold"
            fill={deg === 0 ? c.danger : c.text}
            textAnchor="middle"
          >
            {t(`qibla.${key}`)}
          </SvgText>
        );
      })}
      <Line x1={R} y1={R} x2={kaaba.x} y2={kaaba.y} stroke={c.primary} strokeWidth={4} strokeLinecap="round" />
      <Circle cx={kaaba.x} cy={kaaba.y} r={16} fill={c.primary} />
      <Circle cx={R} cy={R} r={6} fill={c.primary} />
    </Svg>
  );
});

export default function QiblaScreen() {
  const t = useT();
  const c = useTheme();
  const location = useSettings((s) => s.location);
  useSettings((s) => s.arabicNumerals);
  const { angle, heading, accuracy, trueNorth } = useCompass(useIsFocused());

  const bearing = useMemo(
    () => (location ? Qibla(new Coordinates(location.latitude, location.longitude)) : null),
    [location],
  );

  const diff = bearing !== null && heading !== null ? Math.round(angleDiff(heading, bearing)) : null;
  // Alignment depends on its previous value (3° to enter, 5° to leave), so it is kept as state.
  const [aligned, setAligned] = useState(false);
  const nowAligned = diff !== null && isAligned(aligned, diff);
  if (nowAligned !== aligned) setAligned(nowAligned);

  useEffect(() => {
    if (aligned) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [aligned]);

  // The angle keeps counting past 360, so the dial never spins the long way round.
  const { dialTurn, uprightTurn } = useMemo(
    () => ({
      dialTurn: angle.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '-360deg'] }),
      uprightTurn: angle.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] }),
    }),
    [angle],
  );

  if (!location || bearing === null) {
    return (
      <Screen>
        <T style={{ marginTop: 40, marginBottom: 16, textAlign: 'center' }}>{t('today.noLocation')}</T>
        <Button title={t('today.setLocation')} onPress={() => router.push('/location')} />
      </Screen>
    );
  }

  const km = Math.round(distanceKm(location, KAABA));
  const kaaba = onDial(bearing, R - 34);

  return (
    <Screen>
      <T size={22} weight="700" style={{ marginTop: 8 }}>
        {t('qibla.title')}
      </T>
      <T muted>{t('qibla.bearing', { deg: num(bearing.toFixed(1)) })}</T>
      <T muted size={14}>
        {t('qibla.distance', { km: num(km.toLocaleString('en-US')) })}
      </T>

      <View style={styles.compassWrap}>
        {/* Fixed pointer: the direction the phone is facing. */}
        <Ionicons name="caret-down" size={30} color={aligned ? c.success : c.accent} style={{ marginBottom: -6 }} />
        {/* direction: ltr keeps the absolute Kaaba marker from being mirrored in Arabic. */}
        <Animated.View style={{ direction: 'ltr', transform: [{ rotate: dialTurn }] }}>
          <Dial bearing={bearing} aligned={aligned} />
          {/* Kaaba marker, counter-rotated so it stays upright. */}
          <Animated.View
            pointerEvents="none"
            style={[styles.kaaba, { left: kaaba.x - 9, top: kaaba.y - 9, transform: [{ rotate: uprightTurn }] }]}
          >
            <View style={[styles.kaabaBox, { backgroundColor: '#111', borderColor: c.accent }]} />
          </Animated.View>
        </Animated.View>
      </View>

      <Card style={{ alignItems: 'center' }}>
        {diff === null ? (
          <T muted style={{ textAlign: 'center' }}>{t('qibla.noHeading')}</T>
        ) : aligned ? (
          <T weight="700" size={20} style={{ color: c.success }}>
            {t('qibla.aligned')}
          </T>
        ) : (
          <T weight="700" size={20}>
            {t(diff > 0 ? 'qibla.turnRight' : 'qibla.turnLeft', { deg: num(Math.abs(diff)) })}
          </T>
        )}
        {diff !== null && accuracy < 2 ? (
          <T size={14} style={{ color: c.warn, marginTop: 6, textAlign: 'center' }}>
            {t('qibla.calibrate')}
          </T>
        ) : null}
        {diff !== null && !trueNorth ? (
          <T size={14} style={{ color: c.warn, marginTop: 6, textAlign: 'center' }}>
            {t('qibla.magneticOnly')}
          </T>
        ) : null}
        <T muted size={13} style={{ marginTop: 6, textAlign: 'center' }}>
          {t('qibla.flatHint')}
        </T>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  compassWrap: { alignItems: 'center', marginVertical: 20 },
  kaaba: { position: 'absolute', width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  kaabaBox: { width: 14, height: 14, borderTopWidth: 3, borderRadius: 2 },
});
