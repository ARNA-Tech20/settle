import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { byId, type Area, type Step } from '../src/exercises';
import { CountTo, FadeIn, useReduceMotion } from '../src/motion';
import { CUE_WORD, Orb } from '../src/Orb';
import { useStore } from '../src/store';
import { radius, serif, usePalette } from '../src/theme';
import { Body, Button, Label, TensionScale, Title, tap } from '../src/ui';

type Flat = Step & { exerciseTitle: string; exerciseIndex: number };
type Phase = 'before' | 'play' | 'after' | 'done';

/** Calm finish: a sage disc with three soft rings spreading out, like a stone in still water. */
function Ripple({ color }: { color: string }) {
  const reduce = useReduceMotion();
  const rings = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const disc = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) return;
    Animated.timing(disc, { toValue: 1, duration: 700, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
    const loops = rings.map((r, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 900),
          Animated.timing(r, { toValue: 1, duration: 2700, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(r, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
        { iterations: 3 },
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [reduce, rings, disc]);
  return (
    <View style={{ width: 200, height: 200, alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
      {!reduce &&
        rings.map((r, i) => (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              width: 110,
              height: 110,
              borderRadius: 55,
              borderWidth: 2,
              borderColor: color,
              opacity: r.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.55, 0] }),
              transform: [{ scale: r.interpolate({ inputRange: [0, 1], outputRange: [1, 1.8] }) }],
            }}
          />
        ))}
      <Animated.View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: color, opacity: 0.9, transform: [{ scale: disc }] }} />
    </View>
  );
}

/** Waits until saved settings are loaded, so choices like "rate before" are respected. */
export default function SessionScreen() {
  const p = usePalette();
  const { ready } = useStore();
  if (!ready) return <View style={{ flex: 1, backgroundColor: p.bg }} />;
  return <Session />;
}

