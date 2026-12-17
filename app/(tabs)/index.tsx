import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { RoutineRow } from '../../src/cards';
import { ROUTINES } from '../../src/exercises';
import { streak, useStore } from '../../src/store';
import { radius, serif, usePalette } from '../../src/theme';
import { Label, tap } from '../../src/ui';

function greeting(hour: number) {
  if (hour < 5) return 'Still awake?';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Today() {
  const p = usePalette();
  const { sessions } = useStore();
  const days = streak(sessions);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Settings" hitSlop={14} onPress={() => router.push('/settings')}>
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={p.faint} strokeWidth={1.8} strokeLinecap="round">
              <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <Circle cx={16} cy={7} r={2} />
              <Circle cx={10} cy={17} r={2} />
            </Svg>
          </Pressable>
        </View>

        <Text style={{ fontFamily: serif, fontSize: 38, lineHeight: 44, color: p.ink, marginTop: 18 }}>{greeting(new Date().getHours())}.</Text>
        <Text style={{ color: p.soft, fontSize: 17, marginTop: 8 }}>
          {days > 1 ? `${days} days in a row. ` : ''}How does your body feel?
        </Text>

        {/* The one main action */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Check in with your body"
          onPress={() => {
            tap('medium');
            router.push('/checkin');
          }}
          style={({ pressed }) => ({
            marginTop: 36,
            height: 230,
            borderRadius: radius.lg,
            backgroundColor: p.clay,
            overflow: 'hidden',
            padding: 24,
            justifyContent: 'flex-end',
            opacity: pressed ? 0.92 : 1,
            transform: [{ scale: pressed ? 0.99 : 1 }],
          })}
        >
          <Svg width={260} height={260} style={{ position: 'absolute', right: -60, top: -50 }}>
            <Circle cx={130} cy={130} r={120} fill={p.onAccent} opacity={0.08} />
            <Circle cx={130} cy={130} r={80} fill={p.onAccent} opacity={0.1} />
            <Circle cx={130} cy={130} r={40} fill={p.onAccent} opacity={0.14} />
          </Svg>
          <Text style={{ color: p.onAccent, fontFamily: serif, fontSize: 28 }}>Check in</Text>
          <Text style={{ color: p.onAccent, opacity: 0.85, fontSize: 16, marginTop: 6 }}>Show where you feel tense. Get a 5-minute practice.</Text>
        </Pressable>

        <Label style={{ marginTop: 40, marginBottom: 4 }}>Routines</Label>
        {ROUTINES.map((r, i) => (
          <RoutineRow key={r.id} routine={r} last={i === ROUTINES.length - 1} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
