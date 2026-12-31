// Abre o aplicativo de verdade (Electron) e confere: o jogo carrega, o 3D liga, uma corrida anda, as letras estão
// guardadas, o progresso continua depois de fechar e abrir, e links de fora não abrem dentro do jogo.
// Uso (em servidor sem tela nem placa de vídeo): KART_SEM_GPU=1 xvfb-run -a node desktop/testa.js
const { _electron: electron } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os');
(async () => {
  const dados = fs.mkdtempSync(path.join(os.tmpdir(), 'kart-app-')), casos = []; let erros = [];
  const abre = async () => { const a = await electron.launch({ executablePath: require('electron'), args: [__dirname, '--user-data-dir=' + dados], env: { ...process.env, KART_JANELA: '1', KART_URL: '?perf=auto' }, timeout: 60000 }), p = await a.firstWindow(); p.on('pageerror', e => erros.push(e.message)); p.setDefaultTimeout(90000);
    await p.waitForFunction(() => window.lbkEval && (() => { try { return lbkEval("state==='title'") } catch (e) { return false } })()); return [a, p]; };
  let [a, p] = await abre();
  const r = await p.evaluate(async () => { const E = lbkEval; await document.fonts.ready; for (const x of ['700 20px "Barlow Condensed"', '20px "Press Start 2P"', '20px "Russo One"']) await document.fonts.load(x); const f = await fetch('pistas/c1/fachadas.json'), v = await (await fetch('v.txt')).text();
    E('NET=null;CH=null;TTM=null;TTS=null;paused=false;newRace()'); for (let i = 0; i < 900; i++)E('update(1/60)'); R3D.quadro();
    localStorage.setItem('kart-teste', 'guardado');
    return { url: location.href, on: R3D.on, ver: R3D.versao, fach: f.status, v, estado: E('state'), prog: E('PL.prog'), letras: ['700 20px "Barlow Condensed"', '20px "Press Start 2P"', '20px "Russo One"'].map(x => document.fonts.check(x)), ext: [...document.querySelectorAll('link[href^="http"],script[src^="http"]')].length, node: typeof require, sala: (E('NET={code:"1234"};netLink()')),  tri: R3D.info.render.triangles }; });
  const tent = await a.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0].webContents; return w.getURL(); });
  await p.evaluate(() => { try { location.href = 'https://example.com/' } catch (e) { } }); await p.waitForTimeout(800); const depois = await a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.getURL());
  await a.close(); [a, p] = await abre(); const guardado = await p.evaluate(() => localStorage.getItem('kart-teste')); await a.close();
  casos.push(['abre no endereço próprio do aplicativo', r.url.startsWith('kart://jogo/')], ['mundo 3D ligado, versão ' + r.ver, r.on && /^\d+\.\d+\.\d+$/.test(r.ver)], ['carrega fachadas e versão do pacote (' + r.v + ')', r.fach === 200 && /^app\d+$/.test(r.v)],
    ['corrida anda (' + Math.round(r.prog) + ' m, ' + r.tri + ' triângulos)', r.estado === 'race' && r.prog > 50 && r.tri > 10000], ['letras guardadas no pacote, nada buscado na internet', r.letras.every(Boolean) && r.ext === 0],
    ['link da sala online aponta para o site', r.sala === 'https://jadermarques.github.io/lajeado-game-kart3d/?sala=1234'], ['página do jogo sem acesso ao computador', r.node === 'undefined'], ['endereço de fora não abre dentro do jogo', tent === depois && depois.startsWith('kart://jogo/')], ['progresso continua depois de fechar e abrir', guardado === 'guardado'], ['sem erro na página', !erros.length]);
  let ruins = 0; for (const [n, ok] of casos) { if (!ok) ruins++; console.log((ok ? '✓ ' : '✗ ') + n); } if (ruins) console.log(JSON.stringify(r), erros); fs.rmSync(dados, { recursive: true, force: true }); process.exit(ruins ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
