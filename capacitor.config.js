// Configuração do Capacitor para o App de Pedal.
// Arquivo .js (em vez de .ts) para o Capacitor CLI não exigir TypeScript instalado.
const config = {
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

module.exports = config;
