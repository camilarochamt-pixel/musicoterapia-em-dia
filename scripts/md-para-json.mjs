#!/usr/bin/env node
// Converte os resumos diários em Markdown (gerados pela tarefa agendada)
// no arquivo public/feed.json que a página lê.
//
// Uso: node scripts/md-para-json.mjs "<pasta dos resumos>" [saida.json]

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const pasta = process.argv[2];
const saida = process.argv[3] ?? fileURLToPath(new URL('../public/feed.json', import.meta.url));
const MAX_DIAS = 90;

if (!pasta) {
  console.error('Uso: node scripts/md-para-json.mjs "<pasta dos resumos>" [saida.json]');
  process.exit(1);
}

const limpar = (s) =>
  s
    .replace(/\*\*/g, '')
    .replace(/(^|\s)\*([^*]+)\*/g, '$1$2')
    .replace(/`/g, '')
    .trim();

const tirarItalico = (s) => s.trim().replace(/^\*(.*)\*$/, '$1').trim();

function idDoLink(url, titulo) {
  const base = url
    ? url.replace(/^https?:\/\/(dx\.)?doi\.org\//, '').replace(/^https?:\/\//, '')
    : titulo;
  return base
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

// Palavras com que costuma começar o tipo de estudo no parênteses do destaque.
const TIPO_ESTUDO = /^(ensaio|revis|meta|estudo|coorte|caso|relato|s[eé]rie|protocolo|an[aá]lise|piloto|quase|transversal|qualitativ|m[eé]todos|preprint|experiment|levantamento)/i;

/**
 * Tira do fim do título do destaque o parênteses com o tipo de estudo e o "n":
 * "Título (ensaio clínico randomizado, n = 105)" →
 * { titulo: "Título", estudo: "ensaio clínico randomizado", participantes: "105 participantes" }
 */
function separarEstudo(tituloCompleto) {
  // Formato dos primeiros dias: "Título — tipo de estudo (Autor et al., Revista)".
  // Autor e revista já aparecem na página do artigo.
  const titulo = tituloCompleto.replace(/\s*\([^()]*\bet al\.[^()]*\)\s*$/, '');
  const traco = titulo.match(/^(.*\S)\s+[—–-]\s+([^—–]+)$/);
  if (traco && TIPO_ESTUDO.test(traco[2])) return { titulo: traco[1], estudo: traco[2].trim() };

  const m = titulo.match(/^(.*\S)\s*\(([^()]+)\)\s*$/);
  if (!m) return { titulo };
  let participantes;
  const partes = [];
  for (const parte of m[2].split(/,\s*/)) {
    const n = parte.match(/^n\s*=\s*(.+)$/i);
    if (n) participantes = /^[\d.\s]+$/.test(n[1]) ? `${n[1].trim()} participantes` : n[1].trim();
    else partes.push(parte.trim());
  }
  const estudo = partes.join(', ');
  // Parênteses que não fala do estudo (ex.: nome de um ensaio) fica no título.
  if (!participantes && !TIPO_ESTUDO.test(estudo)) return { titulo };
  return { titulo: m[1], estudo: estudo || undefined, participantes };
}

function palavras(s) {
  return new Set(
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 5),
  );
}

function parseArtigo(linhas, tema, data) {
  // linha 0: "- **Título original**"
  const titulo = limpar(linhas[0].replace(/^-\s*/, ''));
  const resto = linhas.slice(1).map((l) => l.trim()).filter(Boolean);
  let tituloPt;
  if (resto[0] && /^\*.*\*$/.test(resto[0])) {
    tituloPt = tirarItalico(resto.shift());
  }
  const meta = (resto.shift() ?? '').split(' · ').map((p) => p.trim());
  const url = meta.find((p) => /^https?:\/\//.test(p)) ?? '';
  const semUrl = meta.filter((p) => p !== url);
  const [autores = '', revista = '', ano = '', tipo = ''] = semUrl;
  return {
    id: idDoLink(url, titulo),
    data,
    tema,
    titulo,
    titulo_pt: tituloPt && tituloPt !== titulo ? tituloPt : undefined,
    autores,
    revista,
    ano,
    tipo_estudo: semUrl.slice(3).join(' · ') || tipo,
    link: url,
    resumo: limpar(resto.join(' ')),
  };
}

function parseDia(texto, data) {
  const linhas = texto.split('\n');
  let secao = 'intro';
  let tema = 'Outros';
  const intro = [];
  const destaques = [];
  const notas = [];
  const artigos = [];
  let blocoArtigo = null;

  const fecharArtigo = () => {
    if (blocoArtigo) artigos.push(parseArtigo(blocoArtigo, tema, data));
    blocoArtigo = null;
  };

  for (const linha of linhas) {
    if (/^---\s*$/.test(linha)) {
      fecharArtigo();
      secao = 'fim';
      continue;
    }
    if (linha.startsWith('# ')) continue;
    if (/^##\s+Destaques/i.test(linha)) {
      secao = 'destaques';
      continue;
    }
    if (/^##\s+Todos/i.test(linha)) {
      secao = 'artigos';
      continue;
    }
    if (secao === 'artigos' && linha.startsWith('### ')) {
      fecharArtigo();
      tema = linha.replace(/^###\s+/, '').trim();
      continue;
    }

    if (secao === 'intro') {
      if (linha.trim()) intro.push(linha.trim());
    } else if (secao === 'destaques') {
      const m = linha.match(/^\*\*(\d+)\.\s*(.+?)\*\*\s*$/);
      if (m) {
        destaques.push({ ordem: Number(m[1]), ...separarEstudo(limpar(m[2])), texto: '' });
      } else if (/^\*[^*].*\*$/.test(linha.trim())) {
        notas.push(tirarItalico(linha));
      } else if (linha.trim() && destaques.length) {
        const d = destaques[destaques.length - 1];
        d.texto = (d.texto + ' ' + limpar(linha)).trim();
      }
    } else if (secao === 'artigos') {
      if (/^-\s+\*\*/.test(linha)) {
        fecharArtigo();
        blocoArtigo = [linha];
      } else if (blocoArtigo && linha.trim()) {
        blocoArtigo.push(linha);
      }
    }
  }
  fecharArtigo();

  // Liga cada destaque ao artigo mais parecido (autor + palavras em comum).
  for (const d of destaques) {
    const pd = palavras(d.titulo + ' ' + d.texto);
    let melhor = null;
    let melhorNota = 0;
    for (const a of artigos) {
      const pa = palavras([a.titulo_pt, a.titulo, a.resumo].join(' '));
      let nota = 0;
      for (const w of pd) if (pa.has(w)) nota++;
      const sobrenome = a.autores.split(/\s+/)[0];
      if (sobrenome && d.titulo.includes(sobrenome)) nota += 10;
      if (nota > melhorNota) {
        melhorNota = nota;
        melhor = a;
      }
    }
    if (melhor && melhorNota >= 4) {
      d.artigo_id = melhor.id;
      // Sem parênteses no título: usa o tipo de estudo do próprio artigo no selo.
      if (!d.estudo && melhor.tipo_estudo) d.estudo = melhor.tipo_estudo;
    }
  }

  return { data, intro: limpar(intro.join(' ')), destaques, notas, artigos };
}

const arquivos = readdirSync(pasta)
  .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
  .sort()
  .reverse()
  .slice(0, MAX_DIAS);

const dias = arquivos.map((f) => parseDia(readFileSync(join(pasta, f), 'utf8'), f.slice(0, 10)));

// Só regrava o arquivo se os resumos mudaram (evita publicar à toa).
let anterior = null;
try {
  anterior = JSON.parse(readFileSync(saida, 'utf8'));
} catch {
  // ainda não existe
}
const mudou = !anterior || JSON.stringify(anterior.dias) !== JSON.stringify(dias);
if (mudou) {
  const feed = { atualizado_em: new Date().toISOString(), dias };
  mkdirSync(dirname(saida), { recursive: true });
  writeFileSync(saida, JSON.stringify(feed, null, 2) + '\n');
}

const total = dias.reduce((n, d) => n + d.artigos.length, 0);
console.log(`${dias.length} dias, ${total} artigos → ${saida}${mudou ? '' : ' (sem mudanças)'}`);
for (const d of dias) {
  const ligados = d.destaques.filter((x) => x.artigo_id).length;
  console.log(`  ${d.data}: ${d.artigos.length} artigos, ${d.destaques.length} destaques (${ligados} ligados)`);
}
