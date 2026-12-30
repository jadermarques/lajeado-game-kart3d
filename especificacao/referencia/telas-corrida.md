# Telas da corrida e do resultado

Notação: `T "texto" x,y tamanho cor alinhamento` (x,y em pontos, tela de 512 × 448); `R x,y larguraxaltura cor` retângulo; `B` borda; `F` fundo; `I` desenho; `TAÇA`. Letra do jogo, salvo quando diz Barlow. Dados de exemplo: não são fixos. São o que `textosDaTela` deve devolver, com o título do bloco como nome.

Os blocos de turbo, aviso de curva e contra o relógio mostram só parte da tela; o desenho completo está em HUD-30, HUD-50 e HUD-60.

## Corrida: painel normal

```
T "VOLTA 2/3" 14,12 16 #ffd23f esq
T "1'15"40" 14,36 16 #ffffff esq
T "REC 2'42"90" 16,58 8 #ffd23f esq
T "2" 18,428 74 Barlow itálico 800 #ffffff esq
T "º" 53.4,397 30 Barlow itálico 800 #ffffff esq
T "/ 8" 58.4,427 22 Barlow itálico 700 rgba(255,255,255,0.8) esq
T "108 km/h" 150,416 12 #ffffff esq
I desenho em 93.6,10.4,137.3,122.7,376,50,32,28 (medidas em pontos do canvas de 1024 x 896)
T "RIVAL" 413,49 9 Barlow 700 #d3b3ff esq
T "NINA NEBLINA" 413,57 13 Barlow itálico 800 #ffffff esq
T "3,3 s à frente" 413,69 10 Barlow 700 #ff9f9f esq
T "DICA · TURBO" 336,113 11 Barlow 700 #9fdcff esq
T "Reta livre: aperte X." 336,127 12 Barlow 600 #ffffff esq
T "São 3 por corrida." 336,141 12 Barlow 600 #ffffff esq
T "▲ COSTELÃO  2,0 s" 104,365 12 Barlow 700 #ffb0b0 esq
T "▼ CHIMARRÃO  20 s" 104,382 12 Barlow 700 #a5f3c0 esq
R 410.2,310.3 8x3 #ffffff
R 406.1,298.4 8x8 #000000
R 407.1,299.4 6x6 #8a93a3
R 407.4,299.2 8x8 #000000
R 408.4,300.2 6x6 #9450d8
R 407.1,300.7 8x8 #000000
R 408.1,301.7 6x6 #e6eaea
R 408,303 8x8 #000000
R 409,304 6x6 #17b3ab
R 409.3,303.8 8x8 #000000
R 410.3,304.8 6x6 #2c78d8
R 408.9,305.3 8x8 #000000
R 409.9,306.3 6x6 #f0c419
R 410.2,306.1 8x8 #000000
R 411.2,307.1 6x6 #d8302a
R 408.4,301.5 8x8 #000000
R 409.4,302.5 6x6 #2a8a55
B 407.4,300.5 10x10 #ffffff linha 2
R 180,6 232x24 #ffffff
R 183,9 226x18 #14713a
T "AV. BENJAMIN CONSTANT" 296,13 10 #ffffff meio sem-sombra
```

## Corrida: item, derrapagem e mensagem

```
(mais tudo do painel normal, com os valores do momento)
T "VOLTA 3/3" 14,12 16 #ffd23f esq
R 150,398 104x12 #000000
R 152,400 70x8 #5fd2ff
T "VOLTA FINAL!" 256,164 24 #ffd23f meio
```

## Corrida: telinha das parciais

