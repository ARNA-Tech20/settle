import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { ExerciseRow, RoutineCard } from '../../src/cards';
import { EXERCISES, ROUTINES, exerciseSeconds, routineById } from '../../src/exercises';
import { streak, useStore } from '../../src/store';
import { radius, serif, usePalette } from '../../src/theme';
import { Label, tap, useLocked } from '../../src/ui';

function suggestedRoutineId(hour: number) {
  if (hour < 11) return 'morning-wake';
  if (hour < 17) return 'desk-release';
  if (hour < 21) return 'stress-reset';
  return 'wind-down';
}

function greeting(hour: number) {
  if (hour < 5) return 'Still awake?';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Today() {
  const p = usePalette();
  const { sessions } = useStore();
  const locked = useLocked();
  const now = new Date();
  const hour = now.getHours();
  const suggested = routineById(suggestedRoutineId(hour))!;
  const days = streak(sessions);
  const doneToday = sessions.some((s) => new Date(s.at).toDateString() === now.toDateString());
  const quick = EXERCISES.filter((e) => exerciseSeconds(e) <= 90 && !locked(e)).slice(0, 3);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Label>{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Label>
          <Pressable accessibilityRole="button" accessibilityLabel="Settings" hitSlop={12} onPress={() => router.push('/settings')}>
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={p.soft} strokeWidth={1.8} strokeLinecap="round">
              <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <Circle cx={16} cy={7} r={2} />
              <Circle cx={10} cy={17} r={2} />
            </Svg>
          </Pressable>
        </View>

        <Text style={{ fontFamily: serif, fontSize: 36, lineHeight: 42, color: p.ink, marginTop: 10 }}>{greeting(hour)}.</Text>

        {days > 0 && (
          <Text style={{ color: p.soft, fontSize: 15, marginTop: 6 }}>
            {doneToday ? `You've settled today. ` : ''}
            {days} day{days === 1 ? '' : 's'} in a row.
          </Text>
        )}

        {/* Check-in */}
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            tap('medium');
            router.push('/checkin');
          }}
          style={({ pressed }) => ({
            marginTop: 22,
            backgroundColor: p.ink,
            borderRadius: radius.lg,
            padding: 22,
            flexDirection: 'row',
            alignItems: 'center',
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: p.bg, fontFamily: serif, fontSize: 24, lineHeight: 30 }}>Where do you feel tension?</Text>
            <Text style={{ color: p.bg, opacity: 0.7, fontSize: 15, marginTop: 6 }}>Tap your body and get a short practice for it.</Text>
          </View>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: p.clay, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: p.onAccent }} />
          </View>
        </Pressable>

        <Label style={{ marginTop: 30, marginBottom: 12 }}>Right now</Label>
        <RoutineCard routine={suggested} wide />

        <Label style={{ marginTop: 30, marginBottom: 12 }}>Routines</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }}>
          {ROUTINES.filter((r) => r.id !== suggested.id).map((r) => (
            <RoutineCard key={r.id} routine={r} />
          ))}
        </ScrollView>

        <Label style={{ marginTop: 30, marginBottom: 12 }}>One-minute resets</Label>
        {quick.map((e) => (
          <ExerciseRow key={e.id} exercise={e} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
