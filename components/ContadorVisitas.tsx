import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { GOATCOUNTER } from '@/constants/site';

// Conta as visitas de forma anônima no GoatCounter (sem cookies e sem dados pessoais).
// Só roda na página publicada (o GoatCounter também ignora acessos de localhost).
// Como a página troca de tela sem recarregar, conta uma visita a cada tela aberta.

type GoatCounter = { no_onload?: boolean; count?: (dados: { path: string }) => void };
declare global {
  interface Window {
    goatcounter?: GoatCounter;
  }
}

let carregando: Promise<void> | null = null;

function carregarScript(codigo: string) {
  if (!carregando) {
    carregando = new Promise<void>((pronto, falhou) => {
      window.goatcounter = { no_onload: true }; // quem conta é o efeito abaixo, a cada troca de tela
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://gc.zgo.at/count.js';
      script.dataset.goatcounter = `https://${codigo}.goatcounter.com/count`;
      script.onload = () => pronto();
      script.onerror = () => falhou(new Error('contador bloqueado'));
      document.head.appendChild(script);
    });
  }
  return carregando;
}

export function ContadorVisitas() {
  const caminho = usePathname();

  useEffect(() => {
    if (Platform.OS !== 'web' || !GOATCOUNTER || process.env.NODE_ENV !== 'production') return;
    carregarScript(GOATCOUNTER)
      .then(() => window.goatcounter?.count?.({ path: caminho }))
      .catch(() => {}); // bloqueador de anúncios ou sem internet: a página segue normal
  }, [caminho]);

  return null;
}
