import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Artigo } from './tipos';

const CHAVE = 'favoritos-v1';

type Estado = {
  favoritos: Artigo[];
  ehFavorito: (id: string) => boolean;
  alternar: (a: Artigo) => void;
};

const Contexto = createContext<Estado | null>(null);

export function FavoritosProvider({ children }: { children: ReactNode }) {
  // Guarda o artigo inteiro, para continuar disponível mesmo quando sair do feed.
  const [favoritos, setFavoritos] = useState<Artigo[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((s) => s && setFavoritos(JSON.parse(s)))
      .catch(() => {});
  }, []);

  const alternar = useCallback((a: Artigo) => {
    setFavoritos((atual) => {
      const novo = atual.some((f) => f.id === a.id) ? atual.filter((f) => f.id !== a.id) : [a, ...atual];
      AsyncStorage.setItem(CHAVE, JSON.stringify(novo)).catch(() => {});
      return novo;
    });
  }, []);

  const valor = useMemo<Estado>(() => {
    const ids = new Set(favoritos.map((f) => f.id));
    return { favoritos, ehFavorito: (id) => ids.has(id), alternar };
  }, [favoritos, alternar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useFavoritos() {
  const v = useContext(Contexto);
  if (!v) throw new Error('useFavoritos fora do FavoritosProvider');
  return v;
}