```
(mais tudo do painel normal, com os valores do momento)
R 8,100 158x206 rgba(8,10,40,0.42)
B 9,101 156x204 rgba(255,210,63,0.7) linha 2
T "PARCIAL 1/4 · V2" 87,107 7 #ffd23f meio sem-sombra
T "1º ESTÁ 2,8s À FRENTE" 87,122 6 #ffffff meio sem-sombra
R 35,139 5x7 #d8302a
T "1º" 15,138 7 #cfe0ff esq
T "ASTOR COS" 43,138 7 #ffffff esq
T "-2,8s" 160,138 7 #ff9a3c dir
R 35,158 5x7 #f0c419
T "2º" 15,157 7 #cfe0ff esq
T "DONA CUCA" 43,157 7 #ffffff esq
T "-2,1s" 160,157 7 #ff9a3c dir
R 35,177 5x7 #2c78d8
T "3º" 15,176 7 #cfe0ff esq
T "NINA NEBL" 43,176 7 #ffffff esq
T "-1,4s" 160,176 7 #ff9a3c dir
R 35,196 5x7 #17b3ab
T "4º" 15,195 7 #cfe0ff esq
T "LADY GARÇ" 43,195 7 #ffffff esq
T "-0,7s" 160,195 7 #ff9a3c dir
R 11,209 152x19 rgba(255,210,63,0.3)
R 35,215 5x7 #2a8a55
T "5º" 15,214 7 #ffd23f esq
T "PILOTO 1" 43,214 7 #ffd23f esq
R 35,234 5x7 #e6eaea
T "6º" 15,233 7 #cfe0ff esq
T "TITO CHIM" 43,233 7 #ffffff esq
T "+0,7s" 160,233 7 #7ee08a dir
R 35,253 5x7 #9450d8
T "7º" 15,252 7 #cfe0ff esq
T "MAX VINIL" 43,252 7 #ffffff esq
T "+1,4s" 160,252 7 #7ee08a dir
R 35,272 5x7 #8a93a3
T "8º" 15,271 7 #cfe0ff esq
T "WILSON WI" 43,271 7 #ffffff esq
T "+2,1s" 160,271 7 #7ee08a dir
T "- à frente  + atrás" 87,293 6 #9a96c6 meio sem-sombra
```

## Corrida: indicador de vácuo, NO VÁCUO

```
(mais tudo do painel normal, com os valores do momento)
T "25 s atrás" 413,69 10 Barlow 700 #8ff0b0 esq
T "▲ GARÇA  0,4 s" 104,365 12 Barlow 700 #ffb0b0 esq
T "▼ COSTELÃO  25 s" 104,382 12 Barlow 700 #a5f3c0 esq
R 262,402 140x40 rgba(8,10,40,0.45) opacidade 0.99
B 263,403 138x38 #5fe07a linha 2
R 267,406 30x32 rgba(255,255,255,0.08) opacidade 0.99
R 278,418.8 11.3x16.8 rgba(95,224,122,0.35) opacidade 0.99
R 280,434 4x4 #ffffff opacidade 0.99
R 281.7,426.4 4x4 #17b3ab opacidade 0.99
T "NO VÁCUO" 304,408 7 #5fe07a esq opacidade 0.99
R 304,427 90x8 rgba(0,0,0,0.5) opacidade 0.99
R 305,428 55x6 #ffd23f opacidade 0.99
```

## Corrida: indicador de vácuo, VÁCUO EM VOCÊ

```
(mais tudo do painel normal, com os valores do momento)
T "25 s atrás" 413,69 10 Barlow 700 #8ff0b0 esq
T "▼ GARÇA  0,4 s" 104,382 12 Barlow 700 #a5f3c0 esq
R 262,402 140x40 rgba(8,10,40,0.45) opacidade 0.99
B 263,403 138x38 #ff7a3c linha 2
R 267,406 30x32 rgba(255,255,255,0.08) opacidade 0.99
R 276.3,413.2 11.3x22.4 rgba(255,122,60,0.4) opacidade 0.99
R 280,407 4x4 #ffffff opacidade 0.99
R 278.3,419.8 4x4 #17b3ab opacidade 0.99
T "VÁCUO EM VOCÊ" 304,408 7 #ff7a3c esq opacidade 0.99
T "DESVIE À DIR." 304,427 6 #ffd0b8 esq sem-sombra opacidade 0.99
```

## Contagem da largada (3)

```
(mais tudo do painel normal, com os valores do momento)
T "3" 256,194 40 #ffffff meio
```

## Qualificação

```
(mais tudo do painel normal, com os valores do momento)
T "QUALI · VOLTA 2/3" 14,15 9 #ffd23f esq
T "MELHOR VOLTA" 18,350 8 #9fe8a8 esq
T "0'52"40" 18,364 14 #ffffff esq
T "VOLTA ATUAL 0'15"40" 18,384 8 #cfe0ff esq
```

## Kart parado (aviso)

