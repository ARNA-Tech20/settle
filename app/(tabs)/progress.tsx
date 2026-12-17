import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import { CountTo, FadeIn, ease, useReduceMotion } from '../../src/motion';
import { SafeAreaView } from 'react-native-safe-area-context';
import { averageShift, lastSevenDays, streak, totalMinutes, useStore } from '../../src/store';
import { radius, serif, usePalette } from '../../src/theme';
import { Body, Card, Label, Title } from '../../src/ui';

function Stat({ value, label }: { value: string; label: string }) {
  const p = usePalette();
  return (
    <View style={{ flex: 1, backgroundColor: p.card, borderRadius: radius.md, padding: 16, borderWidth: 1, borderColor: p.line, marginHorizontal: 4 }}>
      <Text style={{ fontFamily: serif, fontSize: 30, color: p.ink }}>{value}</Text>
      <Text style={{ color: p.soft, fontSize: 13, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

/** A bar that grows up from the baseline. */
function GrowBar({ height, color, delay }: { height: number; color: string; delay: number }) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) return v.setValue(1);
    const a = Animated.timing(v, { toValue: 1, duration: 700, delay, easing: ease, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [reduce, v, delay]);
  return (
    <Animated.View
      style={{ width: 14, height, borderRadius: 7, backgroundColor: color, transformOrigin: 'bottom', transform: [{ scaleY: v }] }}
    />
  );
}

export default function Journal() {
  const p = usePalette();
  const { sessions } = useStore();
  const week = lastSevenDays(sessions);
  const maxMin = Math.max(5, ...week.map((d) => d.minutes));
  const shift = averageShift(sessions);
  // Replay the entrance each time the Journal tab is opened.
  const [visit, setVisit] = useState(0);
  useFocusEffect(useCallback(() => setVisit((n) => n + 1), []));

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView key={visit} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 }}>
        <Title size={34}>Journal</Title>

        <FadeIn>
        <View style={{ flexDirection: 'row', marginTop: 18, marginHorizontal: -4 }}>
          <Stat value={String(streak(sessions))} label="day streak" />
          <Stat value={String(sessions.length)} label="sessions" />
          <Stat value={String(totalMinutes(sessions))} label="minutes" />
        </View>
        </FadeIn>

        <Label style={{ marginTop: 28, marginBottom: 12 }}>This week</Label>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, justifyContent: 'space-between' }}>
            {week.map((d, i) => (
              <View key={i} style={{ alignItems: 'center', flex: 1 }}>
                <GrowBar height={Math.max(6, (d.minutes / maxMin) * 90)} color={d.minutes > 0 ? (d.today ? p.clay : p.sage) : p.line} delay={150 + i * 70} />
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', marginTop: 8 }}>
            {week.map((d, i) => (
              <Text key={i} style={{ flex: 1, textAlign: 'center', color: d.today ? p.clay : p.faint, fontWeight: '700', fontSize: 12 }}>
                {d.label}
              </Text>
            ))}
          </View>
        </Card>

        <Label style={{ marginTop: 28, marginBottom: 12 }}>Before and after</Label>
        <Card>
          {shift ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <Text style={{ fontFamily: serif, fontSize: 40, color: p.clay }}>{shift.before.toFixed(1)}</Text>
                <Text style={{ fontSize: 22, color: p.faint, marginHorizontal: 10 }}>→</Text>
                <CountTo from={shift.before} to={shift.after} decimals={1} delay={600} duration={1400} style={{ fontFamily: serif, fontSize: 40, color: p.sage }} />
              </View>
              <Body style={{ marginTop: 6 }}>
                Average tension before and after · {shift.count} session{shift.count === 1 ? '' : 's'}
              </Body>
            </>
          ) : (
            <Body>Rate how tense you feel before and after a session, and your average change shows up here.</Body>
          )}
        </Card>

        <Label style={{ marginTop: 28, marginBottom: 12 }}>Recent</Label>
        {sessions.length === 0 && <Body>Your finished sessions will appear here.</Body>}
        {sessions.slice(0, 20).map((s) => (
          <View key={s.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: p.line }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: p.ink, fontSize: 16, fontFamily: serif }}>{s.title}</Text>
              <Text style={{ color: p.faint, fontSize: 13, marginTop: 2 }}>
                {new Date(s.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ·{' '}
                {new Date(s.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} · {Math.max(1, Math.round(s.seconds / 60))} min
              </Text>
            </View>
            {s.before != null && s.after != null && (
              <Text style={{ color: p.soft, fontSize: 15, fontWeight: '600' }}>
                {s.before} → {s.after}
              </Text>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
