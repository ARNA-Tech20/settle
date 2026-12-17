import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { CATEGORY_LABEL, byId, exerciseSeconds, minutesLabel, type Exercise, type Routine } from './exercises';
import { radius, serif, toneColor, usePalette } from './theme';
import { tap, useLocked } from './ui';

export const routineSeconds = (r: Routine) => r.exerciseIds.reduce((t, id) => t + (byId(id) ? exerciseSeconds(byId(id)!) : 0), 0);

/** Decorative contour lines, different per routine so cards feel hand-made. */
function Contours({ seed, color }: { seed: number; color: string }) {
  const lines = [0, 1, 2, 3].map((i) => {
    const y = 30 + i * 22 + (seed % 3) * 4;
    const a = 18 + ((seed * (i + 3)) % 20);
    return `M-10 ${y} C 50 ${y - a}, 110 ${y + a}, 230 ${y - 6}`;
  });
  return (
    <Svg width="100%" height="100%" viewBox="0 0 220 170" preserveAspectRatio="none" style={{ position: 'absolute' }}>
      {lines.map((d, i) => (
        <Path key={i} d={d} stroke={color} strokeOpacity={0.22} strokeWidth={1.4} fill="none" />
      ))}
      <Circle cx={180 - (seed % 4) * 12} cy={36} r={22} fill={color} fillOpacity={0.14} />
    </Svg>
  );
}

export function RoutineCard({ routine, wide }: { routine: Routine; wide?: boolean }) {
  const p = usePalette();
  const c = toneColor(p, routine.tone);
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
        width: wide ? undefined : 220,
        height: 170,
        borderRadius: radius.lg,
        backgroundColor: c,
        overflow: 'hidden',
        padding: 18,
        justifyContent: 'flex-end',
        marginRight: wide ? 0 : 12,
        opacity: pressed ? 0.9 : 1,
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
    >
      <Contours seed={seed} color={p.dark ? '#000' : '#fff'} />
      <Text style={{ color: p.onAccent, opacity: 0.85, fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' }}>
        {routine.when} · {minutesLabel(routineSeconds(routine))}
      </Text>
      <Text style={{ color: p.onAccent, fontFamily: serif, fontSize: 24, marginTop: 4 }}>{routine.title}</Text>
      {wide && <Text style={{ color: p.onAccent, opacity: 0.9, fontSize: 15, marginTop: 4 }}>{routine.blurb}</Text>}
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
        paddingVertical: 14,
        paddingHorizontal: 14,
        backgroundColor: p.card,
        borderRadius: radius.md,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: p.line,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: dot, opacity: 0.9, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
        <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: p.card, opacity: 0.85 }} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: p.ink, fontFamily: serif, fontSize: 18 }}>{exercise.title}</Text>
        <Text numberOfLines={1} style={{ color: p.soft, fontSize: 14, marginTop: 2 }}>
          {CATEGORY_LABEL[exercise.category]} · {minutesLabel(exerciseSeconds(exercise))} · {exercise.tagline}
        </Text>
      </View>
      {locked ? (
        <Text style={{ color: p.clay, fontWeight: '800', fontSize: 11, letterSpacing: 1, marginLeft: 8 }}>PRO</Text>
      ) : (
        <Text style={{ color: p.faint, fontSize: 22, marginLeft: 8 }}>›</Text>
      )}
    </Pressable>
  );
}
