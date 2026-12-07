import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Nome provisório: troque aqui e em app.json / public/manifest.json.
export const NOME_APP = 'Musicoterapia em Dia';

// Seção "Quem faz" da tela Sobre (deixe vazio para esconder).
export const AUTORA = 'Camila Rocha';
export const PROFISSAO = 'musicoterapeuta';
export const INSTAGRAM = 'mt.camilarocha'; // só o @, sem o link

// Contador de visitas anônimo (goatcounter.com, sem cookies): o "código" do painel,
// ex.: 'musicoterapiaemdia' para musicoterapiaemdia.goatcounter.com. Vazio = não conta.
export const GOATCOUNTER = 'musicoterapiaemdia';

// Endereço público da página, usado pelo app nativo (iPhone/Android) quando for para as lojas.
export const SITE_URL = '';

const baseUrl = String(
  (Constants.expoConfig?.experiments as { baseUrl?: string } | undefined)?.baseUrl ?? '',
).replace(/\/$/, '');

/** Caminho de um arquivo da pasta public/, já com o prefixo do site (GitHub Pages). */
export function urlPublica(caminho: string) {
  const limpo = caminho.replace(/^\//, '');
  if (Platform.OS === 'web') return `${baseUrl}/${limpo}`;
  return `${SITE_URL}/${limpo}`;
}

export const BASE_URL = baseUrl;
