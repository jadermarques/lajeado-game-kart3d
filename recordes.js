// Recordes da cidade (pedido de Jader, 30 dez 2026): os 10 melhores tempos de cada pista e cilindrada, de todos os aparelhos.
// A lista é pública e mora no GitHub (recordes.json, no galho "usuarios"). O jogo só lê; quem quer pôr o seu tempo abre um
// pedido lá pelo botão, e .github/workflows/recordes.yml confere e grava. Nada é enviado sem o jogador apertar o botão.
// Neste aparelho ficam os melhores tempos de cada usuário (localStorage 'lbk3-cid', em milésimos), contados desde a versão
// que criou esta lista: os recordes antigos ('lbk3-rec') podem ter vindo do Kart 2D e não dizem quem correu.
(function () {
  'use strict';
  const REPO = 'jadermarques/lajeado-game-kart3d', URLL = window.LBK_RECORDES || 'https://raw.githubusercontent.com/' + REPO + '/usuarios/recordes.json', CH = 'lbk3-cid', MAX = 10;
  const RU = /^[a-z][a-z0-9_]{2,11}$/, RK = /^\d{1,2}-[0-2]$/, bom = t => Number.isInteger(t) && t > 0 && t < 36e5, tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const SEMBOT = !/[?&]perf=auto/.test(location.search); // o piloto automático dos testes não marca tempo
  // ---------- tempos deste aparelho: {usuário ('' = sem perfil): {'pista-cc': {c: corrida, v: volta}}}
  let M = {}; try { const o = JSON.parse(localStorage.getItem(CH) || '{}'); for (const u in o) if (u === '' || RU.test(u)) for (const k in o[u]) if (RK.test(k)) for (const q of ['c', 'v']) if (bom(o[u][k][q])) poe(u, k, q, o[u][k][q]); } catch (e) { }
  function poe(u, k, q, t) { const m = tem(M, u) ? M[u] : M[u] = {}, r = m[k] || (m[k] = {}); if (r[q] && r[q] <= t) return false; r[q] = t; return true; }
  const salva = () => { try { localStorage.setItem(CH, JSON.stringify(M)); } catch (e) { } };
  const eu = () => window.LBKP && LBKP.atual() || null;
  function marca(k, q, s) { const t = Math.round(s * 1000); if (SEMBOT && RK.test(k) && bom(t) && poe(eu() ? eu().u : '', k, q, t)) salva(); }
  // perfil trocou de nome (para = nome novo) ou foi apagado (para vazio)
  function muda(de, para) { const m = tem(M, de) ? M[de] : null; if (!m) return; delete M[de]; if (para) for (const k in m) for (const q in m[k]) poe(para, k, q, m[k][q]); salva(); }
  // meus tempos: os do perfil atual e os corridos antes de haver perfil neste aparelho
  function meus() { const p = eu(), r = {}; for (const u of p ? [p.u, ''] : ['']) for (const k in (tem(M, u) ? M[u] : {})) for (const q in M[u][k]) { const o = r[k] || (r[k] = {}); if (!(o[q] <= M[u][k][q])) o[q] = M[u][k][q]; } return r; }
  // ---------- lista da cidade: {'pista-cc': {c: [{u, t, d}], v: [...]}}, do mais rápido para o mais lento
  let R = null, RT = 0, RP = null, falha = false;
  function limpa(j) { const r = {}; if (j && typeof j === 'object') for (const k in j) if (RK.test(k) && j[k]) { r[k] = {}; for (const q of ['c', 'v']) r[k][q] = (Array.isArray(j[k][q]) ? j[k][q] : []).filter(x => x && RU.test(x.u) && bom(x.t)).sort((a, b) => a.t - b.t).slice(0, MAX); } return r; }
  function busca(ja) { if (RP) return RP; if (R && !ja && Date.now() - RT < 60000) return Promise.resolve(R); const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
    return RP = fetch(URLL + '?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store', signal: c.signal }).then(r => r.ok ? r.json() : r.status === 404 ? {} : Promise.reject()).then(j => { R = limpa(j); RT = Date.now(); falha = false; return R; }).catch(() => { falha = true; return R; }).finally(() => { clearTimeout(t); RP = null; }); }
  const lista = (k, q) => R && R[k] && R[k][q] || [];
  // o que falta enviar: tempo melhor que o meu na lista e que entra entre os 10
  function pend() { const p = eu(), u = p ? p.u : '', m = meus(), r = []; if (!R) return r; for (const k in m) for (const q in m[k]) { const L = lista(k, q), e = L.find(x => x.u === u), o = L.filter(x => x.u !== u); if (e && e.t <= m[k][q]) continue; if (o.length >= MAX && o[MAX - 1].t <= m[k][q]) continue; r.push([k, q, m[k][q]]); } return r; }
  const link = (p, L) => 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent('recorde: ' + p.u) + '&body=' + encodeURIComponent('Código: ' + p.id + '\nTempos: ' + L.map(x => x[0] + x[1] + x[2]).join(' ') + '\n\nPedido para entrar nos recordes da cidade do Lajeado Bit Kart 3D. Não mude o título nem os números. É só confirmar.');
  // melhor da cidade numa pista: n e t = nome e tempo da corrida, nl e l = nome e tempo da volta (segundos); null se não há
  function cidade(ci, cc) { if (!R) busca(); const k = ci + '-' + cc, c = lista(k, 'c')[0], v = lista(k, 'v')[0]; return c || v ? { n: c ? c.u : null, t: c ? c.t / 1000 : null, nl: v ? v.u : null, l: v ? v.t / 1000 : null } : null; }

  // ---------- página "Recordes da cidade" (dentro da camada de menu.js) ----------
  const CSS = `
#mnu .rcs{position:absolute;left:3%;right:3%;top:calc(var(--u)*17);display:flex;gap:calc(var(--u)*2)}
#mnu .rcs div{flex:1;display:flex;justify-content:space-between;align-items:center;border-radius:calc(var(--u)*1.6);border:calc(var(--u)*.4) solid rgba(255,255,255,.2);background:rgba(13,11,42,.86);font-size:calc(var(--u)*3.7);line-height:1.1;min-width:0}
#mnu .rcs div.cc{flex:.45}#mnu .rcs b{font-weight:400;text-align:center}
#mnu .rcs i{font-style:normal;color:#ffd23f;padding:calc(var(--u)*1.3) calc(var(--u)*2.4);cursor:pointer}
#mnu .rct{position:absolute;left:3%;right:3%;top:calc(var(--u)*25.4);height:calc(var(--u)*50);display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*2)}
#mnu .rct>div{border-radius:calc(var(--u)*2);border:calc(var(--u)*.4) solid rgba(255,255,255,.22);background:rgba(13,11,42,.86);padding:calc(var(--u)*1.2) calc(var(--u)*2.4);min-width:0;overflow:hidden}
#mnu .rct h3{margin:0 0 calc(var(--u)*.8);font-size:calc(var(--u)*3);line-height:calc(var(--u)*3.6);color:#ffd23f;font-weight:700;letter-spacing:.06em}
#mnu .rct p{margin:0;display:flex;gap:calc(var(--u)*1.4);font-size:calc(var(--u)*3.2);line-height:calc(var(--u)*4.25);border-radius:calc(var(--u)*.6);padding:0 calc(var(--u)*.8);font-variant-numeric:tabular-nums}
#mnu .rct p span:first-child{width:calc(var(--u)*3.4);text-align:right;color:#b9b5df}#mnu .rct p span:nth-child(2){flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mnu .rct p.eu{background:#ffd23f;color:#16143a}#mnu .rct p.eu span:first-child{color:#16143a}
#mnu .rct .va{font-size:calc(var(--u)*3);line-height:1.25;color:#cfcbee;display:block;padding-top:calc(var(--u)*2)}
#mnu .rcm{position:absolute;left:3%;right:3%;top:calc(var(--u)*76.4);text-align:center;font-size:calc(var(--u)*2.8);line-height:1.2;color:#e6e3ff}
#mnu .rcb{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--u)*7.6);padding:calc(var(--u)*1) calc(var(--u)*5);border-radius:calc(var(--u)*4);background:linear-gradient(180deg,#ffe36b,#ffb81f);color:#1b1440;font-size:calc(var(--u)*3.8);cursor:pointer;white-space:nowrap;text-decoration:none}
#mnu.est .rcm{font-size:calc(var(--u)*2.4)}#mnu.est .rcs div{font-size:calc(var(--u)*2.9)}#mnu.est .rct p{font-size:calc(var(--u)*2.7);gap:calc(var(--u)*.8)}#mnu.est .rct>div{padding:calc(var(--u)*1.2)}#mnu.est .rcb{font-size:calc(var(--u)*3.2)}`;
  const S = { ci: 0, cc: 1, env: 0, bloq: false }; let muda1 = null, onde = null;
  const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const fmt = t => { const c = Math.floor(t / 10), m = Math.floor(c / 6000), s = Math.floor(c / 100) % 60; return (m ? m + ':' + String(s).padStart(2, '0') : s) + ',' + String(c % 100).padStart(2, '0'); };
  const pista = C => C.n.replace(/^CIRCUITO (D[AEO]S? )?/, '');
  // aviso e botão conforme a situação de quem joga
  function acao(A) {
    const p = eu(), n = pend(), qt = n.length === 1 ? 'MEU TEMPO' : 'MEUS ' + n.length + ' TEMPOS', dn = p && window.LBKP && LBKP.dono ? LBKP.dono(p.u) : '';
    if (!R) return { m: falha ? 'Sem ligação com a lista da cidade. Os seus tempos continuam guardados neste aparelho.' : 'Buscando a lista da cidade...', b: falha ? 'TENTAR DE NOVO' : '', f: () => atualiza(true) };
    if (!Object.keys(meus()).length) return { m: 'Os seus tempos entram aqui depois que você correr. Valem corrida, campeonato e online.' };
    if (!p) return n.length ? { m: 'Para pôr os seus tempos na lista, escolha antes um nome de usuário.', b: 'CRIAR MEU PERFIL', f: () => A.perfil() } : { m: 'Os seus tempos ainda não entram entre os 10 melhores.' };
    if (!n.length) return { m: 'Tudo certo, ' + p.u + ': nenhum tempo novo para enviar.' };
    if (dn && dn !== p.id) return { m: 'O nome ' + p.u + ' já é de outro jogador. Troque o seu para enviar os tempos.', b: 'TROCAR MEU NOME', f: () => A.perfil() };
    if (Date.now() - S.env < 6e5) return { m: 'Se você confirmou no GitHub, os tempos aparecem aqui em alguns minutos.', b: 'ENVIAR DE NOVO', h: link(p, n) };
    return { m: S.bloq ? 'O navegador não abriu a página. Toque no botão com o mouse ou com o dedo.' : 'O botão abre o GitHub, que pede uma conta gratuita. Lá é só confirmar. O usuário e os tempos ficam públicos.', b: 'ENVIAR ' + qt, h: link(p, n) };
  }
  function vai(A, ev) { const a = acao(A); if (!a.b) return; if (a.f) { a.f(); return; } if (ev) { S.env = Date.now(); S.bloq = false; setTimeout(muda1, 300); return; } // toque ou mouse: o próprio link abre
    const w = window.open(a.h, '_blank'); if (w) { try { w.opener = null; } catch (e) { } S.env = Date.now(); S.bloq = false; } else S.bloq = true; muda1(); }
  function atualiza(ja) { const f = () => muda1 && onde && onde.isConnected && muda1(); if (window.LBKP && LBKP.consulta) LBKP.consulta().then(f); busca(ja).then(f); }
  function entra(A, redesenha) { muda1 = redesenha; const u = A.ult(); if (A.CIRCS[u.ci]) S.ci = u.ci; S.cc = u.cc; S.bloq = false; atualiza(); }
  function troca(A, dp, dc) { S.ci = (S.ci + dp + A.CIRCS.length) % A.CIRCS.length; S.cc = (S.cc + dc + 3) % 3; A.sfx('item'); muda1(); }
  function desenha(el, A, volta) {
    onde = el; if (!document.getElementById('rc-css')) { const c = E('style'); c.id = 'rc-css'; c.textContent = CSS; document.head.append(c); }
    const h = E('h2', 't', 'RECORDES DA CIDADE'); h.append(E('small', '', 'OS 10 MELHORES DE CADA PISTA')); el.append(h);
    const vt = E('div', 'chip', '‹ VOLTAR'); vt.style.cssText = 'right:3%;top:calc(var(--u)*3);bottom:auto'; vt.onclick = volta; el.append(vt);
    const s = E('div', 'rcs'), sel = (c, x, a, b, f) => { const d = E('div', c), i = E('i', '', a), j = E('i', '', b); i.onclick = () => f(-1); j.onclick = () => f(1); d.append(i, E('b', 't', x), j); s.append(d); };
    sel('', pista(A.CIRCS[S.ci]), '◀', '▶', d => troca(A, d, 0)); sel('cc', A.CC[S.cc].n, '▲', '▼', d => troca(A, 0, d)); el.append(s);
    const g = E('div', 'rct'), k = S.ci + '-' + S.cc, u = eu() ? eu().u : '', m = meus()[k] || {};
    for (const [q, tit] of [['c', 'CORRIDA'], ['v', 'MELHOR VOLTA']]) { const d = E('div'), L = lista(k, q); d.append(E('h3', '', tit + (m[q] ? ' · SEU TEMPO ' + fmt(m[q]) : '')));
      L.forEach((x, i) => { const l = E('p', x.u === u ? 'eu' : ''); l.append(E('span', '', i + 1 + 'º'), E('span', '', x.u.toUpperCase()), E('span', '', fmt(x.t))); d.append(l); });
      if (R && !L.length) d.append(E('span', 'va', 'Ninguém entrou ainda nesta pista. O primeiro lugar está livre.')); g.append(d); }
    el.append(g); const a = acao(A); el.append(E('div', 'rcm', a.m));
    if (a.b) { const b = E(a.h ? 'a' : 'div', 'rcb f', a.b); if (a.h) { b.href = a.h; b.target = '_blank'; b.rel = 'noopener'; b.tabIndex = -1; } b.onclick = ev => vai(A, ev); el.append(b); }
  }
  function teclas(A, t) { if (t.esq) troca(A, -1, 0); if (t.dir) troca(A, 1, 0); if (t.cima) troca(A, 0, -1); if (t.baixo) troca(A, 0, 1); if (t.sim) vai(A); }
  addEventListener('focus', () => { if (onde && onde.isConnected && onde.classList.contains('on')) atualiza(true); });
  // linha da Garagem
  const resumo = () => { const n = pend().length; return n ? (n === 1 ? '1 tempo seu entra' : n + ' tempos seus entram') + ' na lista da cidade' : 'Os 10 melhores de cada pista, de todos os aparelhos'; };
  window.LBKREC = { marca, muda, meus, pend, busca, cidade, link, entra, desenha, teclas, resumo, S };
})();
