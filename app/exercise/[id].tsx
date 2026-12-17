import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { AREA_LABEL, CATEGORY_LABEL, POSITION_LABEL, byId, exerciseSeconds, minutesLabel } from '../../src/exercises';
import { useStore } from '../../src/store';
import { radius, usePalette } from '../../src/theme';
import { Body, Button, Card, Label, Meta, Title, tap, useLocked } from '../../src/ui';

export default function ExerciseDetail() {
  const p = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { settings, toggleFavourite } = useStore();
  const locked = useLocked();
  const e = byId(id);
  if (!e) return <Body style={{ padding: 20 }}>Not found.</Body>;
  const saved = settings.favourites.includes(e.id);
  const isLocked = locked(e);
  const unique = e.steps.filter((s, i, arr) => arr.findIndex((x) => x.text.split('  ·  ')[0] === s.text.split('  ·  ')[0]) === i);

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: p.bg }}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={saved ? 'Remove from saved' : 'Save'}
              hitSlop={12}
              onPress={() => {
                tap();
                toggleFavourite(e.id);
              }}
            >
              <Svg width={24} height={24} viewBox="0 0 24 24" fill={saved ? p.clay : 'none'} stroke={saved ? p.clay : p.soft} strokeWidth={1.8}>
                <Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
              </Svg>
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }}>
        <Label>{CATEGORY_LABEL[e.category]}</Label>
        <Title size={34} style={{ marginTop: 6 }}>
          {e.title}
        </Title>
        <Body style={{ marginTop: 6, fontSize: 18 }}>{e.tagline}</Body>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 16 }}>
          <Meta>{minutesLabel(exerciseSeconds(e))}</Meta>
          <Meta color={p.sage}>{POSITION_LABEL[e.position]}</Meta>
          <Meta color={p.dusk}>{e.areas.map((a) => AREA_LABEL[a]).join(', ')}</Meta>
        </View>

        <Card style={{ marginTop: 22 }}>
          <Label style={{ marginBottom: 6 }}>Why it helps</Label>
          <Body style={{ color: p.ink }}>{e.why}</Body>
        </Card>

        {e.care && (
          <View style={{ marginTop: 12, padding: 16, borderRadius: radius.md, backgroundColor: p.paper, borderLeftWidth: 3, borderLeftColor: p.sun }}>
            <Body style={{ color: p.ink, fontSize: 15 }}>{e.care}</Body>
          </View>
        )}

        <Label style={{ marginTop: 26, marginBottom: 10 }}>What you'll do</Label>
        {unique.map((s, i) => (
          <View key={i} style={{ flexDirection: 'row', marginBottom: 12 }}>
            <Text style={{ width: 26, color: p.clay, fontWeight: '800', fontSize: 15 }}>{i + 1}</Text>
            <Body style={{ flex: 1, color: p.ink }}>{s.text.split('  ·  ')[0]}</Body>
          </View>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
        <Button
          title={isLocked ? 'Unlock with Settle Pro' : 'Begin'}
          onPress={() => (isLocked ? router.push('/pro') : router.push({ pathname: '/session', params: { ids: e.id, title: e.title } }))}
        />
      </View>
    </SafeAreaView>
  );
}
