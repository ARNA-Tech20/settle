import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { RoutineCard } from '../../src/cards';
import { ROUTINES, routineById } from '../../src/exercises';
import { streak, useStore } from '../../src/store';
import { radius, serif, usePalette } from '../../src/theme';
import { Label, tap } from '../../src/ui';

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
  const now = new Date();
  const hour = now.getHours();
  const suggested = routineById(suggestedRoutineId(hour))!;
  const days = streak(sessions);
  const doneToday = sessions.some((s) => new Date(s.at).toDateString() === now.toDateString());

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Settings" hitSlop={12} onPress={() => router.push('/settings')}>
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={p.faint} strokeWidth={1.8} strokeLinecap="round">
              <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <Circle cx={16} cy={7} r={2} />
              <Circle cx={10} cy={17} r={2} />
            </Svg>
          </Pressable>
        </View>

        <Text style={{ fontFamily: serif, fontSize: 36, lineHeight: 42, color: p.ink, marginTop: 10 }}>{greeting(hour)}.</Text>

        <Text style={{ color: p.soft, fontSize: 16, marginTop: 6 }}>
          {doneToday ? `Done for today${days > 1 ? ` · ${days}-day streak` : ''}` : days > 1 ? `${days}-day streak — keep it going` : 'A few slow minutes for your body.'}
        </Text>

        {/* Check-in */}
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            tap('medium');
            router.push('/checkin');
          }}
          style={({ pressed }) => ({
            marginTop: 26,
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
            <Text style={{ color: p.bg, opacity: 0.7, fontSize: 15, marginTop: 6 }}>Tap your body, get a practice.</Text>
          </View>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: p.clay, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: p.onAccent }} />
          </View>
        </Pressable>

        <Label style={{ marginTop: 34, marginBottom: 12 }}>Right now</Label>
        <RoutineCard routine={suggested} wide />

        <Label style={{ marginTop: 34, marginBottom: 12 }}>More routines</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -24 }} contentContainerStyle={{ paddingHorizontal: 24 }}>
          {ROUTINES.filter((r) => r.id !== suggested.id).map((r) => (
            <RoutineCard key={r.id} routine={r} />
          ))}
        </ScrollView>

      </ScrollView>
    </SafeAreaView>
  );
}
