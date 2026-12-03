import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Botao, Icone } from '@/components/ui';
import { NOME_APP } from '@/constants/site';
import { useCores } from '@/constants/theme';
import { useFeed } from '@/lib/feed';

export function Marca() {
  const c = useCores();
  const { offline } = useFeed();
  return (
    <View style={e.marca}>
      <View style={e.marcaEsq}>
        <Icone nome="livro" cor={c.primaria} tamanho={20} />
        <Text style={[e.marcaTexto, { color: c.primaria }]}>{NOME_APP}</Text>
      </View>
      {offline ? (
        <View style={[e.offline, { backgroundColor: c.destaqueSuave }]}>
          <Text style={[e.offlineTexto, { color: c.destaque }]}>sem internet</Text>
        </View>
      ) : null}
    </View>
  );
}

export function Carregando() {
  const c = useCores();
  const { status, recarregar } = useFeed();
  if (status === 'erro') {
    return (
      <View style={e.centro}>
        <Text style={[e.erro, { color: c.texto }]}>Não foi possível carregar os resumos.</Text>
        <Text style={[e.erroSub, { color: c.suave }]}>Confira sua conexão com a internet.</Text>
        <Botao texto="Tentar de novo" aoTocar={recarregar} principal />
      </View>
    );
  }
  return (
    <View style={e.centro}>
      <ActivityIndicator color={c.primaria} />
    </View>
  );
}

const e = StyleSheet.create({
  marca: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  marcaEsq: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  marcaTexto: { fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
  offline: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  offlineTexto: { fontSize: 12, fontWeight: '700' },
  centro: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 10 },
  erro: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  erroSub: { fontSize: 14.5, textAlign: 'center', marginBottom: 8 },
});
