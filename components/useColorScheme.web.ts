import { useSyncExternalStore } from 'react';

// Na web a página é gerada antes (sem saber o tema do aparelho), então o primeiro
// desenho é sempre claro e, logo depois de carregar, troca para o tema do aparelho.
const consulta =
  typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function assinar(avisar: () => void) {
  consulta?.addEventListener('change', avisar);
  return () => consulta?.removeEventListener('change', avisar);
}

export function useColorScheme(): 'light' | 'dark' {
  return useSyncExternalStore(
    assinar,
    () => (consulta?.matches ? 'dark' : 'light'),
    () => 'light',
  );
}
