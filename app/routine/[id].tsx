import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExerciseRow, RoutineCard, routineSeconds } from '../../src/cards';
import { byId, minutesLabel, routineById } from '../../src/exercises';
import { usePalette } from '../../src/theme';
import { Body, Button, Label, useLocked } from '../../src/ui';

export default function RoutineDetail() {
  const p = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const locked = useLocked();
  const r = routineById(id);
  if (!r) return <Body style={{ paddingHorizontal: 24 }}>Not found.</Body>;
  const items = r.exerciseIds.map(byId).filter((e) => !!e);
  const open = items.filter((e) => !locked(e!));
  const someLocked = open.length < items.length;

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 30 }}>
        <RoutineCard routine={r} wide />
        <Label style={{ marginTop: 26, marginBottom: 12 }}>
          {items.length} practices · {minutesLabel(routineSeconds(r))}
        </Label>
        {items.map((e) => (
          <ExerciseRow key={e!.id} exercise={e!} />
        ))}
        {someLocked && <Body style={{ marginTop: 8, fontSize: 14 }}>Practices marked Pro are skipped unless you have Settle Pro.</Body>}
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
        <Button
          title={open.length ? `Begin · ${open.length} practice${open.length > 1 ? 's' : ''}` : 'Unlock with Settle Pro'}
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
