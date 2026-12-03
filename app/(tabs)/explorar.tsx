import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { CartaoArtigo } from '@/components/CartaoArtigo';
import { Carregando } from '@/components/Comum';
import { estilos as ui, Chip, Icone, Tela, TituloSecao } from '@/components/ui';
import { useCores } from '@/constants/theme';
import { diaMes, rotuloRelativo } from '@/lib/datas';
import { buscar, useFeed } from '@/lib/feed';

export default function Explorar() {
  const c = useCores();
  const { feed, status, todosArtigos, temas } = useFeed();
  const [consulta, setConsulta] = useState('');
  const [tema, setTema] = useState<string | null>(null);

  const filtrando = consulta.trim().length > 0 || tema !== null;
  const resultados = useMemo(
    () => (filtrando ? buscar(todosArtigos, consulta, tema) : []),
    [filtrando, todosArtigos, consulta, tema],
  );

  return (
    <Tela>
      <Text style={[ui.tituloSerif, estilos.titulo, { color: c.texto }]}>Explorar</Text>

      <View style={[estilos.busca, { backgroundColor: c.cartao, borderColor: c.borda }]}>
        <Icone nome="buscar" cor={c.suave} tamanho={20} />
        <TextInput
          value={consulta}
          onChangeText={setConsulta}
          placeholder="Buscar: autismo, dor, RAS…"
          placeholderTextColor={c.suave}
          style={[estilos.campo, { color: c.texto }]}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Buscar artigos"
        />
        {consulta ? (
          <Pressable accessibilityLabel="Limpar busca" hitSlop={10} onPress={() => setConsulta('')}>
            <Text style={{ color: c.suave, fontSize: 16 }}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      {temas.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
          <Chip texto="Todos os temas" ativo={tema === null} aoTocar={() => setTema(null)} />
          {temas.map((t) => (
            <Chip key={t} texto={t} ativo={tema === t} aoTocar={() => setTema(tema === t ? null : t)} />
          ))}
        </ScrollView>
      ) : null}

      {status !== 'ok' ? (
        <Carregando />
      ) : filtrando ? (
        <>
          <TituloSecao>
            {resultados.length === 1 ? '1 artigo encontrado' : `${resultados.length} artigos encontrados`}
          </TituloSecao>
          {resultados.map((a) => (
            <CartaoArtigo key={a.id} artigo={a} mostrarTema={!tema} mostrarData />
          ))}
          {!resultados.length ? (
            <Text style={[estilos.vazio, { color: c.suave }]}>
              Nada encontrado. Tente outra palavra ou tire o filtro de tema.
            </Text>
          ) : null}
        </>
      ) : (
        <>
          <TituloSecao>Todos os dias</TituloSecao>
          {feed?.dias.map((d) => (
            <Pressable
              key={d.data}
              accessibilityRole="link"
              onPress={() => router.push({ pathname: '/dia', params: { data: d.data } })}
              style={({ pressed }) => [
                estilos.dia,
                { backgroundColor: c.cartao, borderColor: c.borda, opacity: pressed ? 0.7 : 1 },
              ]}>
              <View style={{ flex: 1 }}>
                <Text style={[estilos.diaRotulo, { color: c.primaria }]}>
                  {rotuloRelativo(d.data)} · {diaMes(d.data)}
                </Text>
                <Text style={[ui.tituloSerif, estilos.diaTitulo, { color: c.texto }]} numberOfLines={2}>
                  {d.destaques[0]?.titulo ?? (d.artigos.length ? d.artigos[0].titulo_pt ?? d.artigos[0].titulo : 'Sem publicações novas')}
                </Text>
                <Text style={[estilos.diaMeta, { color: c.suave }]}>
                  {d.artigos.length === 1 ? '1 artigo' : `${d.artigos.length} artigos`}
                </Text>
              </View>
              <Icone nome="seta" cor={c.suave} tamanho={22} />
            </Pressable>
          ))}
        </>
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: 32, lineHeight: 38, marginBottom: 16 },
  busca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  campo: { flex: 1, fontSize: 16, paddingVertical: 10, outlineStyle: 'none' } as object,
  chips: { gap: 8, paddingVertical: 14 },
  vazio: { fontSize: 15, lineHeight: 21, marginTop: 8 },
  dia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
  },
  diaRotulo: { fontSize: 12.5, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  diaTitulo: { fontSize: 17, lineHeight: 23, marginTop: 4 },
  diaMeta: { fontSize: 13, marginTop: 4 },
});
