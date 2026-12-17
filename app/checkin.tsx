import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BodyMap } from '../src/BodyMap';
import { ExerciseRow } from '../src/cards';
import { AREA_LABEL, exerciseSeconds, suggestFor, type Area } from '../src/exercises';
import { serif, usePalette } from '../src/theme';
import { Body, Button, TensionScale, useLocked } from '../src/ui';

type StepName = 'body' | 'tension' | 'plan';

export default function CheckIn() {
  const p = usePalette();
  const locked = useLocked();
  const [step, setStep] = useState<StepName>('body');
  const [areas, setAreas] = useState<Area[]>([]);
  const [tension, setTension] = useState<number | undefined>();

  const toggle = (a: Area) => setAreas((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  // Up to three practices, about five minutes.
  const picks = suggestFor(areas).filter((e) => !locked(e));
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

  const Heading = ({ n, title }: { n: number; title: string }) => (
    <>
      <Text style={{ color: p.faint, fontSize: 14, fontWeight: '600' }}>Step {n} of 3</Text>
      <Text style={{ fontFamily: serif, fontSize: 28, lineHeight: 34, color: p.ink, marginTop: 6 }}>{title}</Text>
    </>
  );

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20, flexGrow: 1 }}>
        {step === 'body' && (
          <>
            <Heading n={1} title="Where do you feel tense?" />
            <View style={{ marginTop: 22 }}>
              <BodyMap selected={areas} onToggle={toggle} />
            </View>
            <Body style={{ textAlign: 'center', marginTop: 8, color: areas.length ? p.ink : p.faint }}>
              {areas.length ? areas.map((a) => AREA_LABEL[a]).join(' · ') : 'Tap one or more places'}
            </Body>
          </>
        )}

        {step === 'tension' && (
          <>
            <Heading n={2} title="How tense do you feel overall?" />
            <View style={{ flex: 1, justifyContent: 'center' }}>
              <TensionScale value={tension} onChange={setTension} />
            </View>
          </>
        )}

        {step === 'plan' && (
          <>
            <Heading n={3} title="Your practice" />
            <Body style={{ marginTop: 8 }}>About {Math.max(1, Math.round(secs / 60))} minutes.</Body>
            <View style={{ marginTop: 18 }}>
              {flow.map((e, i) => (
                <ExerciseRow key={e.id} exercise={e} sub last={i === flow.length - 1} />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
        {step === 'body' && <Button title={areas.length ? 'Next' : 'Skip'} kind={areas.length ? 'primary' : 'quiet'} onPress={() => setStep('tension')} />}
        {step === 'tension' && <Button title={tension == null ? 'Skip' : 'Next'} kind={tension == null ? 'quiet' : 'primary'} onPress={() => setStep('plan')} />}
        {step === 'plan' && <Button title="Begin" onPress={start} disabled={flow.length === 0} />}
      </View>
    </SafeAreaView>
  );
}
