import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExerciseRow } from '../../src/cards';
import { CATEGORY_LABEL, EXERCISES, type Category } from '../../src/exercises';
import { useStore } from '../../src/store';
import { usePalette } from '../../src/theme';
import { FadeIn } from '../../src/motion';
import { Chip, Title } from '../../src/ui';

type Filter = 'all' | 'saved' | Category;
const FILTERS: Filter[] = ['all', 'calm', 'release', 'ground', 'energize', 'sleep', 'saved'];

export default function Library() {
  const p = usePalette();
  const { settings } = useStore();
  const [filter, setFilter] = useState<Filter>('all');

  const list = EXERCISES.filter((e) => {
    if (filter === 'saved' && !settings.favourites.includes(e.id)) return false;
    if (filter !== 'all' && filter !== 'saved' && e.category !== filter) return false;
    return true;
  });

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 }}>
        <Title size={34}>Library</Title>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -24, marginTop: 16 }} contentContainerStyle={{ paddingHorizontal: 24 }}>
          {FILTERS.map((f) => (
            <Chip key={f} label={f === 'all' ? 'All' : f === 'saved' ? 'Saved' : CATEGORY_LABEL[f]} active={filter === f} onPress={() => setFilter(f)} />
          ))}
        </ScrollView>

        <View style={{ marginTop: 10 }}>
          {list.map((e, i) => (
            <FadeIn key={`${filter}-${e.id}`} delay={Math.min(i, 8) * 45} rise={8} duration={420}>
              <ExerciseRow exercise={e} />
            </FadeIn>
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
