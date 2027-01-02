# Por que cada trecho existe

Até a 0.62 o jogo era o `base/game.js` com trocas de texto feitas por módulos, e cada troca tinha um comentário dizendo o motivo. As trocas viraram código comum nas peças; os motivos ficaram aqui, por peça e função.

## scripts/motor/base.js

- `humpAt`: altura da pista sobre o chão: vem medida a cada 4 m (C23.alt, em decímetros), e não de lombadas
- `smst`: altura: vem medida a cada 4 m, como na pista aérea, e pode ser negativa
- `humpNear`: em todo trecho rebaixado o chão do cenário é o de cima (calçada, prédios, postes, ruas, gente): nada do cenário desce para a pista
- `tuboFech`: água dentro do tubo (trecho com `agua`): segura um pouco o kart, respinga e avisa o jogador uma vez por volta

## scripts/motor/tracado.js

- `dseg`: projeção na pista: mesma resposta, mas pula os trechos que com certeza estão mais longe (a troca de pista fica mais rápida)
- `buildTrack`: nome da rua onde o mapa não tem nome (acesso ao lado da rodovia) ou erra de rua (topo)
- `buildLine`: traçado ideal com limites próprios (nas outras pistas OBG é nulo e a conta é a de sempre)

## scripts/motor/chao.js

- `buildTexture`: terceira cor de piso solto: areia de rio (as duas primeiras são o saibro cinza e o chão batido)
- `buildTexture`: fundo do lago: lodo, e não azul, onde a beira aparece
- `buildTexture`: desenho 2D de apoio: a pista de corrida (tipo 3) usa a cor do saibro

## scripts/motor/lista-de-pistas.js

- `CIRCS`: pista 1 pelos vídeos de Jader (1º jan 2027): a Alberto Torres é de paralelepípedo só da Benjamin até a Júlio, a Júlio inteira é de paralelepípedo, e na corrida não há carros parados no cruzamento
- `CIRCS`: velocidade do menu: a maior medida em corrida, sem turbo, nas três cilindradas

## scripts/motor/arte-pontes.js

- `brLanes`: BR-386: a distância conta a metade de cada veículo (antes um caminhão nascia por cima do carro da frente) e a faixa rápida é a da esquerda
- `rsPath`: viaduto da RS-130: as rampas terminam na altura do chão de cada lado (antes a do oeste acabava 3,6 m no ar)
- `rsBridge`: zt fica com a altura antiga porque entra na assinatura das fachadas pintadas (pista.js); a altura nova vai em z3, e some3 tira a parede que ficaria no chão

## scripts/motor/relevo.js

- quadra da Benjamin refeita pelas fotos (scripts/motor/quadra.js): caixas, pinturas, letreiros e árvores

## scripts/motor/nivela.js

- `relevosN`: tabuleiro da ponte do Taquari: o da pista 3, na posição nova

## scripts/motor/casas.js

- mesmos prédios da pista 7, na mesma ordem

## scripts/motor/predios.js

- `buildScene`: identificação das paredes por prédio e semente fixa: as fachadas pintadas em gera.js casam com as do jogo
- `buildScene`: na pista 12 as casas têm a altura medida por satélite; as cores continuam variadas, e casa não vira loja
- `buildScene`: relevo já vem pronto dos dados, com a mesma cota nas junções
- `buildScene`: nas ruas desta pista a plateia da largada e a mureta voltam ao normal; no parque continuam como na pista 21
- `buildScene`: pista aérea: tabuleiro justo, sem a mureta e os pilares de concreto dos viadutos (o guarda-corpo de vidro e os mastros são de aereo.js)

## scripts/motor/chuva.js

- `makePud`: poça não nasce em cima da faixa

## scripts/motor/noite.js

- `stepNWK`: pedestres da noite: guarda a distância na pista, de onde sai a altura do chão

## scripts/motor/desenho.js

