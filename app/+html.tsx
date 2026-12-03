import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { ReactNode } from 'react';

import appJson from '../app.json';

// Este arquivo só roda na web, na hora de gerar as páginas (não tem acesso ao navegador).
const BASE = String((appJson.expo as { experiments?: { baseUrl?: string } }).experiments?.baseUrl ?? '').replace(
  /\/$/,
  '',
);
const PRODUCAO = process.env.NODE_ENV === 'production';

const registrarSW = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('${BASE}/sw.js', { scope: '${BASE}/' }).catch(function () {});
    // Já na primeira visita, guarda a página e os arquivos dela para abrir sem internet depois.
    navigator.serviceWorker.ready.then(function () {
      var urls = [location.origin + '${BASE}/', location.href.split('#')[0]]
        .concat(performance.getEntriesByType('resource').map(function (e) { return e.name; }))
        .filter(function (u) { return u.indexOf(location.origin) === 0 && u.indexOf('feed.json') === -1; });
      caches.open('musicoterapia-v1').then(function (c) {
        urls.forEach(function (u) { c.add(u).catch(function () {}); });
      });
    });
  });
}`;

const fundo = `
body { background-color: #FAF6F0; }
@media (prefers-color-scheme: dark) {
  body { background-color: #111716; }
}`;

export default function Root({ children }: { children: ReactNode }) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta
          name="description"
          content="Resumos diários, em português, dos artigos científicos novos sobre musicoterapia."
        />
        <meta name="theme-color" content="#1F6F6B" />
        <link rel="manifest" href={`${BASE}/manifest.json`} />
        <link rel="icon" type="image/png" href={`${BASE}/icons/favicon-48.png`} />
        <link rel="apple-touch-icon" href={`${BASE}/icons/apple-touch-icon.png`} />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Musicoterapia" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: fundo }} />
        {PRODUCAO ? <script dangerouslySetInnerHTML={{ __html: registrarSW }} /> : null}
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
