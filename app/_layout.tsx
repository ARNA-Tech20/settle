import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initPurchases } from '../src/purchases';
import { StoreProvider, useStore } from '../src/store';
import { serif, usePalette } from '../src/theme';

function Root() {
  const p = usePalette();
  const { ready, settings, setPro } = useStore();
  const segments = useSegments();
  const onWelcome = segments[0] === 'welcome';

  useEffect(() => initPurchases(setPro), [setPro]);

  useEffect(() => {
    if (ready && !settings.onboarded && !onWelcome) {
      const t = setTimeout(() => router.push('/welcome'), 50);
      return () => clearTimeout(t);
    }
  }, [ready, settings.onboarded, onWelcome]);

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <StatusBar style={p.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: p.bg },
          headerShadowVisible: false,
          headerTintColor: p.ink,
          headerTitleStyle: { color: p.ink, fontFamily: serif, fontSize: 19 },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: p.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="exercise/[id]" options={{ title: '' }} />
        <Stack.Screen name="routine/[id]" options={{ title: '' }} />
        <Stack.Screen name="checkin" options={{ title: 'Body check-in', presentation: 'modal' }} />
        <Stack.Screen name="session" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="pro" options={{ title: '', presentation: 'modal' }} />
        <Stack.Screen name="welcome" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
