// ─── app/_layout.js ───────────────────────────────────────────────────────────
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor="#ffffff" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="redeem/coupons"   options={{ presentation: 'card' }} />
        <Stack.Screen name="redeem/foodbank"  options={{ presentation: 'card' }} />
        <Stack.Screen name="redeem/community" options={{ presentation: 'card' }} />
        <Stack.Screen name="redeem/pet"       options={{ presentation: 'card' }} />
        <Stack.Screen name="profile/family"   options={{ presentation: 'card' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