```
(mais tudo do painel normal, com os valores do momento)
R 96,218 320x52 rgba(120,0,0,0.78)
T "KART PARADO!" 256,224 14 #ffd23f meio
T "DESCLASSIFICAÇÃO EM 50 s" 256,248 10 #ffffff meio
```

## Pausa na corrida avulsa

```
(mais tudo do painel normal, com os valores do momento)
F tela inteira de y 0 até 448 rgba(0,0,0,0.6)
T "PAUSA" 256,190 28 #ffd23f meio
T "P para voltar · Esc para o menu" 256,240 10 #ffffff meio
T "R volta à tela inicial" 256,264 10 #ffd23f meio
```

## Contramão

```
(mais tudo do painel normal, com os valores do momento)
T "100%" 43.1,338.2 18.5 Barlow 800 #35d04f esq opacidade 0.8
T "SAÚDE" 43.1,350.8 10.1 Barlow 700 rgba(255,255,255,0.75) esq opacidade 0.8
T "TURBO" 101,355.8 10.1 Barlow 700 rgba(255,255,255,0.75) meio opacidade 0.8
T "CONTRAMÃO!" 256,192 22 #ff4a3a meio
```

## Corrida: turbo ligado, 1 sobrando, kart avariado

```
(mais tudo do painel normal, com os valores do momento)
T "44%" 43.1,338.2 18.5 Barlow 800 #ff9033 esq opacidade 0.8
T "SAÚDE" 43.1,350.8 10.1 Barlow 700 rgba(255,255,255,0.75) esq opacidade 0.8
T "TURBO" 101,355.8 10.1 Barlow 700 rgba(255,255,255,0.75) meio opacidade 0.8
```

## Corrida: aviso de curva

```
(mais tudo do painel normal, com os valores do momento)
T "137 km/h" 150,416 12 #ffffff esq
T "100%" 43.1,338.2 18.5 Barlow 800 #35d04f esq opacidade 0.8
T "SAÚDE" 43.1,350.8 10.1 Barlow 700 rgba(255,255,255,0.75) esq opacidade 0.8
T "TURBO" 101,355.8 10.1 Barlow 700 rgba(255,255,255,0.75) meio opacidade 0.8
T "2,6 s à frente" 413,69 10 Barlow 700 #ff9f9f esq
T "▲ COSTELÃO  1,6 s" 104,365 12 Barlow 700 #ffb0b0 esq
R 414.2,317.2 8x8 #000000
R 415.2,318.2 6x6 #2a8a55
B 413.2,316.2 10x10 #ffffff linha 2
```

## Contra o relógio: painel na segunda volta

```
(mais tudo do painel normal, com os valores do momento)
T "VOLTA 1/3" 14,12 16 #ffd23f esq
T "100%" 43.1,338.2 18.5 Barlow 800 #35d04f esq opacidade 0.8
T "SAÚDE" 43.1,350.8 10.1 Barlow 700 rgba(255,255,255,0.75) esq opacidade 0.8
T "TURBO" 101,355.8 10.1 Barlow 700 rgba(255,255,255,0.75) meio opacidade 0.8
```

## Resultado da corrida avulsa