- `LEDR`: desenho: mundo 3D no canvas de baixo; placar e menus no de cima, transparente
- `render2D`: figuras que só existem em 3D

## scripts/motor/largada-da-corrida.js

- `newRace`: pista 13: as equipes preparam os karts e liberam a pista antes das luzes
- `newRace`: sem caixas na pista: ninguém recebe objeto; também não se usa nem se recebe pela rede
- `newRace`: o visor de saúde não leva para a corrida nova a perda da anterior
- `newRace`: largada sozinho, sem chuva, com o modo desligado em corrida online ou de campeonato
- `newRace`: depois dos karts na pista, antes da volta simulada

## scripts/motor/controles.js

- `kd`: Ctrl+C, Ctrl+R, Alt+F... são do navegador, não do jogo
- `openPad`: online não tem pausa: abrir os controles no meio da corrida travava o kart para sempre
- `gpPoll`: controle: botão já usado troca de lugar em vez de fazer duas coisas; no menu, ACELERAR na bolinha não confirma e volta ao mesmo tempo

## scripts/motor/saude.js

- `visor`: visor: saúde voltando em verde

## scripts/motor/fisica.js

- `physics`: o que piora: DN = quanto já perdeu (0 a 1); SP = suspensão ruim, de 50% para baixo (0 a 1)
- `physics`: de 25% até 0% a traseira solta cada vez mais: escorrega mais e, a cada 2 a 4 s, escapa para um lado (igual para todos)
- `physics`: empurrão (foguete, derrapagem) não freia de uma vez quem já está acima do limite, como ao sair da pista
- `physics`: muro que avança de repente (canto de prédio): em vez de jogar o kart vários metros para o lado num quadro só, vira um funil
- `muroSuave`: carros estacionados (posições vindas do desenho em 3D, mundo.js): o kart bate neles em vez de passar por dentro
- `physics`: o aviso do vácuo não apaga um aviso mais importante que ainda está na tela (VOLTA FINAL!)
- `physics`: o rival travado só é recolocado na pista se a ré não resolver

## scripts/motor/movimento.js

- `moveK`: pistas abertas (5, 6 e 7): as duas pontas da rua são fechadas; de contramão o kart saía do mapa e andava sem fim no vazio
- `moveK`: bateu no canto entre os dois caminhos: o kart vira aos poucos para o caminho em que está, em vez de ficar parado de frente para a parede

## scripts/motor/rivais.js

- `aiInput`: rivais tiram o pé quando vão bater atrás de alguém
- `aiInput`: rivais sabem que o kart está pior: entram mais devagar e freiam antes
- `aiInput`: rivais desviam do trânsito
- `aiInput`: os rivais leem a poça de longe e desviam para o lado livre (o do meio da pista), não para o muro

## scripts/motor/corrida.js

- `update`: a ajuda para quem ficou para trás (elástico) cai junto com a saúde: senão ela esconderia a avaria
- `update`: pausa também na contagem da largada
- `update`: largada foguete também com a tecla W; vale só para quem aperta no fim da contagem, não para quem segura desde o início
- `update`: kart x kart: quem passa no viaduto não bate em quem passa na rua de baixo; encostados de lado, a perda de .4 m/s é por batida, não por quadro (eram 24 m/s por segundo: dois rivais encostados paravam no meio da pista)
- `update`: chegada no mesmo quadro: fica na frente quem passou mais da linha (antes valia a ordem do grid)
- `update`: a volta vale para o recorde do contra o relógio, não para o da corrida
- `update`: o trânsito anda junto com a corrida
- `e1Dica`: dica das primeiras corridas: aparece quando o kart avariado chega perto da faixa

## scripts/motor/relogio.js

- `GDT`: as pistas 11 e 12 entram no desafio do dia (com o tempo parado no frio com vento)
- `ttPasso`: fantasma: guarda por onde passou (300 m somados ao desvio lateral = estava no atalho)

## scripts/motor/camera.js

