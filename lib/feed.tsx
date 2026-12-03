import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { urlPublica } from '@/constants/site';
import type { Artigo, Dia, Feed } from './tipos';

const CHAVE_CACHE = 'feed-cache-v1';

type Estado = {
  status: 'carregando' | 'ok' | 'erro';
  feed: Feed | null;
  offline: boolean;
  recarregar: () => void;
  artigoPorId: (id: string) => Artigo | undefined;
  diaPorData: (data: string) => Dia | undefined;
  destaqueDe: (id: string) => Dia['destaques'][number] | undefined;
  todosArtigos: Artigo[];
  temas: string[];
};

const Contexto = createContext<Estado | null>(null);

export function FeedProvider({ children }: { children: ReactNode }) {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [status, setStatus] = useState<Estado['status']>('carregando');
  const [offline, setOffline] = useState(false);

  const carregar = useCallback(async () => {
    let temCache = false;
    try {
      const salvo = await AsyncStorage.getItem(CHAVE_CACHE);
      if (salvo) {
        setFeed(JSON.parse(salvo));
        setStatus('ok');
        temCache = true;
      }
    } catch {
      // cache corrompido: ignora
    }

    try {
      const resp = await fetch(`${urlPublica('feed.json')}?t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error(String(resp.status));
      const novo: Feed = await resp.json();
      setFeed(novo);
      setStatus('ok');
      setOffline(false);
      AsyncStorage.setItem(CHAVE_CACHE, JSON.stringify(novo)).catch(() => {});
    } catch {
      if (temCache) setOffline(true);
      else setStatus('erro');
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const valor = useMemo<Estado>(() => {
    const dias = feed?.dias ?? [];
    const todosArtigos = dias.flatMap((d) => d.artigos);
    const porId = new Map(todosArtigos.map((a) => [a.id, a]));
    const destaques = new Map(
      dias.flatMap((d) => d.destaques.filter((x) => x.artigo_id).map((x) => [x.artigo_id!, x] as const)),
    );
    const temas = Array.from(new Set(todosArtigos.map((a) => a.tema))).sort((a, b) => a.localeCompare(b, 'pt'));
    return {
      status,
      feed,
      offline,
      recarregar: carregar,
      artigoPorId: (id) => porId.get(id),
      diaPorData: (data) => dias.find((d) => d.data === data),
      destaqueDe: (id) => destaques.get(id),
      todosArtigos,
      temas,
    };
  }, [feed, status, offline, carregar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useFeed() {
  const v = useContext(Contexto);
  if (!v) throw new Error('useFeed fora do FeedProvider');
  return v;
}

/** Remove acentos e deixa minúsculo, para busca. */
export function normalizar(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function buscar(artigos: Artigo[], consulta: string, tema: string | null) {
  const termos = normalizar(consulta).split(/\s+/).filter(Boolean);
  return artigos.filter((a) => {
    if (tema && a.tema !== tema) return false;
    if (!termos.length) return true;
    const texto = normalizar(
      [a.titulo, a.titulo_pt, a.resumo, a.revista, a.autores, a.tema, a.tipo_estudo].join(' '),
    );
    return termos.every((t) => texto.includes(t));
  });
}

/** Estudos com evidência mais forte ganham selo colorido. */
export function evidenciaForte(tipo: string) {
  const t = normalizar(tipo);
  return /ensaio clinico randomizado|revisao sistematica|meta-analise|metanalise/.test(t);
}
