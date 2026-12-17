import { router } from 'expo-router';
import { Alert, Linking, Platform, ScrollView, Switch, Text, View } from 'react-native';
import { setDailyReminder } from '../src/notify';
import { openManageSubscriptions, purchasesEnabled, restorePro } from '../src/purchases';
import { useStore } from '../src/store';
import { usePalette } from '../src/theme';
import { Body, Card, Chip, Label } from '../src/ui';

const TIMES: [number, number][] = [
  [7, 0],
  [12, 30],
  [17, 30],
  [20, 30],
  [22, 0],
];
const fmt = (h: number, m: number) => new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 }}>
      <Text style={{ color: p.ink, fontSize: 17 }}>{label}</Text>
      {children}
    </View>
  );
}

function Link({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  const p = usePalette();
  return (
    <Text onPress={onPress} accessibilityRole="button" style={{ color: danger ? p.clayDeep : p.clay, fontSize: 17, fontWeight: '600', paddingVertical: 10 }}>
      {label}
    </Text>
  );
}

export default function Settings() {
  const p = usePalette();
  const { settings, updateSettings, isPro, setPro, clearAll, sessions } = useStore();

  const setReminder = async (on: boolean, h = settings.reminderHour, m = settings.reminderMinute) => {
    const ok = await setDailyReminder(on, h, m);
    updateSettings({ reminderOn: ok, reminderHour: h, reminderMinute: m });
    if (on && !ok && Platform.OS !== 'web') {
      Alert.alert('Notifications are off', 'Turn on notifications for Settle in the Settings app to get a daily reminder.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ]);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 50 }}>
      <Label style={{ marginBottom: 10 }}>Daily reminder</Label>
      <Card>
        <Row label="Remind me to practise">
          <Switch value={settings.reminderOn} onValueChange={(v) => setReminder(v)} trackColor={{ true: p.clay, false: p.line }} />
        </Row>
        {settings.reminderOn && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
            {TIMES.map(([h, m]) => (
              <Chip key={`${h}:${m}`} label={fmt(h, m)} active={settings.reminderHour === h && settings.reminderMinute === m} onPress={() => setReminder(true, h, m)} />
            ))}
          </View>
        )}
      </Card>

      <Label style={{ marginTop: 26, marginBottom: 10 }}>During a session</Label>
      <Card>
        <Row label="Gentle vibration between steps">
          <Switch value={settings.haptics} onValueChange={(v) => updateSettings({ haptics: v })} trackColor={{ true: p.clay, false: p.line }} />
        </Row>
        <View style={{ height: 1, backgroundColor: p.line, marginVertical: 8 }} />
        <Row label="Rate tension before starting">
          <Switch value={settings.rateBefore} onValueChange={(v) => updateSettings({ rateBefore: v })} trackColor={{ true: p.clay, false: p.line }} />
        </Row>
        <Body style={{ fontSize: 14, marginTop: 4 }}>You're always asked at the end. Check-ins ask before automatically.</Body>
      </Card>

      {purchasesEnabled && (
        <>
          <Label style={{ marginTop: 26, marginBottom: 10 }}>Settle Pro</Label>
          <Card>
            <Body style={{ color: p.ink }}>{isPro ? 'Pro is active. Thank you for supporting Settle.' : 'Unlock every practice and routine.'}</Body>
            {!isPro && <Link label="See Settle Pro" onPress={() => router.push('/pro')} />}
            <Link
              label="Restore purchase"
              onPress={async () => {
                const ok = await restorePro().catch(() => false);
                setPro(ok);
                Alert.alert(ok ? 'Pro restored' : 'Nothing to restore', ok ? 'Every practice is unlocked.' : 'No Settle Pro subscription was found for this Apple ID.');
              }}
            />
            {isPro && <Link label="Manage subscription" onPress={openManageSubscriptions} />}
          </Card>
        </>
      )}

      <Label style={{ marginTop: 26, marginBottom: 10 }}>Practise safely</Label>
      <Card>
        <Body style={{ color: p.ink }}>
          Settle offers gentle movement and breathing for everyday relaxation. It is not medical advice or treatment. Move slowly, stay in a comfortable range, and stop if anything hurts or you feel dizzy. If you are pregnant, injured, recovering from surgery or have a health condition, check with your doctor first.
        </Body>
      </Card>

      <Label style={{ marginTop: 26, marginBottom: 10 }}>Your data</Label>
      <Card>
        <Body>Everything stays on this iPhone. No account, no ads, no tracking.</Body>
        <Link label="Privacy policy" onPress={() => Linking.openURL('https://arna-tech20.github.io/settle/privacy.html')} />
        <Link label="Contact support" onPress={() => Linking.openURL('https://arna-tech20.github.io/settle/support.html')} />
        {sessions.length > 0 && (
          <Link
            danger
            label="Clear session history"
            onPress={() =>
              Alert.alert('Clear your history?', 'This removes every saved session from this iPhone. It cannot be undone.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: clearAll },
              ])
            }
          />
        )}
      </Card>
    </ScrollView>
  );
}
