import { router, Stack } from 'expo-router';
import { Text } from 'react-native';

import { Botao, estilos as ui, Tela } from '@/components/ui';
import { useCores } from '@/constants/theme';

export default function NaoEncontrado() {
  const c = useCores();
  return (
    <>
      <Stack.Screen options={{ title: 'Página não encontrada' }} />
      <Tela>
        <Text style={[ui.tituloSerif, { fontSize: 28, color: c.texto, marginBottom: 10 }]}>Página não encontrada</Text>
        <Text style={{ fontSize: 15.5, color: c.suave, marginBottom: 20 }}>Esse endereço não existe por aqui.</Text>
        <Botao texto="Ir para o resumo de hoje" aoTocar={() => router.replace('/')} principal />
      </Tela>
    </>
  );
}
