import { Tabs } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { usePalette } from '../../src/theme';

function Icon({ name, color }: { name: 'today' | 'library' | 'progress'; color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {name === 'today' && (
        <>
          <Circle cx={12} cy={12} r={8.5} />
          <Circle cx={12} cy={12} r={4} />
        </>
      )}
      {name === 'library' && (
        <>
          <Rect x={4} y={4} width={7} height={7} rx={3.5} />
          <Rect x={13} y={4} width={7} height={7} rx={2} />
          <Rect x={4} y={13} width={7} height={7} rx={2} />
          <Rect x={13} y={13} width={7} height={7} rx={3.5} />
        </>
      )}
      {name === 'progress' && <Path d="M4 18c3-1 4-8 8-8s4 5 8-3" />}
    </Svg>
  );
}

export default function TabsLayout() {
  const p = usePalette();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: p.clay,
        tabBarInactiveTintColor: p.faint,
        tabBarStyle: { backgroundColor: p.paper, borderTopColor: p.line },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
        sceneStyle: { backgroundColor: p.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ color }) => <Icon name="today" color={String(color)} /> }} />
      <Tabs.Screen name="library" options={{ title: 'Library', tabBarIcon: ({ color }) => <Icon name="library" color={String(color)} /> }} />
      <Tabs.Screen name="progress" options={{ title: 'Journal', tabBarIcon: ({ color }) => <Icon name="progress" color={String(color)} /> }} />
    </Tabs>
  );
}
