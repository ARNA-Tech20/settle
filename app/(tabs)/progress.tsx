import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AREA_LABEL } from '../../src/exercises';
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

export default function Journal() {
  const p = usePalette();
  const { sessions } = useStore();
  const week = lastSevenDays(sessions);
  const maxMin = Math.max(5, ...week.map((d) => d.minutes));
  const shift = averageShift(sessions);
  const areaCounts = new Map<string, number>();
  sessions.forEach((s) => s.areas?.forEach((a) => areaCounts.set(a, (areaCounts.get(a) ?? 0) + 1)));
  const topAreas = [...areaCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Title size={34}>Journal</Title>
        <Body style={{ marginTop: 4 }}>What your practice looks like over time.</Body>

        <View style={{ flexDirection: 'row', marginTop: 18, marginHorizontal: -4 }}>
          <Stat value={String(streak(sessions))} label="day streak" />
          <Stat value={String(sessions.length)} label="sessions" />
          <Stat value={String(totalMinutes(sessions))} label="minutes" />
        </View>

        <Label style={{ marginTop: 28, marginBottom: 12 }}>This week</Label>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, justifyContent: 'space-between' }}>
            {week.map((d, i) => (
              <View key={i} style={{ alignItems: 'center', flex: 1 }}>
                <Text style={{ color: p.faint, fontSize: 11, marginBottom: 4 }}>{d.minutes > 0 ? d.minutes : ''}</Text>
                <View
                  style={{
                    width: 22,
                    height: Math.max(6, (d.minutes / maxMin) * 90),
                    borderRadius: 11,
                    backgroundColor: d.minutes > 0 ? (d.today ? p.clay : p.sage) : p.line,
                  }}
                />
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
                <Text style={{ fontFamily: serif, fontSize: 40, color: p.sage }}>{shift.after.toFixed(1)}</Text>
              </View>
              <Body style={{ marginTop: 6 }}>
                Your average tension before and after, across {shift.count} rated session{shift.count === 1 ? '' : 's'}.
              </Body>
            </>
          ) : (
            <Body>Rate how tense you feel before and after a session, and your average change shows up here.</Body>
          )}
        </Card>

        {topAreas.length > 0 && (
          <>
            <Label style={{ marginTop: 28, marginBottom: 12 }}>Where you hold tension</Label>
            <Card>
              {topAreas.map(([a, n]) => (
                <View key={a} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                  <Text style={{ color: p.ink, fontSize: 16 }}>{AREA_LABEL[a as keyof typeof AREA_LABEL]}</Text>
                  <Text style={{ color: p.soft, fontSize: 16 }}>{n}×</Text>
                </View>
              ))}
            </Card>
          </>
        )}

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
