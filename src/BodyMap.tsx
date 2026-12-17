import { Text, View } from 'react-native';
import Svg, { Ellipse, G, Rect } from 'react-native-svg';
import type { Area } from './exercises';
import { usePalette } from './theme';
import { tap } from './ui';

type Zone = { area: Area | null; shape: 'ellipse' | 'rect'; x: number; y: number; w: number; h: number; r?: number; label: string };

// A soft, abstract figure (120 x 262). Front and back share the same outline; zones differ.
const frontZones: Zone[] = [
  { area: 'face', shape: 'ellipse', x: 60, y: 28, w: 19, h: 23, label: 'Jaw and face' },
  { area: 'neck', shape: 'rect', x: 50, y: 50, w: 20, h: 16, r: 6, label: 'Neck' },
  { area: 'shoulders', shape: 'rect', x: 4, y: 68, w: 18, h: 104, r: 9, label: 'Left arm' },
  { area: 'shoulders', shape: 'rect', x: 98, y: 68, w: 18, h: 104, r: 9, label: 'Right arm' },
  { area: 'shoulders', shape: 'rect', x: 16, y: 64, w: 88, h: 22, r: 11, label: 'Shoulders' },
  { area: 'chest', shape: 'rect', x: 28, y: 88, w: 64, h: 74, r: 16, label: 'Chest and belly' },
  { area: 'hips', shape: 'rect', x: 30, y: 164, w: 60, h: 28, r: 13, label: 'Hips' },
  { area: 'legs', shape: 'rect', x: 32, y: 194, w: 25, h: 66, r: 11, label: 'Left leg' },
  { area: 'legs', shape: 'rect', x: 63, y: 194, w: 25, h: 66, r: 11, label: 'Right leg' },
];

const backZones: Zone[] = [
  { area: null, shape: 'ellipse', x: 60, y: 28, w: 19, h: 23, label: 'Head' },
  { area: 'neck', shape: 'rect', x: 50, y: 50, w: 20, h: 16, r: 6, label: 'Neck' },
  { area: 'shoulders', shape: 'rect', x: 4, y: 68, w: 18, h: 104, r: 9, label: 'Left arm' },
  { area: 'shoulders', shape: 'rect', x: 98, y: 68, w: 18, h: 104, r: 9, label: 'Right arm' },
  { area: 'shoulders', shape: 'rect', x: 16, y: 64, w: 88, h: 22, r: 11, label: 'Shoulders' },
  { area: 'upperBack', shape: 'rect', x: 28, y: 88, w: 64, h: 40, r: 14, label: 'Upper back' },
  { area: 'lowerBack', shape: 'rect', x: 30, y: 130, w: 60, h: 32, r: 13, label: 'Lower back' },
  { area: 'hips', shape: 'rect', x: 30, y: 164, w: 60, h: 28, r: 13, label: 'Hips' },
  { area: 'legs', shape: 'rect', x: 32, y: 194, w: 25, h: 66, r: 11, label: 'Left leg' },
  { area: 'legs', shape: 'rect', x: 63, y: 194, w: 25, h: 66, r: 11, label: 'Right leg' },
];

function Figure({ zones, selected, onToggle, caption }: { zones: Zone[]; selected: Area[]; onToggle: (a: Area) => void; caption: string }) {
  const p = usePalette();
  const W = 120;
  const H = 262;
  const scale = 1.15;
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={W * scale} height={H * scale} viewBox={`0 0 ${W} ${H}`}>
        {zones.map((z, i) => {
          const on = z.area != null && selected.includes(z.area);
          const fill = z.area == null ? p.line : on ? p.clay : p.paper;
          const stroke = on ? p.clayDeep : p.line;
          const press = z.area
            ? () => {
                tap();
                onToggle(z.area as Area);
              }
            : undefined;
          return (
            <G key={i} onPress={press} accessibilityLabel={z.label}>
              {z.shape === 'ellipse' ? (
                <Ellipse cx={z.x} cy={z.y} rx={z.w} ry={z.h} fill={fill} stroke={stroke} strokeWidth={1.5} />
              ) : (
                <Rect x={z.x} y={z.y} width={z.w} height={z.h} rx={z.r} fill={fill} stroke={stroke} strokeWidth={1.5} />
              )}
            </G>
          );
        })}
      </Svg>
      <Text style={{ color: p.faint, fontSize: 12, fontWeight: '700', letterSpacing: 1.2, marginTop: 6 }}>{caption}</Text>
    </View>
  );
}

export function BodyMap({ selected, onToggle }: { selected: Area[]; onToggle: (a: Area) => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
      <Figure zones={frontZones} selected={selected} onToggle={onToggle} caption="FRONT" />
      <Figure zones={backZones} selected={selected} onToggle={onToggle} caption="BACK" />
    </View>
  );
}
