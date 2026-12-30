# Telas desenhadas: recordes, contra o relógio e ranking

Notação: `T "texto" x,y tamanho cor alinhamento` (x,y em pontos, tela de 512 × 448); `R x,y larguraxaltura cor` retângulo; `B` borda; `F` fundo; `I` desenho; `TAÇA`. Letra do jogo, salvo quando diz Barlow. Dados de exemplo: não são fixos. São o que `textosDaTela` deve devolver, com o título do bloco como nome.

## Recordes

```
F tela inteira de y 0 até 448 #16143a
TAÇA no canto 118,16 escala 2
T "RECORDES" 256,20 20 #ffd23f meio
TAÇA no canto 370,16 escala 2
T "CORRIDA · (VOLTA) · QUANTAS CORRIDAS" 256,52 7 #b9b3ff meio
T "50cc" 214,74 8 #ffd23f meio
T "100cc" 318,74 8 #ffd23f meio
T "150cc" 422,74 8 #ffd23f meio
R 16,88 480x18 rgba(255,255,255,0.08)
T "CENTRO" 24,102 7 #ffffff esq
T "—" 214,102 9 #6a6696 meio
T "2'42"90" 318,91 9 #ffffff meio
T "(0'52"30) · 2" 318,104 7 #9fe8a8 meio
T "—" 422,102 9 #6a6696 meio
R 16,108 480x18 rgba(255,255,255,0.04)
T "BR-386" 24,122 7 #ffffff esq
T "—" 214,122 9 #6a6696 meio
T "—" 318,122 9 #6a6696 meio
T "—" 422,122 9 #6a6696 meio
R 16,128 480x18 rgba(255,255,255,0.08)
T "TAQUARI" 24,142 7 #ffffff esq
T "—" 214,142 9 #6a6696 meio
T "—" 318,142 9 #6a6696 meio
T "—" 422,142 9 #6a6696 meio
R 16,148 480x18 rgba(255,255,255,0.04)
T "UNIVATES" 24,162 7 #ffffff esq
T "—" 214,162 9 #6a6696 meio
T "—" 318,162 9 #6a6696 meio
T "—" 422,162 9 #6a6696 meio
R 16,168 480x18 rgba(255,255,255,0.08)
T "PONTE DE FERRO" 24,182 7 #ffffff esq
T "—" 214,182 9 #6a6696 meio
T "—" 318,182 9 #6a6696 meio
T "—" 422,182 9 #6a6696 meio
R 16,188 480x18 rgba(255,255,255,0.04)
T "JARDIM BOTÂNICO" 24,202 7 #ffffff esq
T "—" 214,202 9 #6a6696 meio
T "—" 318,202 9 #6a6696 meio
T "—" 422,202 9 #6a6696 meio
R 16,208 480x18 rgba(255,255,255,0.08)
T "LAJEADO BY NIGHT" 24,222 7 #ffffff esq
T "—" 214,222 9 #6a6696 meio
T "—" 318,222 9 #6a6696 meio
T "—" 422,222 9 #6a6696 meio
R 16,228 480x18 rgba(255,255,255,0.04)
T "GP LAJEADO" 24,242 7 #ffffff esq
T "—" 214,242 9 #6a6696 meio
T "—" 318,242 9 #6a6696 meio
T "—" 422,242 9 #6a6696 meio
R 16,248 480x18 rgba(255,255,255,0.08)
T "HORA DO RUSH" 24,262 7 #ffffff esq
T "—" 214,262 9 #6a6696 meio
T "—" 318,262 9 #6a6696 meio
T "—" 422,262 9 #6a6696 meio
R 16,268 480x18 rgba(255,255,255,0.04)
T "MINUANO" 24,282 7 #ffffff esq
T "—" 214,282 9 #6a6696 meio
T "—" 318,282 9 #6a6696 meio
T "—" 422,282 9 #6a6696 meio
R 16,288 480x18 rgba(255,255,255,0.08)
T "VERÃO NA BEIRA RIO" 24,302 7 #ffffff esq
T "—" 214,302 9 #6a6696 meio
T "—" 318,302 9 #6a6696 meio
T "—" 422,302 9 #6a6696 meio
R 16,308 480x18 rgba(255,255,255,0.04)
T "FESTA NO PARQUE" 24,322 7 #ffffff esq
T "—" 214,322 9 #6a6696 meio
T "—" 318,322 9 #6a6696 meio
T "—" 422,322 9 #6a6696 meio
R 16,328 480x18 rgba(255,255,255,0.08)
T "GP DA BR-386" 24,342 7 #ffffff esq
T "—" 214,342 9 #6a6696 meio
T "—" 318,342 9 #6a6696 meio
T "—" 422,342 9 #6a6696 meio
R 16,348 480x18 rgba(255,255,255,0.04)
T "LOMBA DO MONTANHA" 24,362 7 #ffffff esq
T "—" 214,362 9 #6a6696 meio
T "—" 318,362 9 #6a6696 meio
T "—" 422,362 9 #6a6696 meio
R 16,368 480x18 rgba(255,255,255,0.08)
T "DOIS CAMINHOS" 24,382 7 #ffffff esq
T "—" 214,382 9 #6a6696 meio
T "—" 318,382 9 #6a6696 meio
T "—" 422,382 9 #6a6696 meio
T "ÚLTIMA CORRIDA · CENTRO 100cc: 2º  2'42"90 ★" 256,410 7 #ffd23f meio
T "ESC OU T VOLTA" 256,424 7 #b9b3ff meio
```

