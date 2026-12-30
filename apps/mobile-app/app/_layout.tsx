import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileLangProvider } from '@/i18n/MobileLangContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <MobileLangProvider>
        <StatusBar style="light" backgroundColor="#0A0A0C" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0A0A0C' },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </MobileLangProvider>
    </SafeAreaProvider>
  );
}
