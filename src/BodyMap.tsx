import { useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Area } from './exercises';
import { radius, usePalette } from './theme';
import { useBreath } from './motion';
import { tap } from './ui';

// ---------- silhouette (viewBox 200 x 430, centre line x = 100) ----------
type Pt = [number, number];
type Seg = { c1: Pt; c2: Pt; p: Pt };

const START: Pt = [91, 66]; // under the left side of the jaw
const LEFT: Seg[] = [
  { c1: [91, 74], c2: [90, 80], p: [87, 84] }, // neck
  { c1: [79, 88], c2: [64, 90], p: [55, 96] }, // trapezius slope
  { c1: [46, 101], c2: [43, 112], p: [43, 125] }, // deltoid
  { c1: [42, 141], c2: [41, 158], p: [40, 172] }, // upper arm, outer
  { c1: [39, 190], c2: [36, 210], p: [35, 226] }, // forearm, outer
  { c1: [33, 236], c2: [30, 248], p: [33, 256] }, // hand, outer
  { c1: [36, 263], c2: [44, 263], p: [46, 255] }, // fingertips
  { c1: [47, 246], c2: [46, 236], p: [47, 228] }, // palm, inner
  { c1: [49, 212], c2: [51, 192], p: [53, 174] }, // forearm, inner
  { c1: [54, 158], c2: [56, 140], p: [60, 128] }, // inner arm to armpit
  { c1: [61, 146], c2: [64, 162], p: [66, 178] }, // ribs to waist
  { c1: [64, 192], c2: [60, 206], p: [61, 222] }, // hip
  { c1: [62, 252], c2: [66, 282], p: [70, 306] }, // outer thigh to knee
  { c1: [70, 322], c2: [67, 342], p: [70, 362] }, // calf
  { c1: [71, 378], c2: [72, 388], p: [72, 398] }, // ankle
  { c1: [66, 404], c2: [63, 412], p: [72, 414] }, // heel
  { c1: [80, 416], c2: [88, 415], p: [90, 409] }, // toes
  { c1: [90, 402], c2: [88, 398], p: [88, 392] }, // inner ankle
  { c1: [88, 376], c2: [91, 356], p: [90, 340] }, // inner calf
  { c1: [89, 324], c2: [91, 312], p: [92, 300] }, // inner knee
  { c1: [94, 276], c2: [96, 254], p: [98, 238] }, // inner thigh
  { c1: [99, 235], c2: [100, 234], p: [100, 234] }, // crotch
];

const mx = ([x, y]: Pt): Pt => [200 - x, y];
const f = (p: Pt) => `${p[0]} ${p[1]}`;

function bodyPath(): string {
  let d = `M${f(START)}`;
  for (const s of LEFT) d += ` C${f(s.c1)} ${f(s.c2)} ${f(s.p)}`;
  const pts: Pt[] = [START, ...LEFT.map((s) => s.p)];
  for (let i = LEFT.length - 1; i >= 0; i--) d += ` C${f(mx(LEFT[i].c2))} ${f(mx(LEFT[i].c1))} ${f(mx(pts[i]))}`;
  return d + ' Z';
}

const BODY = bodyPath();
const HEAD = 'M100 12 C115 12 124 24 124 40 C124 53 119 62 111 68 C107 71 104 72 100 72 C96 72 93 71 89 68 C81 62 76 53 76 40 C76 24 85 12 100 12 Z';

// Faint anatomy lines that make the figure read as a person, not a shape.
const FRONT_LINES = [
  'M74 93 C84 97 93 96 98 93', 'M126 93 C116 97 107 96 102 93', // collarbones
  'M68 128 C78 140 92 142 100 136 C108 142 122 140 132 128', // chest
  'M100 140 L100 206', // midline
  'M84 214 C90 226 96 232 100 234 M116 214 C110 226 104 232 100 234', // hip crease
  'M74 300 C78 306 84 306 87 300 M126 300 C122 306 116 306 113 300', // knees
];
const BACK_LINES = [
  'M100 82 L100 214', // spine
  'M70 112 C74 128 82 136 90 132 M130 112 C126 128 118 136 110 132', // shoulder blades
  'M74 222 C86 232 96 232 100 226 C104 232 114 232 126 222', // glutes
  'M76 310 C80 304 84 304 87 310 M124 310 C120 304 116 304 113 310', // backs of knees
];

// ---------- areas ----------
type Glow = { cx: number; cy: number; rx: number; ry: number };
type Spot = { area: Area; label: string; hit: { x: number; y: number; w: number; h: number }[]; glow: Glow[]; dot: Pt };

const ARMS = [
  { x: 0, y: 120, w: 58, h: 150 },
  { x: 142, y: 120, w: 58, h: 150 },
];

