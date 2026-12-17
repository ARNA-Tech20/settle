import { Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Area } from './exercises';
import { usePalette } from './theme';
import { tap } from './ui';

// ---------- the silhouette (viewBox 120 x 266) ----------
type Pt = [number, number];
type Seg = { c1: Pt; c2: Pt; p: Pt };

// Left half, from the base of the neck down and round to the crotch.
const START: Pt = [52, 58];
const LEFT: Seg[] = [
  { c1: [46, 62], c2: [33, 63], p: [25, 69] }, // shoulder slope
  { c1: [18, 74], c2: [15, 86], p: [14, 100] }, // upper arm, outer
  { c1: [13, 118], c2: [11, 136], p: [10, 152] }, // forearm, outer
  { c1: [8, 162], c2: [7, 172], p: [10, 180] }, // hand
  { c1: [13, 187], c2: [20, 186], p: [21, 178] }, // fingertips
  { c1: [21, 166], c2: [22, 156], p: [23, 146] }, // inner wrist
  { c1: [24, 130], c2: [25, 112], p: [28, 98] }, // inner arm up to armpit
  { c1: [30, 112], c2: [33, 126], p: [33, 140] }, // waist
  { c1: [32, 154], c2: [29, 166], p: [30, 182] }, // hip
  { c1: [31, 206], c2: [33, 230], p: [36, 248] }, // outer leg
  { c1: [37, 256], c2: [34, 262], p: [42, 263] }, // heel and foot
  { c1: [50, 264], c2: [56, 262], p: [55, 250] }, // toes
  { c1: [56, 230], c2: [57, 210], p: [58, 194] }, // inner leg
  { c1: [59, 191], c2: [61, 191], p: [60, 191] }, // crotch
];

const mx = ([x, y]: Pt): Pt => [120 - x, y];

function bodyPath(): string {
  const f = (p: Pt) => `${p[0]} ${p[1]}`;
  let d = `M${f(START)}`;
  for (const s of LEFT) d += ` C${f(s.c1)} ${f(s.c2)} ${f(s.p)}`;
  // Right half: mirror the left and walk it backwards.
  const pts: Pt[] = [START, ...LEFT.map((s) => s.p)];
  for (let i = LEFT.length - 1; i >= 0; i--) {
    const s = LEFT[i];
    d += ` C${f(mx(s.c2))} ${f(mx(s.c1))} ${f(mx(pts[i]))}`;
  }
  return d + ' Z';
}

const BODY = bodyPath();
const NECK = 'M51 40 L69 40 L69 60 C64 63 56 63 51 60 Z';

// ---------- tappable zones (clipped to the silhouette) ----------
type Zone = { area: Area | null; x: number; y: number; w: number; h: number; label: string };

const ARMS: Zone[] = [
  { area: 'shoulders', x: 0, y: 92, w: 27.5, h: 100, label: 'Left arm' },
  { area: 'shoulders', x: 92.5, y: 92, w: 27.5, h: 100, label: 'Right arm' },
];

const front: Zone[] = [
  { area: 'face', x: 0, y: 0, w: 120, h: 47, label: 'Jaw and face' },
  { area: 'neck', x: 0, y: 47, w: 120, h: 15, label: 'Neck' },
  { area: 'shoulders', x: 0, y: 62, w: 120, h: 30, label: 'Shoulders' },
  ...ARMS,
  { area: 'chest', x: 27.5, y: 92, w: 65, h: 66, label: 'Chest and belly' },
  { area: 'hips', x: 27.5, y: 158, w: 65, h: 40, label: 'Hips' },
  { area: 'legs', x: 0, y: 198, w: 120, h: 70, label: 'Legs and feet' },
];

const back: Zone[] = [
  { area: null, x: 0, y: 0, w: 120, h: 47, label: 'Head' },
  { area: 'neck', x: 0, y: 47, w: 120, h: 15, label: 'Neck' },
  { area: 'shoulders', x: 0, y: 62, w: 120, h: 30, label: 'Shoulders' },
  ...ARMS,
  { area: 'upperBack', x: 27.5, y: 92, w: 65, h: 36, label: 'Upper back' },
  { area: 'lowerBack', x: 27.5, y: 128, w: 65, h: 30, label: 'Lower back' },
  { area: 'hips', x: 27.5, y: 158, w: 65, h: 40, label: 'Hips' },
  { area: 'legs', x: 0, y: 198, w: 120, h: 70, label: 'Legs and feet' },
];

function Figure({ id, zones, selected, onToggle, caption, isBack }: { id: string; zones: Zone[]; selected: Area[]; onToggle: (a: Area) => void; caption: string; isBack?: boolean }) {
  const p = usePalette();
  const W = 120;
  const H = 266;
  const scale = 1.2;
  const clip = `body-${id}`;
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={W * scale} height={H * scale} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <ClipPath id={clip}>
            <Ellipse cx={60} cy={24} rx={15.5} ry={19} />
            <Path d={NECK} />
            <Path d={BODY} />
          </ClipPath>
        </Defs>

        <G clipPath={`url(#${clip})`}>
          {zones.map((z, i) => {
            const on = z.area != null && selected.includes(z.area);
            return (
              <Rect
                key={i}
                x={z.x}
                y={z.y}
                width={z.w}
                height={z.h}
                fill={z.area == null ? p.line : on ? p.clay : p.card}
                stroke={p.bg}
                strokeWidth={1.6}
                accessibilityLabel={z.label}
                onPress={
                  z.area
                    ? () => {
                        tap();
                        onToggle(z.area as Area);
                      }
                    : undefined
                }
              />
            );
          })}
        </G>

        {/* Outline on top, so the figure reads as one person */}
        <G fill="none" stroke={p.faint} strokeWidth={1.3} strokeLinejoin="round" pointerEvents="none">
          <Ellipse cx={60} cy={24} rx={15.5} ry={19} />
          <Path d={NECK} />
          <Path d={BODY} />
          {isBack ? (
            // spine
            <Path d="M60 66 L60 156" strokeDasharray="2 3" opacity={0.6} />
          ) : (
            // collarbones and navel
            <>
              <Path d="M44 70 C50 73 55 72 58 70 M76 70 C70 73 65 72 62 70" opacity={0.6} />
              <Ellipse cx={60} cy={146} rx={1.4} ry={1.8} opacity={0.6} />
            </>
          )}
        </G>
      </Svg>
      <Text style={{ color: p.faint, fontSize: 12, fontWeight: '700', letterSpacing: 1.2, marginTop: 6 }}>{caption}</Text>
    </View>
  );
}

export function BodyMap({ selected, onToggle }: { selected: Area[]; onToggle: (a: Area) => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
      <Figure id="front" zones={front} selected={selected} onToggle={onToggle} caption="FRONT" />
      <Figure id="back" zones={back} selected={selected} onToggle={onToggle} caption="BACK" isBack />
    </View>
  );
}
