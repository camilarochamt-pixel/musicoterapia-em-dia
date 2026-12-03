import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { estilos as ui, Icone, SeloEstudo } from '@/components/ui';
import { useCores } from '@/constants/theme';
import { curta } from '@/lib/datas';
import { useFavoritos } from '@/lib/favoritos';
import type { Artigo } from '@/lib/tipos';

export function CartaoArtigo({
  artigo,
  mostrarTema,
  mostrarData,
}: {
  artigo: Artigo;
  mostrarTema?: boolean;
  mostrarData?: boolean;
}) {
  const c = useCores();
  const { ehFavorito, alternar } = useFavoritos();
  const fav = ehFavorito(artigo.id);
  const meta = [mostrarTema && artigo.tema, artigo.revista, artigo.ano, mostrarData && `entrou em ${curta(artigo.data)}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={[estilos.cartao, { backgroundColor: c.cartao, borderColor: c.borda }]}>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push({ pathname: '/artigo', params: { id: artigo.id } })}
        style={({ pressed }) => [estilos.area, { opacity: pressed ? 0.7 : 1 }]}>
        <View style={estilos.linhaSelo}>
          <SeloEstudo tipo={artigo.tipo_estudo} />
        </View>
        <Text style={[ui.tituloSerif, estilos.titulo, { color: c.texto }]}>{artigo.titulo_pt ?? artigo.titulo}</Text>
        {meta ? <Text style={[estilos.meta, { color: c.suave }]}>{meta}</Text> : null}
        <Text numberOfLines={3} style={[estilos.resumo, { color: c.texto }]}>
          {artigo.resumo}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={fav ? 'Tirar dos favoritos' : 'Guardar nos favoritos'}
        hitSlop={12}
        onPress={() => alternar(artigo)}
        style={({ pressed }) => [estilos.estrela, { opacity: pressed ? 0.5 : 1 }]}>
        <Icone nome={fav ? 'favorito' : 'favoritoVazio'} cor={fav ? c.destaque : c.suave} tamanho={24} />
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { borderWidth: 1, borderRadius: 16, marginBottom: 12, overflow: 'hidden' },
  area: { padding: 16 },
  linhaSelo: { paddingRight: 36, marginBottom: 10 },
  titulo: { fontSize: 18, lineHeight: 24 },
  meta: { fontSize: 13, marginTop: 6 },
  resumo: { fontSize: 14.5, lineHeight: 21, marginTop: 8, opacity: 0.9 },
  estrela: { position: 'absolute', top: 12, right: 12, padding: 2 },
});