- tr = painel transparente do shopping; ln = trave da Ponte de Ferro (o kart passa por baixo)

## scripts/motor/desvio.js

- `dvOnde`: cada kart na obra da sua volta

## scripts/motor/recordes.js

- `REC`: recordes próprios do Kart 3D: antes dividia a chave 'lbk-rec' com o Kart 2D (mesmo site, regras diferentes); na primeira abertura copia os que já existem

## scripts/motor/campeonato.js

- `chSave`: campeonato: um salvo por usuário; perfil, avatar e kart depois da cilindrada
- `showResults`: histórico de cada usuário, base para o ranking
- `chLoad`: campeonato salvo: só aceita o que dá para continuar; o grid da qualificação também fica salvo (a tela diz "fica salvo")
- `STOPMAX`: qualificação: parado 1min30 encerra a sessão, mas a volta já completada vale (como ao sair pela pausa)

## scripts/motor/placar.js

- `fmt`: tempo: a soma de quadros de 1/60 dá 44,1999999; sem a folga o centésimo saía um a menos
- `txt`: texto que não cabe na largura diminui a letra até caber
- `hudC`: placar desvia dos botões de toque
- `drawMini`: o quadradinho do jogador fica por cima dos rivais no minimapa (sumia no meio do pelotão)
- `hudC`: rival, distâncias e dicas
- `hudC`: na pausa, as parciais e o visor saem de baixo do texto
- `drawMini`: mapa pequeno: os atalhos também

## scripts/motor/menus.js

- `resultScreen`: resultado: nome comprido encostava ou passava por cima do tempo
- `tmHit`: jogar agora no menu e próxima pista no resultado
- `resultScreen`: cartão também na corrida comum: tecla G no resultado
- `tmHit`: menu inicial, tela própria, toque, controle e link

## scripts/motor/tela.js

- `click`: online pelo toque: escolher o kart avisa a sala, começar e sair têm onde tocar, código sem teclado

## scripts/motor/som.js

- `audioInit`: eco do motor dentro do tubo: uma volta de atraso que abre conforme a câmera entra (window.LBKTUBO.k)
- `audioInit`: enquanto passa o vídeo de abertura a música do jogo não começa
- `sqG`: o navegador pode deixar o som suspenso (som ligado pelo controle, ou volta de outro programa): qualquer tecla acorda

## circuitos/12-festa-no-parque/fogos.js

- som dos fogos (circuitos/12-festa-no-parque/fogos.js), tocado pelo festa.js a cada estouro

## scripts/motor/melhores-momentos.js

- `hlOne`: clipe do campeão: copia o quadro do canvas 3D

## scripts/motor/final.js

- `clipStep`: clipe final: o aviso ficava no meio da tela, não no canto direito

## scripts/motor/quadro.js

- `frame`: computador lento (menos de 10 quadros por segundo): no online o relógio não pode atrasar em relação ao do amigo

## scripts/motor/online.js

- `netOpen`: online: precisa do perfil para entrar; o avatar vai junto com o nome
- `netLost`: o anfitrião também vê, na corrida, que o amigo saiu

## scripts/motor/online-troca.js

- `kpack`, `netKart`: online: a força do turbo vai junto com a posição, para a chama aparecer na tela dos outros
- `netData`: nome repetido na mesma sala ganha um número; avatar que chega pela rede é conferido
- `netStart`: tecla M também nas telas do online (menos quando se está digitando o código)
- `netData`: quem foi recusado (sala cheia) ainda mandava "olá" e virava um jogador fantasma que nunca carregava: o anfitrião não largava mais
- `netTick`: só larga quando todos montaram a pista; quem entra com o anfitrião já na escolha do kart também vai para a escolha
- `netTick`: se este computador travou (montando a pista, aba parada), o silêncio foi dele: recomeça a contar os 10 s
- `netTick`: montar a pista e o primeiro quadro da corrida podem travar um computador lento por mais de 10 s: espera mais nessas horas

