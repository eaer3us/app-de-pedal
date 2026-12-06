import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.everton.appdepedal',
  appName: 'App de Pedal',
  webDir: 'www',
  // IMPORTANTE (README do plugin @capacitor-community/background-geolocation):
  // sem useLegacyBridge: true, as atualizações de localização param depois
  // de ~5 minutos com o app em segundo plano no Android.
  android: {
    useLegacyBridge: true,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
