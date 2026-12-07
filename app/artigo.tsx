import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Share, StyleSheet, Text, View } from 'react-native';

import { Carregando } from '@/components/Comum';
import { BarraVoltar, Botao, Cartao, Chip, estilos as ui, SeloEstudo, Tela, TituloSecao } from '@/components/ui';
import { BASE_URL, NOME_APP } from '@/constants/site';
import { useCores } from '@/constants/theme';
import { diaMes } from '@/lib/datas';
import { useFavoritos } from '@/lib/favoritos';
import { useFeed } from '@/lib/feed';

export default function TelaArtigo() {
  const c = useCores();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status, artigoPorId, destaqueDe } = useFeed();
  const { favoritos, ehFavorito, alternar } = useFavoritos();
  const [aviso, setAviso] = useState('');

  const artigo = (id && artigoPorId(id)) || favoritos.find((f) => f.id === id);

  if (!artigo) {
    return (
      <Tela>
        <BarraVoltar />
        {status === 'carregando' ? (
          <Carregando />
        ) : (
          <Text style={[estilos.p, { color: c.suave }]}>
            Este artigo não está mais na lista recente. Procure por ele em Explorar.
          </Text>
        )}
      </Tela>
    );
  }

  const destaque = destaqueDe(artigo.id);
  const fav = ehFavorito(artigo.id);
  const tituloMostrado = artigo.titulo_pt ?? artigo.titulo;

  const abrirOriginal = () => {
    if (artigo.link) Linking.openURL(artigo.link);
  };

  const compartilhar = async () => {
    const texto = `${tituloMostrado} — resumo em português no ${NOME_APP}`;
    if (Platform.OS === 'web') {
      const url = `${window.location.origin}${BASE_URL}/artigo?id=${encodeURIComponent(artigo.id)}`;
      if (navigator.share) {
        await navigator.share({ title: tituloMostrado, text: texto, url }).catch(() => {});
      } else {
        await navigator.clipboard?.writeText(url).catch(() => {});
        setAviso('Link copiado!');
        setTimeout(() => setAviso(''), 2500);
      }
    } else {
      await Share.share({ message: `${texto}\n${artigo.link}` });
    }
  };

  return (
    <Tela>
      <BarraVoltar />

      <View style={estilos.chips}>
        <Chip texto={artigo.tema} />
        <SeloEstudo tipo={artigo.tipo_estudo} participantes={destaque?.participantes} />
      </View>

      <Text style={[ui.tituloSerif, estilos.titulo, { color: c.texto }]}>{tituloMostrado}</Text>
      {artigo.titulo_pt ? (
        <Text style={[estilos.original, { color: c.suave }]}>{artigo.titulo}</Text>
      ) : null}
      <Text style={[estilos.meta, { color: c.suave }]}>
        {[artigo.autores, artigo.revista, artigo.ano].filter(Boolean).join(' · ')}
      </Text>

      <TituloSecao>Resumo</TituloSecao>
      <Text style={[estilos.p, { color: c.texto }]}>{artigo.resumo}</Text>

      {destaque ? (
        <>
          <TituloSecao>Por que é destaque</TituloSecao>
          <Cartao estilo={{ borderLeftWidth: 4, borderLeftColor: c.destaque }}>
            <Text style={[estilos.p, { color: c.texto, marginBottom: 0 }]}>{destaque.texto}</Text>
          </Cartao>
        </>
      ) : null}

      <View style={estilos.botoes}>
        {artigo.link ? <Botao texto="Abrir o artigo original" icone="abrir" aoTocar={abrirOriginal} principal /> : null}
        <View style={estilos.linha}>
          <View style={{ flex: 1 }}>
            <Botao
              texto={fav ? 'Nos favoritos' : 'Favoritar'}
              icone={fav ? 'favorito' : 'favoritoVazio'}
              aoTocar={() => alternar(artigo)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Botao texto={aviso || 'Compartilhar'} icone="compartilhar" aoTocar={compartilhar} />
          </View>
        </View>
      </View>

      <Text style={[estilos.rodape, { color: c.suave }]}>
        Entrou no resumo de {diaMes(artigo.data)}. Resumo gerado por inteligência artificial a partir do abstract do
        artigo: confira sempre o original.
      </Text>
    </Tela>
  );
}

const estilos = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6, marginBottom: 14 },
  titulo: { fontSize: 27, lineHeight: 34 },
  original: { fontSize: 15, lineHeight: 21, fontStyle: 'italic', marginTop: 8 },
  meta: { fontSize: 14, marginTop: 10 },
  p: { fontSize: 16.5, lineHeight: 25, marginBottom: 8 },
  botoes: { gap: 10, marginTop: 26 },
  linha: { flexDirection: 'row', gap: 10 },
  rodape: { fontSize: 13, lineHeight: 19, marginTop: 22 },
});
