import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExerciseRow } from '../../src/cards';
import { AREA_LABEL, CATEGORY_LABEL, EXERCISES, type Area, type Category } from '../../src/exercises';
import { useStore } from '../../src/store';
import { usePalette } from '../../src/theme';
import { Body, Chip, Label, Title } from '../../src/ui';

type Filter = 'all' | 'saved' | Category;
const FILTERS: Filter[] = ['all', 'saved', 'calm', 'release', 'ground', 'energize', 'sleep'];
const AREAS: Area[] = ['face', 'neck', 'shoulders', 'chest', 'upperBack', 'lowerBack', 'hips', 'legs'];

export default function Library() {
  const p = usePalette();
  const { settings } = useStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [area, setArea] = useState<Area | null>(null);

  const list = EXERCISES.filter((e) => {
    if (filter === 'saved' && !settings.favourites.includes(e.id)) return false;
    if (filter !== 'all' && filter !== 'saved' && e.category !== filter) return false;
    if (area && !e.areas.includes(area)) return false;
    return true;
  });

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Title size={34}>Library</Title>
        <Body style={{ marginTop: 4 }}>{EXERCISES.length} gentle practices. Slow is the point.</Body>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 18 }}>
          {FILTERS.map((f) => (
            <Chip key={f} label={f === 'all' ? 'All' : f === 'saved' ? 'Saved' : CATEGORY_LABEL[f]} active={filter === f} onPress={() => setFilter(f)} />
          ))}
        </View>

        <Label style={{ marginTop: 10, marginBottom: 8 }}>Body area</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }}>
          {AREAS.map((a) => (
            <Chip key={a} label={AREA_LABEL[a]} color={p.sage} active={area === a} onPress={() => setArea(area === a ? null : a)} />
          ))}
        </ScrollView>

        <View style={{ marginTop: 14 }}>
          {list.map((e) => (
            <ExerciseRow key={e.id} exercise={e} />
          ))}
          {list.length === 0 && (
            <Text style={{ color: p.soft, fontSize: 16, textAlign: 'center', marginTop: 30 }}>
              {filter === 'saved' ? 'Tap the heart on any practice to save it here.' : 'Nothing here yet — try another filter.'}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
