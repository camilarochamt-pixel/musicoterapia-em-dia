import { Platform } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';

const claro = {
  fundo: '#FAF6F0',
  cartao: '#FFFFFF',
  texto: '#1F2A2B',
  suave: '#66706F',
  borda: '#ECE4D8',
  primaria: '#1F6F6B',
  primariaSuave: '#E2EFED',
  destaque: '#B85A33',
  destaqueSuave: '#F8E8DF',
  sobrePrimaria: '#FFFFFF',
};

const escuro: typeof claro = {
  fundo: '#111716',
  cartao: '#1A2221',
  texto: '#ECE7DF',
  suave: '#9BA4A2',
  borda: '#2A3433',
  primaria: '#72C4BB',
  primariaSuave: '#1D3533',
  destaque: '#E8936C',
  destaqueSuave: '#3A2820',
  sobrePrimaria: '#0E1514',
};

export type Cores = typeof claro;

export const cores = { light: claro, dark: escuro };

export function useCores(): Cores {
  return cores[useColorScheme()];
}

export const fonteTitulo = Platform.select({
  web: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
  ios: 'Georgia',
  android: 'serif',
  default: undefined,
});

export const LARGURA_MAX = 720;
