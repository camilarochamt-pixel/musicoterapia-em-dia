import { StyleSheet, Text, View } from 'react-native';

import { CartaoArtigo } from '@/components/CartaoArtigo';
import { estilos as ui, Icone, Tela } from '@/components/ui';
import { useCores } from '@/constants/theme';
import { useFavoritos } from '@/lib/favoritos';

export default function Favoritos() {
  const c = useCores();
  const { favoritos } = useFavoritos();

  return (
    <Tela>
      <Text style={[ui.tituloSerif, estilos.titulo, { color: c.texto }]}>Favoritos</Text>
      {favoritos.length ? (
        <>
          <Text style={[estilos.sub, { color: c.suave }]}>
            {favoritos.length === 1 ? '1 artigo guardado' : `${favoritos.length} artigos guardados`} neste aparelho.
          </Text>
          {favoritos.map((a) => (
            <CartaoArtigo key={a.id} artigo={a} mostrarTema mostrarData />
          ))}
        </>
      ) : (
        <View style={[estilos.vazio, { borderColor: c.borda }]}>
          <Icone nome="favoritoVazio" cor={c.destaque} tamanho={36} />
          <Text style={[estilos.vazioTitulo, { color: c.texto }]}>Nenhum favorito ainda</Text>
          <Text style={[estilos.vazioTexto, { color: c.suave }]}>
            Toque na estrela de um artigo para guardá-lo aqui e ler com calma depois. Seus favoritos ficam salvos só neste
            aparelho.
          </Text>
        </View>
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: 32, lineHeight: 38, marginBottom: 6 },
  sub: { fontSize: 14.5, marginBottom: 16 },
  vazio: {
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 18,
    padding: 28,
    marginTop: 16,
    gap: 8,
  },
  vazioTitulo: { fontSize: 17, fontWeight: '700' },
  vazioTexto: { fontSize: 15, lineHeight: 21, textAlign: 'center', maxWidth: 380 },
});
