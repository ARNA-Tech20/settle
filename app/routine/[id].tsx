import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExerciseRow, routineSeconds } from '../../src/cards';
import { byId, minutesLabel, routineById } from '../../src/exercises';
import { serif, toneColor, usePalette } from '../../src/theme';
import { Body, Button, useLocked } from '../../src/ui';

export default function RoutineDetail() {
  const p = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const locked = useLocked();
  const r = routineById(id);
  if (!r) return <Body style={{ padding: 24 }}>Not found.</Body>;
  const items = r.exerciseIds.map(byId).filter((e) => !!e);
  const open = items.filter((e) => !locked(e!));

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 30 }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: toneColor(p, r.tone), marginTop: 6 }} />
        <Text style={{ fontFamily: serif, fontSize: 34, lineHeight: 40, color: p.ink, marginTop: 14 }}>{r.title}</Text>
        <Body style={{ marginTop: 8, fontSize: 17 }}>{r.blurb}</Body>
        <Text style={{ color: p.faint, fontSize: 14, marginTop: 10 }}>
          {items.length} practices · {minutesLabel(routineSeconds(r))}
        </Text>

        <View style={{ marginTop: 22 }}>
          {items.map((e, i) => (
            <ExerciseRow key={e!.id} exercise={e!} last={i === items.length - 1} />
          ))}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
        <Button
          title={open.length ? 'Begin' : 'Unlock with Settle Pro'}
          onPress={() =>
            open.length
              ? router.push({ pathname: '/session', params: { ids: open.map((e) => e!.id).join(','), title: r.title } })
              : router.push('/pro')
          }
        />
      </View>
    </SafeAreaView>
  );
}
