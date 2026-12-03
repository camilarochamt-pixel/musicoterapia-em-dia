import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCores } from '@/constants/theme';

const CHAVE = 'aviso-instalar-fechado';

type EventoInstalar = Event & { prompt: () => Promise<void> };

// O Chrome (Android/computador) avisa quando a página pode ser instalada.
let eventoInstalar: EventoInstalar | null = null;
const ouvintes = new Set<() => void>();
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    eventoInstalar = e as EventoInstalar;
    ouvintes.forEach((f) => f());
  });
}

function jaInstalado() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** Faixa que ensina a colocar a página na tela inicial do celular (só na web). */
export function AvisoInstalar() {
  const c = useCores();
  const [visivel, setVisivel] = useState(false);
  const [podeInstalar, setPodeInstalar] = useState(false);
  const [ios, setIos] = useState(false);
  // Só pode aparecer depois de confirmar que a pessoa não fechou a faixa antes.
  const liberado = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || jaInstalado()) return;
    const ua = navigator.userAgent;
    const ehIos = /iphone|ipad|ipod/i.test(ua) || (ua.includes('Mac') && navigator.maxTouchPoints > 1);
    const celular = ehIos || /android|mobile/i.test(ua);
    const atualizar = () => {
      setPodeInstalar(!!eventoInstalar);
      if (liberado.current && eventoInstalar) setVisivel(true);
    };
    ouvintes.add(atualizar);
    AsyncStorage.getItem(CHAVE).then((fechado) => {
      setIos(ehIos);
      if (fechado) return;
      liberado.current = true;
      setPodeInstalar(!!eventoInstalar);
      if (celular || eventoInstalar) setVisivel(true);
    });
    return () => {
      ouvintes.delete(atualizar);
    };
  }, []);

  if (!visivel) return null;

  const fechar = () => {
    liberado.current = false;
    setVisivel(false);
    AsyncStorage.setItem(CHAVE, '1').catch(() => {});
  };

  const instalar = async () => {
    if (!eventoInstalar) return;
    await eventoInstalar.prompt();
    eventoInstalar = null;
    fechar();
  };

  return (
    <View style={[estilos.caixa, { backgroundColor: c.primariaSuave, borderColor: c.borda }]}>
      <View style={{ flex: 1 }}>
        <Text style={[estilos.titulo, { color: c.texto }]}>Coloque na tela do seu celular</Text>
        {podeInstalar ? (
          <Text style={[estilos.texto, { color: c.texto }]}>
            Abre como um app, direto no resumo do dia.
          </Text>
        ) : ios ? (
          <Text style={[estilos.texto, { color: c.texto }]}>
            No Safari, toque em <Text style={estilos.negrito}>Compartilhar</Text> (o quadrado com a seta) e depois em{' '}
            <Text style={estilos.negrito}>Adicionar à Tela de Início</Text>.
          </Text>
        ) : (
          <Text style={[estilos.texto, { color: c.texto }]}>
            No Chrome, abra o menu <Text style={estilos.negrito}>⋮</Text> e toque em{' '}
            <Text style={estilos.negrito}>Instalar app</Text> ou{' '}
            <Text style={estilos.negrito}>Adicionar à tela inicial</Text>.
          </Text>
        )}
        {podeInstalar ? (
          <Pressable
            accessibilityRole="button"
            onPress={instalar}
            style={({ pressed }) => [estilos.botao, { backgroundColor: c.primaria, opacity: pressed ? 0.8 : 1 }]}>
            <Text style={[estilos.botaoTexto, { color: c.sobrePrimaria }]}>Instalar</Text>
          </Pressable>
        ) : null}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Fechar aviso" hitSlop={12} onPress={fechar}>
        <Text style={[estilos.fechar, { color: c.suave }]}>✕</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: { flexDirection: 'row', gap: 12, borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 20 },
  titulo: { fontSize: 15.5, fontWeight: '700' },
  texto: { fontSize: 14.5, lineHeight: 20, marginTop: 4 },
  negrito: { fontWeight: '700' },
  botao: { alignSelf: 'flex-start', marginTop: 10, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  botaoTexto: { fontWeight: '700', fontSize: 14.5 },
  fechar: { fontSize: 16, padding: 2 },
});
