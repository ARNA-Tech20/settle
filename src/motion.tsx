import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Text, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

// Settle's motion is slow and soft. Everything here turns itself off
// when "Reduce Motion" is on in the iPhone's Accessibility settings.

let reduceNow = false;
const listeners = new Set<(v: boolean) => void>();
AccessibilityInfo.isReduceMotionEnabled()
  .then((v) => {
    reduceNow = !!v;
    listeners.forEach((l) => l(reduceNow));
  })
  .catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v: boolean) => {
  reduceNow = !!v;
  listeners.forEach((l) => l(reduceNow));
});

export function useReduceMotion() {
  const [r, setR] = useState(reduceNow);
  useEffect(() => {
    listeners.add(setR);
    setR(reduceNow);
    return () => {
      listeners.delete(setR);
    };
  }, []);
  return r;
}

export const ease = Easing.bezier(0.22, 1, 0.36, 1); // gentle "settle" curve

/** Fades in and rises a few points. `delay` lets lists arrive one by one. */
export function FadeIn({ children, delay = 0, rise = 12, duration = 520, style }: { children: ReactNode; delay?: number; rise?: number; duration?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) {
      v.setValue(1);
      return;
    }
    const a = Animated.timing(v, { toValue: 1, duration, delay, easing: ease, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [reduce, v, delay, duration]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** A value that drifts between 0 and 1 forever (for waves and glows). Stays at `rest` with Reduce Motion. */
export function useBreath(periodMs: number, rest = 0.5) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(rest)).current;
  useEffect(() => {
    if (reduce) {
      v.setValue(rest);
      return;
    }
    v.setValue(0);
    const half = periodMs / 2;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, v, periodMs, rest]);
  return v;
}

/** Counts a number from `from` to `to` (one decimal or whole numbers). */
export function CountTo({ from, to, duration = 1200, delay = 300, decimals = 0, style }: { from: number; to: number; duration?: number; delay?: number; decimals?: number; style?: StyleProp<TextStyle> }) {
  const reduce = useReduceMotion();
  const [shown, setShown] = useState(reduce ? to : from);
  useEffect(() => {
    if (reduce || from === to) {
      setShown(to);
      return;
    }
    const v = new Animated.Value(from);
    const id = v.addListener(({ value }) => setShown(value));
    const a = Animated.timing(v, { toValue: to, duration, delay, easing: ease, useNativeDriver: false });
    a.start();
    return () => {
      a.stop();
      v.removeListener(id);
    };
  }, [from, to, duration, delay, reduce]);
  return <Text style={style}>{decimals ? shown.toFixed(decimals) : Math.round(shown)}</Text>;
}
