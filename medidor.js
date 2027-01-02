// Medidor de desempenho: só existe com ?medir no endereço do jogo. Uma faixa embaixo da tela, fora da imagem, com os
// quadros por segundo e o peso da cena. Um toque na faixa copia o texto, com o resumo de cada pista corrida.
const faixa = document.createElement('div'), css = document.createElement('style'), NOME = ['NORMAL', 'ALTA', 'LEVE'];
css.textContent = `#medidor{height:24px;line-height:24px;font:700 11px/24px monospace;color:#9fe8a8;background:#101018;text-align:center;white-space:nowrap;overflow:hidden;width:100%;cursor:pointer;flex:none}
#stage:fullscreen .tv{width:min(100vw,calc((100vh - 24px)*var(--ar,1.1429)))!important}body[data-mode=TV] .tv{width:min(100%,calc((100vh - 94px)*var(--ar,1.1429)))!important}
@media (orientation:landscape){body[data-mode=CELULAR] .tv{width:min(100%,calc((100vh - 40px)*var(--ar,1.1429)))!important}}`;
document.head.append(css); faixa.id = 'medidor'; faixa.textContent = 'MEDIDOR: comece uma corrida'; document.querySelector('#stage .tv').after(faixa);
const pistas = new Map(); let ant = 0, mostra = 0, T = [], placa = '';
const vale = () => { const G = window.KG; return G && G.state === 'race' && !G.paused && !document.hidden; };
// fps médio e o dos 5% de quadros mais demorados
function conta(L) { const s = [...L].sort((a, b) => a - b), m = s.reduce((a, b) => a + b, 0) / s.length; return [Math.round(1000 / m), Math.round(1000 / s[Math.floor(s.length * .95)])]; }
function linha(ci, d) { const [f, p] = conta(d.t); return `${window.R3D.versao} pista ${ci + 1} ${NOME[d.q]} ${d.px} ${f} fps (pior ${p}) ${d.tri} mil tri ${d.ch} ch${d.mb ? ' ' + d.mb + ' MB' : ''}`; }
function passo(t) {
  requestAnimationFrame(passo); const dt = t - ant; ant = t; if (!vale()) return; if (dt > 0 && dt < 1000) T.push(dt); if (T.length > 300) T.shift(); if (T.length < 20) return;
  const R3D = window.R3D, R = R3D.dbg.R, ci = window.lbkEval('CI');
  let d = pistas.get(ci); if (!d) pistas.set(ci, d = { t: [] }); if (dt < 1000) d.t.push(dt); if (d.t.length > 9000) d.t.shift();
  d.q = window.lbkEval('qual()'); d.px = R.domElement.width + 'x' + R.domElement.height; d.tri = Math.round(R.info.render.triangles / 1000); d.ch = R.info.render.calls; d.mb = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 0;
  if (t - mostra < 500) return; mostra = t; faixa.textContent = linha(ci, { ...d, t: T });
}
function resumo() {
  if (!placa) { try { const g = window.R3D.dbg.R.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); placa = g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); } catch (e) { placa = '?'; } }
  return [...[...pistas].filter(([, d]) => d.t.length).map(([c, d]) => linha(c, d)), 'Placa: ' + placa].join('\n');
}
faixa.addEventListener('click', () => { const t = resumo(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { faixa.textContent = 'COPIADO'; mostra = performance.now() + 1500; }, () => { faixa.textContent = 'NÃO DEU PARA COPIAR: tire uma foto da tela'; mostra = performance.now() + 1500; }); });
window.R3D.medidor = { resumo }; requestAnimationFrame(passo);