```
R 40,30 432x388 rgba(10,8,40,0.82)
B 40,30 432x388 #ffd23f linha 4
T "RESULTADO · 100cc" 256,46 14 #ffd23f meio
R 66,80 14x14 #2c78d8
T "1º" 92,80 12 #ffd23f esq
T "NINA NEBLINA" 132,81 12 #ffffff esq
T "2'41"23" 440,80 10 #cfe0ff dir
R 56,104 400x26 #3a35a0
R 66,110 14x14 #2a8a55
T "2º" 92,110 12 #ffffff esq
T "DOM CAPIVARA" 132,111 12 #ffffff esq
T "2'42"90" 440,110 10 #cfe0ff dir
R 66,140 14x14 #d8302a
T "3º" 92,140 12 #ffffff esq
T "ASTOR COSTELÃO" 132,141 12 #ffffff esq
T "+42 m" 440,140 10 #cfe0ff dir
R 66,170 14x14 #9450d8
T "4º" 92,170 12 #ffffff esq
T "MAX VINIL" 132,170 12 #ffffff esq
T "+55 m" 440,170 10 #cfe0ff dir
R 66,200 14x14 #e6eaea
T "5º" 92,200 12 #ffffff esq
T "TITO CHIMARRÃO" 132,201 12 #ffffff esq
T "+70 m" 440,200 10 #cfe0ff dir
R 66,230 14x14 #17b3ab
T "6º" 92,230 12 #ffffff esq
T "LADY GARÇA" 132,230 12 #ffffff esq
T "+88 m" 440,230 10 #cfe0ff dir
R 66,260 14x14 #f0c419
T "7º" 92,260 12 #ffffff esq
T "DONA CUCA" 132,260 12 #ffffff esq
T "+103 m" 440,260 10 #cfe0ff dir
R 66,290 14x14 #8a93a3
T "--" 92,290 12 #ffffff esq
T "WILSON WI-FI" 132,291 12 #ffffff esq
T "DESCLASSIF." 440,290 10 #ff7a6a dir
T "Suas voltas: 0'55"10  0'53"20  0'54"60" 256,330 8 #ffffff meio
T "Recorde: 2'42"90  ·  volta 0'52"30" 256,348 8 #9fe8a8 meio
T "▶ CORRER DE NOVO" 256,368 10 #ffd23f meio
T "  PRÓXIMA PISTA" 256,384 10 #ffffff meio
T "  TROCAR PILOTO" 256,400 10 #ffffff meio
T "G CARTÃO DO RESULTADO PARA COMPARTILHAR" 256,428 7 #9ff0dc meio
```

## Resultado no campeonato

```
R 40,30 432x388 rgba(10,8,40,0.82)
B 40,30 432x388 #ffd23f linha 4
T "ETAPA 2 · 100cc" 256,46 14 #ffd23f meio
R 66,80 14x14 #2c78d8
T "1º" 92,80 12 #ffd23f esq
T "NINA NEBLINA" 132,81 12 #ffffff esq
T "2'41"23" 380,80 10 #cfe0ff dir
T "+10" 440,80 10 #9fe8a8 dir
R 56,104 400x26 #3a35a0
R 66,110 14x14 #2a8a55
T "2º" 92,110 12 #ffffff esq
T "DOM CAPIVARA" 132,111 12 #ffffff esq
T "2'42"90" 380,110 10 #cfe0ff dir
T "+7" 440,110 10 #9fe8a8 dir
R 66,140 14x14 #d8302a
T "3º" 92,140 12 #ffffff esq
T "ASTOR COSTELÃO" 132,141 11 #ffffff esq
T "+42 m" 380,140 10 #cfe0ff dir
T "+5" 440,140 10 #9fe8a8 dir
R 66,170 14x14 #9450d8
T "4º" 92,170 12 #ffffff esq
T "MAX VINIL" 132,170 12 #ffffff esq
T "+55 m" 380,170 10 #cfe0ff dir
T "+3" 440,170 10 #9fe8a8 dir
R 66,200 14x14 #e6eaea
T "5º" 92,200 12 #ffffff esq
T "TITO CHIMARRÃO" 132,201 11 #ffffff esq
T "+70 m" 380,200 10 #cfe0ff dir
T "+2" 440,200 10 #9fe8a8 dir
R 66,230 14x14 #17b3ab
T "6º" 92,230 12 #ffffff esq
T "LADY GARÇA" 132,230 12 #ffffff esq
T "+88 m" 380,230 10 #cfe0ff dir
T "+1" 440,230 10 #9fe8a8 dir
R 66,260 14x14 #f0c419
T "7º" 92,260 12 #ffffff esq
T "DONA CUCA" 132,260 12 #ffffff esq
T "+103 m" 380,260 10 #cfe0ff dir
T "0" 440,260 10 #6a6696 dir
R 66,290 14x14 #8a93a3
T "--" 92,290 12 #ffffff esq
T "WILSON WI-FI" 132,291 11 #ffffff esq
T "DESCLASSIF." 380,290 10 #ff7a6a dir
T "0" 440,290 10 #6a6696 dir
T "Suas voltas: 0'55"10  0'53"20  0'54"60" 256,330 8 #ffffff meio
T "Recorde: 2'42"90  ·  volta 0'52"30" 256,348 8 #9fe8a8 meio
T "▶ VER A CLASSIFICAÇÃO" 256,374 10 #ffd23f meio
T "G CARTÃO DO RESULTADO PARA COMPARTILHAR" 256,428 7 #9ff0dc meio
```