## Contra o relógio: lista de pistas

```
F fundo de listras de 16 de altura, cores alternadas #1c1a52 e #18164a
T "CONTRA O RELÓGIO" 256,18 18 #5fe0c0 meio
T "Sozinho na pista, contra o seu fantasma. Vale a melhor volta." 256,44 7 #cfe0ff meio
T "▼" 484,373 8 #ffd23f meio
R 40,62 432x27 #3a35a0
B 40,62 432x27 #ffd23f linha 2
T "▶ DESAFIO DO DIA · 30/12" 52,66 10 #ffd23f esq
T "LAJEADO BY NIGHT · 100cc" 52,77 6 #cfe0ff esq
T "AINDA NÃO CORREU" 460,72 7 #ff9a8a dir
R 40,91 432x27 rgba(10,8,40,0.55)
T "CENTRO" 52,97 10 #ffffff esq
T "sem tempo" 52,110 6 #8f8cc8 esq
R 296.9,99.1 6.3x7.7 #3a3760
R 322.9,99.1 6.3x7.7 #3a3760
B 315,94 22x28 #ffffff linha 1
R 348.9,99.1 6.3x7.7 #3a3760
T "--'--"--" 460,101 11 #6a6696 dir
R 40,120 432x27 rgba(10,8,40,0.55)
T "BR-386" 52,126 10 #ffffff esq
T "sem tempo" 52,139 6 #8f8cc8 esq
R 296.9,128.1 6.3x7.7 #3a3760
R 322.9,128.1 6.3x7.7 #3a3760
B 315,123 22x28 #ffffff linha 1
R 348.9,128.1 6.3x7.7 #3a3760
T "--'--"--" 460,130 11 #6a6696 dir
R 40,149 432x27 rgba(10,8,40,0.55)
T "TAQUARI" 52,155 10 #ffffff esq
T "sem tempo" 52,168 6 #8f8cc8 esq
R 296.9,157.1 6.3x7.7 #3a3760
R 322.9,157.1 6.3x7.7 #3a3760
B 315,152 22x28 #ffffff linha 1
R 348.9,157.1 6.3x7.7 #3a3760
T "--'--"--" 460,159 11 #6a6696 dir
R 40,178 432x27 rgba(10,8,40,0.55)
T "UNIVATES" 52,184 10 #ffffff esq
T "sem tempo" 52,197 6 #8f8cc8 esq
R 296.9,186.1 6.3x7.7 #3a3760
R 322.9,186.1 6.3x7.7 #3a3760
B 315,181 22x28 #ffffff linha 1
R 348.9,186.1 6.3x7.7 #3a3760
T "--'--"--" 460,188 11 #6a6696 dir
R 40,207 432x27 rgba(10,8,40,0.55)
T "PONTE DE FERRO" 52,213 10 #ffffff esq
T "sem tempo" 52,226 6 #8f8cc8 esq
R 296.9,215.1 6.3x7.7 #3a3760
R 322.9,215.1 6.3x7.7 #3a3760
B 315,210 22x28 #ffffff linha 1
R 348.9,215.1 6.3x7.7 #3a3760
T "--'--"--" 460,217 11 #6a6696 dir
R 40,236 432x27 rgba(10,8,40,0.55)
T "JARDIM BOTÂNICO" 52,242 10 #ffffff esq
T "sem tempo" 52,255 6 #8f8cc8 esq
R 296.9,244.1 6.3x7.7 #3a3760
R 322.9,244.1 6.3x7.7 #3a3760
B 315,239 22x28 #ffffff linha 1
R 348.9,244.1 6.3x7.7 #3a3760
T "--'--"--" 460,246 11 #6a6696 dir
R 40,265 432x27 rgba(10,8,40,0.55)
T "LAJEADO BY NIGHT" 52,271 10 #ffffff esq
T "sem tempo" 52,284 6 #8f8cc8 esq
R 296.9,273.1 6.3x7.7 #3a3760
R 322.9,273.1 6.3x7.7 #3a3760
B 315,268 22x28 #ffffff linha 1
R 348.9,273.1 6.3x7.7 #3a3760
T "--'--"--" 460,275 11 #6a6696 dir
R 40,294 432x27 rgba(10,8,40,0.55)
T "GP LAJEADO" 52,300 10 #ffffff esq
T "sem tempo" 52,313 6 #8f8cc8 esq
R 296.9,302.1 6.3x7.7 #3a3760
R 322.9,302.1 6.3x7.7 #3a3760
B 315,297 22x28 #ffffff linha 1
R 348.9,302.1 6.3x7.7 #3a3760
T "--'--"--" 460,304 11 #6a6696 dir
R 40,323 432x27 rgba(10,8,40,0.55)
T "HORA DO RUSH" 52,329 10 #ffffff esq
T "sem tempo" 52,342 6 #8f8cc8 esq
R 296.9,331.1 6.3x7.7 #3a3760
R 322.9,331.1 6.3x7.7 #3a3760
B 315,326 22x28 #ffffff linha 1
R 348.9,331.1 6.3x7.7 #3a3760
T "--'--"--" 460,333 11 #6a6696 dir
R 40,352 432x27 rgba(10,8,40,0.55)
T "MINUANO" 52,358 10 #ffffff esq
T "sem tempo" 52,371 6 #8f8cc8 esq
R 296.9,360.1 6.3x7.7 #3a3760
R 322.9,360.1 6.3x7.7 #3a3760
B 315,355 22x28 #ffffff linha 1
R 348.9,360.1 6.3x7.7 #3a3760
T "--'--"--" 460,362 11 #6a6696 dir
T "← → CILINDRADA: 100cc (as três medalhas são de 50, 100 e 150cc)" 256,385 7 #ffd23f meio
T "↑ ↓ ESCOLHE · ENTER CORRE · ESC VOLTA" 256,401 7 #cfe0ff meio
```

## Ranking dos jogadores do aparelho

```
F fundo de listras de 16 de altura, cores alternadas #1c1a52 e #18164a
TAÇA no canto 118,16 escala 2
TAÇA no canto 370,16 escala 2
T "RANKING" 256,20 20 #ffd23f meio
T "◀" 60,56 14 #ffffff meio
T "GERAL" 256,58 11 #ffffff meio
T "▶" 452,56 14 #ffffff meio
T "VITÓRIAS" 250,86 8 #ffd23f meio
T "PÓDIOS" 340,86 8 #ffd23f meio
T "CORRIDAS" 430,86 8 #ffd23f meio
T "JOGADOR" 82,86 8 #b9b3ff esq
T "Nenhuma corrida de jogador ainda." 256,190 9 #cfe0ff meio
T "Corra no CAMPEONATO ou no ONLINE" 256,210 9 #cfe0ff meio
T "com o seu perfil para entrar aqui." 256,230 9 #cfe0ff meio
T "Valem as corridas do campeonato e do online neste aparelho" 256,396 6 #b9b3ff meio
T "← → TROCA A PÁGINA · ESC VOLTA" 256,418 7 #cfe0ff meio
```
