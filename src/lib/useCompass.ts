import * as Location from 'expo-location';
import { DeviceMotion } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import { angleDiff, createHeadingFilter, normalizeDegrees } from './compass';

const SAMPLE_MS = 33;

/**
 * Smoothed compass heading from true north.
 *
 * Android: DeviceMotion's rotation vector (gyroscope + magnetometer), because
 * expo-location's Android heading is raw accelerometer + magnetometer and jumps
 * around. It points to magnetic north, so expo-location supplies the correction
 * to true north and the calibration level.
 * iOS, and phones without the needed sensors: expo-location's heading.
 */
export function useCompass(active: boolean) {
  /** Continuous heading in degrees, for driving a rotation without re-rendering. */
  const [angle] = useState(() => new Animated.Value(0));
  /** Heading rounded to a whole degree (0-359), or null before the first reading. */
  const [heading, setHeading] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState(3);
  /** False while only magnetic north is known. */
  const [trueNorth, setTrueNorth] = useState(true);

  useEffect(() => {
    if (!active || Platform.OS === 'web') return;
    let cancelled = false;
    const subs: { remove: () => void }[] = [];
    const keep = (sub: { remove: () => void }) => (cancelled ? sub.remove() : void subs.push(sub));

    const filter = createHeadingFilter();
    let first = true;
    const show = (degrees: number) => {
      if (cancelled) return;
      const value = filter(normalizeDegrees(degrees), Date.now());
      if (first) angle.setValue(value);
      else {
        Animated.timing(angle, {
          toValue: value,
          duration: SAMPLE_MS * 3,
          easing: Easing.linear,
          useNativeDriver: true,
        }).start();
      }
      first = false;
      setHeading(Math.round(normalizeDegrees(value)) % 360);
    };

    void (async () => {
      const useMotion = Platform.OS === 'android' && (await DeviceMotion.isAvailableAsync().catch(() => false));
      if (cancelled) return;

      let declination: number | null = null;
      if (useMotion) {
        DeviceMotion.setUpdateInterval(SAMPLE_MS);
        keep(
          DeviceMotion.addListener(({ rotation }) => {
            if (rotation) show((-rotation.alpha * 180) / Math.PI + (declination ?? 0));
          }),
        );
      }

      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;
      if (!granted) return setTrueNorth(false);
      keep(
        await Location.watchHeadingAsync((h) => {
          if (cancelled) return;
          setAccuracy(h.accuracy);
          const hasTrue = h.trueHeading >= 0;
          setTrueNorth(hasTrue || declination !== null);
          if (hasTrue) declination = angleDiff(h.magHeading, h.trueHeading);
          if (!useMotion) show(hasTrue ? h.trueHeading : h.magHeading);
        }),
      );
    })().catch(() => undefined);

    return () => {
      cancelled = true;
      subs.forEach((s) => s.remove());
    };
  }, [active, angle]);

  return { angle, heading, accuracy, trueNorth };
}
