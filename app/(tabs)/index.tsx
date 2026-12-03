import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { AvisoInstalar } from '@/components/AvisoInstalar';
import { Carregando, Marca } from '@/components/Comum';
import { Icone, Tela } from '@/components/ui';
import { VistaDia } from '@/components/VistaDia';
import { useCores } from '@/constants/theme';
import { useFeed } from '@/lib/feed';

export default function Hoje() {
  const c = useCores();
  const { feed, status, recarregar } = useFeed();
  const [atualizando, setAtualizando] = useState(false);
  const dia = feed?.dias[0];

  const aoAtualizar = async () => {
    setAtualizando(true);
    await recarregar();
    setAtualizando(false);
  };

  return (
    <Tela atualizando={atualizando} aoAtualizar={aoAtualizar}>
      <Marca />
      <AvisoInstalar />
      {status === 'ok' && dia ? (
        <>
          <VistaDia dia={dia} />
          {(feed?.dias.length ?? 0) > 1 ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push('/explorar')}
              style={({ pressed }) => [estilos.anteriores, { borderColor: c.borda, opacity: pressed ? 0.6 : 1 }]}>
              <Text style={[estilos.anterioresTexto, { color: c.primaria }]}>Ver os dias anteriores</Text>
              <Icone nome="seta" cor={c.primaria} tamanho={20} />
            </Pressable>
          ) : null}
        </>
      ) : status === 'ok' ? (
        <Text style={{ color: c.suave }}>Ainda não há resumos publicados.</Text>
      ) : (
        <Carregando />
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  anteriores: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderTopWidth: 1,
    marginTop: 18,
    paddingTop: 18,
  },
  anterioresTexto: { fontSize: 15.5, fontWeight: '600' },
});
