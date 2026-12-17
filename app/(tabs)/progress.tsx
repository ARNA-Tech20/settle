import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { averageShift, lastSevenDays, streak, totalMinutes, useStore } from '../../src/store';
import { serif, usePalette } from '../../src/theme';
import { Label } from '../../src/ui';

export default function Journal() {
  const p = usePalette();
  const { sessions } = useStore();
  const week = lastSevenDays(sessions);
  const maxMin = Math.max(5, ...week.map((d) => d.minutes));
  const shift = averageShift(sessions);

  const Stat = ({ value, label }: { value: string | number; label: string }) => (
    <View style={{ flex: 1 }}>
      <Text style={{ fontFamily: serif, fontSize: 34, color: p.ink }}>{value}</Text>
      <Text style={{ color: p.faint, fontSize: 14 }}>{label}</Text>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 30, paddingBottom: 40 }}>
        <Text style={{ fontFamily: serif, fontSize: 38, color: p.ink }}>Journal</Text>

        <View style={{ flexDirection: 'row', marginTop: 24 }}>
          <Stat value={streak(sessions)} label="day streak" />
          <Stat value={sessions.length} label="sessions" />
          <Stat value={totalMinutes(sessions)} label="minutes" />
        </View>

        <Label style={{ marginTop: 40, marginBottom: 16 }}>This week</Label>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 100 }}>
          {week.map((d, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center' }}>
              <View
                style={{
                  width: 8,
                  height: Math.max(8, (d.minutes / maxMin) * 96),
                  borderRadius: 4,
                  backgroundColor: d.minutes > 0 ? (d.today ? p.clay : p.ink) : p.line,
                  opacity: d.minutes > 0 && !d.today ? 0.75 : 1,
                }}
              />
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          {week.map((d, i) => (
            <Text key={i} style={{ flex: 1, textAlign: 'center', color: d.today ? p.clay : p.faint, fontSize: 12, fontWeight: '600' }}>
              {d.label}
            </Text>
          ))}
        </View>

        <Label style={{ marginTop: 40, marginBottom: 10 }}>Tension, before → after</Label>
        {shift ? (
          <Text style={{ fontFamily: serif, fontSize: 40, color: p.ink }}>
            {shift.before.toFixed(1)} <Text style={{ color: p.faint }}>→</Text> <Text style={{ color: p.sage }}>{shift.after.toFixed(1)}</Text>
          </Text>
        ) : (
          <Text style={{ color: p.soft, fontSize: 16, lineHeight: 23 }}>Rate how you feel before and after a session to see your change here.</Text>
        )}

        <Label style={{ marginTop: 40, marginBottom: 4 }}>Recent</Label>
        {sessions.length === 0 && <Text style={{ color: p.soft, fontSize: 16, marginTop: 8 }}>Your sessions will appear here.</Text>}
        {sessions.slice(0, 15).map((s, i, arr) => (
          <View
            key={s.id}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: i === arr.length - 1 ? 0 : 1, borderBottomColor: p.line }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: p.ink, fontSize: 17, fontFamily: serif }}>{s.title}</Text>
              <Text style={{ color: p.faint, fontSize: 13, marginTop: 3 }}>
                {new Date(s.at).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </Text>
            </View>
            <Text style={{ color: p.faint, fontSize: 14 }}>
              {s.before != null && s.after != null ? `${s.before} → ${s.after}` : `${Math.max(1, Math.round(s.seconds / 60))} min`}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
