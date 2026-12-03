# Musicoterapia em Dia

Resumos diários, em português, dos artigos científicos novos sobre musicoterapia e intervenções musicais em saúde.

A página busca toda manhã as publicações novas no PubMed e no Europe PMC. Os resumos são gerados por inteligência artificial (Claude) a partir do abstract de cada artigo. O conteúdo é informativo e educacional e não substitui a leitura do artigo original.

## Como funciona

- `public/feed.json`: os resumos dos últimos dias, que a página lê.
- `scripts/md-para-json.mjs`: converte os resumos diários em Markdown no `feed.json`.
- `scripts/publicar-resumos.sh`: roda o conversor e envia o `feed.json` novo para o GitHub (usado pela tarefa agendada todo dia).
- `app/`: as telas (Expo Router), que funcionam como página na internet (PWA) e, no futuro, como app de iPhone e Android.
- `.github/workflows/publicar.yml`: publica a página no GitHub Pages a cada mudança na branch `main`.

## Comandos

```bash
npm install
npm run atualizar-resumos   # gera public/feed.json a partir dos resumos em Markdown
npx expo start --web        # abre a página para testar
npm run gerar-site          # gera a versão final na pasta dist/
```
