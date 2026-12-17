import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EXERCISES, ROUTINES } from '../src/exercises';
import { buyPro, getProPlans, restorePro, type ProPlans } from '../src/purchases';
import { useStore } from '../src/store';
import { radius, serif, usePalette } from '../src/theme';
import { Body, Button, Label, tap } from '../src/ui';

export default function Pro() {
  const p = usePalette();
  const { setPro } = useStore();
  const [plans, setPlans] = useState<ProPlans | null>(null);
  const [pick, setPick] = useState<'annual' | 'monthly'>('annual');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getProPlans()
      .then(setPlans)
      .catch(() => setPlans({ monthly: null, annual: null }));
  }, []);

  const pkg = plans ? plans[pick] : null;
  const proCount = EXERCISES.filter((e) => e.pro).length;

  const buy = async () => {
    if (!pkg) return;
    setBusy(true);
    const r = await buyPro(pkg);
    setBusy(false);
    if (r.ok) {
      setPro(true);
      tap('success');
      router.back();
    } else if (!r.cancelled) Alert.alert('Purchase not completed', r.message);
  };

  const Plan = ({ k, title }: { k: 'annual' | 'monthly'; title: string }) => {
    const pk = plans?.[k];
    const on = pick === k;
    return (
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: on }}
        onPress={() => {
          tap();
          setPick(k);
        }}
        style={{ flex: 1, padding: 16, borderRadius: radius.md, borderWidth: 2, borderColor: on ? p.clay : p.line, backgroundColor: p.card, marginHorizontal: 5 }}
      >
        <Text style={{ color: p.soft, fontWeight: '700', fontSize: 13 }}>{title}</Text>
        <Text style={{ color: p.ink, fontFamily: serif, fontSize: 22, marginTop: 4 }}>{pk ? pk.product.priceString : '—'}</Text>
        <Text style={{ color: p.faint, fontSize: 13 }}>{k === 'annual' ? 'per year' : 'per month'}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22 }}>
        <Label>Settle Pro</Label>
        <Text style={{ fontFamily: serif, fontSize: 34, lineHeight: 40, color: p.ink, marginTop: 6 }}>The whole library, every routine.</Text>
        <Body style={{ marginTop: 12 }}>
          {proCount} more practices — floor releases for the back and hips, eye palming, shaking, constructive rest and a full body scan — and all {ROUTINES.length} routines in full.
        </Body>

        <View style={{ flexDirection: 'row', marginTop: 24, marginHorizontal: -5 }}>
          <Plan k="annual" title="Yearly" />
          <Plan k="monthly" title="Monthly" />
        </View>
        {plans == null && <ActivityIndicator style={{ marginTop: 16 }} color={p.clay} />}

        <Body style={{ fontSize: 12, lineHeight: 17, marginTop: 20 }}>
          Payment is charged to your Apple ID. The subscription renews automatically unless cancelled at least 24 hours before the end of the current period. Manage or cancel any time in your App Store account settings.
        </Body>
        <View style={{ flexDirection: 'row', gap: 18, marginTop: 10 }}>
          <Text style={{ color: p.clay, fontSize: 13 }} onPress={() => Linking.openURL('https://www.apple.com/legal/internet-services/itunes/dev/stdeula/')}>
            Terms of Use
          </Text>
          <Text style={{ color: p.clay, fontSize: 13 }} onPress={() => Linking.openURL('https://arna-tech20.github.io/settle/privacy.html')}>
            Privacy Policy
          </Text>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingTop: 8 }}>
        <Button title={busy ? 'One moment…' : 'Continue'} disabled={!pkg || busy} onPress={buy} />
        <Button
          title="Restore purchase"
          kind="ghost"
          style={{ borderWidth: 0, marginTop: 4 }}
          onPress={async () => {
            const ok = await restorePro().catch(() => false);
            setPro(ok);
            if (ok) router.back();
            else Alert.alert('Nothing to restore', 'No Settle Pro subscription was found for this Apple ID.');
          }}
        />
      </View>
    </SafeAreaView>
  );
}
