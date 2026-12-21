import Ionicons from '@expo/vector-icons/Ionicons';
import { useIsFocused } from 'expo-router';
import { Coordinates, Qibla } from 'adhan';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { Card, Screen, T } from '../../components/ui';
import { useT } from '../../hooks';
import { num } from '../../lib/format';
import { distanceKm, KAABA } from '../../lib/location';
import { useSettings } from '../../store/settings';
import { useTheme } from '../../theme';

const SIZE = 290;
const R = SIZE / 2;
const ALIGN_TOLERANCE = 3;

/** Signed smallest angle from a to b, in (-180, 180]. */
const angleDiff = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

export default function QiblaScreen() {
  const t = useT();
  const c = useTheme();
  const location = useSettings((s) => s.location);
  useSettings((s) => s.arabicNumerals);
  const focused = useIsFocused();
  const [heading, setHeading] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState(3);
  const wasAligned = useRef(false);

  const bearing = useMemo(
    () => (location ? Qibla(new Coordinates(location.latitude, location.longitude)) : null),
    [location],
  );

  useEffect(() => {
    if (!focused || Platform.OS === 'web') return;
    let sub: Location.LocationSubscription | null = null;
    let cancelled = false;
    (async () => {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted || cancelled) return;
      sub = await Location.watchHeadingAsync((h) => {
        setHeading(h.trueHeading >= 0 ? h.trueHeading : h.magHeading);
        setAccuracy(h.accuracy);
      });
      if (cancelled) sub.remove();
    })().catch(() => setHeading(null));
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, [focused]);

  const diff = bearing !== null && heading !== null ? angleDiff(heading, bearing) : null;
  const aligned = diff !== null && Math.abs(diff) <= ALIGN_TOLERANCE;

  useEffect(() => {
    if (aligned && !wasAligned.current) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    wasAligned.current = aligned;
  }, [aligned]);

  if (!location || bearing === null) {
    return (
      <Screen>
        <T style={{ marginTop: 40, textAlign: 'center' }}>{t('today.noLocation')}</T>
      </Screen>
    );
  }

  const km = Math.round(distanceKm(location, KAABA));
  const rotation = heading ?? 0;
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  const cardinal = [
    { deg: 0, label: 'N' },
    { deg: 90, label: 'E' },
    { deg: 180, label: 'S' },
    { deg: 270, label: 'W' },
  ];
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const kaabaX = R + (R - 34) * Math.cos(rad(bearing));
  const kaabaY = R + (R - 34) * Math.sin(rad(bearing));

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
        <View style={{ direction: 'ltr', transform: [{ rotate: `${-rotation}deg` }] }}>
          <Svg width={SIZE} height={SIZE}>
            <Circle cx={R} cy={R} r={R - 2} fill={c.card} stroke={aligned ? c.success : c.border} strokeWidth={3} />
            {ticks.map((d) => {
              const major = d % 30 === 0;
              const inner = R - (major ? 18 : 10);
              return (
                <Line
                  key={d}
                  x1={R + inner * Math.cos(rad(d))}
                  y1={R + inner * Math.sin(rad(d))}
                  x2={R + (R - 4) * Math.cos(rad(d))}
                  y2={R + (R - 4) * Math.sin(rad(d))}
                  stroke={major ? c.text : c.muted}
                  strokeWidth={major ? 2 : 1}
                />
              );
            })}
            {cardinal.map(({ deg, label }) => (
              <SvgText
                key={label}
                x={R + (R - 36) * Math.cos(rad(deg))}
                y={R + (R - 36) * Math.sin(rad(deg)) + 6}
                fontSize={18}
                fontWeight="bold"
                fill={label === 'N' ? c.danger : c.text}
                textAnchor="middle"
              >
                {label}
              </SvgText>
            ))}
            <G>
              <Line x1={R} y1={R} x2={kaabaX} y2={kaabaY} stroke={c.primary} strokeWidth={4} strokeLinecap="round" />
              <Circle cx={kaabaX} cy={kaabaY} r={16} fill={c.primary} />
              <Circle cx={R} cy={R} r={6} fill={c.primary} />
            </G>
          </Svg>
          {/* Kaaba marker, counter-rotated so it stays upright. */}
          <View
            pointerEvents="none"
            style={[styles.kaaba, { left: kaabaX - 9, top: kaabaY - 9, transform: [{ rotate: `${rotation}deg` }] }]}
          >
            <View style={[styles.kaabaBox, { backgroundColor: '#111', borderColor: c.accent }]} />
          </View>
        </View>
      </View>

      <Card style={{ alignItems: 'center' }}>
        {heading === null ? (
          <T muted style={{ textAlign: 'center' }}>{t('qibla.noHeading')}</T>
        ) : aligned ? (
          <T weight="700" size={18} style={{ color: c.success }}>
            {t('qibla.aligned')}
          </T>
        ) : (
          <T weight="700" size={18}>
            {t(diff! > 0 ? 'qibla.turnRight' : 'qibla.turnLeft', { deg: num(Math.round(Math.abs(diff!))) })}
          </T>
        )}
        {heading !== null && accuracy < 2 ? (
          <T size={13} style={{ color: c.warn, marginTop: 6, textAlign: 'center' }}>
            {t('qibla.calibrate')}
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
