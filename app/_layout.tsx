import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { ContadorVisitas } from '@/components/ContadorVisitas';
import { useColorScheme } from '@/components/useColorScheme';
import { cores } from '@/constants/theme';
import { FavoritosProvider } from '@/lib/favoritos';
import { FeedProvider } from '@/lib/feed';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const esquema = useColorScheme();
  const c = cores[esquema];
  const base = esquema === 'dark' ? DarkTheme : DefaultTheme;
  const tema = {
    ...base,
    colors: { ...base.colors, primary: c.primaria, background: c.fundo, card: c.cartao, text: c.texto, border: c.borda },
  };

  return (
    <ThemeProvider value={tema}>
      <FeedProvider>
        <FavoritosProvider>
          <StatusBar style={esquema === 'dark' ? 'light' : 'dark'} />
          <ContadorVisitas />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fundo } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="artigo" options={{ title: 'Artigo' }} />
            <Stack.Screen name="dia" options={{ title: 'Dia' }} />
          </Stack>
        </FavoritosProvider>
      </FeedProvider>
    </ThemeProvider>
  );
}
