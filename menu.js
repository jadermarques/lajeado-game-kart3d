// Menu do Kart 3D (pedido de Jader, 29 dez 2026): abertura em vídeo, tela inicial com quatro cartazes,
// tela única "Preparar corrida", Garagem e Opções. Tudo anda com o controle ou com as setas; mouse e toque também valem.
// O jogo chama LBKM.ve(estado) e LBKM.passo(api) a cada quadro (ver scripts/motor/menu.js).
(function () {
  'use strict';
  const B = (window.LBK_ASSETS || '') + 'menu/', Q = new URLSearchParams(location.search), DIRETO = Q.has('d') || Q.has('sala') || Q.has('perf') || Q.has('semabertura');
  const tela = document.querySelector('.tela'); if (!tela) return;
  const E = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
  const css = E('style'); css.textContent = `
#mnu,#abre{position:absolute;inset:0;z-index:6;overflow:hidden;color:#fff;font-family:'Barlow Condensed','Arial Narrow',Arial,sans-serif;font-weight:700;user-select:none;-webkit-user-select:none;--u:6px;font-size:calc(var(--u)*3)}
#mnu{display:none;background:#0d0b2a url(${B}fundo.jpg) center/cover}
#mnu:before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,8,40,.55),rgba(13,8,40,.15) 35%,rgba(10,6,30,.88))}
#mnu .pg{position:absolute;inset:0;display:none}#mnu .pg.on{display:block}
#mnu .t,#abre .t{font-family:'Russo One','Arial Black',Arial,sans-serif;font-weight:400;letter-spacing:.02em}
#mnu .logo{position:absolute;left:3%;top:3%;height:calc(var(--u)*27);filter:drop-shadow(0 calc(var(--u)*.6) calc(var(--u)*1.2) rgba(0,0,0,.6))}
#mnu .cartazes{position:absolute;left:3%;right:3%;bottom:calc(var(--u)*17);display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*2.4)}
#mnu .cz{position:relative;height:calc(var(--u)*44);border-radius:calc(var(--u)*2);overflow:hidden;border:calc(var(--u)*.5) solid rgba(255,255,255,.28);background:#1a1650 center/cover;cursor:pointer;transition:transform .12s,box-shadow .12s,border-color .12s;box-shadow:0 calc(var(--u)*1) calc(var(--u)*2.5) rgba(0,0,0,.5)}
#mnu .cz:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,6,30,0) 35%,rgba(10,6,30,.93))}
#mnu .cz b{position:absolute;left:6%;right:4%;bottom:calc(var(--u)*8.6);z-index:1;font-size:calc(var(--u)*4.5);line-height:1;text-shadow:0 calc(var(--u)*.4) 0 rgba(0,0,0,.5)}
#mnu .cz i{position:absolute;left:6%;right:5%;bottom:calc(var(--u)*2.2);z-index:1;font-style:normal;font-size:calc(var(--u)*2.7);line-height:1.05;color:#d9d6f5;height:calc(var(--u)*5.6)}
#mnu .f{border-color:#ffd23f!important;box-shadow:0 0 0 calc(var(--u)*.5) #ffd23f,0 0 calc(var(--u)*5) rgba(255,210,63,.75)!important}
#mnu .cz.f{transform:translateY(calc(var(--u)*-2)) scale(1.05);z-index:2}
#mnu .chip{position:absolute;right:3%;bottom:calc(var(--u)*7.6);padding:calc(var(--u)*1.1) calc(var(--u)*2.6);border-radius:calc(var(--u)*4);border:calc(var(--u)*.4) solid rgba(255,255,255,.35);background:rgba(13,11,42,.82);font-size:calc(var(--u)*3.1);cursor:pointer}
#mnu .dica{position:absolute;left:0;right:0;bottom:0;height:calc(var(--u)*6);background:rgba(8,6,26,.86);display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*4);font-size:calc(var(--u)*2.7);color:#cfcbee;white-space:nowrap}
#mnu .dica k{display:inline-block;min-width:calc(var(--u)*3.6);padding:0 calc(var(--u)*.9);margin-right:calc(var(--u)*.9);border-radius:calc(var(--u)*.8);background:#ffd23f;color:#16143a;text-align:center;font-style:normal}
#mnu .ver{position:absolute;left:3%;bottom:calc(var(--u)*8.4);font-size:calc(var(--u)*2.2);color:#b9b5df}
#mnu h2{position:absolute;left:3%;top:calc(var(--u)*3);margin:0;font-size:calc(var(--u)*6);font-weight:400;text-shadow:0 calc(var(--u)*.5) 0 rgba(0,0,0,.45)}
#mnu h2 small{display:block;font-family:'Barlow Condensed',Arial,sans-serif;font-weight:700;font-size:calc(var(--u)*2.9);color:#ffd23f;letter-spacing:.04em}
#mnu .cols{position:absolute;left:3%;right:3%;top:calc(var(--u)*17.5);bottom:calc(var(--u)*23);display:grid;grid-template-columns:.86fr 1.25fr 1.05fr .86fr;gap:calc(var(--u)*1.8)}
#mnu .col{position:relative;border-radius:calc(var(--u)*2);border:calc(var(--u)*.45) solid rgba(255,255,255,.22);background:rgba(13,11,42,.84);display:flex;flex-direction:column;align-items:center;cursor:pointer;min-width:0}
#mnu .col .ro{margin-top:calc(var(--u)*1.6);font-size:calc(var(--u)*2.7);color:#ffd23f;letter-spacing:.08em}
#mnu .col .st{width:100%;text-align:center;font-size:calc(var(--u)*3.6);line-height:calc(var(--u)*4.6);color:rgba(255,255,255,.3)}
#mnu .col.f .st{color:#ffd23f}
#mnu .col .mi{flex:1;width:100%;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 calc(var(--u)*1.4);box-sizing:border-box}
#mnu .col .im{width:92%;flex:1;min-height:0;border-radius:calc(var(--u)*1.2);background:#221d5c center/cover no-repeat;margin-bottom:calc(var(--u)*1.2)}
#mnu .col .im.pil{background-size:contain;background-color:transparent}
#mnu .col .no{font-size:calc(var(--u)*4);line-height:1.02}
#mnu .col .de{font-size:calc(var(--u)*2.6);line-height:1.08;color:#cfcbee;margin-top:calc(var(--u)*.7);min-height:calc(var(--u)*5.8)}
#mnu .col .nu{font-size:calc(var(--u)*2.3);color:#9d98cf;margin-top:calc(var(--u)*.3)}
#mnu .col.tr{opacity:.55}
#mnu .gde{font-size:calc(var(--u)*8.5)!important}
#mnu .vai{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--u)*9);padding:calc(var(--u)*1.6) calc(var(--u)*9);border-radius:calc(var(--u)*5);background:linear-gradient(180deg,#ffe36b,#ffb81f);color:#1b1440;font-size:calc(var(--u)*5.6);cursor:pointer;box-shadow:0 calc(var(--u)*.9) 0 #b06d00,0 calc(var(--u)*2) calc(var(--u)*4) rgba(0,0,0,.5);white-space:nowrap}
#mnu .lista{position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--u)*17);width:min(92%,calc(var(--u)*96));display:flex;flex-direction:column;gap:calc(var(--u)*1.1)}
#mnu .li{display:flex;justify-content:space-between;align-items:center;gap:calc(var(--u)*2);line-height:1.08;padding:calc(var(--u)*.95) calc(var(--u)*3);border-radius:calc(var(--u)*1.6);border:calc(var(--u)*.4) solid rgba(255,255,255,.2);background:rgba(13,11,42,.86);font-size:calc(var(--u)*3.9);cursor:pointer}
#mnu .li span{color:#ffd23f;font-size:calc(var(--u)*3.2);text-align:right}
#mnu .li small{display:block;font-size:calc(var(--u)*2.4);color:#b9b5df}
#mnu.est .cartazes{bottom:calc(var(--u)*22);left:2.5%;right:2.5%;gap:calc(var(--u)*1.4)}
#mnu.est .cz{height:calc(var(--u)*40)}#mnu.est .cz b{left:5%;right:2%;bottom:calc(var(--u)*2.4);font-size:calc(var(--u)*3.2)}#mnu.est .cz i{display:none}
#mnu .leg{display:none}#mnu.est .leg{display:block;position:absolute;left:3%;right:3%;bottom:calc(var(--u)*14.6);text-align:center;font-size:calc(var(--u)*3.1);color:#e6e3ff;text-shadow:0 calc(var(--u)*.3) 0 rgba(0,0,0,.6)}
#mnu.est .lista{top:calc(var(--u)*16)}#mnu.est .li{padding:calc(var(--u)*.9) calc(var(--u)*2.4);font-size:calc(var(--u)*3.4)}#mnu.est .li small{font-size:calc(var(--u)*2.2)}
#mnu.est .logo{height:calc(var(--u)*27);left:50%;transform:translateX(-50%);top:2%}
#mnu.est .dica{gap:calc(var(--u)*2.2);font-size:calc(var(--u)*2.4)}#mnu.est .ver{display:none}#mnu.est .chip{bottom:calc(var(--u)*7.2);font-size:calc(var(--u)*2.7)}
#mnu.est .cols{grid-template-columns:.9fr 1.1fr 1fr .9fr;gap:calc(var(--u)*1);left:1.5%;right:1.5%}
#mnu.est .col .no{font-size:calc(var(--u)*3.1)}#mnu.est .col .de{font-size:calc(var(--u)*2.25)}#mnu.est .gde{font-size:calc(var(--u)*6.4)!important}
#abre{background:#07040f;display:none;cursor:pointer}
#abre video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#07040f}
#abre .porta{position:absolute;inset:0;background:#0d0b2a url(${B}fundo.jpg) center/cover}
#abre .porta:before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(13,8,40,.25),rgba(8,5,26,.9))}
#abre .porta img{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:min(70%,calc(var(--u)*96));filter:drop-shadow(0 calc(var(--u)*1) calc(var(--u)*2) rgba(0,0,0,.7))}
#abre .aperte{position:absolute;left:0;right:0;bottom:calc(var(--u)*11);text-align:center;font-size:calc(var(--u)*4.6);animation:mnup 1.1s ease-in-out infinite}
#abre .pula{position:absolute;right:2.5%;bottom:3%;font-size:calc(var(--u)*2.6);color:rgba(255,255,255,.75);background:rgba(8,6,26,.55);padding:calc(var(--u)*.6) calc(var(--u)*1.6);border-radius:calc(var(--u)*2);display:none}
@keyframes mnup{50%{opacity:.35}}
`.replace(/#mnu/g, '.mnu'); document.head.appendChild(css);
  if (!document.querySelector('link[href*="Russo+One"]')) { const l = E('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Russo+One&display=swap'; document.head.appendChild(l); }

  const raiz = E('div'); raiz.id = raiz.className = 'mnu'; const abre = E('div'); abre.id = 'abre'; tela.appendChild(raiz); tela.appendChild(abre);
  const mede = () => { const r = tela.getBoundingClientRect(), u = Math.max(2, r.height / 100); raiz.style.setProperty('--u', u + 'px'); abre.style.setProperty('--u', u + 'px'); raiz.classList.toggle('est', r.width / Math.max(1, r.height) < 1.45); };
  mede(); addEventListener('resize', mede); if (window.ResizeObserver) new ResizeObserver(mede).observe(tela);

  // ---------- páginas
  let engole = 0, A = null, pag = 'inicio', foco = { inicio: 0, prep: 1, garagem: 0, opcoes: 0 }, fase = DIRETO ? 'menu' : 'porta', visto = false, sujo = true, P = { modo: 0, ci: 0, sel: 0, cc: 1 }, pronto = false;
  const CZ = [['CORRER', 'Escolha pista, piloto e velocidade numa tela só', 'correr.jpg', () => { abrePrep(); }], ['CAMPEONATO', 'Várias pistas em sequência, com qualificação e pontos', 'camp.jpg', () => A.camp()], ['ONLINE', 'Corra com um amigo pela internet', 'online.jpg', () => A.online()], ['GARAGEM', 'Seu perfil, ranking e recordes', 'garagem.jpg', () => vai('garagem')]];
  const MODOS = [['CORRIDA', 'Contra 7 rivais do computador'], ['CONTRA O RELÓGIO', 'Sozinho na pista. Vale a melhor volta, com fantasma e medalhas'], ['DESAFIO DO DIA', 'A pista de hoje, igual para todo mundo']];
  const NIV = ['Mais calmo, bom para aprender', 'O ponto certo para a maioria', 'Rápido e difícil'];
  const tempo = t => { if (!(t > 0)) return ''; const m = Math.floor(t / 60), s = t - m * 60; return (m ? m + ':' + (s < 10 ? '0' : '') : '') + s.toFixed(2).replace('.', ','); };
  const pg = {}; for (const n of ['inicio', 'prep', 'garagem', 'opcoes', 'cidade']) { pg[n] = E('div', 'pg'); raiz.appendChild(pg[n]); }
  const dica = E('div', 'dica'); raiz.appendChild(dica);
  const DICA = { inicio: '<span><k>◀ ▶</k>escolher</span><span><k>✕</k>ou <k>ENTER</k>entrar</span><span><k>△</k>ou <k>C</k>opções</span>', prep: '<span><k>◀ ▶</k>coluna</span><span><k>▲ ▼</k>trocar</span><span><k>✕</k>ou <k>ENTER</k>largar</span><span><k>○</k>ou <k>ESC</k>voltar</span>', garagem: '<span><k>▲ ▼</k>escolher</span><span><k>✕</k>ou <k>ENTER</k>entrar</span><span><k>○</k>ou <k>ESC</k>voltar</span>', cidade: '<span><k>◀ ▶</k>pista</span><span><k>▲ ▼</k>velocidade</span><span><k>✕</k>ou <k>ENTER</k>enviar</span><span><k>○</k>ou <k>ESC</k>voltar</span>', opcoes: '<span><k>▲ ▼</k>escolher</span><span><k>◀ ▶</k>ou <k>✕</k>mudar</span><span><k>○</k>ou <k>ESC</k>voltar</span>' };
  const som = () => { try { A && A.sfx('item'); } catch (e) { } };
  function vai(p) { pag = p; if (p === 'garagem' && window.LBKREC) LBKREC.busca().then(() => { sujo = true; }); sujo = true; som(); }
  function abrePrep() { const u = A.ult(); P.ci = u.ci; P.cc = u.cc; P.sel = u.sel; P.modo = 0; foco.prep = 1; vai('prep'); }
  function largar() { let ci = P.ci, cc = P.cc; if (P.modo === 2) { const d = A.dia(); ci = d.ci; cc = d.cc; } A.cc = cc; A.sel = P.sel; A.sfx('item'); A.corre(ci, P.modo); }
  const cidade = () => { LBKREC.entra(A, () => { sujo = true; }); vai('cidade'); };
  const LISTA = {
    garagem: () => [['MEU PERFIL', 'Nome, usuário, avatar e kart', '', () => A.perfil()], ['RANKING', 'Vitórias, pódios e melhores tempos de cada jogador', '', () => A.rank()], ['RECORDES', 'As melhores voltas em cada pista', '', () => A.recs()], ...(window.LBKREC ? [['RECORDES DA CIDADE', LBKREC.resumo(), '', cidade]] : []), ['VER A ABERTURA', 'O vídeo do começo, de novo', '', () => filme(true)], ['VOLTAR', '', '', () => vai('inicio')]],
    opcoes: () => [['TELA', 'Onde você está jogando', A.modo, d => A.tela(d || 1)], ['TELA CHEIA', 'Também pela tecla F', '', () => A.cheia()], ['QUALIDADE', 'Mais leve se o jogo travar', A.qual, () => A.qualMuda()], ['MÚSICA', 'Também pela tecla M', A.som ? 'LIGADA' : 'DESLIGADA', () => A.somMuda()], ['LENTE DE VELOCIDADE', 'A visão abre quando o kart acelera', A.lente ? 'LIGADA' : 'DESLIGADA', () => A.lenteMuda()], ...(window.LBKCAM ? [['CÂMERA', 'Na corrida, a tecla V também troca', ['NORMAL', 'BAIXA', 'DO CAPACETE'][LBKCAM.v], () => LBKCAM.muda()]] : []), ['BOTÕES DO CONTROLE', 'Escolha o que cada botão faz', '', () => A.pad(), 1], ['VOLTAR', '', '', () => vai('inicio'), 1]],
  };
  function desenha() {
    sujo = false; for (const n in pg) pg[n].classList.toggle('on', n === pag); dica.innerHTML = DICA[pag]; const el = pg[pag]; el.innerHTML = '';
    if (pag === 'inicio') {
      const lg = E('img', 'logo'); lg.src = B + 'logo.webp'; lg.alt = 'Lajeado Kart 3D'; el.appendChild(lg); const g = E('div', 'cartazes'); el.appendChild(g);
      CZ.forEach((c, i) => { const d = E('div', 'cz' + (foco.inicio === i ? ' f' : ''), `<b class="t">${c[0]}</b><i>${c[1]}</i>`); d.style.backgroundImage = `url(${B}${c[2]})`; d.onclick = () => { foco.inicio = i; som(); c[3](); sujo = true; }; g.appendChild(d); });
      const ch = E('div', 'chip' + (foco.inicio === 4 ? ' f' : ''), '⚙ OPÇÕES'); ch.onclick = () => { foco.inicio = 4; vai('opcoes'); }; el.appendChild(ch);
      el.appendChild(E('div', 'ver', 'versão ' + A.versao)); el.appendChild(E('div', 'leg', foco.inicio < 4 ? CZ[foco.inicio][1] : 'Tela, qualidade, som e botões do controle'));
    } else if (pag === 'prep') {
      const dia = P.modo === 2 ? A.dia() : null, ci = dia ? dia.ci : P.ci, cc = dia ? dia.cc : P.cc, C = A.CIRCS[ci], K = A.CHARS[P.sel], rec = P.modo ? A.rec(ci, cc) : 0;
      el.appendChild(E('h2', 't', `PREPARAR CORRIDA<small>${MODOS[P.modo][0]}${rec ? ' · SEU RECORDE ' + tempo(rec) : ''}</small>`)); const g = E('div', 'cols'); el.appendChild(g);
      const col = (i, rot, meio, trava) => { const d = E('div', 'col' + (foco.prep === i ? ' f' : '') + (trava ? ' tr' : ''), `<div class="ro">${rot}</div><div class="st">▲</div><div class="mi">${meio}</div><div class="st">▼</div>`); d.onclick = ev => { foco.prep = i; const s = ev.target.classList.contains('st') ? (ev.target === d.querySelector('.st') ? -1 : 1) : 0; if (s) troca(i, s); else { som(); sujo = true; } }; g.appendChild(d); return d; };
      col(0, 'MODO', `<div class="no t">${MODOS[P.modo][0]}</div><div class="de">${MODOS[P.modo][1]}</div>`);
      col(1, 'PISTA', `<div class="im" style="background-image:url(${B}p${ci}.jpg),url(${B}fundo.jpg)"></div><div class="no t">${C.n.replace(/^CIRCUITO D[AEO]S? /, '')}</div><div class="de">${C.km || C.sub || ''}</div><div class="nu">${dia ? 'PISTA DO DIA' : (ci + 1) + ' DE ' + A.CIRCS.length}</div>`, !!dia);
      col(2, 'PILOTO', `<div class="im pil" style="background-image:url(${B}r${P.sel % 8}.webp)"></div><div class="no t">${K.n}</div><div class="de">${K.d || ''}</div>`);
      col(3, 'VELOCIDADE', `<div class="no t gde">${A.CC[cc].n}</div><div class="de">${NIV[cc]}</div>`, !!dia);
      const b = E('div', 'vai t', 'LARGAR'); b.onclick = largar; el.appendChild(b); const vt = E('div', 'chip', '‹ VOLTAR'); vt.style.cssText = 'right:3%;top:calc(var(--u)*3);bottom:auto'; vt.onclick = () => vai('inicio'); el.appendChild(vt);
    } else if (pag === 'cidade') LBKREC.desenha(el, A, () => vai('garagem')); else {
      el.appendChild(E('h2', 't', pag === 'garagem' ? 'GARAGEM<small>SEU PERFIL, RANKING E RECORDES</small>' : 'OPÇÕES<small>TELA, QUALIDADE, SOM E BOTÕES</small>')); const g = E('div', 'lista'); el.appendChild(g);
      LISTA[pag]().forEach((r, i) => { const d = E('div', 'li' + (foco[pag] === i ? ' f' : ''), `<div>${r[0]}${r[1] ? `<small>${r[1]}</small>` : ''}</div><span>${r[2] ? '◀ ' + r[2] + ' ▶' : ''}</span>`); d.onclick = () => { foco[pag] = i; som(); r[3](1); sujo = true; }; g.appendChild(d); });
    }
  }
  function troca(i, s) { const n = [3, A.CIRCS.length, A.CHARS.length, 3][i], k = ['modo', 'ci', 'sel', 'cc'][i]; if (P.modo === 2 && (i === 1 || i === 3)) return; P[k] = (P[k] + s + n) % n; som(); sujo = true; }
  function teclas() {
    const h = A.hit, cima = h('ArrowUp'), baixo = h('ArrowDown'), esq = h('ArrowLeft'), dir = h('ArrowRight'), sim = A.ok(), nao = h('Escape') || h('Backspace'), opc = h('KeyC');
    if (pag === 'inicio') {
      let f = foco.inicio;
      if (f === 4) { if (cima || esq) f = 3; } else { if (esq) f = (f + 3) % 4; if (dir) f = (f + 1) % 4; if (baixo) f = 4; }
      if (f !== foco.inicio) { foco.inicio = f; som(); sujo = true; }
      if (opc) { vai('opcoes'); return; } if (sim) { som(); if (f === 4) vai('opcoes'); else { CZ[f][3](); sujo = true; } }
    } else if (pag === 'prep') {
      if (esq) { foco.prep = (foco.prep + 3) % 4; som(); sujo = true; } if (dir) { foco.prep = (foco.prep + 1) % 4; som(); sujo = true; }
      if (cima) troca(foco.prep, -1); if (baixo) troca(foco.prep, 1); if (nao) { vai('inicio'); return; } if (sim) largar();
    } else if (pag === 'cidade') { if (nao) vai('garagem'); else LBKREC.teclas(A, { cima, baixo, esq, dir, sim }); } else {
      const L = LISTA[pag](), n = L.length; let f = foco[pag]; if (cima) f = (f + n - 1) % n; if (baixo) f = (f + 1) % n; if (f !== foco[pag]) { foco[pag] = f; som(); sujo = true; }
      if (nao || (opc && pag === 'opcoes')) { vai('inicio'); return; } const r = L[f]; if (sim || ((esq || dir) && !r[4] && r[2])) { som(); r[3](esq ? -1 : 1); sujo = true; }
    }
  }

  // ---------- abertura em vídeo
  let vid = null, gpA = {}, t0 = 0;
  const porta = E('div', 'porta', `<img src="${B}logo.webp" alt="Lajeado Kart 3D"><div class="aperte t">APERTE <span style="color:#ffd23f">ENTER</span> OU <span style="color:#ffd23f">✕</span></div>`), pula = E('div', 'pula', 'qualquer botão pula');
  function fecha() { if (vid) { try { vid.pause(); } catch (e) { } vid.remove(); vid = null; } abre.style.display = 'none'; fase = 'menu'; LBKM.filme = false; if (A) A.mudo(false); sujo = true; const c = document.getElementById('scr'); if (c) c.focus(); }
  function filme(deNovo) {
    fase = 'filme'; LBKM.filme = true; if (A) A.mudo(true); abre.style.display = 'block'; porta.style.display = 'none'; pula.style.display = 'block'; t0 = performance.now();
    vid = E('video'); vid.src = B + 'abertura.mp4'; vid.playsInline = true; vid.preload = 'auto'; vid.onended = fecha; vid.onerror = fecha; abre.insertBefore(vid, pula);
    const p = vid.play(); if (p && p.catch) p.catch(() => { if (!vid) return; vid.muted = true; const q = vid.play(); if (q && q.catch) q.catch(fecha); });
  }
  function gesto(ev) {
    if (fase === 'menu') return; if (ev) { if (ev.type === 'keydown' && (ev.metaKey || ev.ctrlKey || ev.altKey || /^F\d+$/.test(ev.key))) return; ev.preventDefault(); ev.stopPropagation(); if (ev.repeat) return; }
    if (fase === 'porta') filme(); else if (performance.now() - t0 > 500) fecha();
  }
  if (fase === 'porta') {
    abre.appendChild(porta); abre.appendChild(pula); abre.style.display = 'block'; LBKM_pre();
    addEventListener('keydown', gesto, true); abre.addEventListener('pointerdown', gesto);
    const olha = () => { if (fase === 'menu') return; let ap = false; try { for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) g.buttons.forEach((b, i) => { const k = g.index + '.' + i, v = b.pressed; if (v && !gpA[k]) ap = true; gpA[k] = v; }); } catch (e) { } if (ap) gesto(null); requestAnimationFrame(olha); }; requestAnimationFrame(olha);
  }
  function LBKM_pre() { for (const f of ['abertura.mp4']) { const l = E('link'); l.rel = 'preload'; l.as = 'video'; l.href = B + f; document.head.appendChild(l); } }

  const LBKM = window.LBKM = {
    filme: fase !== 'menu',
    on() { return true; }, base: B,
    // o jogo volta para uma página (da escolha do piloto para "Preparar corrida")
    abre(p, api) { A = api; if (p === 'prep') abrePrep(); else vai(p); },
    // o jogo avisa em que tela está: a camada só aparece na tela de início
    ve(estado) { const v = estado === 'title' && fase === 'menu'; if (v !== visto) { visto = v; raiz.style.display = v ? 'block' : 'none'; if (v) { sujo = true; mede(); engole = 2; } } },
    passo(api) { A = api; if (fase !== 'menu' || engole > 0) { engole--; if (fase !== 'menu') engole = 8; for (const k of ['Enter', 'Space', 'KeyX', 'Escape', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyC', 'NumpadEnter', 'Backspace']) api.hit(k); if (fase !== 'menu') return; if (sujo) desenha(); return; } if (!pronto) { pronto = true; const u = api.ult(); P.ci = u.ci; P.cc = u.cc; P.sel = u.sel; } teclas(); if (sujo) desenha(); },
    get pagina() { return pag; }, get fase() { return fase; }, get P() { return P; }, get foco() { return foco; }
  };
})();
