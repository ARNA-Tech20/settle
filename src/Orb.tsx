import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import type { Cue } from './exercises';
import { usePalette } from './theme';

const SIZE = 280;
const R = SIZE / 2;

/**
 * The breathing orb. Grows on inhale, shrinks on exhale, holds still on hold,
 * pulses softly while moving and rests small between steps.
 * The ring around it shows how far through the current step you are.
 */
export function Orb({ cue, seconds, stepKey, progress, paused }: { cue: Cue; seconds: number; stepKey: number; progress: number; paused: boolean }) {
  const p = usePalette();
  const scale = useRef(new Animated.Value(0.72)).current;
  const pulse = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    pulse.current?.stop();
    if (paused) return;
    const ms = Math.max(600, seconds * 1000);
    const to = (v: number, d = ms) => Animated.timing(scale, { toValue: v, duration: d, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    let anim: Animated.CompositeAnimation;
    if (cue === 'inhale') anim = to(1);
    else if (cue === 'exhale') anim = to(0.62);
    else if (cue === 'hold') anim = to(0.95, 500);
    else if (cue === 'rest') anim = to(0.74, 1600);
    else anim = Animated.loop(Animated.sequence([to(0.84, 900), to(0.76, 900)]));
    pulse.current = anim;
    anim.start();
    return () => anim.stop();
  }, [cue, seconds, stepKey, paused, scale]);

  const ringR = R - 6;
  const circ = 2 * Math.PI * ringR;
  const glow = cue === 'exhale' ? p.sage : cue === 'move' ? p.sun : cue === 'rest' ? (p.dark ? '#7A6A5C' : '#C9B8A6') : p.clay;

  return (
    <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
        <Circle cx={R} cy={R} r={ringR} stroke={p.line} strokeWidth={3} fill="none" />
        <Circle
          cx={R}
          cy={R}
          r={ringR}
          stroke={glow}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - Math.min(1, Math.max(0, progress)))}
          transform={`rotate(-90 ${R} ${R})`}
        />
      </Svg>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Svg width={SIZE - 30} height={SIZE - 30}>
          <Defs>
            <RadialGradient id="g" cx="42%" cy="38%" r="65%">
              <Stop offset="0" stopColor={p.card} stopOpacity="1" />
              <Stop offset="0.5" stopColor={glow} stopOpacity="0.45" />
              <Stop offset="1" stopColor={glow} stopOpacity="0.85" />
            </RadialGradient>
          </Defs>
          <Circle cx={(SIZE - 30) / 2} cy={(SIZE - 30) / 2} r={(SIZE - 30) / 2} fill={glow} opacity={0.18} />
          <Circle cx={(SIZE - 30) / 2} cy={(SIZE - 30) / 2} r={(SIZE - 30) / 2 - 18} fill="url(#g)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

export const CUE_WORD: Record<Cue, string> = {
  inhale: 'Breathe in',
  exhale: 'Breathe out',
  hold: 'Hold gently',
  move: 'Move slowly',
  rest: 'Rest',
};
