import { Tabs } from 'expo-router';
import { Platform, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icone, type NomeIcone } from '@/components/ui';
import { useCores } from '@/constants/theme';

function icone(nome: NomeIcone) {
  function IconeAba({ color }: { color: ColorValue }) {
    return <Icone nome={nome} cor={color} tamanho={24} />;
  }
  return IconeAba;
}

export default function TabLayout() {
  const c = useCores();
  const insets = useSafeAreaInsets();
  // Na web a barra padrão corta os nomes das abas: deixa mais alta, respeitando a borda do iPhone.
  const alturaWeb = Platform.OS === 'web' ? { height: 68 + insets.bottom, paddingTop: 4, paddingBottom: 6 + insets.bottom } : {};

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primaria,
        tabBarInactiveTintColor: c.suave,
        tabBarStyle: { backgroundColor: c.cartao, borderTopColor: c.borda, ...alturaWeb },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Hoje', tabBarIcon: icone('hoje') }} />
      <Tabs.Screen name="explorar" options={{ title: 'Explorar', tabBarIcon: icone('explorar') }} />
      <Tabs.Screen name="favoritos" options={{ title: 'Favoritos', tabBarIcon: icone('favoritoVazio') }} />
      <Tabs.Screen name="sobre" options={{ title: 'Sobre', tabBarIcon: icone('info') }} />
    </Tabs>
  );
}
