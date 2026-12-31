# Aplicativo de computador

O mesmo jogo do site, dentro de uma janela própria (Electron). Funciona sem internet; só a sala online, os recordes da cidade e a reserva de nome precisam dela. O progresso fica guardado no computador, separado do progresso do site.

| Arquivo | Para que serve |
|---|---|
| `main.js` | Abre a janela e serve os arquivos do jogo pelo endereço `kart://jogo/`. Links de fora abrem no navegador do computador. |
| `prepara.js` | Copia o jogo da raiz do repositório para `desktop/jogo` e guarda as letras do Google junto. Acerta a versão do `package.json` pela do jogo. |
| `testa.js` | Abre o aplicativo e confere 10 pontos (carrega, corre, letras, progresso, segurança). |
| `package.json` | Receita do pacote (electron-builder): instalador e zip no Windows, dmg no Mac, AppImage no Linux. |

## Como montar

No GitHub: aba Actions, "Montar aplicativo de computador", botão Run workflow. Os arquivos aparecem em Artifacts.

No computador: `cd desktop`, `npm install`, depois `npm run win`, `npm run mac` ou `npm run linux`. Para só abrir: `npm start`.

Teclas a mais no aplicativo: F11 ou Alt+Enter troca a tela cheia da janela, Ctrl+Q fecha.

## O que falta para as lojas

- O instalador não é assinado: o Windows mostra o aviso "O Windows protegeu o computador" e o Mac recusa abrir sem o clique direito em Abrir. A Microsoft Store assina de graça; fora dela é preciso comprar um certificado. No Mac é preciso a conta de desenvolvedor da Apple.
- Microsoft Store: trocar o alvo `nsis` por `appx` com os dados da conta (nome do editor e identidade do pacote).
- Steam: enviar a pasta `win-unpacked` pelo SteamPipe; conquistas e sobreposição pedem a biblioteca do Steamworks.
- Autorização das empresas que aparecem no jogo, antes de qualquer loja.
