import { router } from 'expo-router';
import { Animated, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { CATEGORY_LABEL, byId, exerciseSeconds, minutesLabel, type Exercise, type Routine } from './exercises';
import { onTone, radius, serif, toneColor, usePalette } from './theme';
import { useBreath } from './motion';
import { tap, useLocked } from './ui';

export const routineSeconds = (r: Routine) => r.exerciseIds.reduce((t, id) => t + (byId(id) ? exerciseSeconds(byId(id)!) : 0), 0);

/** Decorative contour lines, different per routine so cards feel hand-made. */
function Contours({ seed, color }: { seed: number; color: string }) {
  const lines = [0, 1, 2, 3].map((i) => {
    const y = 30 + i * 22 + (seed % 3) * 4;
    const a = 18 + ((seed * (i + 3)) % 20);
    return `M-10 ${y} C 50 ${y - a}, 110 ${y + a}, 230 ${y - 6}`;
  });
  // The lines drift very slowly sideways, like water.
  const drift = useBreath(12000 + (seed % 5) * 1500);
  const x = drift.interpolate({ inputRange: [0, 1], outputRange: [-16, 16] });
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: -24, right: -24, transform: [{ translateX: x }] }}>
      <Svg width="100%" height="100%" viewBox="0 0 220 170" preserveAspectRatio="none">
        {lines.map((d, i) => (
          <Path key={i} d={d} stroke={color} strokeOpacity={0.14} strokeWidth={1.2} fill="none" />
        ))}
      </Svg>
    </Animated.View>
  );
}

export function RoutineCard({ routine, wide, soft }: { routine: Routine; wide?: boolean; soft?: boolean }) {
  const p = usePalette();
  const c = toneColor(p, routine.tone);
  const fg = soft ? p.ink : onTone(p, routine.tone);
  const fgSub = soft ? p.soft : fg;
  const seed = routine.id.length + routine.exerciseIds.length * 3;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${routine.title}, ${minutesLabel(routineSeconds(routine))}`}
      onPress={() => {
        tap();
        router.push({ pathname: '/routine/[id]', params: { id: routine.id } });
      }}
      style={({ pressed }) => ({
        width: wide ? undefined : 190,
        height: wide ? 150 : 140,
        borderRadius: radius.lg,
        backgroundColor: soft ? p.card : c,
        borderWidth: soft ? 1 : 0,
        borderColor: p.line,
        overflow: 'hidden',
        padding: 18,
        justifyContent: 'flex-end',
        marginRight: wide ? 0 : 12,
        opacity: pressed ? 0.9 : 1,
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
    >
      <Contours seed={seed} color={soft ? c : p.dark ? '#000' : '#fff'} />
      {soft && <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: c }} />}
      <Text style={{ color: fgSub, fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' }}>
        {routine.when} · {minutesLabel(routineSeconds(routine))}
      </Text>
      <Text style={{ color: fg, fontFamily: serif, fontSize: wide ? 26 : 21, marginTop: 4 }}>{routine.title}</Text>
      {wide && <Text numberOfLines={1} style={{ color: fgSub, fontSize: 15, marginTop: 4 }}>{routine.blurb}</Text>}
    </Pressable>
  );
}

export function ExerciseRow({ exercise, onPress }: { exercise: Exercise; onPress?: () => void }) {
  const p = usePalette();
  const locked = useLocked()(exercise);
  const dot = { calm: p.dusk, release: p.clay, ground: p.sage, energize: p.sun, sleep: p.dusk }[exercise.category];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        if (onPress) onPress();
        else router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } });
      }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 14,
        backgroundColor: p.card,
        borderRadius: radius.md,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: p.line,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: dot, marginRight: 14 }} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: p.ink, fontFamily: serif, fontSize: 18 }}>{exercise.title}</Text>
        <Text numberOfLines={1} style={{ color: p.faint, fontSize: 14, marginTop: 2 }}>
          {CATEGORY_LABEL[exercise.category]} · {minutesLabel(exerciseSeconds(exercise))}
        </Text>
      </View>
      {locked ? (
        <Text style={{ color: p.clay, fontWeight: '800', fontSize: 11, letterSpacing: 1, marginLeft: 8 }}>PRO</Text>
      ) : (
        <Text style={{ color: p.line, fontSize: 22, marginLeft: 8 }}>›</Text>
      )}
    </Pressable>
  );
}
