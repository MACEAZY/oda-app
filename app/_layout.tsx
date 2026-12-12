import React from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, PlusJakartaSans_300Light, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans';
import { DMMono_400Regular, DMMono_500Medium } from '@expo-google-fonts/dm-mono';
import { BagSheet } from '../src/components/BagSheet';
import { Toast } from '../src/components/Toast';
import { LookSheetHost } from '../src/components/LookSheetHost';
import { C, PHONE_W } from '../src/theme';
import { preloadSfx } from '../src/sound';

export default function Root() {
  const [ok] = useFonts({ PlusJakartaSans_300Light, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, DMMono_400Regular, DMMono_500Medium });
  React.useEffect(() => { preloadSfx(); }, []);
  if (!ok) return <View style={{ flex: 1, backgroundColor: C.ivory }} />;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: Platform.OS === 'web' ? '#D9D4CC' : C.ivory }}>
      <SafeAreaProvider>
        <View style={styles.phone}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ivory } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="product/[id]" options={{ animation: 'none' }} />
            <Stack.Screen name="ar/[id]" options={{ animation: 'fade' }} />
            <Stack.Screen name="welcome" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="view360/[id]" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="frames" options={{ animation: 'fade' }} />
            <Stack.Screen name="checkout" options={{ animation: 'none' }} />
            <Stack.Screen name="receipt" options={{ animation: 'fade' }} />
            <Stack.Screen name="track" options={{ animation: 'fade' }} />
          </Stack>
          <LookSheetHost />
          <BagSheet />
          <Toast />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  phone: Platform.OS === 'web'
    ? ({ flex: 1, width: '100%', maxWidth: PHONE_W, alignSelf: 'center', overflow: 'hidden', backgroundColor: C.ivory, boxShadow: '0 0 60px rgba(0,0,0,0.12)' } as any)
    : { flex: 1 },
});
