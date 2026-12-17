import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EXERCISES, ROUTINES } from '../src/exercises';
import { FadeIn } from '../src/motion';
import { buyPro, freeTrialLabel, getProPlans, restorePro, type ProPlans } from '../src/purchases';
import { useStore } from '../src/store';
import { radius, serif, usePalette } from '../src/theme';
import { Body, Button, Label, tap } from '../src/ui';

type Key = 'annual' | 'monthly';
const PER: Record<Key, string> = { annual: 'year', monthly: 'month' };

export default function Pro() {
  const p = usePalette();
  const { setPro } = useStore();
  const [plans, setPlans] = useState<ProPlans | null>(null);
  const [pick, setPick] = useState<Key>('annual');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getProPlans()
      .then(setPlans)
      .catch(() => setPlans({ monthly: null, annual: null }));
  }, []);

  const pkg = plans ? plans[pick] : null;
  const trial = freeTrialLabel(pkg);
  const proCount = EXERCISES.filter((e) => e.pro).length;
  const freeCount = EXERCISES.length - proCount;

  // "Save 58%" from the real store prices, so it is right in every currency.
  const m = plans?.monthly?.product.price;
  const y = plans?.annual?.product.price;
  const save = m && y ? Math.round((1 - y / (m * 12)) * 100) : null;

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

  const Plan = ({ k, title }: { k: Key; title: string }) => {
    const pk = plans?.[k];
    const on = pick === k;
    return (
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: on }}
        accessibilityLabel={`${title}${pk ? `, ${pk.product.priceString} per ${PER[k]}` : ''}`}
        onPress={() => {
          tap();
          setPick(k);
        }}
        style={{ flex: 1, padding: 16, borderRadius: radius.md, borderWidth: 2, borderColor: on ? p.clay : p.line, backgroundColor: p.card, marginHorizontal: 5, minHeight: 104 }}
      >
        {k === 'annual' && save != null && save > 0 && (
          <View style={{ position: 'absolute', top: -11, right: 12, backgroundColor: p.clay, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
            <Text style={{ color: p.onAccent, fontSize: 12, fontWeight: '800' }}>Save {save}%</Text>
          </View>
        )}
        <Text style={{ color: p.soft, fontWeight: '700', fontSize: 14 }}>{title}</Text>
        <Text style={{ color: p.ink, fontFamily: serif, fontSize: 24, marginTop: 4 }}>{pk ? pk.product.priceString : '—'}</Text>
        <Text style={{ color: p.faint, fontSize: 13 }}>per {PER[k]}</Text>
        {k === 'annual' && pk && (
          <Text style={{ color: p.faint, fontSize: 13, marginTop: 2 }}>
            {(pk.product as { pricePerMonthString?: string | null }).pricePerMonthString ?? `${pk.product.currencyCode} ${(pk.product.price / 12).toFixed(2)}`}/month
          </Text>
        )}
      </Pressable>
    );
  };

  const pk = plans?.[pick];
  const termsLine = pk
    ? trial
      ? `${trial.replace('-', ' ')}s free, then ${pk.product.priceString} per ${PER[pick]}. Cancel at least 24 hours before the trial ends and you won't be charged.`
      : `${pk.product.priceString} per ${PER[pick]}. Renews automatically until you cancel.`
    : '';

  const perks = [
    `All ${EXERCISES.length} practices — ${proCount} more than the free ${freeCount}`,
    `Every routine, in full (${ROUTINES.length} routines)`,
    'Floor releases for the back and hips',
    'Jaw, eyes and face',
    'Body scan, rocking and constructive rest for sleep',
  ];

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <FadeIn>
          <Label>Settle Pro</Label>
          <Text style={{ fontFamily: serif, fontSize: 34, lineHeight: 40, color: p.ink, marginTop: 6 }}>The whole library, every routine.</Text>
        </FadeIn>

        <FadeIn delay={120}>
          <View style={{ marginTop: 18 }}>
            {perks.map((t) => (
              <View key={t} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: p.sage, marginTop: 8, marginRight: 12 }} />
                <Body style={{ flex: 1, color: p.ink }}>{t}</Body>
              </View>
            ))}
          </View>
        </FadeIn>

        <FadeIn delay={240}>
          <View style={{ flexDirection: 'row', marginTop: 22, marginHorizontal: -5 }}>
            <Plan k="annual" title="Yearly" />
            <Plan k="monthly" title="Monthly" />
          </View>
          {plans == null && <ActivityIndicator style={{ marginTop: 16 }} color={p.clay} />}
          {plans != null && !plans.annual && !plans.monthly && (
            <Body style={{ marginTop: 14, fontSize: 14 }}>Plans couldn't be loaded. Check your connection and try again.</Body>
          )}
          {termsLine ? <Body style={{ marginTop: 16, fontSize: 15, color: p.ink }}>{termsLine}</Body> : null}
        </FadeIn>

        <Body style={{ fontSize: 12, lineHeight: 17, marginTop: 16 }}>
          Payment is charged to your Apple ID{trial ? ' when the free trial ends' : ''}. The subscription renews automatically unless cancelled at least 24 hours before the end of the current period. You can switch between monthly and yearly, or cancel, any time in your App Store account settings.
        </Body>
        <View style={{ flexDirection: 'row', gap: 18, marginTop: 10 }}>
          <Text accessibilityRole="link" style={{ color: p.clay, fontSize: 13, fontWeight: '600' }} onPress={() => Linking.openURL('https://www.apple.com/legal/internet-services/itunes/dev/stdeula/')}>
            Terms of Use
          </Text>
          <Text accessibilityRole="link" style={{ color: p.clay, fontSize: 13, fontWeight: '600' }} onPress={() => Linking.openURL('https://arna-tech20.github.io/settle/privacy.html')}>
            Privacy Policy
          </Text>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
        <Button title={busy ? 'One moment…' : trial ? `Start ${trial} free trial` : 'Continue'} disabled={!pkg || busy} onPress={buy} />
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
