import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExerciseRow } from '../../src/cards';
import { CATEGORY_LABEL, EXERCISES, type Category } from '../../src/exercises';
import { useStore } from '../../src/store';
import { serif, usePalette } from '../../src/theme';
import { tap } from '../../src/ui';

type Filter = 'all' | 'saved' | Category;
const FILTERS: Filter[] = ['all', 'calm', 'release', 'ground', 'energize', 'sleep', 'saved'];
const name = (f: Filter) => (f === 'all' ? 'All' : f === 'saved' ? 'Saved' : CATEGORY_LABEL[f]);

export default function Library() {
  const p = usePalette();
  const { settings } = useStore();
  const [filter, setFilter] = useState<Filter>('all');

  const list = EXERCISES.filter((e) =>
    filter === 'all' ? true : filter === 'saved' ? settings.favourites.includes(e.id) : e.category === filter,
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={{ paddingHorizontal: 24, paddingTop: 30 }}>
        <Text style={{ fontFamily: serif, fontSize: 38, color: p.ink }}>Library</Text>
      </View>

      {/* Text tabs, underlined when active */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0, height: 46, marginTop: 14 }} contentContainerStyle={{ paddingHorizontal: 24, alignItems: 'center' }}>
        {FILTERS.map((f) => {
          const on = filter === f;
          return (
            <Pressable
              key={f}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => {
                tap();
                setFilter(f);
              }}
              style={{ marginRight: 22, paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: on ? p.clay : 'transparent' }}
            >
              <Text style={{ color: on ? p.ink : p.faint, fontSize: 16, fontWeight: on ? '700' : '500' }}>{name(f)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 6, paddingBottom: 40 }}>
        {list.map((e, i) => (
          <ExerciseRow key={e.id} exercise={e} last={i === list.length - 1} />
        ))}
        {list.length === 0 && (
          <Text style={{ color: p.soft, fontSize: 16, textAlign: 'center', marginTop: 40 }}>
            {filter === 'saved' ? 'Tap the heart on any practice to save it here.' : 'Nothing here yet.'}
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
