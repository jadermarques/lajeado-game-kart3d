// Telas do Kart 3D no estilo do menu novo (pedido de Jader, 30 dez 2026): campeonato, online, ranking, recordes,
// escolha do piloto e "montando a pista". Camada por cima do jogo, com o mesmo CSS de menu.js.
// O jogo chama LBKT.ve(api) a cada quadro (ver scripts/motor/telas.js). Cada tela devolve o seu HTML a partir do estado do jogo
// e a página só é refeita quando esse HTML muda. As teclas ficam no jogo; aqui só o clique e o toque (atributo data-a).
(function () {
  'use strict';
  const M = window.LBKM, tela = document.querySelector('.tela'); if (!M || !tela) return;
  const B = M.base;
  const css = document.createElement('style'); css.textContent = `
#tls{display:none;position:absolute;inset:0;z-index:5;overflow:hidden;color:#fff;font-family:'Barlow Condensed','Arial Narrow',Arial,sans-serif;font-weight:700;user-select:none;-webkit-user-select:none;--u:6px;font-size:calc(var(--u)*3);background:#0d0b2a url(${B}fundo.jpg) center/cover}
#tls *{box-sizing:border-box}
#tls [data-a]{cursor:pointer}
#tls .cx{background:rgba(13,11,42,.86);border:calc(var(--u)*.4) solid rgba(255,255,255,.2);border-radius:calc(var(--u)*1.8)}
#tls .volta{top:calc(var(--u)*3);bottom:auto}
#tls h2{right:calc(var(--u)*26);white-space:nowrap}
#tls h2 small{overflow:hidden;text-overflow:ellipsis}
#tls .meio{position:absolute;left:3%;right:3%;top:calc(var(--u)*17);bottom:calc(var(--u)*21);display:grid;gap:calc(var(--u)*2)}
#tls .meio.alto{bottom:calc(var(--u)*8.5)}
#tls .d2{grid-template-columns:minmax(0,.62fr) minmax(0,1fr)}
#tls .d2i{grid-template-columns:minmax(0,1fr) minmax(0,.72fr)}
#tls .d2,#tls .d2i{grid-template-rows:minmax(0,1fr)}
#tls .bts{position:absolute;left:3%;right:3%;bottom:calc(var(--u)*8.6);display:flex;justify-content:center;align-items:center;gap:calc(var(--u)*3)}
#tls .bt{padding:calc(var(--u)*1.5) calc(var(--u)*4.5);border-radius:calc(var(--u)*5);border:calc(var(--u)*.45) solid rgba(255,255,255,.3);background:rgba(13,11,42,.9);font-size:calc(var(--u)*3.9);line-height:1.1;white-space:nowrap;text-align:center}
#tls .bt.f{background:linear-gradient(180deg,#ffe36b,#ffb81f);color:#1b1440}
#tls .bt.no{opacity:.5}
#tls .pst{display:flex;flex-direction:column;overflow:hidden;min-width:0}
#tls .pst .im{flex:1;min-height:0;background:#221d5c center/cover no-repeat}
#tls .pst .tx{padding:calc(var(--u)*1.6) calc(var(--u)*2.2) calc(var(--u)*2)}
#tls .no{font-size:calc(var(--u)*4.4);line-height:1.04}
#tls .de{font-size:calc(var(--u)*2.7);line-height:1.15;color:#d2cef0;margin-top:calc(var(--u)*.7)}
#tls .am{color:#ffd23f}#tls .vd{color:#9fe8a8}#tls .vm{color:#ffb0a2}#tls .ap{color:#8f8abf}
#tls .tb{display:flex;flex-direction:column;gap:calc(var(--u)*.6);min-width:0;min-height:0}
#tls .ln{flex:1;max-height:calc(var(--u)*7.4);min-height:0;display:flex;align-items:center;gap:calc(var(--u)*1.6);padding:0 calc(var(--u)*2);border-radius:calc(var(--u)*1.2);background:rgba(13,11,42,.84);font-size:calc(var(--u)*3.5);line-height:1}
#tls .ln.eu{background:rgba(84,74,210,.92)}
#tls .ln.fo{outline:calc(var(--u)*.45) solid #ffd23f;outline-offset:calc(var(--u)*-.1)}
#tls .ln .p{flex:none;width:calc(var(--u)*5.4);text-align:center;font-family:'Russo One','Arial Black',Arial,sans-serif;font-weight:400}
#tls .ln .k{flex:none;width:calc(var(--u)*2.6);height:calc(var(--u)*2.6);border-radius:50%;border:calc(var(--u)*.3) solid rgba(255,255,255,.7)}
#tls .ln .r{flex:none;height:92%;aspect-ratio:1;background:center/cover no-repeat}
#tls .ln .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tls .ln .v{flex:none;text-align:right;font-variant-numeric:tabular-nums}
#tls .cab{max-height:calc(var(--u)*4.4);background:none;font-size:calc(var(--u)*2.7);color:#ffd23f}
#tls .w1{width:calc(var(--u)*17)}#tls .ln .w1,#tls .cab .w1{text-align:center}
#tls .cab .on{background:#544ad2;border-radius:calc(var(--u)*1);color:#fff;padding:calc(var(--u)*.5) 0}
#tls .vz{display:grid;place-items:center;text-align:center;font-size:calc(var(--u)*3.6);line-height:1.3;color:#d2cef0;padding:calc(var(--u)*3);flex:1}
#tls .li .z{display:block}
#tls .li{min-width:0}#tls .li>span{flex:none}
#tls .ro,#tls .meio>.tb>.de{text-shadow:0 calc(var(--u)*.3) calc(var(--u)*.8) #0d0b2a}
#tls .ro{font-size:calc(var(--u)*2.5);letter-spacing:.07em;color:#ffd23f}
#tls .aviso{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--u)*17);background:#ffd23f;color:#1b1440;border-radius:calc(var(--u)*4);padding:calc(var(--u)*.8) calc(var(--u)*3);font-size:calc(var(--u)*3);z-index:3;max-width:94%;overflow-wrap:anywhere;text-align:center}
#tls.av .meio{bottom:calc(var(--u)*24)}#tls.av .ln{font-size:calc(var(--u)*3.2)}
#tls .cent{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:calc(var(--u)*2);padding:0 6%}
#tls .cent .gr{font-size:calc(var(--u)*6.4);line-height:1.1}
#tls .cent .fig{width:min(70%,calc(var(--u)*62));aspect-ratio:16/9;background:#221d5c center/cover no-repeat;border-radius:calc(var(--u)*2);border:calc(var(--u)*.5) solid #ffd23f}
#tls .bar{width:min(70%,calc(var(--u)*62));height:calc(var(--u)*1.6);border-radius:calc(var(--u)*1);background:rgba(255,255,255,.18);overflow:hidden}
#tls .bar i{display:block;height:100%;background:#ffd23f}#tls .bar.vai1 i{width:30%;animation:tlsb 1.2s ease-in-out infinite alternate}
@keyframes tlsb{to{transform:translateX(233%)}}
#tls .pisca{animation:mnup 1.1s ease-in-out infinite}
#tls .cols.v3{grid-template-columns:repeat(3,1fr);bottom:calc(var(--u)*13)}#tls .cols.v3 .col{justify-content:center;gap:calc(var(--u)*1.4);text-align:center;padding:calc(var(--u)*2)}
#tls .cols.v3 .gde{font-size:calc(var(--u)*9)!important}
#tls .pil8{position:absolute;left:3%;right:3%;top:calc(var(--u)*16.5);bottom:calc(var(--u)*21);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:calc(var(--u)*1.6)}
#tls .pil8 .cx{display:flex;flex-direction:column;align-items:center;min-height:0;min-width:0;padding:calc(var(--u)*.6) calc(var(--u)*1) calc(var(--u)*1.1);text-align:center;position:relative}
#tls .pil8 .im{flex:1;min-height:0;width:100%;background:center/contain no-repeat}
#tls .pil8 .no{font-size:calc(var(--u)*3.3);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tls .pil8 .de{font-size:calc(var(--u)*2.2);margin-top:calc(var(--u)*.2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tls .pil8 .q{position:absolute;left:0;right:0;top:calc(var(--u)*.6);font-size:calc(var(--u)*2.3);color:#1b1440}#tls .pil8 .q b{background:#9fe8a8;border-radius:calc(var(--u)*1);padding:0 calc(var(--u)*1.2)}
#tls .rec3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(var(--u)*1);padding:0 calc(var(--u)*1.6) calc(var(--u)*1.6)}
#tls .rec3>div{background:rgba(255,255,255,.08);border-radius:calc(var(--u)*1.2);padding:calc(var(--u)*1.1) calc(var(--u)*.4);text-align:center;font-size:calc(var(--u)*2.3);line-height:1.25;color:#d2cef0}
#tls .rec3 b{display:block;font-size:calc(var(--u)*3.9);color:#fff;line-height:1.2}
#tls .rec3 .ci{display:block;margin-top:calc(var(--u)*.8);border-top:calc(var(--u)*.2) solid rgba(255,255,255,.25);padding-top:calc(var(--u)*.6);overflow:hidden;text-overflow:ellipsis}
#tls .cod{display:flex;gap:calc(var(--u)*2.4)}#tls .cod>div{width:calc(var(--u)*17);text-align:center;padding:calc(var(--u)*1) 0}
#tls .cod b{display:block;font-size:calc(var(--u)*13);line-height:1.15}#tls .cod span{display:block;font-size:calc(var(--u)*5);line-height:calc(var(--u)*7);color:rgba(255,255,255,.35)}#tls .cod .f span{color:#ffd23f}
#tls .conf{position:absolute;inset:0;overflow:hidden;pointer-events:none}#tls .conf i{position:absolute;top:-4%;width:calc(var(--u)*1.2);height:calc(var(--u)*1.8);animation:tlsc linear infinite}
@keyframes tlsc{to{transform:translateY(calc(var(--u)*112)) rotate(700deg)}}
#tls.est h2{font-size:calc(var(--u)*4.6);top:calc(var(--u)*3.4);right:calc(var(--u)*21)}#tls.est .ln{font-size:calc(var(--u)*3.1);gap:calc(var(--u)*1.1);padding:0 calc(var(--u)*1.4)}
#tls.est .w1{width:calc(var(--u)*13)}#tls.est .no{font-size:calc(var(--u)*3.7)}#tls.est .bts{gap:calc(var(--u)*2)}#tls.est .bt{font-size:calc(var(--u)*3.4);padding:calc(var(--u)*1.4) calc(var(--u)*3.2)}
#tls.est .rec3 b{font-size:calc(var(--u)*3.1)}#tls.est .li{padding:calc(var(--u)*.8) calc(var(--u)*1.8)}#tls.est .pil8 .no{font-size:calc(var(--u)*2.4)}#tls.est .pil8 .de{font-size:calc(var(--u)*2)}
#tls .mts{gap:calc(var(--u)*.7)!important}#tls .mts .li{flex:1;min-height:0;padding-top:0;padding-bottom:0;font-size:calc(var(--u)*3)}#tls .mts .li span{font-size:calc(var(--u)*2.6)}#tls .mts .li small{font-size:calc(var(--u)*2.1)}
@media(prefers-reduced-motion:reduce){#tls .pisca,#tls .conf i{animation:none}}
#pf{font-family:'Barlow Condensed','Arial Narrow',Arial,sans-serif;font-size:17px}#pf h2{font:400 21px/1.2 'Russo One','Arial Black',Arial,sans-serif}#pf form{background:#14113f;border-width:2px;border-radius:16px}#pf button,#pf input,#pf label,#pf .r,#pf .res{font-family:inherit}#pf button{border-radius:12px;font-size:16px}#pf .fim .vai{font:400 18px 'Russo One','Arial Black',Arial,sans-serif;background:linear-gradient(180deg,#ffe36b,#ffb81f);color:#1b1440;border-radius:30px}#pf .fim .nao{background:#2c2873;border-radius:30px}
`; document.head.appendChild(css);
  const raiz = document.createElement('div'); raiz.id = 'tls'; raiz.className = 'mnu'; tela.appendChild(raiz);
  const mede = () => { const r = tela.getBoundingClientRect(); raiz.style.setProperty('--u', Math.max(2, r.height / 100) + 'px'); raiz.classList.toggle('est', r.width / Math.max(1, r.height) < 1.45); };
  mede(); addEventListener('resize', mede); if (window.ResizeObserver) new ResizeObserver(mede).observe(tela);

  // ---------- peças
  let A = null, atos = [], antes = '', visto = '';
  // nomes de jogadores chegam pela internet: tudo o que é texto de fora passa por aqui
  const x = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const a = f => { atos.push(f); return ` data-a="${atos.length - 1}"`; };
  const tec = k => () => A.tecla(k);
  const tempo = t => { if (!(t > 0) || !isFinite(t)) return '—'; const c = Math.round(t * 100), m = Math.floor(c / 6000), s = ((c % 6000) / 100).toFixed(2).replace('.', ','); return m ? m + ':' + s.padStart(5, '0') : s; };
  const curto = ci => x(A.netShort(ci)), foto = ci => `background-image:url(${B}p${ci}.jpg),url(${B}fundo.jpg)`;
  const figs = new WeakMap(), url = c => { if (!c || !c.toDataURL) return ''; let u = figs.get(c); if (!u) { try { u = c.toDataURL(); } catch (e) { u = ''; } figs.set(c, u); } return u; };
  const tres = () => window.R3D && window.R3D.on ? window.R3D : null;
  const piloto = i => { const u = tres() && url(R3D.retrato(i)); return `background-image:url(${u || B + 'r' + i % 8 + '.webp'})`; };
  const rosto = av => { const u = av && tres() && url(R3D.rostoAv(av)); return u ? `background-image:url(${u})` : ''; };
  const topo = (t, sub, sair = '‹ VOLTAR') => `<h2 class="t">${t}<small>${sub || '&nbsp;'}</small></h2>` + (sair ? `<div class="chip volta"${a(tec('Escape'))}>${sair}</div>` : '');
  // rodapé: as teclas; no toque não há teclas para mostrar
  const pe = (...l) => `<div class="dica">${A.toque ? '<span>Toque para escolher</span>' : l.map(([k, t]) => `<span>${k.split(' ou ').map(q => `<k>${q}</k>`).join('ou ')}${t}</span>`).join('')}</div>`;
  const SIM = '✕ ou ENTER', NAO = '○ ou ESC';
  const botoes = l => `<div class="bts">${l.map(([t, on, f, no]) => `<div class="bt t${on ? ' f' : ''}${no ? ' no' : ''}"${f ? a(f) : ''}>${t}</div>`).join('')}</div>`;
  const doMenu = l => botoes(l.map((t, i) => [t, A.menuI === i, () => { A.menuI = i; A.tecla('Enter'); }]));
  // botões do campeonato; no online os nomes vêm das regras (ncOpts), sem o que a tela já diz em outro lugar
  const campBt = l => doMenu(A.CH.on ? A.ncOpts(A.CHP).map(t => x(t.replace(' (FICA SALVO)', '').replace('IR PARA A ', ''))) : l) + (A.CH.on && A.ncAviso() ? `<div class="aviso">${x(A.ncAviso())}</div>` : '');
  const cartaz = (ci, rot, tx) => `<div class="cx pst"><div class="im" style="${foto(ci)}"></div><div class="tx"><div class="ro">${rot}</div><div class="no t">${curto(ci)}</div>${tx ? `<div class="de">${tx}</div>` : ''}</div></div>`;
  const kart = ci => `<div class="k" style="background:${A.CHARS[ci].kart}"></div>`;
  const nome = (ci, eu) => x(A.nomeDe(ci)) + (eu ? ' <span class="am">(VOCÊ)</span>' : '');

  // ---------- campeonato
  function tabela(ganho) {
    const CH = A.CH; return `<div class="tb">${A.chTable().map((r, i) => { const eu = r.ci === CH.sel, g = ganho && CH.last && CH.last.r.find(q => q[0] === r.ci);
      return `<div class="ln${eu ? ' eu' : ''}"><div class="p${i ? '' : ' am'}">${i + 1}º</div>${kart(r.ci)}<div class="n">${nome(r.ci, eu)}</div>${g && g[2] ? `<div class="v vd">+${g[2]}</div>` : ''}<div class="v" style="min-width:calc(var(--u)*10)">${r.pts} pts</div></div>`; }).join('')}</div>`;
  }
  const P = {
    cmenu() {
      const s = A.campSalvo(), n = A.CIRCS.length, ci = s ? Math.min(s.o.round, n - 1) : 0;
      return topo('CAMPEONATO', s ? 'VOCÊ TEM UM CAMPEONATO SALVO' : '') + `<div class="meio d2i"><div class="cx pst"><div class="im" style="${foto(ci)}"></div><div class="tx"><div class="ro">${s && s.o.round >= n ? 'TODAS AS ETAPAS CORRIDAS' : `PRÓXIMA ETAPA: ${ci + 1} DE ${n}`}</div><div class="no t">${curto(ci)}</div></div></div>` +
        `<div class="cx pst" style="justify-content:center;padding:0 calc(var(--u)*3)">${s ? `<div class="ro">PILOTO</div><div class="no t">${x(s.nome)}</div><div class="de">${A.CC[s.o.cc].n} · ${A.CCD[s.o.cc]}</div><div class="ro" style="margin-top:calc(var(--u)*3)">SITUAÇÃO</div><div class="no t">${s.o.round ? s.lugar + 'º LUGAR' : s.o.q ? 'QUALIFICADO' : 'NO COMEÇO'}</div><div class="de">${s.o.round ? s.pts + ' pontos' : s.o.q ? 'Você larga em ' + (s.o.q.findIndex(r => r.ci === s.o.sel) + 1) + 'º' : 'Nenhuma etapa corrida ainda'}</div>` : ''}<div class="de" style="margin-top:calc(var(--u)*3)">Começar um novo apaga o salvo.</div></div></div>` +
        doMenu(['CONTINUAR', 'NOVO', 'VOLTAR']) + pe(['◀ ▶', 'escolher'], [SIM, 'confirmar'], [NAO, 'voltar']);
    },
    ccsel() {
      const D = ['Mais calmo, bom para aprender', 'O ponto certo para a maioria', 'Rápido e difícil'];
      return topo('NOVO CAMPEONATO', `${A.CIRCS.length} ETAPAS · ESCOLHA A VELOCIDADE`) + `<div class="cols v3">${A.CC.map((c, i) => `<div class="col${A.cc === i ? ' f' : ''}"${a(() => A.cc_(i))}><div class="ro">${A.CCD[i]}</div><div class="no t gde">${c.n}</div><div class="de">${D[i]}</div></div>`).join('')}</div>` + pe(['◀ ▶', 'escolher'], [SIM, 'continuar'], [NAO, 'voltar']);
    },
    camp() {
      const CH = A.CH; if (!CH) return ''; const n = A.CIRCS.length, ci = Math.min(CH.round, n - 1), v = A.CC[CH.cc].n, pes = pe(['◀ ▶', 'escolher'], [SIM, 'confirmar'], [NAO, CH.on ? (A.NET && A.NET.host && CH.round < n ? 'sair da sala, fica salvo' : 'sair da sala') : 'sair, fica salvo']), sai = '‹ SAIR', camp = CH.on ? 'CAMPEONATO ONLINE · ' : 'CAMPEONATO · ';
      if (A.CHP === 'intro') {
        const g = CH.grid ? CH.grid.indexOf(CH.sel) + 1 : 0, q = A.qLaps();
        return topo(`ETAPA ${CH.round + 1} DE ${n}`, camp + v, sai) + `<div class="meio d2">${cartaz(ci, 'PISTA', g ? `Você larga em <span class="am">${g}º</span>, a sua chegada na etapa anterior.` : `Primeiro a qualificação: ${q} ${q > 1 ? 'voltas' : 'volta'} sem rivais e sem turbo. Ela só existe nesta etapa.`)}${tabela(false)}</div>` + campBt([CH.grid ? 'LARGAR' : 'QUALIFICAÇÃO', 'SAIR']) + pes;
      }
      if (A.CHP === 'qwait') return topo('QUALIFICAÇÃO ENCERRADA', camp + v, sai) + `<div class="cent"><div class="gr t">${CH.meuT ? 'SEU TEMPO: ' + tempo(CH.meuT) : 'VOCÊ FICOU SEM TEMPO'}</div><div class="no pisca">Esperando o amigo terminar...</div><div class="bar vai1"><i></i></div></div>` + (A.ncAviso() ? `<div class="aviso">${x(A.ncAviso())}</div>` : '') + pe([NAO, 'sair da sala']);
      if (A.CHP === 'qres') {
        const p0 = CH.q[0].t; return topo('GRID DE LARGADA', 'RESULTADO DA QUALIFICAÇÃO · ' + v, sai) + `<div class="meio d2">${cartaz(ci, 'PISTA', CH.q[0].me ? '<span class="am">Pole position! Você larga na frente.</span>' : `Você larga em <span class="am">${CH.q.findIndex(r => r.ci === CH.sel) + 1}º</span>.`)}<div class="tb">${CH.q.map((r, i) => `<div class="ln${r.me ? ' eu' : ''}"><div class="p${i ? '' : ' am'}">${i + 1}º</div>${kart(r.ci)}<div class="n">${nome(r.ci, r.me)}</div><div class="v">${r.t == null ? 'SEM TEMPO' : i ? '+' + (r.t - p0).toFixed(2).replace('.', ',') : tempo(r.t)}</div></div>`).join('')}</div></div>` + campBt(['LARGAR', 'SAIR']) + pes;
      }
      if (A.CHP === 'table') {
        const fim = CH.round >= n; return topo('CLASSIFICAÇÃO', `DEPOIS DA ETAPA ${CH.round} DE ${n} · ${v}`, sai) + `<div class="meio d2">${cartaz(ci, fim ? 'ÚLTIMA ETAPA' : 'PRÓXIMA ETAPA', fim ? 'Campeonato encerrado.' : x(A.CIRCS[ci].km || ''))}${tabela(true)}</div>` + campBt([fim ? 'VER O PÓDIO' : 'PRÓXIMA ETAPA', 'SAIR']) + pes;
      }
      const T = A.chTable(), w = T[0], eu = w.ci === CH.sel, CF = ['#ff3b30', '#ffd23f', '#34c759', '#1f8fff', '#ff7ad9'];
      return topo(eu ? 'VOCÊ É O CAMPEÃO!' : 'FIM DO CAMPEONATO', eu ? camp + v : `VOCÊ TERMINOU EM ${T.findIndex(r => r.ci === CH.sel) + 1}º LUGAR · ${v}`, '') + `<div class="meio d2"><div class="cx pst"><div class="im" style="${piloto(w.ci)};background-size:contain"></div><div class="tx"><div class="ro">CAMPEÃO</div><div class="no t">${x(A.nomeDe(w.ci))}</div><div class="de">${w.pts} pontos</div></div></div>${tabela(false)}</div>` +
        (eu ? `<div class="conf">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 61.8) % 100}%;background:${CF[i % 5]};animation-duration:${3 + (i * 7 % 30) / 10}s;animation-delay:-${(i * 13 % 60) / 10}s"></i>`).join('')}</div>` : '') + campBt(['VOLTAR AO INÍCIO', 'VER A FESTA DE NOVO']) + pe(['◀ ▶', 'escolher'], [SIM, 'confirmar']);
    },

    // ---------- ranking e recordes
    rank() {
      const ger = !A.RKP, L = A.rankLista(), k = j => A.RKP - 1 + '-' + j, NL = 8, V = L.map((p, i) => [p, i]).slice(0, NL), m = L.findIndex(p => p.me); if (m >= NL) V[NL - 1] = [L[m], m];
      const mel = A.CC.map((c, j) => Math.min(...L.map(p => p.b[k(j)] || 1e9)));
      return topo('RANKING', 'JOGADORES DESTE APARELHO · CAMPEONATO E ONLINE') + `<div class="meio alto" style="grid-template-rows:auto minmax(0,1fr)"><div class="li f"><span${a(() => A.rankMuda(-1, 0))}>◀</span><div class="t">${ger ? 'GERAL' : curto(A.RKP - 1)}</div><span${a(() => A.rankMuda(1, 0))}>▶</span></div><div class="tb">` +
        `<div class="ln cab"><div class="p"></div><div class="n">JOGADOR</div>${(ger ? ['VITÓRIAS', 'PÓDIOS', 'CORRIDAS'] : A.CC.map(c => c.n)).map((t, j) => `<div class="v w1${!ger && j === A.RKC ? ' on' : ''}"${ger ? '' : a(() => { A.RKC = j; A.sfx('item'); })}>${t}</div>`).join('')}</div>` +
        V.map(([p, i]) => { const sem = !ger && !p.b[k(A.RKC)], r = rosto(p.av); return `<div class="ln${p.me ? ' eu' : ''}"><div class="p${i < 3 && !sem ? ' am' : ''}">${sem ? '—' : i + 1 + 'º'}</div>${r ? `<div class="r" style="${r}"></div>` : ''}<div class="n">${x(p.u.toUpperCase())}</div>${(ger ? [p.v, p.pd, p.n] : A.CC.map((c, j) => p.b[k(j)])).map((v, j) => `<div class="v w1${ger ? (j ? '' : ' am') : !v ? ' ap' : v === mel[j] ? ' am' : ''}">${ger ? v : tempo(v)}</div>`).join('')}</div>`; }).join('') +
        (L.length ? '' : `<div class="cx vz"><div>${A.RK && A.RK.length ? 'Ninguém terminou uma corrida nesta pista ainda.' : 'Nenhuma corrida de jogador ainda.<br>Corra no campeonato ou no online com o seu perfil para entrar aqui.'}</div></div>`) + '</div></div>' + pe(['◀ ▶', 'geral e pistas'], ...(ger ? [] : [['▲ ▼', 'velocidade']]), [NAO, 'voltar']);
    },
    recs() {
      const n = A.CIRCS.length, f = A.RCI, NL = Math.min(9, n), i0 = Math.max(0, Math.min(n - NL, f - (NL >> 1))), R = A.CC.map((c, j) => A.REC[f + '-' + j]), cid = A.CC.map((c, j) => { const r = window.LBKREC && LBKREC.cidade ? LBKREC.cidade(f, j) : null; return r && r.t > 0 ? r : null; }), ult = R.map((r, j) => r && r.runs && r.runs[0] ? { ...r.runs[0], j } : null).filter(Boolean);
      return topo('RECORDES', `NESTE APARELHO · PISTA ${f + 1} DE ${n}`) + `<div class="meio alto d2"><div class="tb">${Array.from({ length: NL }, (_, q) => i0 + q).map(i => `<div class="ln${i === f ? ' eu fo' : ''}"${a(() => A.recsMuda(i - f))}><div class="p am">${i + 1}</div><div class="n">${curto(i)}</div>${[0, 1, 2].some(j => A.REC[i + '-' + j]) ? '<div class="v am">★</div>' : ''}</div>`).join('')}</div>` +
        `<div class="cx pst"><div class="im" style="${foto(f)}"></div><div class="tx"><div class="no t">${curto(f)}</div>${ult.length ? `<div class="de">Última corrida: ${ult.map(u => `${A.CC[u.j].n} ${u.p}º em ${tempo(u.t)}`).join(' · ')}</div>` : '<div class="de">Nenhuma corrida terminada nesta pista ainda.</div>'}</div><div class="rec3">${A.CC.map((c, j) => { const r = R[j]; return `<div><span class="am">${c.n}</span><b>${tempo(r && r.race)}</b>corrida<b>${tempo(r && r.lap)}</b>melhor volta${r && r.runs ? `<br><span class="ap">${r.n || r.runs.length} ${(r.n || r.runs.length) === 1 ? 'corrida' : 'corridas'}</span>` : ''}${cid[j] ? `<span class="ci"><span class="vd">NA CIDADE</span><b>${tempo(cid[j].t)}</b>${x(cid[j].n)}</span>` : ''}</div>`; }).join('')}</div></div></div>` + pe(['▲ ▼', 'trocar a pista'], [NAO, 'voltar']);
    },

    // ---------- online
    net() {
      const N = A.NET, av = A.netNote ? `<div class="aviso">${x(A.netNote)}</div>` : '', np = A.NP;
      if (np === 'menu') {
        const it = A.netItems(), R = A.netRooms, on = it.some(i => i.k === A.netK) ? A.netK : 'new', D = { new: 'Você escolhe a pista e espera o amigo', code: 'Para sala privada, com 4 números', name: 'Nome, avatar e kart', back: '' };
        const linha = (i, h, c) => `<div class="li${on === i.k ? ' f' : ''}${c || ''}"${a(() => { A.netFoco(i.k); A.netAct(i); })}>${h}</div>`;
        return topo('CORRIDA ONLINE', 'OLÁ, ' + x(A.netName)) + `<div class="meio alto d2i"><div class="tb${R.length > 5 ? ' mts' : ''}" style="gap:calc(var(--u)*1.1)"><div class="ro${A.procura ? ' pisca' : ''}">${A.procura ? 'PROCURANDO SALAS ABERTAS...' : 'SALAS ABERTAS'}</div>${R.length ? it.filter(i => i.r).map(i => { const r = i.r, ok = r.st === 'wait' && r.n < r.max; return linha(i, `<div>${x(A.netRoomName(r.code))} · ${x(r.name)}<small>${r.tipo ? 'CAMPEONATO · ETAPA ' + (r.ci + 1) : curto(r.ci)}${A.CC[r.cc] ? ' · ' + A.CC[r.cc].n : ''}</small></div><span class="${ok ? 'vd' : 'vm'}">${r.n}/${r.max} ${r.st === 'wait' ? (ok ? 'ENTRE!' : 'CHEIA') : 'CORRENDO'}</span>`); }).join('') : `<div class="cx vz"><div>${A.procura ? 'Procurando...' : 'Nenhuma sala aberta agora.<br>Crie a sua e chame um amigo.'}</div></div>`}</div>` +
          `<div class="tb" style="gap:calc(var(--u)*1.1)"><div class="ro">OU ESCOLHA</div>${it.filter(i => !i.r).map(i => linha(i, `<div>${i.n}${D[i.k] ? `<small>${D[i.k]}</small>` : ''}</div>`)).join('')}<div class="de">Até ${A.NETMAX} jogadores por sala. Os outros karts são do computador.</div></div></div>` + av + pe(R.length ? ['▲ ▼ ◀ ▶', 'escolher'] : ['▲ ▼', 'escolher'], [SIM, 'entrar'], [NAO, 'voltar']);
      }
      if (np === 'create') {
        const c = A.netCr, L = A.netLinhas(), bt = L.map((l, i) => [l, i]).filter(q => q[0].botao);
        return topo('CRIAR SALA', 'ESCOLHA E CHAME O AMIGO') + `<div class="meio d2">${cartaz(A.criaCi, c.tipo ? `ETAPA ${A.criaCi + 1} DE ${A.CIRCS.length}` : 'PISTA', x(A.CIRCS[A.criaCi].km || ''))}<div class="tb" style="gap:calc(var(--u)*1.2);justify-content:center">${L.map((l, i) => l.muda ? `<div class="li${c.row === i ? ' f' : ''}"${a(() => A.netLinha(i, 1))}><div>${x(l.rot)}${l.nota ? `<small>${x(l.nota)}</small>` : ''}</div><span style="white-space:nowrap"><em style="font-style:normal"${a(() => A.netLinha(i, -1))}>◀&nbsp;</em> ${x(l.val)} ▶</span></div>` : '').join('')}</div></div>` + botoes(bt.map(([l, i]) => [x(l.botao), c.row === i, () => A.netLinha(i)])) + av + pe(['▲ ▼', 'escolher'], ['◀ ▶', 'trocar'], [SIM, 'confirmar'], [NAO, 'voltar']);
      }
      if (np === 'code') {
        const b = A.netBuf, ok = b.length === 4;
        return topo('CÓDIGO DA SALA', 'OS 4 NÚMEROS QUE O SEU AMIGO MANDOU') + `<div class="cent"><div class="cod">${[0, 1, 2, 3].map(i => `<div class="cx${A.NCP === i ? ' f' : ''}"><span${a(() => A.netCasa(i, 1))}>▲</span><b class="t">${b[i] == null ? '–' : x(b[i])}</b><span${a(() => A.netCasa(i, -1))}>▼</span></div>`).join('')}</div><div class="de">Com teclado, é só digitar.</div></div>` + botoes([['ENTRAR NA SALA', ok, tec('Enter'), !ok]]) + av + pe(['▲ ▼', 'número'], ['◀ ▶', 'casa'], [SIM, 'entrar'], [NAO, 'voltar']);
      }
      if (np === 'wait' && N) {
        const op = +N.code <= A.NETOPEN, eu = N.players.find(p => p.id === N.myId), dono = N.players.find(p => p.id === 0), pr = A.netPronta(), falta = N.players.length < 2 ? 'ESPERANDO O AMIGO ENTRAR' : 'O AMIGO ESTÁ MONTANDO A PISTA';
        return topo('SALA ' + (op ? +N.code : x(N.code)), N.host ? (op ? 'ABERTA · APARECE NA LISTA DE QUEM ABRIR O JOGO' : 'PRIVADA · MANDE O CÓDIGO OU O LINK') : 'VOCÊ ESTÁ NA SALA' + (dono ? ' DE ' + x(dono.name) : ''), '‹ SAIR') +
          `<div class="meio d2">${cartaz(A.pick, N.camp ? `CAMPEONATO · ETAPA ${A.pick + 1} DE ${A.CIRCS.length}` : 'PISTA', A.CC[A.cc].n + ' · ' + A.CCD[A.cc])}<div class="tb" style="gap:calc(var(--u)*1.2)"><div class="ro">JOGADORES ${N.players.length} DE ${A.NETMAX}</div>${N.players.map(p => { const r = rosto(p.av); return `<div class="ln${p === eu ? ' eu' : ''}" style="max-height:calc(var(--u)*11)">${r ? `<div class="r" style="${r}"></div>` : kart(p.sel & 7)}<div class="n">${x(p.name)}${p.id === 0 ? ' <span class="am">(DONO)</span>' : ''}</div><div class="v ${p.ld ? 'vd' : 'vm'}">${p.ld ? 'PRONTO' : 'CARREGANDO...'}</div></div>`; }).join('')}${N.host ? `<div class="li"${a(tec('KeyL'))}><div>COPIAR O LINK DA SALA<small>Para mandar ao amigo</small></div><span>${A.toque ? '' : 'L ou △'}</span></div>` : ''}</div></div>` +
          botoes([N.host ? [pr ? (A.ncCont ? 'CONTINUAR O CAMPEONATO' : 'ESCOLHER OS KARTS') : `<span class="pisca">${falta}</span>`, pr, pr ? tec('Enter') : null] : [`<span class="pisca">ESPERANDO ${x(dono ? dono.name : 'O DONO')} COMEÇAR</span>`, false, null]]) + av + pe(...(N.host ? [[SIM, 'começar'], ['△ ou L', 'copiar o link']] : []), [NAO, 'sair da sala']);
      }
      const T = { opening: 'CRIANDO A SALA', joining: 'ENTRANDO NA ' + (N ? x(A.netRoomName(N.code)) : 'SALA') };
      return espera(T[np] || 'MONTANDO A PISTA', T[np] ? null : A.pick) + `<div class="chip volta"${a(tec('Escape'))}>‹ CANCELAR</div>` + av;
    },
    select() {
      const N = A.NET, T = A.TTM, dono = N && N.host, falta = dono && A.netFalta(), C = N && N.players.find(p => p.id === 0);
      const sub = N ? curto(A.pick) + ' · ' + A.CC[A.cc].n + (N.ping ? ` · ${N.ping} ms` : '') : T ? (T.alvo ? `DESAFIO DE ${x(T.alvo.n)}: BATA ${tempo(T.alvo.t)}` : (T.tipo === 'dia' ? 'DESAFIO DO DIA' : 'CONTRA O RELÓGIO') + ' · ' + curto(A.pick) + ' · ' + A.CC[A.cc].n) : curto(A.pick) + ' · ' + A.CC[A.cc].n + (A.recSel ? ' · MELHOR VOLTA ' + tempo(A.recSel) : '');
      return topo(N ? (N.camp ? 'CAMPEONATO: ESCOLHA O KART' : 'ESCOLHA O KART') : 'ESCOLHA O PILOTO', sub, N ? '‹ SAIR' : undefined) + `<div class="pil8">${A.CHARS.slice(0, 8).map((c, i) => { const q = N ? N.players.filter(p => (p.sel & 7) === i) : []; return `<div class="cx${A.sel === i ? ' f' : ''}"${a(() => { if (A.sel === i && !N) A.tecla('Enter'); else A.selMuda(i); })}><div class="im" style="${piloto(i)}"></div>${q.length ? `<div class="q">${q.map(p => `<b>${x(p.name)}</b>`).join(' ')}</div>` : ''}<div class="no t">${x(A.nomeDe(i))}</div><div class="de">${N ? 'Kart ' + A.KCOR[i].toLowerCase() : x(c.d || '')}</div></div>`; }).join('')}</div>` +
        botoes(N ? (dono ? [['◀', false, () => A.selCC(-1)], [A.CC[A.cc].n, false, () => A.selCC(1)], ['▶', false, () => A.selCC(1)], [falta ? `<span class="pisca">${x(falta)} MONTANDO A PISTA</span>` : N.camp ? 'COMEÇAR' : 'LARGAR', !falta, falta ? null : tec('Enter')]] : [[`<span class="pisca">ESPERANDO ${x(C ? C.name : 'O DONO')} LARGAR</span>`, false, null]]) : [['LARGAR', true, tec('Enter')]]) +
        pe(...(dono ? [['◀ ▶', 'kart'], ['▲ ▼', 'velocidade']] : [['▲ ▼ ◀ ▶', 'escolher']]), ...(N && !dono ? [] : [[SIM, N && N.camp ? 'começar' : 'largar']]), [NAO, N ? 'sair da sala' : 'voltar']);
    },
    loading() { const f = A.final; return f ? `<div class="cent"><div class="gr t">${x(f.t)}</div><div class="bar"><i style="width:${Math.round(f.p * 100)}%"></i></div></div>` : espera('MONTANDO A PISTA', A.pick); },
    perfil() { return ' '; },
  };
  const espera = (t, ci) => `<div class="cent">${ci == null ? '' : `<div class="fig" style="${foto(ci)}"></div>`}<div><div class="gr t">${t}</div>${ci == null ? '' : `<div class="no t am">${curto(ci)}</div>`}</div><div class="bar vai1"><i></i></div></div>`;

  raiz.addEventListener('click', ev => { const e = ev.target.closest('[data-a]'); if (!e || !A) return; const f = atos[+e.dataset.a]; if (f) f(); const c = document.getElementById('scr'); if (c) c.focus({ preventScroll: true }); });
  window.LBKT = {
    ve(api) {
      A = api; const e = api.estado, on = !!P[e]; if (e !== visto) { visto = e; raiz.style.display = on ? 'block' : 'none'; if (on) mede(); } if (!on) { antes = ''; return; }
      atos = []; const h = P[e](); if (h !== antes) { antes = h; raiz.innerHTML = h; raiz.classList.toggle('av', h.includes('class="aviso"')); /* com aviso, o miolo encolhe para nada ficar embaixo dele */ }
    },
  };
})();