function Session() {
  // Keep the screen on during a session; never let a wake-lock hiccup break the session.
  useEffect(() => {
    activateKeepAwakeAsync('settle-session').catch(() => {});
    return () => {
      Promise.resolve()
        .then(() => deactivateKeepAwake('settle-session'))
        .catch(() => {});
    };
  }, []);
  const p = usePalette();
  const { addSession, settings } = useStore();
  const params = useLocalSearchParams<{ ids: string; title?: string; before?: string; areas?: string }>();

  const exercises = useMemo(() => (params.ids ?? '').split(',').map(byId).filter((e) => !!e), [params.ids]);
  const steps: Flat[] = useMemo(
    () => exercises.flatMap((e, i) => e!.steps.map((st) => ({ ...st, exerciseTitle: e!.title, exerciseIndex: i }))),
    [exercises],
  );
  const total = useMemo(() => steps.reduce((t, s) => t + s.seconds, 0), [steps]);
  const title = params.title || exercises[0]?.title || 'Practice';
  const areas = (params.areas ? params.areas.split(',') : []) as Area[];

  const [phase, setPhase] = useState<Phase>(params.before != null || !settings.rateBefore ? 'play' : 'before');
  const [before, setBefore] = useState<number | undefined>(params.before != null ? Number(params.before) : undefined);
  const [after, setAfter] = useState<number | undefined>();
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0); // seconds into the current step
  const [paused, setPaused] = useState(false);
  const [spent, setSpent] = useState(0);
  const last = useRef(Date.now());

  const step = steps[index];

  // Clock
  useEffect(() => {
    if (phase !== 'play' || paused) return;
    last.current = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      const dt = (now - last.current) / 1000;
      last.current = now;
      setSpent((s) => s + dt);
      setElapsed((e) => e + dt);
    }, 100);
    return () => clearInterval(t);
  }, [phase, paused]);

  // Advance
  useEffect(() => {
    if (phase !== 'play' || !step) return;
    if (elapsed >= step.seconds) {
      if (index + 1 >= steps.length) {
        if (settings.haptics) tap('success');
        setPhase('after');
      } else {
        if (settings.haptics) tap(steps[index + 1].exerciseIndex !== step.exerciseIndex ? 'medium' : 'light');
        setIndex(index + 1);
        setElapsed(0);
      }
    }
  }, [elapsed, step, index, steps, phase, settings.haptics]);

  const go = (to: number) => {
    const n = Math.max(0, Math.min(steps.length - 1, to));
    tap();
    setIndex(n);
    setElapsed(0);
  };

  const finish = () => {
    addSession({
      title,
      exerciseIds: exercises.map((e) => e!.id),
      seconds: Math.round(Math.min(spent, total) || total),
      before,
      after,
      areas: areas.length ? areas : undefined,
    });
    setPhase('done');
  };

  const leave = () => {
    if (phase !== 'play') return router.back();
    const end = () => router.back();
    const mins = Math.round(spent / 60);
    const saveAndEnd = () => {
      addSession({ title, exerciseIds: exercises.slice(0, step.exerciseIndex + 1).map((e) => e!.id), seconds: Math.round(spent), before, areas: areas.length ? areas : undefined });
      end();
    };
    if (Platform.OS === 'web') return spent >= 60 ? saveAndEnd() : end();
    setPaused(true);
    if (spent < 60) {
      Alert.alert('End this session?', 'Less than a minute so far, so nothing is saved.', [
        { text: 'Keep going', style: 'cancel', onPress: () => setPaused(false) },
        { text: 'End', style: 'destructive', onPress: end },
      ]);
      return;
    }
    Alert.alert('End early?', `You've practised for ${mins} minute${mins === 1 ? '' : 's'}. Save that to your journal?`, [
      { text: 'Keep going', style: 'cancel', onPress: () => setPaused(false) },
      { text: 'End without saving', style: 'destructive', onPress: end },
      { text: 'Save and end', onPress: saveAndEnd },
    ]);
  };

  const remaining = Math.max(0, total - (steps.slice(0, index).reduce((t, s) => t + s.seconds, 0) + elapsed));
  const mm = Math.floor(remaining / 60);
  const ss = Math.floor(remaining % 60);

  if (steps.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: p.bg, padding: 24, justifyContent: 'center' }}>
        <Body>That practice could not be found.</Body>
        <Button title="Close" onPress={() => router.back()} style={{ marginTop: 20 }} />
      </SafeAreaView>
    );
  }

  const Close = (
    <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={14} onPress={leave} style={{ padding: 4 }}>
      <Svg width={26} height={26} viewBox="0 0 24 24" stroke={p.soft} strokeWidth={2} strokeLinecap="round">
        <Path d="M6 6l12 12M18 6L6 18" />
      </Svg>
    </Pressable>
  );

  if (phase === 'before' || phase === 'after') {
    const isBefore = phase === 'before';
    const val = isBefore ? before : after;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 20, paddingTop: 8 }}>{isBefore ? Close : null}</View>
        <View style={{ flex: 1, padding: 24, justifyContent: 'center' }}>
          <Label>{isBefore ? title : 'Well done'}</Label>
          <Title size={32} style={{ marginTop: 8 }}>
            {isBefore ? 'How tense do you feel right now?' : 'And how tense do you feel now?'}
          </Title>
          <Body style={{ marginTop: 10, marginBottom: 34 }}>
            {isBefore ? 'A quick rating helps you see what works for you.' : before != null ? `You started at ${before}.` : 'Notice your body for a moment before you answer.'}
          </Body>
          <TensionScale value={val} onChange={isBefore ? setBefore : setAfter} />
        </View>
        <View style={{ padding: 24 }}>
          <Button title={isBefore ? 'Begin' : 'Save'} disabled={val == null} onPress={() => (isBefore ? setPhase('play') : finish())} />
          <Button title="Skip" kind="ghost" style={{ marginTop: 10, borderWidth: 0 }} onPress={() => (isBefore ? setPhase('play') : finish())} />
        </View>
      </SafeAreaView>
    );
  }

  if (phase === 'done') {
    const diff = before != null && after != null ? before - after : null;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
        <View style={{ flex: 1, padding: 28, justifyContent: 'center', alignItems: 'center' }}>
          <Ripple color={p.sage} />
          <FadeIn delay={250}>
          <Title size={34} style={{ textAlign: 'center' }}>
            You took {Math.max(1, Math.round(Math.min(spent, total) / 60))} minute{Math.round(Math.min(spent, total) / 60) > 1 ? 's' : ''} for yourself.
          </Title>
          </FadeIn>
          {diff != null && (
            <FadeIn delay={450} style={{ alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 22 }}>
                <Text style={{ fontFamily: serif, fontSize: 44, color: p.clay }}>{before}</Text>
                <Text style={{ fontSize: 24, color: p.faint, marginHorizontal: 12 }}>→</Text>
                <CountTo from={before!} to={after!} delay={800} duration={1300} style={{ fontFamily: serif, fontSize: 44, color: p.sage }} />
              </View>
              <Body style={{ textAlign: 'center', marginTop: 6, fontSize: 17 }}>
                {diff > 0 ? `Tension went from ${before} to ${after}.` : diff === 0 ? `Tension stayed at ${after}. Some days are like that.` : `Tension went from ${before} to ${after}. Try a different practice next time.`}
              </Body>
            </FadeIn>
          )}
        </View>
        <View style={{ padding: 24 }}>
          <Button title="Done" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const exProgress = `${step.exerciseIndex + 1} of ${exercises.length}`;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8 }}>
        <View style={{ flex: 1 }}>
          <Label>{exercises.length > 1 ? `${title} · ${exProgress}` : title}</Label>
          <Text style={{ color: p.ink, fontFamily: serif, fontSize: 20, marginTop: 4 }}>{step.exerciseTitle}</Text>
        </View>
        {Close}
      </View>

      {/* Overall progress */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 20, marginTop: 14 }}>
        {exercises.map((_, i) => (
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, marginRight: i < exercises.length - 1 ? 4 : 0, backgroundColor: i < step.exerciseIndex ? p.clay : i === step.exerciseIndex ? p.sun : p.line }} />
        ))}
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Orb cue={step.cue} seconds={step.seconds} stepKey={index} progress={elapsed / step.seconds} paused={paused} />
        <Text style={{ color: p.clay, fontWeight: '800', letterSpacing: 2, fontSize: 13, marginTop: 18, textTransform: 'uppercase' }}>
          {paused ? 'Paused' : CUE_WORD[step.cue]}
        </Text>
        <FadeIn key={index} rise={6} duration={420} style={{ alignItems: 'center' }}>
          <Text
            accessibilityLiveRegion="polite"
            style={{ color: p.ink, fontFamily: serif, fontSize: 24, lineHeight: 32, textAlign: 'center', paddingHorizontal: 30, marginTop: 10, minHeight: 64 }}
          >
            {step.text.split('  ·  ')[0]}
          </Text>
          {step.text.includes('  ·  ') && (
            <Text style={{ color: p.faint, fontSize: 14, fontWeight: '600', marginTop: 4 }}>Round {step.text.split('  ·  ')[1]}</Text>
          )}
        </FadeIn>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 36, paddingBottom: 24 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous step" hitSlop={12} onPress={() => go(index - 1)}>
          <Svg width={30} height={30} viewBox="0 0 24 24" fill={p.soft}>
            <Path d="M17 6v12l-9-6z" />
            <Rect x={5} y={6} width={2} height={12} rx={1} />
          </Svg>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={paused ? 'Resume' : 'Pause'}
          onPress={() => {
            tap('medium');
            setPaused(!paused);
          }}
          style={{ width: 76, height: 76, borderRadius: radius.pill, backgroundColor: p.ink, alignItems: 'center', justifyContent: 'center' }}
        >
          <Svg width={28} height={28} viewBox="0 0 24 24" fill={p.bg}>
            {paused ? <Path d="M7 5v14l12-7z" /> : (
              <>
                <Rect x={6} y={5} width={4} height={14} rx={1.5} />
                <Rect x={14} y={5} width={4} height={14} rx={1.5} />
              </>
            )}
          </Svg>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Next step" hitSlop={12} onPress={() => (index + 1 >= steps.length ? setPhase('after') : go(index + 1))}>
          <Svg width={30} height={30} viewBox="0 0 24 24" fill={p.soft}>
            <Path d="M7 6v12l9-6z" />
            <Rect x={17} y={6} width={2} height={12} rx={1} />
          </Svg>
        </Pressable>
      </View>
      <Text style={{ textAlign: 'center', color: p.faint, fontSize: 14, paddingBottom: 12, fontVariant: ['tabular-nums'] }}>
        {mm}:{String(ss).padStart(2, '0')} left
      </Text>
    </SafeAreaView>
  );
}