## scripts/motor/menu.js

- a camada aparece só na tela de início; o jogo avisa em que tela está a cada quadro

## scripts/motor/passo.js

- `loadCircuit`: o traçado do primeiro circuito já foi pedido pela página (index.html)
- passo da tela do perfil (o controle também anda nela)
- `step`: telas de mais de 60 Hz: há quadros sem nenhum passo de física e a tecla de pulo ou turbo apertada neles se perdia; ela agora espera o próximo passo
- `step`: quem termina primeiro vai para o resultado, mas a corrida continua para os outros: antes o kart dele e os rivais do anfitrião paravam na pista, e a tabela ficava com quem ainda não tinha chegado sem tempo para sempre
- `step`: foto: tecla G durante a corrida, tirada logo depois do desenho do quadro
- `step`: a velocidade do campeonato não precisa mais da pista girando atrás

## Mudanças espalhadas por várias peças

- **aplicativo**: Só no Kart 3D (30 dez 2026): acertos para o jogo rodar também dentro do aplicativo de computador (pasta desktop/). No site nada muda. No aplicativo o endereço da página é kart://jogo/, que ninguém de fora consegue abrir: o link da sala online passa a apontar para o site, como o link de desafio do contra o relógio já fazia.
- **cidade**: Recordes da cidade: avisa ../recordes.js a cada volta e a cada chegada que também contam para o recorde do aparelho (corrida, campeonato e online). O contra o relógio fica de fora, como já ficava dos recordes.
- **desempenho**: Só no Kart 3D (30 dez 2026): qualidade automática de verdade no mundo 3D. Antes, com o 3D ligado, a medição do jogo era zerada a cada quadro (ela mede o desenho 2D, que não existe mais) e a qualidade "automática" nunca saía da ALTA. Agora quem mede é o mundo 3D (ajusta, em mundo.js), pelo tempo real entre os quadros; quando a nitidez já caiu até perto do piso e ainda pesa, ele chama R3D.baixa, que desce um degrau (ALTA, NORMAL, LEVE) e guarda a escolha, como o Kart 2D já fazia. Quem escolheu a qualidade na mão (Q ou Opções) não é mexido.
- **lugares**: lugar de cada elemento na tela de corrida, para nada ficar em cima de nada. Conferir com: node scripts/testes/testa-tela.js   esquerda, de cima para baixo: volta, tempo, recorde (12 a 86) | parciais (100 a 306) | visor (318; 290 quando há tempos de volta) | posição ou tempos (350 a 428)   centro: rua (6), clima (33), placa da curva (43 a 105), aviso (164), CONTRAMÃO e contagem (192), KART PARADO (218)   direita: pausa do toque (8) | rival ou contra o relógio (46; 50 no toque) | etapa ou online | dica ou recado (108 a 158) | mapa   embaixo: velocidade e barra da derrapagem, depois o vácuo; os dois andam para o lado quando os botões de toque empurram a posição
- **pocas**: poças de lugar fixo (CIR.pocas = [[s, d, raio, menor cilindrada em que aparece], ...]), sem depender de chuva: dá para ver, frear e desviar. Devagar só espirra; rápido, o kart boia (mesma regra das poças do temporal) Roda depois da chuva e da tempestade, que criam as poças sorteadas.
- **tubo**: Base de pista abaixo do chão (túnel, galeria, tubo, vala), usada pela pista 24 e pronta para outras: CIR.tubo.   CIR.tubo = { alt: [altura da pista em relação ao chão, em decímetros, a cada 4 m; negativo = abaixo do chão],                tr:  [[de, até, { r, mat, agua, aberto, luz, cena, berco }], ...] }   (metros ao longo da pista) O desenho é tubo.js, na raiz. A pista precisa ter `hump` (pode ser uma lombada de altura zero) para o motor separar o chão da altura da pista.
