#!/bin/bash
# Atualiza a página com os resumos diários: converte os .md em public/feed.json
# e envia para o GitHub, que publica a página sozinho em uns 2 minutos.
#
# Uso: bash scripts/publicar-resumos.sh ["<pasta dos resumos>"]
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

SITE="$(cd "$(dirname "$0")/.." && pwd)"
RESUMOS="${1:-$HOME/Documents/Artigos Musicterapia/Resumos diários}"
ENDERECO="https://camilarochamt-pixel.github.io/musicoterapia-em-dia/"

cd "$SITE"
git pull --rebase --quiet
node scripts/md-para-json.mjs "$RESUMOS"

git add public/feed.json
if git diff --cached --quiet; then
  echo "Nada novo para publicar. Página: $ENDERECO"
  exit 0
fi

git commit --quiet -m "Resumos de $(date +%d/%m/%Y)"
git push --quiet
echo "Publicado! A página atualiza em uns 2 minutos: $ENDERECO"
