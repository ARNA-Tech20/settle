import * as Haptics from 'expo-haptics';
import { useRef, type ReactNode } from 'react';
import { PanResponder, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { purchasesEnabled } from './purchases';
import { useStore } from './store';
import { radius, serif, usePalette } from './theme';
import type { Exercise } from './exercises';

export function tap(kind: 'light' | 'medium' | 'success' = 'light') {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/** True when this exercise needs Pro and the person doesn't have it. */
export function useLocked() {
  const { isPro } = useStore();
  return (e: Exercise) => e.pro && purchasesEnabled && !isPro;
}

type TxtProps = { children: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number };

export function Title({ children, style, size = 30 }: TxtProps & { size?: number }) {
  const p = usePalette();
  return <Text style={[{ fontFamily: serif, fontSize: size, lineHeight: size * 1.18, color: p.ink, letterSpacing: -0.3 }, style]}>{children}</Text>;
}

export function Body({ children, style, numberOfLines }: TxtProps) {
  const p = usePalette();
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontSize: 16, lineHeight: 23, color: p.soft }, style]}>
      {children}
    </Text>
  );
}

export function Label({ children, style }: TxtProps) {
  const p = usePalette();
  return <Text style={[{ fontSize: 12, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase', color: p.faint }, style]}>{children}</Text>;
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  style,
  disabled,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost' | 'quiet';
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const p = usePalette();
  const bg = kind === 'primary' ? p.clay : kind === 'ghost' ? 'transparent' : p.paper;
  const fg = kind === 'primary' ? p.onAccent : kind === 'ghost' ? p.clay : p.ink;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: radius.pill,
          paddingVertical: 16,
          paddingHorizontal: 24,
          alignItems: 'center',
          borderWidth: kind === 'ghost' ? 1.5 : 0,
          borderColor: p.clay,
          opacity: disabled ? 0.45 : pressed ? 0.82 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      <Text style={{ color: fg, fontSize: 17, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const p = usePalette();
  const base: ViewStyle = { backgroundColor: p.card, borderRadius: radius.md, padding: 18, borderWidth: StyleSheet.hairlineWidth, borderColor: p.line };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [base, { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] }, style]}
    >
      {children}
    </Pressable>
  );
}

export function Chip({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  const p = usePalette();
  const c = color ?? p.clay;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={{
        paddingVertical: 9,
        paddingHorizontal: 15,
        borderRadius: radius.pill,
        backgroundColor: active ? c : p.paper,
        borderWidth: 1,
        borderColor: active ? c : p.line,
        marginRight: 8,
        marginBottom: 8,
      }}
    >
      <Text style={{ color: active ? p.onAccent : p.ink, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function Meta({ children, color }: { children: ReactNode; color?: string }) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color ?? p.clay, marginRight: 6 }} />
      <Text style={{ color: p.soft, fontSize: 13, fontWeight: '600' }}>{children}</Text>
    </View>
  );
}

const WORDS = ['At ease', 'Barely', 'Barely', 'Mild', 'Mild', 'Moderate', 'Moderate', 'Tense', 'Tense', 'Very tense', 'Very tense'];

/**
 * 0–10 tension slider. The whole 56 pt-high track is the touch target:
 * tap anywhere or drag along it. VoiceOver can swipe up/down to adjust.
 */
export function TensionScale({ value, onChange }: { value: number | undefined; onChange: (v: number) => void }) {
  const p = usePalette();
  const width = useRef(1);
  const last = useRef<number | undefined>(value);
  last.current = value;
  const change = useRef(onChange);
  change.current = onChange;

  const setFromX = (x: number) => {
    const v = Math.max(0, Math.min(10, Math.round((x / width.current) * 10)));
    if (v !== last.current) {
      tap();
      last.current = v;
      change.current(v);
    }
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => setFromX(e.nativeEvent.locationX),
      onPanResponderMove: (e) => setFromX(e.nativeEvent.locationX),
    }),
  ).current;

  const pct = value == null ? 0 : value / 10;
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', marginBottom: 14 }}>
        <Text style={{ fontFamily: serif, fontSize: 44, color: value == null ? p.line : p.ink, fontVariant: ['tabular-nums'] }}>{value ?? '–'}</Text>
        <Text style={{ color: p.soft, fontSize: 17, marginLeft: 10 }}>{value == null ? 'Slide or tap' : WORDS[value]}</Text>
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Tension from 0, at ease, to 10, very tense"
        accessibilityValue={{ min: 0, max: 10, now: value ?? 0 }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => {
          const cur = value ?? 0;
          onChange(e.nativeEvent.actionName === 'increment' ? Math.min(10, cur + 1) : Math.max(0, cur - 1));
        }}
        onLayout={(e) => (width.current = Math.max(1, e.nativeEvent.layout.width))}
        style={{ height: 56, justifyContent: 'center' }}
        {...pan.panHandlers}
      >
        <View pointerEvents="none" style={{ height: 10, borderRadius: 5, backgroundColor: p.line, overflow: 'hidden' }}>
          <View style={{ width: `${pct * 100}%`, height: 10, backgroundColor: p.clay }} />
        </View>
        {value != null && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: `${pct * 100}%`,
              marginLeft: -16,
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: p.card,
              borderWidth: 3,
              borderColor: p.clay,
            }}
          />
        )}
      </View>
      <View pointerEvents="none" style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        <Text style={{ color: p.faint, fontSize: 13 }}>0 · At ease</Text>
        <Text style={{ color: p.faint, fontSize: 13 }}>Very tense · 10</Text>
      </View>
    </View>
  );
}
