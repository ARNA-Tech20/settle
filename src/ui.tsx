import * as Haptics from 'expo-haptics';
import { type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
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

/** 0–10 tension scale as a row of tappable pebbles. */
export function TensionScale({ value, onChange }: { value: number | undefined; onChange: (v: number) => void }) {
  const p = usePalette();
  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {Array.from({ length: 11 }, (_, i) => {
          const on = value != null && i <= value;
          const sel = value === i;
          const mix = i / 10;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Tension ${i} out of 10`}
              accessibilityState={{ selected: sel }}
              onPress={() => {
                tap();
                onChange(i);
              }}
              hitSlop={4}
              style={{
                width: 26,
                height: sel ? 44 : 26 + i * 1.4,
                borderRadius: 13,
                justifyContent: 'center',
                alignItems: 'center',
                alignSelf: 'flex-end',
                backgroundColor: on ? (mix < 0.4 ? p.sage : mix < 0.7 ? p.sun : p.clay) : p.paper,
                borderWidth: 1,
                borderColor: on ? 'transparent' : p.line,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: on ? p.onAccent : p.faint }}>{i}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
        <Text style={{ color: p.faint, fontSize: 13 }}>At ease</Text>
        <Text style={{ color: p.faint, fontSize: 13 }}>Very tense</Text>
      </View>
    </View>
  );
}
