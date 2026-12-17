import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { byId, exerciseSeconds, minutesLabel, type Exercise, type Routine } from './exercises';
import { serif, toneColor, usePalette } from './theme';
import { tap, useLocked } from './ui';

export const routineSeconds = (r: Routine) => r.exerciseIds.reduce((t, id) => t + (byId(id) ? exerciseSeconds(byId(id)!) : 0), 0);

/** One quiet list row: title on the left, a small note on the right, hairline below. */
function Row({ title, sub, right, dot, onPress, last }: { title: string; sub?: string; right: string; dot?: string; onPress: () => void; last?: boolean }) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 17,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: p.line,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {dot && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot, marginRight: 14 }} />}
      <View style={{ flex: 1 }}>
        <Text style={{ color: p.ink, fontFamily: serif, fontSize: 19 }}>{title}</Text>
        {sub ? <Text style={{ color: p.faint, fontSize: 14, marginTop: 3 }}>{sub}</Text> : null}
      </View>
      <Text style={{ color: p.faint, fontSize: 14, marginLeft: 12 }}>{right}</Text>
    </Pressable>
  );
}

export function RoutineRow({ routine, last }: { routine: Routine; last?: boolean }) {
  const p = usePalette();
  return (
    <Row
      title={routine.title}
      sub={routine.when}
      right={minutesLabel(routineSeconds(routine))}
      dot={toneColor(p, routine.tone)}
      last={last}
      onPress={() => router.push({ pathname: '/routine/[id]', params: { id: routine.id } })}
    />
  );
}

export function ExerciseRow({ exercise, last, sub }: { exercise: Exercise; last?: boolean; sub?: boolean }) {
  const locked = useLocked()(exercise);
  return (
    <Row
      title={exercise.title}
      sub={sub ? exercise.tagline : undefined}
      right={locked ? 'Pro' : minutesLabel(exerciseSeconds(exercise))}
      last={last}
      onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
    />
  );
}
