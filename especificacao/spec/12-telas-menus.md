# 12 · Telas e menus

São dois conjuntos: o **menu novo**, feito de elementos de página por cima da imagem 3D, e as **telas desenhadas** (campeonato, online, resultado, recordes), feitas em pontos na imagem de 512 de largura.

## Medida do menu novo
- **TEL-01** u = 1 % da altura da área do jogo (mínimo 2 pontos). Tudo é em u: letra, margem, borda. Posições exatas, texto a texto, em `referencia/telas-menu-novo.md` (área de 744 × 651, u = 6,51).
- **TEL-02** Tela estreita (largura/altura < 1,45): cartazes e colunas mais finos, nomes quebram em duas linhas, a dica do cartaz vai para baixo.
- **TEL-03** Aparência: fundo #0d0b2a com a pista 3D aparecendo ao fundo; amarelo #ffd23f nos títulos pequenos e no foco; botão principal em degradê #ffe36b → #ffb81f, sombra embaixo #b06d00 e texto #1b1440; borda dos cartões branca a 28 %; textos #ffffff, #cfcbee, #d9d6f5 e #b9b5df. Títulos em Russo One; o resto em Barlow. Item em foco: borda amarela com brilho, sobe 2 u e cresce 5 %.
- **TEL-04** Rodapé com os botões da tela, no controle e no teclado: "◀ ▶ escolher", "✕ ou ENTER entrar", "○ ou ESC voltar", "△ ou C opções".
- **TEL-05** Tudo se usa com teclado, controle, mouse e dedo. O foco nunca se perde: ao voltar, fica no item de onde se saiu. Som curto a cada passo.

## Caminho
- **TEL-10** Porta: logotipo e "APERTE ENTER OU ✕" (o navegador exige um toque para liberar o som). Depois, o vídeo de abertura; a partir de 0,5 s, "qualquer botão pula". Os endereços com `?d`, `?sala`, `?perf` ou `?semabertura` pulam os dois.
- **TEL-11** Perfil: na primeira vez pede o perfil (17); depois mostra quem está jogando.
- **TEL-12** Início, quatro cartazes com ilustração: CORRER "Escolha pista, piloto e velocidade numa tela só"; CAMPEONATO "Várias pistas em sequência, com qualificação e pontos"; ONLINE "Corra com um amigo pela internet"; GARAGEM "Seu perfil, ranking e recordes". Embaixo à direita, ⚙ OPÇÕES. O cartaz em foco cresce e mostra a frase.
- **TEL-13** PREPARAR CORRIDA, quatro colunas trocadas com ▲ ▼ e percorridas com ◀ ▶:
  - MODO: CORRIDA "Contra 7 rivais do computador"; CONTRA O RELÓGIO; DESAFIO DO DIA "A pista de hoje, igual para todo mundo".
  - PISTA: foto, nome, "1,5 km por volta · 3 voltas" e "1 DE 15". No desafio, "PISTA DO DIA", travada.
  - PILOTO: retrato 3D, nome e frase (PIL-01).
  - VELOCIDADE: 50cc, 100cc "O ponto certo para a maioria", 150cc.
  - Botão LARGAR; ‹ VOLTAR em cima à direita. A última escolha volta marcada (`lbk3-last`).
- **TEL-14** GARAGEM, lista: MEU PERFIL "Nome, usuário, avatar e kart"; RANKING "Vitórias, pódios e melhores tempos de cada jogador"; RECORDES "As melhores voltas em cada pista"; VER A ABERTURA "O vídeo do começo, de novo"; VOLTAR.
- **TEL-15** OPÇÕES, lista com o valor à direita entre ◀ ▶: TELA "Onde você está jogando" (PC, TV, CELULAR); TELA CHEIA "Também pela tecla F"; QUALIDADE "Mais leve se o jogo travar"; MÚSICA "Também pela tecla M"; LENTE DE VELOCIDADE "A visão abre quando o kart acelera"; CÂMERA "Na corrida, a tecla V também troca"; BOTÕES DO CONTROLE "Escolha o que cada botão faz"; VOLTAR.
- **TEL-16** Carregando a pista: nome e barra de progresso. Falha de rede: mensagem e botão para tentar de novo.

## Telas desenhadas
- **TEL-20** Textos, posições, tamanhos e cores estão em `referencia/`: `telas-campeonato.md`, `telas-online.md`, `telas-corrida.md`, `telas-listas.md` (recordes, contra o relógio, ranking) e `telas-antigas.md`. As telas antigas de abertura, cilindrada, pista e piloto só aparecem dentro de campeonato, online e troca de piloto; na 0.33.0 elas ainda têm o estilo antigo.
- **TEL-21** Fundo delas: listras de 16 pontos em #1c1a52 e #18164a. Item escolhido com "▶ " na frente e em #ffd23f; os outros em branco.
- **TEL-22** Troca de piloto: os 8 com retrato, nome e frase. Todos os karts têm o mesmo desempenho para o jogador.
- **TEL-23** Botões do controle: os 5 comandos e o botão de cada um; apertar troca; RESTAURAR PADRÃO e VOLTAR.
- **TEL-24** Pausa: a imagem escurece; "PAUSA" e as opções de continuar e sair (`referencia/telas-corrida.md`).

## Regras para mudanças
- **TEL-30** Nada sobreposto: texto não encosta em texto, em nenhuma largura de 512 a 800 nem no celular em pé.
- **TEL-31** Texto de tela em português, frases curtas, sem abreviação difícil: o público é a cidade toda.
- **TEL-32** Toda tela nova usa o estilo do menu novo (TEL-03) e o rodapé de botões.
