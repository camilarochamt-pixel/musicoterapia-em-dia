import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CartaoArtigo } from '@/components/CartaoArtigo';
import { SeloEstudo, estilos as ui, TituloSecao } from '@/components/ui';
import { useCores } from '@/constants/theme';
import { diaMes, rotuloRelativo } from '@/lib/datas';
import type { Destaque, Dia } from '@/lib/tipos';

function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`;
}

function CartaoDestaque({ d }: { d: Destaque }) {
  const c = useCores();
  const id = d.artigo_id;
  return (
    <Pressable
      disabled={!id}
      accessibilityRole={id ? 'link' : undefined}
      onPress={() => id && router.push({ pathname: '/artigo', params: { id } })}
      style={({ pressed }) => [
        estilos.destaque,
        { backgroundColor: c.cartao, borderColor: c.borda, opacity: pressed ? 0.75 : 1 },
      ]}>
      <View style={estilos.destaqueTopo}>
        <View style={[estilos.numero, { backgroundColor: c.destaqueSuave }]}>
          <Text style={[estilos.numeroTexto, { color: c.destaque }]}>{d.ordem}</Text>
        </View>
        <Text style={[estilos.kicker, { color: c.destaque }]}>Destaque</Text>
      </View>
      <Text style={[ui.tituloSerif, estilos.destaqueTitulo, { color: c.texto }]}>{d.titulo}</Text>
      <SeloEstudo tipo={d.estudo} participantes={d.participantes} estilo={{ marginTop: 10 }} />
      <Text numberOfLines={5} style={[estilos.destaqueTexto, { color: c.texto }]}>
        {d.texto}
      </Text>
      {id ? <Text style={[estilos.lerMais, { color: c.primaria }]}>Ler o resumo completo →</Text> : null}
    </Pressable>
  );
}

export function VistaDia({ dia }: { dia: Dia }) {
  const c = useCores();

  const temas: { tema: string; artigos: Dia['artigos'] }[] = [];
  for (const a of dia.artigos) {
    const grupo = temas.find((t) => t.tema === a.tema);
    if (grupo) grupo.artigos.push(a);
    else temas.push({ tema: a.tema, artigos: [a] });
  }

  return (
    <View>
      <Text style={[estilos.kicker, { color: c.primaria }]}>{rotuloRelativo(dia.data)}</Text>
      <Text style={[ui.tituloSerif, estilos.data, { color: c.texto }]}>{diaMes(dia.data)}</Text>
      <Text style={[estilos.resumoDia, { color: c.suave }]}>
        {dia.artigos.length
          ? `${plural(dia.artigos.length, 'artigo novo', 'artigos novos')} · ${plural(
              dia.destaques.length,
              'destaque',
              'destaques',
            )}`
          : 'Nenhuma publicação nova neste dia.'}
      </Text>

      {dia.destaques.length ? (
        <>
          <TituloSecao>Destaques do dia</TituloSecao>
          {dia.destaques.map((d) => (
            <CartaoDestaque key={d.ordem} d={d} />
          ))}
        </>
      ) : null}

      {dia.notas.map((n, i) => (
        <Text key={i} style={[estilos.nota, { color: c.suave, borderColor: c.borda }]}>
          {n}
        </Text>
      ))}

      {temas.map((t) => (
        <View key={t.tema}>
          <TituloSecao>
            {t.tema} · {t.artigos.length}
          </TituloSecao>
          {t.artigos.map((a) => (
            <CartaoArtigo key={a.id} artigo={a} />
          ))}
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  kicker: { fontSize: 13, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  data: { fontSize: 34, lineHeight: 40, marginTop: 2 },
  resumoDia: { fontSize: 15, marginTop: 6 },
  destaque: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 12 },
  destaqueTopo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  numero: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  numeroTexto: { fontWeight: '700', fontSize: 14 },
  destaqueTitulo: { fontSize: 19, lineHeight: 25 },
  destaqueTexto: { fontSize: 15, lineHeight: 22, marginTop: 8, opacity: 0.9 },
  lerMais: { fontSize: 14.5, fontWeight: '600', marginTop: 10 },
  nota: { fontSize: 13.5, fontStyle: 'italic', lineHeight: 19, borderLeftWidth: 3, paddingLeft: 10, marginTop: 4, marginBottom: 6 },
});
