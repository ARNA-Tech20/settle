import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BodyMap } from '../src/BodyMap';
import { ExerciseRow } from '../src/cards';
import { AREA_LABEL, exerciseSeconds, suggestFor, type Area } from '../src/exercises';
import { usePalette } from '../src/theme';
import { Body, Button, Label, TensionScale, Title, useLocked } from '../src/ui';

export default function CheckIn() {
  const p = usePalette();
  const locked = useLocked();
  const [areas, setAreas] = useState<Area[]>([]);
  const [tension, setTension] = useState<number | undefined>();
  const [showResults, setShowResults] = useState(false);

  const toggle = (a: Area) => setAreas((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  const matches = suggestFor(areas);
  const freeMatches = matches.filter((e) => !locked(e));
  // If every match for these areas needs Pro, fall back to free calming practices so Begin always works.
  const picks = freeMatches.length ? freeMatches : suggestFor([]).filter((e) => !locked(e));
  const lockedMatches = matches.filter((e) => locked(e));
  // A short custom flow: up to three practices, about five minutes.
  const flow: typeof picks = [];
  let secs = 0;
  for (const e of picks) {
    if (flow.length >= 3) break;
    if (secs + exerciseSeconds(e) > 330 && flow.length > 0) continue;
    flow.push(e);
    secs += exerciseSeconds(e);
  }

  const start = () =>
    router.replace({
      pathname: '/session',
      params: { ids: flow.map((e) => e.id).join(','), title: 'Your check-in', areas: areas.join(','), ...(tension != null ? { before: String(tension) } : {}) },
    });

  if (showResults) {
    return (
      <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: p.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Title>Made for you</Title>
          <Body style={{ marginTop: 6 }}>
            {areas.length && !freeMatches.length
              ? `A calming start. The practices made for your ${areas.map((a) => AREA_LABEL[a].toLowerCase()).join(', ')} are in Settle Pro.`
              : areas.length
                ? `For your ${areas.map((a) => AREA_LABEL[a].toLowerCase()).join(', ')}.`
                : 'A short calming flow.'}{' '}
            About {Math.max(1, Math.round(secs / 60))} minutes.
          </Body>
          <View style={{ marginTop: 18 }}>
            {flow.map((e) => (
              <ExerciseRow key={e.id} exercise={e} />
            ))}
          </View>
          {picks.length + lockedMatches.length > flow.length && (
            <>
              <Label style={{ marginTop: 16, marginBottom: 10 }}>Also good for this</Label>
              {[...picks.filter((e) => !flow.includes(e)), ...lockedMatches]
                .slice(0, 4)
                .map((e) => (
                  <ExerciseRow key={e.id} exercise={e} />
                ))}
            </>
          )}
        </ScrollView>
        <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
          <Button title="Begin" onPress={start} disabled={flow.length === 0} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20 }}>
        <Title size={28} style={{ marginBottom: 18 }}>Where do you feel tense?</Title>
        <BodyMap selected={areas} onToggle={toggle} />
        <Body style={{ marginTop: 14, textAlign: 'center', color: p.ink, minHeight: 24 }}>
          {areas.length ? areas.map((a) => AREA_LABEL[a]).join(' · ') : 'Tap one or more places'}
        </Body>

        <Label style={{ marginTop: 30, marginBottom: 14 }}>How tense overall?</Label>
        <TensionScale value={tension} onChange={setTension} />
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
        <Button title="Show my practice" onPress={() => setShowResults(true)} />
      </View>
    </SafeAreaView>
  );
}
