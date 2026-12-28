// Roda no GitHub Actions (usuarios.yml): valida o pedido e grava o nome em usuarios.json, no galho "usuarios".
// Título e corpo vêm de qualquer pessoa: só passam pelas expressões abaixo, nunca por um comando.
const MAX = 5; // nomes por conta do GitHub (o dono do repositório não tem limite)
function decide(L, titulo, corpo, autor, dono) {
  const u = (/^usuario:\s*([a-z][a-z0-9_]{2,11})\s*$/.exec(titulo || '') || [])[1], id = (/C[óo]digo:\s*([0-9a-f]{16})\b/.exec(corpo || '') || [])[1];
  if (!u || !id) return { ok: false, msg: 'Pedido inválido. Abra a reserva pelo botão do jogo e não mude o título nem o código.' };
  if (Object.prototype.hasOwnProperty.call(L, u)) return L[u].id === id ? { ok: true, msg: `O nome **${u}** já está reservado para você.` } : { ok: false, msg: `O nome **${u}** já é de outro jogador. Escolha outro no jogo.` };
  if (autor !== dono && Object.values(L).filter(x => x.gh === autor).length >= MAX) return { ok: false, msg: `Cada conta do GitHub pode reservar até ${MAX} nomes.` };
  return { ok: true, novo: u, reg: { id, gh: autor, d: new Date().toISOString().slice(0, 10) }, msg: `O nome **${u}** está reservado para você. O jogo mostra a confirmação em alguns minutos.` };
}
module.exports = { decide };
if (require.main === module) (async () => {
  const { GH_TOKEN, TITULO, CORPO, AUTOR, DONO, NUMERO, GITHUB_REPOSITORY, GITHUB_SHA } = process.env, B = 'https://api.github.com/repos/' + GITHUB_REPOSITORY;
  const api = async (c, m, b, aceita = []) => { const r = await fetch(B + c, { method: m || 'GET', headers: { authorization: 'Bearer ' + GH_TOKEN, accept: 'application/vnd.github+json' }, body: b && JSON.stringify(b) }); if (!r.ok && !aceita.includes(r.status)) throw Error(m + ' ' + c + ' ' + r.status + ' ' + await r.text()); return r.ok ? r.json() : null; };
  if (!await api('/git/ref/heads/usuarios', 'GET', null, [404])) await api('/git/refs', 'POST', { ref: 'refs/heads/usuarios', sha: GITHUB_SHA });
  let r; for (let n = 0; ; n++) {
    const f = await api('/contents/usuarios.json?ref=usuarios', 'GET', null, [404]), L = f ? JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')) : {}; r = decide(L, TITULO, CORPO, AUTOR, DONO); if (!r.novo) break;
    L[r.novo] = r.reg; if (await api('/contents/usuarios.json', 'PUT', { message: 'Reserva o nome ' + r.novo, branch: 'usuarios', sha: f ? f.sha : undefined, content: Buffer.from(JSON.stringify(L, null, 1) + '\n').toString('base64') }, [409, 422])) break;
    if (n > 5) throw Error('lista ocupada'); await new Promise(t => setTimeout(t, 1000 + Math.random() * 3000)); // outro pedido gravou antes: confere de novo
  }
  await api(`/issues/${NUMERO}/comments`, 'POST', { body: r.msg }); await api(`/issues/${NUMERO}`, 'PATCH', { state: 'closed', state_reason: r.ok ? 'completed' : 'not_planned' });
})().catch(e => { console.error(e); process.exit(1); });