const FRONT: Spot[] = [
  { area: 'face', label: 'Jaw & face', hit: [{ x: 60, y: 0, w: 80, h: 70 }], glow: [{ cx: 100, cy: 50, rx: 28, ry: 30 }], dot: [100, 52] },
  { area: 'neck', label: 'Neck', hit: [{ x: 70, y: 70, w: 60, h: 16 }], glow: [{ cx: 100, cy: 78, rx: 18, ry: 14 }], dot: [100, 78] },
  {
    area: 'shoulders',
    label: 'Shoulders',
    hit: [{ x: 0, y: 86, w: 200, h: 34 }, ...ARMS],
    glow: [{ cx: 58, cy: 104, rx: 26, ry: 22 }, { cx: 142, cy: 104, rx: 26, ry: 22 }, { cx: 100, cy: 92, rx: 34, ry: 10 }],
    dot: [56, 106],
  },
  { area: 'chest', label: 'Chest & belly', hit: [{ x: 58, y: 120, w: 84, h: 96 }], glow: [{ cx: 100, cy: 160, rx: 44, ry: 52 }], dot: [100, 150] },
  { area: 'hips', label: 'Hips', hit: [{ x: 58, y: 216, w: 84, h: 44 }], glow: [{ cx: 100, cy: 232, rx: 48, ry: 30 }], dot: [74, 218] },
  {
    area: 'legs',
    label: 'Legs & feet',
    hit: [{ x: 50, y: 260, w: 100, h: 170 }],
    glow: [{ cx: 80, cy: 330, rx: 22, ry: 90 }, { cx: 120, cy: 330, rx: 22, ry: 90 }],
    dot: [80, 290],
  },
];

const BACK: Spot[] = [
  { area: 'neck', label: 'Neck', hit: [{ x: 70, y: 56, w: 60, h: 30 }], glow: [{ cx: 100, cy: 76, rx: 18, ry: 16 }], dot: [100, 76] },
  {
    area: 'shoulders',
    label: 'Shoulders',
    hit: [{ x: 0, y: 86, w: 200, h: 34 }, ...ARMS],
    glow: [{ cx: 58, cy: 104, rx: 26, ry: 22 }, { cx: 142, cy: 104, rx: 26, ry: 22 }, { cx: 100, cy: 92, rx: 34, ry: 10 }],
    dot: [144, 106],
  },
  { area: 'upperBack', label: 'Upper back', hit: [{ x: 58, y: 120, w: 84, h: 52 }], glow: [{ cx: 100, cy: 140, rx: 42, ry: 32 }], dot: [100, 140] },
  { area: 'lowerBack', label: 'Lower back', hit: [{ x: 58, y: 172, w: 84, h: 44 }], glow: [{ cx: 100, cy: 192, rx: 36, ry: 24 }], dot: [100, 192] },
  { area: 'hips', label: 'Hips', hit: [{ x: 58, y: 216, w: 84, h: 44 }], glow: [{ cx: 100, cy: 236, rx: 48, ry: 30 }], dot: [126, 226] },
  {
    area: 'legs',
    label: 'Legs & feet',
    hit: [{ x: 50, y: 260, w: 100, h: 170 }],
    glow: [{ cx: 80, cy: 330, rx: 22, ry: 90 }, { cx: 120, cy: 330, rx: 22, ry: 90 }],
    dot: [120, 340],
  },
];

