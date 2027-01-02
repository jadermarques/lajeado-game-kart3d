// Roda no GitHub Actions (recordes.yml): confere o pedido e grava os tempos em recordes.json, no galho "usuarios".
// Título e corpo vêm de qualquer pessoa: só passam pelas expressões abaixo, nunca por um comando.
// Quem garante de quem é o nome é a conta do GitHub: só a conta que reservou o usuário envia tempo por ele. Sem reserva, o
// pedido já reserva o nome, com as mesmas regras de usuarios.js. O tempo vem do aparelho do jogador e não dá para provar que
// é verdadeiro: aqui só se recusa o impossível (limites.json). O dono do repositório tira alguém da lista abrindo uma issue
// com o título "apagar-recorde: nome".
const { decide } = require('./usuarios'), LIM = require('./limites.json');
const MAX = 10, FOLGA = .8, CC = ['50cc', '100cc', '150cc']; // FOLGA: nas corridas simuladas a melhor volta ficou em 0,925 da referência
const mostra = t => { const c = Math.floor(t / 10), m = Math.floor(c / 6000); return (m ? m + ':' + String(Math.floor(c / 100) % 60).padStart(2, '0') : Math.floor(c / 100)) + ',' + String(c % 100).padStart(2, '0'); };
const tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// R = recordes, U = usuários; devolve { ok, msg, R (se mudou), reg (reserva nova) } sem alterar o que recebeu
function aplica(R, U, titulo, corpo, autor, dono, hoje) {
  R = JSON.parse(JSON.stringify(R)); const ap = (/^apagar-recorde:\s*([a-z][a-z0-9_]{2,11})\s*$/.exec(titulo || '') || [])[1];
  if (ap) { if (autor !== dono) return { ok: false, msg: 'Só o dono do jogo pode tirar um jogador da lista.' }; let n = 0; for (const k in R) for (const q of ['c', 'v']) { const a = R[k][q] || []; R[k][q] = a.filter(x => x.u !== ap); n += a.length - R[k][q].length; } return n ? { ok: true, R, msg: `**${ap}** saiu da lista (${n} tempos).` } : { ok: false, msg: `**${ap}** não tem tempos na lista.` }; }
  const u = (/^recorde:\s*([a-z][a-z0-9_]{2,11})\s*$/.exec(titulo || '') || [])[1], tx = (/^Tempos:((?: \d{1,2}-[0-2][cv]\d{4,7}){1,200})\s*$/m.exec((corpo || '').slice(0, 5000).replace(/\r/g, '')) || [])[1];
  if (!u || !tx) return { ok: false, msg: 'Pedido inválido. Envie os tempos pelo botão do jogo e não mude o título nem os números.' };
  let reg = null; if (tem(U, u)) { if (U[u].gh !== autor) return { ok: false, msg: `O nome **${u}** foi reservado por outra conta do GitHub. Troque o seu nome no jogo ou envie com a conta que fez a reserva.` }; }
  else { const d = decide(U, 'usuario: ' + u, corpo, autor, dono); if (!d.novo) return { ok: false, msg: d.msg }; reg = d.reg; }
  const L = []; let mudou = false; const vistos = new Set();
  for (const x of tx.trim().split(' ')) {
    const [, k, ci, cc, q, ts] = /^((\d{1,2})-([0-2]))([cv])(\d+)$/.exec(x), t = +ts, P = LIM[+ci]; if (vistos.has(k + q)) continue; vistos.add(k + q);
    const nome = (P ? P.n : 'Pista ' + ci) + ', ' + CC[cc] + ', ' + (q === 'c' ? 'corrida' : 'melhor volta') + ', ' + mostra(t);
    if (!P || String(+ci) !== ci) { L.push(nome + ': pista desconhecida'); continue; } if (t < P.ref[cc] * FOLGA * (q === 'c' ? P.laps : 1) || t >= 36e5) { L.push(nome + ': tempo fora do possível, não entrou'); continue; }
    const r = R[k] || (R[k] = { c: [], v: [] }), a = r[q] || (r[q] = []), meu = a.find(y => y.u === u);
    if (meu && meu.t <= t) { L.push(nome + `: a lista já tem um tempo seu igual ou melhor (${mostra(meu.t)})`); continue; }
    const b = a.filter(y => y.u !== u); b.push({ u, t, d: hoje }); b.sort((m, n) => m.t - n.t || (m.d < n.d ? -1 : m.d > n.d ? 1 : 0)); const pos = b.findIndex(y => y.u === u) + 1; if (pos > MAX) { L.push(nome + ': fora dos 10 melhores'); continue; }
    r[q] = b.slice(0, MAX); mudou = true; L.push(nome + `: **${pos}º lugar**`);
  }
  return { ok: mudou, R: mudou ? R : null, reg: mudou ? reg : null, u, msg: (mudou ? `Tempos de **${u}** na lista. O jogo mostra em alguns minutos.` : 'Nenhum tempo entrou na lista.') + '\n\n' + L.map(x => '- ' + x).join('\n') };
}
module.exports = { aplica, mostra };
if (require.main === module) (async () => {
  const { GH_TOKEN, TITULO, CORPO, AUTOR, DONO, NUMERO, GITHUB_REPOSITORY, GITHUB_SHA } = process.env, B = (process.env.GITHUB_API_URL || 'https://api.github.com') + '/repos/' + GITHUB_REPOSITORY;
  const api = async (c, m, b, aceita = []) => { const r = await fetch(B + c, { method: m || 'GET', headers: { authorization: 'Bearer ' + GH_TOKEN, accept: 'application/vnd.github+json' }, body: b && JSON.stringify(b) }); if (!r.ok && !aceita.includes(r.status)) throw Error(m + ' ' + c + ' ' + r.status + ' ' + await r.text()); return r.ok ? r.json() : null; };
  if (!await api('/git/ref/heads/usuarios', 'GET', null, [404])) await api('/git/refs', 'POST', { ref: 'refs/heads/usuarios', sha: GITHUB_SHA });
  const le = async n => { const f = await api('/contents/' + n + '?ref=usuarios', 'GET', null, [404]); return { sha: f ? f.sha : undefined, j: f ? JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')) : {} }; };
  const grava = (n, f, j, message) => api('/contents/' + n, 'PUT', { message, branch: 'usuarios', sha: f.sha, content: Buffer.from(JSON.stringify(j, null, 1) + '\n').toString('base64') }, [409, 422]);
  let r; for (let n = 0; ; n++) {
    const fu = await le('usuarios.json'), fr = await le('recordes.json'); r = aplica(fr.j, fu.j, TITULO, CORPO, AUTOR, DONO, new Date().toISOString().slice(0, 10)); if (!r.R) break;
    // a reserva vai primeiro; se outro pedido gravou antes, o GitHub recusa e tudo é conferido de novo com a lista atual
    if (!r.reg || await grava('usuarios.json', fu, { ...fu.j, [r.u]: r.reg }, 'Reserva o nome ' + r.u)) if (await grava('recordes.json', fr, r.R, r.u ? 'Tempos de ' + r.u : 'Tira um jogador dos recordes')) break;
    if (n > 7) throw Error('lista ocupada'); await new Promise(t => setTimeout(t, 1000 + Math.random() * 3000));
  }
  await api(`/issues/${NUMERO}/comments`, 'POST', { body: r.msg }); await api(`/issues/${NUMERO}`, 'PATCH', { state: 'closed', state_reason: r.ok ? 'completed' : 'not_planned' });
})().catch(e => { console.error(e); process.exit(1); });
