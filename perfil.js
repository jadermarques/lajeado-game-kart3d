// Perfil do jogador (campeonato e online): nome completo, nome de usuário, avatar e kart.
// Fica guardado só neste navegador. A lista de nomes reservados é pública e mora no GitHub (galho "usuarios"):
// o jogo consulta a lista; quem quer garantir o nome abre um pedido lá, e .github/workflows/usuarios.yml confere e registra.
// O nome completo nunca sai do aparelho. Para trocar por um banco de dados depois, basta refazer o bloco RESERVA.
(function () {
  'use strict';
  const CH = 'lbk3-perfis', RE = /^[a-z][a-z0-9_]{2,11}$/;
  let D; try { D = JSON.parse(localStorage.getItem(CH) || 'null'); } catch (e) {} if (!D || !D.lista) D = { atual: '', lista: {} };
  const guarda = () => { try { localStorage.setItem(CH, JSON.stringify(D)); return true; } catch (e) { return false; } };
  const N = { t: 4, p: 6, k: 5, c: 6, o: 2 }, limpaAv = a => { const r = {}; for (const c in N) { const v = a && a[c] | 0; r[c] = v >= 0 && v < N[c] ? v : 0; } return r; };
  // perfil gravado pela metade ou estragado não derruba o jogo
  if (typeof D.lista !== 'object' || Array.isArray(D.lista)) D.lista = {}; for (const u in D.lista) { const p = D.lista[u]; if (!p || p.u !== u || !RE.test(u)) { delete D.lista[u]; continue; } p.av = limpaAv(p.av); p.nome = String(p.nome || ''); if (!(p.kart >= 0 && p.kart < 8)) p.kart = 0; }
  const atual = () => D.lista[D.atual] || null;
  const arruma = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ .-]+/g, '_').replace(/[^a-z0-9_]/g, '').slice(0, 12);

  // ---------- RESERVA ----------
  const REPO = 'jadermarques/lajeado-game-kart3d', URLL = window.LBK_USUARIOS || 'https://raw.githubusercontent.com/' + REPO + '/usuarios/usuarios.json';
  let lista = null, listaT = 0, listaP = null;
  function consulta(ja) { if (listaP) return listaP; if (lista && !ja && Date.now() - listaT < 60000) return Promise.resolve(lista);
    const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
    return listaP = fetch(URLL, { cache: 'no-store', signal: c.signal }).then(r => r.ok ? r.json() : r.status === 404 ? {} : Promise.reject()).then(j => { lista = j && typeof j === 'object' ? j : {}; listaT = Date.now(); return lista; }).catch(() => null).finally(() => { clearTimeout(t); listaP = null; }); }
  const dono = u => lista && Object.prototype.hasOwnProperty.call(lista, u) ? String(lista[u].id || '?') : '';
  async function novoId() { const b = crypto.getRandomValues(new Uint8Array(16)), h = a => [...a].map(x => x.toString(16).padStart(2, '0')).join(''), s = h(b); let id = s.slice(0, 16); try { id = h(new Uint8Array(await crypto.subtle.digest('SHA-256', b))).slice(0, 16); } catch (e) {} return { s, id }; }
  const linkPedido = p => 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent('usuario: ' + p.u) + '&body=' + encodeURIComponent('Código: ' + p.id + '\n\nPedido de reserva de nome de usuário do Lajeado Bit Kart 3D. Não mude o título nem o código. É só confirmar.');

  // ---------- tela ----------
  // avatares prontos da galeria: [tipo, pele, cabelo, cor, óculos, descrição para leitor de tela]; dá para ajustar depois de escolher
  const GAL = [[0, 1, 0, 1, 0, 'Menino de cabelo castanho curto'], [0, 5, 0, 0, 0, 'Menino negro de cabelo curto'], [0, 0, 2, 4, 1, 'Menino ruivo de cabelo cacheado e óculos'], [1, 0, 1, 3, 0, 'Menina loira de cabelo comprido'], [1, 4, 2, 0, 0, 'Menina negra de cabelo cacheado'], [1, 2, 3, 1, 1, 'Menina de cabelo preso e óculos'],
    [2, 1, 0, 0, 0, 'Homem de cabelo preto curto'], [2, 4, 4, 0, 0, 'Homem negro de cabelo raspado'], [2, 0, 0, 5, 1, 'Homem grisalho de óculos'], [3, 2, 1, 0, 0, 'Mulher de cabelo preto comprido'], [3, 5, 2, 0, 1, 'Mulher negra de cabelo cacheado e óculos'], [3, 0, 3, 4, 0, 'Mulher ruiva de cabelo preso']];
  const galAv = g => ({ t: g[0], p: g[1], k: g[2], c: g[3], o: g[4] }), igual = (a, b) => ['t', 'p', 'k', 'c', 'o'].every(c => a[c] === b[c]);
  const CSS = `#pf{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:10px;background:rgba(9,8,34,.86);overflow:auto;font:15px/1.4 system-ui,sans-serif;color:#f4f1ff}
#pf *{box-sizing:border-box}#pf form{width:min(100%,820px);background:#1d1b4a;border:3px solid #ffd23f;border-radius:12px;padding:16px 18px;margin:auto}
#pf h2{font:14px/1.4 "Press Start 2P",monospace;color:#ffd23f;margin:0 0 12px;text-align:center}
#pf .g{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:18px}
#pf .foto{background:#3a35a0;border-radius:10px;aspect-ratio:312/261;position:relative;overflow:hidden}#pf .foto canvas{width:100%;height:100%;aspect-ratio:auto;background:none;image-rendering:auto}
#pf .foto i{position:absolute;inset:30% 25%;border-radius:12px}
#pf label,#pf .r{display:block;font-weight:600;font-size:14px;color:#cfe0ff;margin:0 0 4px}
#pf input{width:100%;font:16px system-ui,sans-serif;color:#fff;background:#0d0b2a;border:2px solid #5a55b8;border-radius:8px;padding:9px 10px;margin:0 0 4px}
#pf input:disabled{color:#b9b3ff;border-style:dashed}
#pf small{display:block;min-height:19px;font-size:13px;color:#b9b3ff;margin:0 0 8px}#pf small.ok{color:#9fe8a8}#pf small.mau{color:#ffb0a2}
#pf .op{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
#pf button{font:600 14px system-ui,sans-serif;color:#fff;background:#2c2873;border:2px solid transparent;border-radius:8px;padding:8px 12px;min-height:40px;cursor:pointer}
#pf button[aria-pressed=true]{background:#3f39ad;border-color:#ffd23f;color:#ffd23f}
#pf button.cor{width:40px;padding:0;border:3px solid #1d1b4a;box-shadow:0 0 0 2px #5a55b8}#pf button.cor[aria-pressed=true]{box-shadow:0 0 0 3px #ffd23f}
#pf :focus-visible{outline:3px solid #8fe0ff;outline-offset:2px}
#pf .gal{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin:0 0 10px}#pf .gal button{padding:0;aspect-ratio:1;overflow:hidden;background:#3a35a0;border-width:3px;display:grid;place-items:center;font-size:12px}#pf .gal canvas{width:100%;height:100%;aspect-ratio:auto;background:none;image-rendering:auto}#pf .gal button[aria-pressed=true]{background:#6a62e0}
#pf .kt{display:flex;align-items:center;gap:8px;margin-top:8px}#pf .kt b{flex:1;text-align:center;font-size:15px}
#pf .fim{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px}#pf .fim .nao{background:#b3261e}#pf .fim .vai{background:#2fa84f;font-size:16px;padding:10px 22px}
#pf .res{font-size:13px;color:#cfe0ff;margin-top:10px}#pf .res a{display:block;margin-top:6px;padding:9px 12px;border-radius:8px;background:#2c2873;color:#fff;font-weight:600;text-align:center;text-decoration:none}
@media(max-width:620px){#pf .gal{grid-template-columns:repeat(4,minmax(0,1fr))}#pf .g{grid-template-columns:1fr}#pf .foto{max-width:260px;margin:0 auto;width:100%}#pf form{padding:12px}}
@media(max-height:480px) and (min-width:621px){#pf form{padding:8px 12px}#pf h2{margin-bottom:6px}#pf .foto{aspect-ratio:312/200}}`;
  const el = (t, a, ...f) => { const e = document.createElement(t); for (const k in a) if (k in e && k !== 'list') e[k] = a[k]; else e.setAttribute(k, a[k]); e.append(...f); return e; };
  let raiz = null, volta = null, cfg = null, E = null, seq = 0;
  function abre(o, cb) { fecha(); cfg = o; volta = cb; if (!document.getElementById('pf-css')) document.head.append(el('style', { id: 'pf-css', textContent: CSS }));
    raiz = el('div', { id: 'pf', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Seu piloto e seu kart' });
    // teclas digitadas aqui não chegam ao jogo; as setas andam entre os botões
    raiz.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); sai(); return; } const inp = e.target.tagName === 'INPUT'; if (inp && e.key === 'Enter') { e.preventDefault(); confirma(); return; } if (/^Arrow/.test(e.key) && !(inp && /Left|Right/.test(e.key))) { e.preventDefault(); nav(e.key); } });
    (document.getElementById('stage') || document.body).append(raiz); escolhe(atual()); consulta().then(() => raiz && confere()); }
  function escolhe(p) { E = p ? { de: p.u, nome: p.nome, u: p.u, av: { ...p.av }, kart: p.kart, p } : { de: '', nome: '', u: '', av: galAv(GAL[0]), kart: 0, p: null }; if (cfg.fixo != null) E.kart = cfg.fixo; desenha(); const f = raiz.querySelector(p ? '.vai' : 'input'); f && f.focus({ preventScroll: true }); }
  const fecha = () => { if (raiz) { raiz.remove(); raiz = null; volta = null; } };
  function sai() { const v = volta; fecha(); v && v(null); }
  // apagar: primeiro toque pede confirmação, o segundo apaga o perfil, o campeonato e o histórico deste aparelho
  function apaga(b, u) { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Apagar ' + u + '? Toque de novo'; b.classList.add('nao'); setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Apagar perfil'; b.classList.remove('nao'); } }, 5000); return; }
    delete D.lista[u]; if (D.atual === u) D.atual = Object.keys(D.lista)[0] || ''; if (window.LBKREC) LBKREC.muda(u, ''); for (const c of ['lbk3-camp-', 'lbk3-campon-', 'lbk3-hist-']) try { localStorage.removeItem(c + u); } catch (e) {} guarda(); escolhe(atual()); }
  const reservado = p => !!p && dono(p.u) === p.id;
  function grupo(nome, tit, itens, val, ao, cor) { const g = el('div', { className: 'op', role: 'group', 'aria-label': tit }); itens.forEach((x, i) => { const b = el('button', { type: 'button', 'aria-pressed': String(i === val), textContent: cor ? '' : x, title: cor ? tit + ' ' + (i + 1) : x }); b.dataset.f = nome + i; if (cor) { b.className = 'cor'; b.style.background = x; b.setAttribute('aria-label', tit + ' ' + (i + 1)); } b.addEventListener('click', () => { ao(i); g.querySelectorAll('button').forEach((q, j) => q.setAttribute('aria-pressed', String(j === i))); foto(); }); g.append(b); }); return el('div', {}, el('span', { className: 'r', textContent: tit }), g); }
  function desenha() { raiz.textContent = ''; const A = window.R3D && R3D.AVATAR || { t: ['Menino', 'Menina', 'Homem', 'Mulher'], p: [], k: [], c: [] }, p = E.p;
    const nome = el('input', { id: 'pf-nome', value: E.nome, maxLength: 60, autocomplete: 'name', required: true }), usu = el('input', { id: 'pf-usu', value: E.u, maxLength: 12, autocomplete: 'off', autocapitalize: 'none', spellcheck: false, disabled: reservado(p) });
    nome.addEventListener('input', () => { E.nome = nome.value; if (E.nome.trim().split(/\s+/).length > 1) msg('#pf-m1', 'Fica só neste aparelho. Os outros jogadores não veem.'); }); usu.addEventListener('input', () => { const v = arruma(usu.value); if (v !== usu.value) usu.value = v; E.u = v; confere(); clearTimeout(foto.t); foto.t = setTimeout(foto, 400); });
    const kt = el('div', { className: 'kt' }), muda = d => { E.kart = (E.kart + d + 8) % 8; foto(); }; if (cfg.fixo == null) kt.append(el('button', { type: 'button', textContent: '◀', 'aria-label': 'Kart anterior', onclick: () => muda(7) })); kt.append(el('b', { id: 'pf-kt' })); if (cfg.fixo == null) kt.append(el('button', { type: 'button', textContent: '▶', 'aria-label': 'Próximo kart', onclick: () => muda(1) }));
    const outros = Object.keys(D.lista).filter(u => u !== E.de), troca = el('div', { className: 'op' }); outros.forEach(u => troca.append(el('button', { type: 'button', textContent: u, onclick: () => escolhe(D.lista[u]) }))); if (p) troca.append(el('button', { type: 'button', textContent: '+ Novo jogador', onclick: () => escolhe(null) }));
    const f = el('form', { noValidate: true }, el('h2', { textContent: cfg.titulo || 'SEU PILOTO E SEU KART' }), el('div', { className: 'g' },
      el('div', {}, el('div', { className: 'foto', id: 'pf-foto' }), kt, el('div', { className: 'res', id: 'pf-res' })),
      el('div', {}, el('label', { htmlFor: 'pf-nome', textContent: 'Nome completo' }), nome, el('small', { id: 'pf-m1', textContent: 'Fica só neste aparelho. Os outros jogadores não veem.' }), el('label', { htmlFor: 'pf-usu', textContent: 'Nome de usuário' }), usu, el('small', { id: 'pf-m2', 'aria-live': 'polite' }),
        galeria(), grupo('p', 'Tom de pele', A.p, E.av.p, i => { E.av.p = i; }, true), grupo('k', 'Cabelo', A.k, E.av.k, i => { E.av.k = i; }), grupo('c', 'Cor do cabelo', A.c, E.av.c, i => { E.av.c = i; }, true), grupo('o', 'Óculos', ['Sem', 'Com'], E.av.o, i => { E.av.o = i; }),
        ...(troca.children.length ? [el('span', { className: 'r', textContent: 'Outro jogador neste aparelho' }), troca] : []))),
      el('div', { className: 'fim' }, el('button', { type: 'button', textContent: 'Voltar', onclick: sai }), ...(p && cfg.fixo == null ? [el('button', { type: 'button', textContent: 'Apagar perfil', title: 'Apaga o perfil, o campeonato e o histórico deste aparelho', onclick: e => apaga(e.currentTarget, p.u) })] : []), el('button', { type: 'button', className: 'vai', textContent: cfg.botao || 'CONTINUAR', onclick: confirma })));
    f.addEventListener('submit', e => e.preventDefault()); raiz.append(f); foto(); confere(); }
  function galeria() { const g = el('div', { className: 'gal', role: 'group', 'aria-label': 'Escolha o avatar' }); GAL.forEach((x, i) => { const b = el('button', { type: 'button', title: x[5], 'aria-label': x[5], 'aria-pressed': 'false' }); b.dataset.f = 'g' + i; b.addEventListener('click', () => { E.av = galAv(x); 'pkco'.split('').forEach(c => raiz.querySelectorAll(`[data-f^=${c}]`).forEach(q => q.setAttribute('aria-pressed', String(q.dataset.f === c + E.av[c])))); foto(); }); g.append(b); });
    // um rosto por vez, para a tela abrir na hora
    let n = 0; const faz = () => { if (!g.isConnected || n >= GAL.length) return; const b = g.children[n]; if (window.R3D && R3D.on) { const o = R3D.rostoAv(galAv(GAL[n])), c = el('canvas', { width: o.width, height: o.height }); c.getContext('2d').drawImage(o, 0, 0); b.append(c); } else b.textContent = ['Menino', 'Menina', 'Homem', 'Mulher'][GAL[n][0]]; n++; setTimeout(faz, 0); }; setTimeout(faz, 30);
    return el('div', {}, el('span', { className: 'r', textContent: 'Escolha seu avatar' }), g); }
  function foto() { if (!raiz) return; raiz.querySelectorAll('.gal button').forEach((b, i) => b.setAttribute('aria-pressed', String(igual(galAv(GAL[i]), E.av)))); const d = raiz.querySelector('#pf-foto'), n = E.kart; raiz.querySelector('#pf-kt').textContent = 'Kart ' + ((cfg.nomes || [])[n] || n + 1).toLowerCase(); d.textContent = '';
    if (window.R3D && R3D.on) { const o = R3D.retratoAv(n, { ...E.av }, (E.u || 'VOCÊ').toUpperCase()), c = el('canvas', { width: o.width, height: o.height }); c.getContext('2d').drawImage(o, 0, 0); d.append(c); } else { const i = el('i', {}); i.style.background = (cfg.cores || [])[n] || '#888'; d.append(i); } }
  function erroU() { const u = E.u; if (!u) return 'Escolha um nome de usuário.'; if (!RE.test(u)) return 'Use de 3 a 12 letras, números ou _, começando por letra.'; if (u !== E.de && D.lista[u]) return 'Este nome já existe neste aparelho.'; const d = dono(u); if (d && !(E.p && E.p.id === d)) return 'Este nome já é de outro jogador. Escolha outro.'; return ''; }
  function msg(id, t, c) { const m = raiz && raiz.querySelector(id); if (m) { m.textContent = t; m.className = c || ''; } }
  function confere() { if (!raiz) return; const er = erroU(), res = raiz.querySelector('#pf-res'); res.textContent = '';
    if (!E.u) msg('#pf-m2', 'De 3 a 12 letras, números ou _. É o nome que aparece no jogo.'); else if (er) msg('#pf-m2', er, 'mau'); else if (E.p && reservado(E.p) && E.u === E.p.u) msg('#pf-m2', 'Nome reservado para você.', 'ok'); else if (lista) msg('#pf-m2', 'Nome livre.', 'ok'); else msg('#pf-m2', 'Não deu para conferir agora se o nome está livre.');
    if (E.p && E.u === E.p.u && !er && !reservado(E.p)) { res.append(E.p.ped ? 'Reserva pedida. A confirmação leva alguns minutos.' : 'Nome ainda não reservado: outra pessoa pode escolher o mesmo.', el('a', { href: linkPedido(E.p), target: '_blank', rel: 'noopener', textContent: E.p.ped ? 'Abrir o pedido de novo' : 'Reservar no GitHub (precisa de conta)', onclick: () => { E.p.ped = Date.now(); guarda(); setTimeout(confere, 300); } })); } }
  async function confirma() { const v = ++seq; if (E.nome.trim().replace(/\s+/g, ' ').split(' ').length < 2) { msg('#pf-m1', 'Escreva o nome e o sobrenome.', 'mau'); raiz.querySelector('#pf-nome').focus(); return; }
    msg('#pf-m1', 'Fica só neste aparelho. Os outros jogadores não veem.'); if (!erroU() && (!E.p || E.u !== E.p.u || !reservado(E.p))) { msg('#pf-m2', 'Conferindo o nome...'); await consulta(); } if (v !== seq || !raiz) return; const er = erroU(); if (er) { confere(); msg('#pf-m2', er, 'mau'); raiz.querySelector('#pf-usu').focus(); return; }
    let p = E.p; if (!p) { const k = await novoId(); if (v !== seq || !raiz) return; p = { id: k.id, s: k.s, criado: new Date().toISOString() }; }
    if (E.de && E.de !== E.u) { delete D.lista[E.de]; delete p.ped; if (window.LBKREC) LBKREC.muda(E.de, E.u); for (const c of ['lbk3-camp-', 'lbk3-campon-', 'lbk3-hist-']) try { const x = localStorage.getItem(c + E.de); if (x != null) { localStorage.setItem(c + E.u, x); localStorage.removeItem(c + E.de); } } catch (e) {} }
    Object.assign(p, { u: E.u, nome: E.nome.trim().replace(/\s+/g, ' '), av: limpaAv(E.av), kart: cfg.fixo != null ? p.kart ?? E.kart : E.kart }); D.lista[p.u] = p; D.atual = p.u; guarda(); const cb = volta; fecha(); cb && cb(p); }
  // setas e controle: anda para o botão mais perto naquela direção
  function nav(k) { if (!raiz) return; if (k === 'Escape') { sai(); return; } const at = raiz.contains(document.activeElement) ? document.activeElement : null; if (k === 'Enter') { if (at && at.tagName !== 'INPUT') at.click(); else if (at) raiz.querySelector('[data-f=g0]').focus(); return; }
    const B = [...raiz.querySelectorAll('button,a,input:not(:disabled)')], c = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; if (!at) { B[0].focus(); return; } const [x, y] = c(at), h = /Left|Right/.test(k), s = /Right|Down/.test(k) ? 1 : -1; let m = null, d = 1e9;
    for (const b of B) { if (b === at) continue; const [X, Y] = c(b), a = (h ? X - x : Y - y) * s, l = Math.abs(h ? Y - y : X - x); if (a < 6) continue; const q = a + l * (h ? 4 : .6); if (q < d) { d = q; m = b; } } if (m) { m.focus(); m.scrollIntoView({ block: 'nearest' }); } }

  // ---------- histórico das corridas de cada usuário (base do ranking) ----------
  function lista0(c) { try { const h = JSON.parse(localStorage.getItem(c) || '[]'); return Array.isArray(h) ? h : []; } catch (e) { return []; } }
  function historico(r) { const p = atual(); if (!p) return; try { const c = 'lbk3-hist-' + p.u, h = lista0(c); h.unshift({ d: new Date().toISOString(), ...r }); h.length = Math.min(h.length, 500); localStorage.setItem(c, JSON.stringify(h)); } catch (e) {} }
  // todos os perfis com o histórico conferido, para o ranking (scripts/motor/ranking.js)
  const todos = () => Object.values(D.lista).map(p => ({ u: p.u, av: p.av, me: p.u === D.atual, h: lista0('lbk3-hist-' + p.u).filter(r => r && Number.isInteger(r.c) && Number.isInteger(r.cc) && Number.isInteger(r.p) && (r.t === null || Number.isFinite(r.t))) }));
  window.LBKP = { atual, abre, fecha, nav, limpaAv, historico, todos, consulta, dono, primeiro: () => Object.keys(D.lista).length < 2 };
})();
