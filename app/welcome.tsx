import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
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

export default function Welcome() {
  const p = usePalette();
  const { updateSettings } = useStore();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={{ flex: 1, padding: 28, justifyContent: 'center' }}>
        <Svg width={92} height={92} viewBox="0 0 100 100">
          <Circle cx={50} cy={50} r={46} fill={p.clay} />
          <Path d="M18 58c10-8 20-8 32 0s22 8 32 0" stroke={p.onAccent} strokeWidth={5} fill="none" strokeLinecap="round" />
          <Path d="M26 42c8-6 16-6 24 0s16 6 24 0" stroke={p.onAccent} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
        </Svg>
        <Text style={{ fontFamily: serif, fontSize: 44, color: p.ink, marginTop: 24 }}>Settle</Text>
        <Body style={{ fontSize: 19, lineHeight: 27, marginTop: 6 }}>Somatic exercises to release tension and feel at home in your body.</Body>

        <Point n="1" title="Check in" text="Tap where you feel tight and get a short practice for it." />
        <Point n="2" title="Follow the orb" text="Slow breathing and movement, guided step by step." />
        <Point n="3" title="Notice the change" text="Rate how you feel before and after, and watch your journal grow." />

        <Body style={{ fontSize: 13, marginTop: 30 }}>
          Settle is for everyday relaxation, not medical treatment. Move gently and stop if anything hurts.
        </Body>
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
