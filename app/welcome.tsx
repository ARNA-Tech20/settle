import { router } from 'expo-router';
import { Animated, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { FadeIn, useBreath } from '../src/motion';
import { useStore } from '../src/store';
import { serif, usePalette } from '../src/theme';
import { Body, Button } from '../src/ui';

function Point({ n, title, text }: { n: string; title: string; text: string }) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: 'row', marginTop: 18 }}>
      <Text style={{ fontFamily: serif, color: p.clay, fontSize: 22, width: 32 }}>{n}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ color: p.ink, fontSize: 17, fontWeight: '700' }}>{title}</Text>
        <Body style={{ marginTop: 2 }}>{text}</Body>
      </View>
    </View>
  );
}

/** The clay disc with two waves gently rolling in opposite directions. */
function Logo() {
  const p = usePalette();
  const roll = useBreath(4200);
  const a = roll.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] });
  const b = roll.interpolate({ inputRange: [0, 1], outputRange: [5, -5] });
  const Wave = ({ d, x, o }: { d: string; x: Animated.AnimatedInterpolation<number>; o: number }) => (
    <Animated.View style={{ position: 'absolute', left: -12, top: 0, transform: [{ translateX: x }] }}>
      <Svg width={116} height={92} viewBox="-12 0 116 92">
        <Path d={d} stroke={p.onAccent} strokeWidth={5} fill="none" strokeLinecap="round" opacity={o} />
      </Svg>
    </Animated.View>
  );
  return (
    <View style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: p.clay, overflow: 'hidden' }}>
      <Wave d="M2 53c10-8 20-8 32 0s22 8 32 0s22-8 30 0" x={a} o={1} />
      <Wave d="M6 38c8-6 16-6 24 0s16 6 24 0s16-6 24 0s14 6 18 0" x={b} o={0.6} />
    </View>
  );
}

export default function Welcome() {
  const p = usePalette();
  const { updateSettings } = useStore();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={{ flex: 1, padding: 28, justifyContent: 'center' }}>
        <FadeIn duration={700}>
          <Logo />
        </FadeIn>
        <FadeIn delay={150} duration={700}>
          <Text style={{ fontFamily: serif, fontSize: 44, color: p.ink, marginTop: 24 }}>Settle</Text>
          <Body style={{ fontSize: 19, lineHeight: 27, marginTop: 6 }}>Somatic exercises to release tension and feel at home in your body.</Body>
        </FadeIn>

        <FadeIn delay={500}>
          <Point n="1" title="Check in" text="Tap where you feel tight and get a short practice for it." />
        </FadeIn>
        <FadeIn delay={700}>
          <Point n="2" title="Follow the orb" text="Slow breathing and movement, guided step by step." />
        </FadeIn>
        <FadeIn delay={900}>
          <Point n="3" title="Notice the change" text="Rate how you feel before and after, and watch your journal grow." />
        </FadeIn>

        <FadeIn delay={1100}>
          <Body style={{ fontSize: 13, marginTop: 30 }}>
            Settle is for everyday relaxation, not medical treatment. Move gently and stop if anything hurts.
          </Body>
        </FadeIn>
      </View>
      <View style={{ padding: 24 }}>
        <Button
          title="Get started"
          onPress={() => {
            updateSettings({ onboarded: true });
            router.back();
          }}
        />
      </View>
    </SafeAreaView>
  );
}
