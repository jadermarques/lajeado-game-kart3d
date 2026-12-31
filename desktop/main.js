// Lajeado Bit Kart 3D como aplicativo de computador (Windows, Mac, Linux).
// É o mesmo jogo do site, sem nenhuma mudança: os arquivos ficam na pasta "jogo" ao lado do aplicativo e são
// servidos por um endereço próprio (kart://jogo/), para que o jogo carregue pistas e fachadas como faz na web.
// Funciona sem internet. Só a sala online, os recordes da cidade e a reserva de nome precisam de internet.
const { app, BrowserWindow, protocol, net, shell, Menu } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');

const RAIZ = app.isPackaged ? path.join(process.resourcesPath, 'jogo') : path.join(__dirname, 'jogo');
const SITE = 'https://jadermarques.github.io/lajeado-game-kart3d/';

protocol.registerSchemesAsPrivileged([{ scheme: 'kart', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu'); // notebook com duas placas: usa a dedicada
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); // vídeo de abertura com som
if (process.env.KART_SEM_GPU) app.commandLine.appendSwitch('use-angle', 'swiftshader'), app.commandLine.appendSwitch('enable-unsafe-swiftshader'), app.commandLine.appendSwitch('no-sandbox'); // só para testar em servidor sem placa de vídeo

if (!app.requestSingleInstanceLock()) app.quit();
let janela = null;
app.on('second-instance', () => { if (janela) { if (janela.isMinimized()) janela.restore(); janela.focus(); } });

function serve(req) {
  let p; try { p = decodeURIComponent(new URL(req.url).pathname); } catch (e) { return new Response('', { status: 400 }); }
  if (p === '/' || p === '') p = '/index.html';
  const f = path.normalize(path.join(RAIZ, p));
  if (f !== RAIZ && !f.startsWith(RAIZ + path.sep)) return new Response('', { status: 403 });
  if (!fs.existsSync(f)) return new Response('', { status: 404 });
  return net.fetch(pathToFileURL(f).toString(), { headers: req.headers });
}

function abre() {
  janela = new BrowserWindow({
    width: 1280, height: 800, minWidth: 640, minHeight: 480, backgroundColor: '#150f38', show: false, autoHideMenuBar: true,
    fullscreen: !process.env.KART_JANELA, icon: path.join(__dirname, 'icone.png'), title: 'Lajeado Bit Kart 3D',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: !process.env.KART_SEM_GPU, backgroundThrottling: false, spellcheck: false },
  });
  Menu.setApplicationMenu(null);
  janela.once('ready-to-show', () => janela.show());
  const w = janela.webContents;
  // links para fora (enviar recorde, reservar nome) abrem no navegador do computador; o jogo nunca sai do seu endereço
  w.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  w.on('will-navigate', (e, url) => { if (!url.startsWith('kart://jogo/')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
  // F11 ou Alt+Enter: tela cheia da janela (a tecla F do jogo continua valendo). Ctrl+Q fecha.
  w.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    if (k.key === 'F11' || (k.alt && k.key === 'Enter')) { janela.setFullScreen(!janela.isFullScreen()); e.preventDefault(); }
    else if (k.control && (k.key === 'q' || k.key === 'Q')) app.quit();
    else if (k.control && k.shift && (k.key === 'i' || k.key === 'I')) w.toggleDevTools();
  });
  janela.loadURL('kart://jogo/' + (process.env.KART_URL || ''));
}

app.whenReady().then(() => { protocol.handle('kart', serve); abre(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) abre(); }); });
app.on('window-all-closed', () => app.quit());
module.exports = { SITE };
