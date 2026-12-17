import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { RoutineCard } from '../../src/cards';
import { ROUTINES, routineById } from '../../src/exercises';
import { streak, useStore } from '../../src/store';
import { radius, serif, usePalette } from '../../src/theme';
import { FadeIn } from '../../src/motion';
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            hitSlop={10}
            onPress={() => router.push('/settings')}
            style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingLeft: 8 }}
          >
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={p.soft} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <Circle cx={12} cy={12} r={3.2} />
              <Path d="M12 2.5v2.6M12 18.9v2.6M4.6 4.6l1.9 1.9M17.5 17.5l1.9 1.9M2.5 12h2.6M18.9 12h2.6M4.6 19.4l1.9-1.9M17.5 6.5l1.9-1.9" />
              <Circle cx={12} cy={12} r={6.6} />
            </Svg>
            <Text style={{ color: p.soft, fontSize: 15, fontWeight: '600', marginLeft: 6 }}>Settings</Text>
          </Pressable>
        </View>

        <FadeIn>
        <Text style={{ fontFamily: serif, fontSize: 36, lineHeight: 42, color: p.ink, marginTop: 10 }}>{greeting(hour)}.</Text>

        <Text style={{ color: p.soft, fontSize: 16, marginTop: 6 }}>
          {doneToday ? `Done for today${days > 1 ? ` · ${days}-day streak` : ''}` : days > 1 ? `${days}-day streak — keep it going` : 'A few slow minutes for your body.'}
        </Text>
        </FadeIn>

        {/* Check-in */}
        <FadeIn delay={90}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            tap('medium');
            router.push('/checkin');
          }}
          style={({ pressed }) => ({
            marginTop: 26,
            backgroundColor: p.dark ? p.card : p.ink,
            borderWidth: p.dark ? 1.5 : 0,
            borderColor: p.clay,
            borderRadius: radius.lg,
            padding: 22,
            flexDirection: 'row',
            alignItems: 'center',
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: p.dark ? p.ink : p.bg, fontFamily: serif, fontSize: 24, lineHeight: 30 }}>Where do you feel tense?</Text>
            <Text style={{ color: p.dark ? p.soft : p.bg, opacity: p.dark ? 1 : 0.8, fontSize: 15, marginTop: 6 }}>Tap your body, get a practice.</Text>
          </View>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: p.clay, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: p.onAccent }} />
          </View>
        </Pressable>
        </FadeIn>

        <FadeIn delay={180}>
        <Label style={{ marginTop: 34, marginBottom: 12 }}>Right now</Label>
        <RoutineCard routine={suggested} wide soft />
        </FadeIn>

        <FadeIn delay={270}>
        <Label style={{ marginTop: 34, marginBottom: 12 }}>More routines</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -24 }} contentContainerStyle={{ paddingHorizontal: 24 }}>
          {ROUTINES.filter((r) => r.id !== suggested.id).map((r) => (
            <RoutineCard key={r.id} routine={r} />
          ))}
        </ScrollView>
        </FadeIn>
      </ScrollView>
    </SafeAreaView>
  );
}
