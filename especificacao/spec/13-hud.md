# 13 · Painel da corrida (HUD)

Tela de 512 × 448 pontos. Em imagem mais larga (até 800), **E** = encostado à esquerda, **D** = à direita (soma a largura extra), **C** = no centro. Letra Barlow, itálica e pesada nos números. Exemplos capturados em `referencia/telas-corrida.md`.

- **HUD-01** Ordem: imagem 3D, riscos de velocidade, painel, avisos, pausa. Regra do dono: **nada sobreposto** na tela de corrida.

## Esquerda
| Regra | Elemento | Posição (x, y) | Detalhe |
|---|---|---|---|
| **HUD-10** | VOLTA n/total | 12 a 86 | na qualificação, "QUALI · VOLTA" |
| **HUD-11** | tempo da corrida | logo abaixo | 1'23"45 |
| **HUD-12** | REC e o recorde | logo abaixo | só se há recorde; taça ao bater, com a frase piscando |
| **HUD-13** | parciais | y 100 a 306, 158 de largura | COR-20; aparece e some suave |
| **HUD-14** | saúde e turbos | (12, 318), ou y 290 com tempos de volta | HUD-30 |
| **HUD-15** | colocação | (18, 428), letra 74 itálica | 1º #ffd23f, demais branco; "º" tamanho 30 em y 397; "/ 8" tamanho 22 |
| **HUD-16** | vizinhos | (104, 365) e (104, 382) | "▲ NOME 0,8 s" em #ffb0b0 e "▼ NOME 1,2 s" em #a5f3c0, letra 12 |

## Centro
| Regra | Elemento | y | Detalhe |
|---|---|---|---|
| **HUD-17** | placa da rua | 6 | verde #14713a com borda branca; pisca em amarelo ao entrar em outra rua |
| **HUD-18** | clima | 33 | caixa de 156; na pista 10, a barra de CLI-40 |
| **HUD-19** | placa de curva | 43 a 105 | HUD-50 |
| **HUD-20** | mensagem | 164 | #ffd23f, some em cerca de 2 s; uma por vez, a nova troca a anterior |
| **HUD-21** | contagem e CONTRAMÃO! | 192 | #ff4a3a piscando na contramão |
| **HUD-22** | KART PARADO | 218 | faixa vermelha e contagem para a desclassificação |
| **HUD-23** | velocidade | 416, x a partir de 150 | v × 3,6 arredondado, "km/h" pequeno |
| **HUD-24** | derrapagem | 398, 104 × 12 | #888 até carga 1, #5fd2ff até 2, #ff9a1f depois |
| **HUD-25** | vácuo | 402, 140 × 40 a partir de x 262 | radar à esquerda (40 m à frente, 4,5 m de cada lado) e texto de VAC-01 à direita |

## Direita
| Regra | Elemento | y | Detalhe |
|---|---|---|---|
| **HUD-26** | pausa (toque) | 8 | só com botões de toque |
| **HUD-27** | rival | 46 (50 no toque), 132 × 36 | borda #b16cff, retrato 32 × 28, "RIVAL", nome e "1,2 s à frente" #ff9f9f, "atrás" #8ff0b0, LADO A LADO ou JÁ CHEGOU |
| **HUD-28** | etapa ou online | 42 abaixo do topo livre | "CAMPEONATO · ETAPA n/15" ou "ONLINE 38 ms" |
| **HUD-29** | dica | 108 a 158 | DICA · DERRAPAGEM, VÁCUO ou TURBO; no máximo 3 vezes cada, some quando a pessoa faz. Ex.: "Reta livre: aperte X." "São 3 por corrida." |
| **HUD-32** | minimapa | canto (400, 286), cerca de 80 × 110 | norte para cima; contorno preto de 9 a 60 % e #d9d4c8 de 5; largada branca; karts da cor deles, jogador com moldura branca; mostra os dois caminhos da pista 15 |

## Visor de saúde
- **HUD-30** Caixa de 131 × 50 (86 na qualificação), rgba(8,10,40,.55), escala 0,84. Kart visto de cima com cada lado na cor do dano (SAU-08); bico e traseira entortam abaixo de 65 %. "SAÚDE" em 12 e a porcentagem em 22; ao perder, "-N%" em #ff8a6a. Três cilindros de turbo de 10 × 26: cheio #38b6ff, em uso #ffa02e esvaziando, usado vazio; "TURBO" embaixo. Moldura vermelha abaixo de 25 %.
- **HUD-31** Fica aberto 4 s depois de uma mudança, da largada ou do turbo. Depois some; abaixo de 40 % sobra um ícone pequeno com luz #ff3a28 piscando.

## Placa de curva
- **HUD-50** A pista é lida antes, amostra a amostra: curvatura suave = diferença de rumo entre 3 amostras antes e 3 depois, dividida por 12 m. É curva onde ela passa de 1/140 (para um lado). Trechos do mesmo lado a menos de 14 m se juntam. Giro = soma de curvatura × 2 m; só vale acima de 0,24 rad. Velocidade segura = √(26 × 0,85 / maior curvatura da linha ideal no trecho). Lista pronta de cada pista: `testes/valores/avisos.json` e `circuitos/N.md`.
- **HUD-51** Chicane: a próxima curva é para o outro lado a menos de 22 m, cada uma com giro menor que 1,5 rad, e o conjunto tem menos de 150 m; outras que alternem de lado entram junto até 190 m. Vale o lado e o giro da primeira e a menor velocidade (das duas primeiras e da última). Retorno: giro acima de 2,3 rad.
- **HUD-52** Aparece a partir do maior entre 60 m e 3,4 × v, até entrar na curva (12 m ou 40 % dela). Não aparece se a velocidade segura passa de 1,12 × a máxima e o giro é menor que 0,6 rad.
- **HUD-53** Título pela razão p = segura/máxima: RETORNO; p < 0,5 CURVA PERIGOSA; p < 0,78 CURVA FECHADA; CURVA; ou CHICANE. Embaixo, "À DIREITA · 80 m" ou "À ESQUERDA · 80 m" (de 10 em 10, para cima).
- **HUD-54** Centro em x 256, y 63 (77 com caixa de clima). Caixa de 40 de altura, largura do texto + 42, canto 5, rgba(12,14,30,.72); na perigosa rgba(150,20,14,.86). À esquerda, losango amarelo #ffc91f com borda #14120c; perto e rápido demais pisca em #ff8a2a, 5 vezes por segundo. Letras 17 e 13. Seta: S na chicane, U no retorno, 90° acima de 1,15 rad, senão leve.

## Contra o relógio
- **HUD-60** À direita, no topo, caixa de 150 × 50 com borda #5fe0c0: "CONTRA O RELÓGIO", "SEU FANTASMA" ou "DESAFIO DE NOME"; o tempo a bater em letra 15 itálica, ou "Faça a primeira volta"; a diferença ao vivo ("-0,35 s" em #8ff0b0, "+0,35 s" em #ff9f9f); embaixo, "PARA O BRONZE: tempo", "PARA A PRATA: ", "PARA O OURO: " ou "OURO GARANTIDO", na cor da medalha. Avisos em #9ff0dc por 4 s em y 108.

## Efeitos
- **HUD-70** Riscos de velocidade nas bordas: TUR-04. Papel picado na tela: 230 pedaços em 7 cores depois da chegada entre os 3 primeiros, nas pistas com `party`.
- **HUD-71** O teste `textosDaTela` devolve o que foi escrito no último quadro: texto, x, y, tamanho, cor e alinhamento.
