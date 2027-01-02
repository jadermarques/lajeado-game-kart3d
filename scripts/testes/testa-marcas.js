// Confere a regra das marcas: nenhum nome real (menos o da Galo Pneus) pode voltar a ser escrito no jogo.
// Uso: node scripts/testes/testa-marcas.js   (termina com erro e mostra onde está o nome)
// scripts/testes/marcas.txt guarda só o resumo (sha256) de cada nome real em minúsculas, para a lista não ficar escrita no repositório.
// Marca nova aprovada: node scripts/testes/testa-marcas.js + "Nome Real"
require('../monta').escreve(); // o jogo.js não fica no repositório: é montado aqui
const fs = require('fs'), path = require('path'), H = require('crypto'), R = path.join(__dirname, '../..'), L = path.join(__dirname, 'marcas.txt');
const h = s => H.createHash('sha256').update(s.toLowerCase()).digest('hex').slice(0, 16), lista = new Set(fs.readFileSync(L, 'utf8').split('\n').filter(Boolean));
if (process.argv[2] === '+') { process.argv.slice(3).forEach(n => lista.add(h(n))); fs.writeFileSync(L, [...lista].sort().join('\n') + '\n'); process.exit(); }
const js = d => fs.readdirSync(path.join(R, d)).filter(f => /\.(js|json|html)$/.test(f)).map(f => path.join(d, f));
const FORA = /^(galo\.js|scripts[\\/]testa-)/, arq = [...js('.'), ...js('scripts'), ...js('base')].filter(f => !FORA.test(f)), RUA = /^(rua|r\.|avenida|av\.?|travessa|rodovia|rs-|br-|ers-)\b/i, memo = new Map(); let ruim = 0;
// tenta o texto inteiro e cada sequência de até 5 palavras; id de código (uma palavra só, em minúsculas) não conta
const acha = t => { if (memo.has(t)) return memo.get(t); let r = null; const p = t.replace(/\\n/g, ' ').split(/[\s·|/]+/).filter(Boolean); fora: for (let i = 0; i < p.length; i++) for (let k = 1; k <= 5 && i + k <= p.length; k++) { const s = p.slice(i, i + k).join(' ').replace(/^[("]+|[),.:;"]+$/g, ''); if (s !== s.toLowerCase() && lista.has(h(s))) { r = s; break fora; } } memo.set(t, r); return r; };
for (const f of arq) {
  const s = fs.readFileSync(path.join(R, f), 'utf8').split('\n'); s.forEach((l, n) => { if (/^\s*\/\//.test(l) || /fillText\('(YOKOHAMA|PRINX)',w\*/.test(l)) return; /* comentário; pneus na fachada da Galo */ for (const m of l.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)) { let t = m[1] || m[2] || ''; if (t.length < 2 || t.length > 160 || /[{};=]/.test(t)) continue; if (t.includes('\\u')) try { t = JSON.parse('"' + t + '"'); } catch { } if (RUA.test(t)) continue; const a = acha(t); if (a) { ruim++; if (ruim < 60) console.log(`${f}:${n + 1}  ${a}  em "${t.slice(0, 80)}"`); } } });
}
console.log(ruim ? `${ruim} nomes reais no jogo` : 'nenhum nome real no jogo'); process.exit(ruim ? 1 : 0);
