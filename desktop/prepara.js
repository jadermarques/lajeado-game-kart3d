// Copia o jogo para desktop/jogo (os mesmos arquivos que vão para o site, ver .github/workflows/pages.yml) e deixa
// as letras do Google guardadas junto, para o aplicativo funcionar sem internet. Uso: node desktop/prepara.js
const fs = require('fs'), path = require('path'), K = path.join(__dirname, '..'), D = path.join(__dirname, 'jogo');
const AGENTE = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
require('../scripts/monta').escreve(); // o jogo.js não fica no repositório
(async () => {
  fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
  for (const f of fs.readdirSync(K)) if (/^(index\.html|manifest\.webmanifest|pistas|horizonte|menu)$/.test(f) || /^[^.].*\.js$/.test(f) || /^data\d*\.json$/.test(f)) fs.cpSync(path.join(K, f), path.join(D, f), { recursive: true });
  const v = /VERSAO3D *= *'([^']+)'/.exec(fs.readFileSync(path.join(K, 'mundo.js'), 'utf8'))[1];
  fs.writeFileSync(path.join(D, 'v.txt'), 'app' + v.replace(/\D/g, ''));
  const pk = path.join(__dirname, 'package.json'), j = JSON.parse(fs.readFileSync(pk, 'utf8')); if (j.version !== v) { j.version = v; fs.writeFileSync(pk, JSON.stringify(j, null, 2) + '\n'); }
  // letras: baixa a folha de estilo e os arquivos .woff2 e aponta o index.html para a cópia
  let h = fs.readFileSync(path.join(D, 'index.html'), 'utf8'); const m = /<link href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)" rel="stylesheet">/.exec(h);
  if (!m) throw Error('não achei a linha das letras no index.html');
  try {
    let css = await (await fetch(m[1].replace(/&amp;/g, '&'), { headers: { 'user-agent': AGENTE } })).text(); const F = path.join(D, 'letras'); fs.mkdirSync(F); let n = 0;
    for (const u of [...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g) || [])]) { const nome = 'l' + (n++) + '.woff2', r = await fetch(u); if (!r.ok) throw Error('letra ' + r.status); fs.writeFileSync(path.join(F, nome), Buffer.from(await r.arrayBuffer())); css = css.split(u).join(nome); }
    if (!n) throw Error('folha de letras vazia'); fs.writeFileSync(path.join(F, 'letras.css'), css);
    h = h.replace(m[0], '<link href="letras/letras.css?Russo+One" rel="stylesheet">').replace(/<link rel="preconnect"[^>]*>\n?/g, ''); console.log('letras guardadas:', n);
  } catch (e) { console.log('AVISO: letras não baixadas (' + e.message + '); o aplicativo vai buscá-las na internet'); }
  fs.writeFileSync(path.join(D, 'index.html'), h);
  let n = 0, t = 0; (function conta(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) conta(p); else { n++; t += fs.statSync(p).size; } } })(D);
  console.log('jogo ' + v + ' copiado:', n, 'arquivos,', (t / 1e6).toFixed(0), 'MB');
})().catch(e => { console.error(e); process.exit(1); });
