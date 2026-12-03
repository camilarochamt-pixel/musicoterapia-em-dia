import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Nome provisório: troque aqui e em app.json / public/manifest.json.
export const NOME_APP = 'Musicoterapia em Dia';

// Preencha para aparecer a seção "Quem faz" na tela Sobre (deixe vazio para esconder).
export const AUTORA = '';
export const INSTAGRAM = ''; // ex.: 'https://instagram.com/seu_perfil'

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