function Figure({ side, selected, onToggle }: { side: 'front' | 'back'; selected: Area[]; onToggle: (a: Area) => void }) {
  const p = usePalette();
  const spots = side === 'front' ? FRONT : BACK;
  const lines = side === 'front' ? FRONT_LINES : BACK_LINES;
  const W = 200;
  const H = 430;
  const scale = 0.92;
  const breath = useBreath(3200, 1);
  const glowOpacity = breath.interpolate({ inputRange: [0, 1], outputRange: [0.62, 1] });
  const skinTop = p.dark ? '#3A322B' : '#FFFDF9';
  const skinBottom = p.dark ? '#2A241F' : '#EFE5D8';

  const box = { width: W * scale, height: H * scale };
  const vb = `0 0 ${W} ${H}`;
  const glows = spots.flatMap((s) =>
    selected.includes(s.area) ? s.glow.map((g, i) => <Ellipse key={`${s.area}-${i}`} cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} fill="url(#glow)" />) : [],
  );

  // Three stacked layers: body (still) · glow (breathing) · lines, dots and tap areas (still, on top).
  return (
    <View style={box}>
      <Svg width={box.width} height={box.height} viewBox={vb} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={skinTop} />
            <Stop offset="1" stopColor={skinBottom} />
          </LinearGradient>
          <LinearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={p.dark ? '#000' : '#B9A58F'} stopOpacity={p.dark ? 0.35 : 0.22} />
            <Stop offset="0.35" stopColor={p.dark ? '#000' : '#B9A58F'} stopOpacity={0} />
            <Stop offset="0.7" stopColor={p.dark ? '#000' : '#B9A58F'} stopOpacity={0} />
            <Stop offset="1" stopColor={p.dark ? '#000' : '#B9A58F'} stopOpacity={p.dark ? 0.35 : 0.22} />
          </LinearGradient>
          <RadialGradient id="floor" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={p.dark ? '#000' : '#8C7A68'} stopOpacity={p.dark ? 0.5 : 0.25} />
            <Stop offset="1" stopColor={p.dark ? '#000' : '#8C7A68'} stopOpacity={0} />
          </RadialGradient>
          <ClipPath id="body-a">
            <Path d={HEAD} />
            <Path d={BODY} />
          </ClipPath>
        </Defs>
        <Ellipse cx={100} cy={416} rx={46} ry={7} fill="url(#floor)" />
        <Path d={HEAD} fill="url(#skin)" />
        <Path d={BODY} fill="url(#skin)" />
        <G clipPath="url(#body-a)">
          <Rect x={0} y={0} width={W} height={H} fill="url(#sheen)" />
        </G>
      </Svg>

      <Animated.View pointerEvents="none" style={{ position: 'absolute', width: box.width, height: box.height, opacity: glowOpacity }}>
        <Svg width={box.width} height={box.height} viewBox={vb}>
          <Defs>
            <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={p.clay} stopOpacity={0.95} />
              <Stop offset="0.55" stopColor={p.clay} stopOpacity={0.6} />
              <Stop offset="1" stopColor={p.clay} stopOpacity={0} />
            </RadialGradient>
            <ClipPath id="body-b">
              <Path d={HEAD} />
              <Path d={BODY} />
            </ClipPath>
          </Defs>
          <G clipPath="url(#body-b)">{glows}</G>
        </Svg>
      </Animated.View>

      <Svg width={box.width} height={box.height} viewBox={vb} style={{ position: 'absolute' }}>
        <Defs>
          <ClipPath id="body-c">
            <Path d={HEAD} />
            <Path d={BODY} />
          </ClipPath>
        </Defs>
        <G clipPath="url(#body-c)" pointerEvents="none">
          {lines.map((d, i) => (
            <Path key={i} d={d} fill="none" stroke={p.faint} strokeOpacity={0.35} strokeWidth={1.1} strokeLinecap="round" />
          ))}
        </G>
        <Path d={HEAD} fill="none" stroke={p.faint} strokeOpacity={0.55} strokeWidth={1.2} pointerEvents="none" />
        <Path d={BODY} fill="none" stroke={p.faint} strokeOpacity={0.55} strokeWidth={1.2} strokeLinejoin="round" pointerEvents="none" />

        {spots.map((s) => {
          const on = selected.includes(s.area);
          return (
            <G key={`dot-${s.area}`} pointerEvents="none">
              <Circle cx={s.dot[0]} cy={s.dot[1]} r={on ? 7 : 6} fill={on ? p.card : 'none'} stroke={on ? p.card : p.clay} strokeOpacity={on ? 1 : 0.55} strokeWidth={1.4} />
              <Circle cx={s.dot[0]} cy={s.dot[1]} r={on ? 3.6 : 2.4} fill={p.clay} fillOpacity={on ? 1 : 0.75} />
            </G>
          );
        })}

        {spots.flatMap((s) =>
          s.hit.map((h, i) => (
            <Rect
              key={`hit-${s.area}-${i}`}
              x={h.x}
              y={h.y}
              width={h.w}
              height={h.h}
              fill="#000"
              fillOpacity={0.001}
              accessibilityLabel={s.label}
              onPress={() => {
                tap();
                onToggle(s.area);
              }}
            />
          )),
        )}
      </Svg>
    </View>
  );
}

export function BodyMap({ selected, onToggle }: { selected: Area[]; onToggle: (a: Area) => void }) {
  const p = usePalette();
  const [side, setSide] = useState<'front' | 'back'>('front');
  const backCount = selected.filter((a) => a === 'upperBack' || a === 'lowerBack').length;

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', backgroundColor: p.paper, borderRadius: radius.pill, padding: 4, borderWidth: 1, borderColor: p.line, marginBottom: 12 }}>
        {(['front', 'back'] as const).map((s) => {
          const on = side === s;
          return (
            <Pressable
              key={s}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => {
                tap();
                setSide(s);
              }}
              style={{ paddingVertical: 8, paddingHorizontal: 26, borderRadius: radius.pill, backgroundColor: on ? p.ink : 'transparent' }}
            >
              <Text style={{ color: on ? p.bg : p.soft, fontWeight: '700', fontSize: 14 }}>
                {s === 'front' ? 'Front' : `Back${backCount && !on ? ` · ${backCount}` : ''}`}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Figure side={side} selected={selected} onToggle={onToggle} />
    </View>
  );
}
