import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ColorValue,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { evidenciaForte } from '@/lib/feed';
import { fonteTitulo, LARGURA_MAX, useCores } from '@/constants/theme';

const ICONES = {
  hoje: { ios: 'sun.max', m: 'wb_sunny' },
  explorar: { ios: 'safari', m: 'explore' },
  favorito: { ios: 'star.fill', m: 'star' },
  favoritoVazio: { ios: 'star', m: 'star_border' },
  info: { ios: 'info.circle', m: 'info' },
  buscar: { ios: 'magnifyingglass', m: 'search' },
  abrir: { ios: 'arrow.up.right.square', m: 'open_in_new' },
  compartilhar: { ios: 'square.and.arrow.up', m: 'share' },
  voltar: { ios: 'chevron.left', m: 'arrow_back' },
  seta: { ios: 'chevron.right', m: 'chevron_right' },
  livro: { ios: 'book', m: 'auto_stories' },
} as const;

export type NomeIcone = keyof typeof ICONES;

export function Icone({ nome, cor, tamanho = 22 }: { nome: NomeIcone; cor: ColorValue; tamanho?: number }) {
  const i = ICONES[nome];
  if (nome === 'favorito' && Platform.OS === 'web') {
    // Na web o símbolo da estrela sai sempre vazado; usa a estrela cheia do texto.
    return (
      <View style={{ width: tamanho, height: tamanho, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: cor, fontSize: tamanho * 0.95, lineHeight: tamanho }}>★</Text>
      </View>
    );
  }
  return (
    <SymbolView
      name={{ ios: i.ios, android: i.m, web: i.m } as any}
      tintColor={cor}
      size={tamanho}
    />
  );
}

export function Tela({
  children,
  atualizando,
  aoAtualizar,
}: {
  children: ReactNode;
  atualizando?: boolean;
  aoAtualizar?: () => void;
}) {
  const c = useCores();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.fundo }}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        aoAtualizar ? <RefreshControl refreshing={!!atualizando} onRefresh={aoAtualizar} /> : undefined
      }
      contentContainerStyle={[estilos.conteudo, { paddingTop: insets.top + 18 }]}>
      {children}
    </ScrollView>
  );
}

export function BarraVoltar({ titulo }: { titulo?: string }) {
  const c = useCores();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Voltar"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={({ pressed }) => [estilos.voltar, { opacity: pressed ? 0.6 : 1 }]}>
      <Icone nome="voltar" cor={c.primaria} tamanho={22} />
      <Text style={[estilos.voltarTexto, { color: c.primaria }]}>{titulo ?? 'Voltar'}</Text>
    </Pressable>
  );
}

export function Chip({
  texto,
  ativo,
  forte,
  aoTocar,
  estilo,
  linhas = 1,
}: {
  texto: string;
  ativo?: boolean;
  forte?: boolean;
  aoTocar?: () => void;
  estilo?: ViewStyle;
  linhas?: number;
}) {
  const c = useCores();
  const fundo = ativo ? c.primaria : forte ? c.destaqueSuave : c.primariaSuave;
  const cor = ativo ? c.sobrePrimaria : forte ? c.destaque : c.primaria;
  const conteudo = (
    <Text style={[estilos.chipTexto, { color: cor }]} numberOfLines={linhas}>
      {texto}
    </Text>
  );
  if (!aoTocar) return <View style={[estilos.chip, { backgroundColor: fundo }, estilo]}>{conteudo}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!ativo }}
      onPress={aoTocar}
      style={({ pressed }) => [estilos.chip, { backgroundColor: fundo, opacity: pressed ? 0.7 : 1 }, estilo]}>
      {conteudo}
    </Pressable>
  );
}

/** Selo com o tipo de estudo e, quando houver, o número de participantes. */
export function SeloEstudo({
  tipo,
  participantes,
  estilo,
}: {
  tipo?: string;
  participantes?: string;
  estilo?: ViewStyle;
}) {
  const texto = [tipo, participantes].filter(Boolean).join(' · ');
  if (!texto) return null;
  return (
    <Chip
      texto={texto}
      forte={evidenciaForte(tipo ?? '')}
      linhas={2}
      estilo={{ alignSelf: 'flex-start', maxWidth: '100%', borderRadius: 14, ...estilo }}
    />
  );
}

export function TituloSecao({ children, estilo }: { children: ReactNode; estilo?: TextStyle }) {
  const c = useCores();
  return <Text style={[estilos.secao, { color: c.suave }, estilo]}>{children}</Text>;
}

export function Botao({
  texto,
  icone,
  aoTocar,
  principal,
}: {
  texto: string;
  icone?: NomeIcone;
  aoTocar: () => void;
  principal?: boolean;
}) {
  const c = useCores();
  const cor = principal ? c.sobrePrimaria : c.primaria;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={aoTocar}
      style={({ pressed }) => [
        estilos.botao,
        principal
          ? { backgroundColor: c.primaria }
          : { backgroundColor: c.cartao, borderColor: c.borda, borderWidth: 1 },
        { opacity: pressed ? 0.75 : 1 },
      ]}>
      {icone ? <Icone nome={icone} cor={cor} tamanho={20} /> : null}
      <Text style={[estilos.botaoTexto, { color: cor }]}>{texto}</Text>
    </Pressable>
  );
}

export function Cartao({ children, estilo }: { children: ReactNode; estilo?: ViewStyle }) {
  const c = useCores();
  return <View style={[estilos.cartao, { backgroundColor: c.cartao, borderColor: c.borda }, estilo]}>{children}</View>;
}

export const estilos = StyleSheet.create({
  conteudo: {
    width: '100%',
    maxWidth: LARGURA_MAX,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingBottom: 40,
  },
  voltar: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 6, marginBottom: 8 },
  voltarTexto: { fontSize: 16, fontWeight: '600' },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  chipTexto: { fontSize: 12.5, fontWeight: '600' },
  secao: {
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    marginTop: 26,
    marginBottom: 10,
  },
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  botaoTexto: { fontSize: 15.5, fontWeight: '600' },
  cartao: { borderWidth: 1, borderRadius: 16, padding: 16 },
  tituloSerif: { fontFamily: fonteTitulo, fontWeight: '600' },
});
