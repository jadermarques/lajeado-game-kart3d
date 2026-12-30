# Telas desenhadas: menus

Notação: `T "texto" x,y tamanho cor alinhamento` (x,y em pontos, tela de 512 × 448); `R x,y larguraxaltura cor` retângulo; `B` borda; `F` fundo; `I` desenho; `TAÇA`. Letra do jogo, salvo quando diz Barlow. Dados de exemplo: não são fixos. São o que `textosDaTela` deve devolver, com o título do bloco como nome.

As telas de abertura, cilindrada e circuito são **reserva**: na 0.33.0 o menu novo (`telas-menu-novo.md`) as cobre, mas cilindrada e circuito ainda aparecem no campeonato e no online.

O bloco "Abertura (TELA escolhida)" foi capturado com a linha CAMPEONATO em destaque; mantenha o nome.

## Abertura (CORRIDA AVULSA escolhida)

```
F tela inteira de y 0 até 448 #1d1b4a
F tela inteira de y 0 até 448 rgba(15,12,50,0.45)
T "LAJEADO BIT" 256,40 26 #ffd23f meio
T "KART 3D" 256,76 34 #ff5a4a meio
R 86,112 340x278 rgba(13,11,42,0.92)
B 86,112 340x278 #ffd23f linha 3
T "COMO VOCÊ QUER JOGAR?" 256,122 10 #ffd23f meio
R 96,140 320x30 #3a35a0
T "▶ JOGAR AGORA" 256,146 11 #ffd23f meio
T "CENTRO · 100cc · DOM CAPIVARA" 256,160 6 #cfe0ff meio
T "CORRIDA AVULSA" 256,180 11 #ffffff meio
T "Você escolhe o circuito e corre contra o computador" 256,194 6 #8f8cc8 meio
T "CONTRA O RELÓGIO" 256,214 11 #ffffff meio
T "Fantasma, medalhas e o desafio do dia: LAJEADO BY NIGHT" 256,228 6 #8f8cc8 meio
T "CAMPEONATO" 256,248 11 #ffffff meio
T "Os 15 circuitos em ordem, com qualificação e pontos" 256,262 6 #8f8cc8 meio
T "ONLINE" 256,282 11 #ffffff meio
T "Corra com um amigo pela internet" 256,296 6 #8f8cc8 meio
T "RANKING" 256,316 11 #ffffff meio
T "Vitórias, pódios e melhores tempos de cada jogador" 256,330 6 #8f8cc8 meio
T "TELA:" 150,354 9 #cfe0ff meio
T "PC" 232,354 9 #ffd23f meio
T "TV" 302,354 9 #7a78b8 meio
T "CELULAR" 372,354 9 #7a78b8 meio
T "↑ ↓ ESCOLHE · ENTER CONFIRMA" 256,397 7 #cfe0ff meio
T "L LENTE DE VELOCIDADE: LIGADA · G FOTO · V CÂMERA" 8,436 6 #8f8cc8 esq
T "T RECORDES · F TELA CHEIA · C CONTROLES · Q QUALIDADE ALTA (AUTO)" 256,416 6 #b9b3ff meio
T "3D 0.33.0 (regras 0.30.0)" 504,434 6 rgba(207,224,255,0.55) dir sem-sombra
```

## Abertura (TELA escolhida)

```
F tela inteira de y 0 até 448 #1d1b4a
F tela inteira de y 0 até 448 rgba(15,12,50,0.45)
T "LAJEADO BIT" 256,40 26 #ffd23f meio
T "KART 3D" 256,76 34 #ff5a4a meio
R 86,112 340x278 rgba(13,11,42,0.92)
B 86,112 340x278 #ffd23f linha 3
T "COMO VOCÊ QUER JOGAR?" 256,122 10 #ffd23f meio
T "JOGAR AGORA" 256,146 11 #ffffff meio
T "CENTRO · 100cc · DOM CAPIVARA" 256,160 6 #8f8cc8 meio
T "CORRIDA AVULSA" 256,180 11 #ffffff meio
T "Você escolhe o circuito e corre contra o computador" 256,194 6 #8f8cc8 meio
T "CONTRA O RELÓGIO" 256,214 11 #ffffff meio
T "Fantasma, medalhas e o desafio do dia: LAJEADO BY NIGHT" 256,228 6 #8f8cc8 meio
R 96,242 320x30 #3a35a0
T "▶ CAMPEONATO" 256,248 11 #ffd23f meio
T "Os 15 circuitos em ordem, com qualificação e pontos" 256,262 6 #cfe0ff meio
T "ONLINE" 256,282 11 #ffffff meio
T "Corra com um amigo pela internet" 256,296 6 #8f8cc8 meio
T "RANKING" 256,316 11 #ffffff meio
T "Vitórias, pódios e melhores tempos de cada jogador" 256,330 6 #8f8cc8 meio
T "TELA:" 150,354 9 #cfe0ff meio
T "PC" 232,354 9 #ffd23f meio
T "TV" 302,354 9 #7a78b8 meio
T "CELULAR" 372,354 9 #7a78b8 meio
T "↑ ↓ ESCOLHE · ENTER CONFIRMA" 256,397 7 #cfe0ff meio
T "L LENTE DE VELOCIDADE: LIGADA · G FOTO · V CÂMERA" 8,436 6 #8f8cc8 esq
T "T RECORDES · F TELA CHEIA · C CONTROLES · Q QUALIDADE ALTA (AUTO)" 256,416 6 #b9b3ff meio
T "3D 0.33.0 (regras 0.30.0)" 504,434 6 rgba(207,224,255,0.55) dir sem-sombra
```

## Cilindrada (corrida avulsa)

```
F tela inteira de y 0 até 448 #1d1b4a
F tela inteira de y 0 até 448 rgba(15,12,50,0.45)
T "LAJEADO BIT" 256,40 26 #ffd23f meio
T "KART 3D" 256,76 34 #ff5a4a meio
R 86,150 340x170 rgba(13,11,42,0.92)
B 86,150 340x170 #ffd23f linha 3
T "CORRIDA AVULSA · CILINDRADA" 256,162 10 #ffd23f meio
T "50cc · FÁCIL" 256,190 12 #ffffff meio
T "até ~79 km/h no centro, mais nas avenidas" 256,205 6 #8f8cc8 meio
R 96,222 320x32 #3a35a0
T "▶ 100cc · MÉDIO" 256,228 12 #ffd23f meio
T "até ~114 km/h no centro, mais nas avenidas" 256,243 6 #cfe0ff meio
T "150cc · DIFÍCIL" 256,266 12 #ffffff meio
T "até ~137 km/h no centro, mais nas avenidas" 256,281 6 #8f8cc8 meio
T "↑ ↓ ESCOLHE · ENTER CONFIRMA · ESC VOLTA" 256,334 7 #cfe0ff meio
T "3D 0.33.0 (regras 0.30.0)" 504,434 6 rgba(207,224,255,0.55) dir sem-sombra
```

## Circuito (1º)

```
F tela inteira de y 0 até 448 #1d1b4a
F tela inteira de y 0 até 448 rgba(15,12,50,0.45)
T "LAJEADO BIT" 256,40 26 #ffd23f meio
T "KART 3D" 256,76 34 #ff5a4a meio
R 40,150 432x120 rgba(10,8,40,0.8)
B 40,150 432x120 #ffd23f linha 3
T "CORRIDA AVULSA · ESCOLHA O CIRCUITO  1/15" 256,162 8 #ffd23f meio
T "◀ CIRCUITO DO CENTRO ▶" 256,186 13 #ffffff meio
T "Benjamin · Alberto Torres · Bento · Saldanha · Júlio" 256,214 7 #cfe0ff meio
T "1,5 km por volta · 3 voltas" 256,238 8 #9fe8a8 meio
T "ENTER PARA ESCOLHER O PILOTO" 256,300 12 #ffffff meio
T "100cc · MÉDIO · ← → troca o circuito · Esc volta" 256,340 8 #cfe0ff meio
T "3D 0.33.0 (regras 0.30.0)" 504,434 6 rgba(207,224,255,0.55) dir sem-sombra
```

## Escolha do piloto (corrida avulsa)

```
F fundo de listras de 16 de altura, cores alternadas #27237a e #211d62
T "ESCOLHA O PILOTO" 256,16 16 #ffd23f meio
R 20,50 112x138 #ffd23f
R 24,54 104x130 #3a35a0
I desenho em 24,54,104,87 (medidas em pontos do canvas de 1024 x 896)
T "DOM CAPIVARA" 76,144 8 #ffd23f meio
T "Dono de meia" 76,160 6 #bfc4ff meio sem-sombra
T "beira do rio" 76,170 6 #bfc4ff meio sem-sombra
R 140,50 112x138 #0f0d33
R 144,54 104x130 #181550
I desenho em 144,54,104,87 (medidas em pontos do canvas de 1024 x 896)
T "ASTOR COSTELÃO" 196,144 7 #ffffff meio
T "Doze horas de" 196,160 6 #bfc4ff meio sem-sombra
T "fogo de chão" 196,170 6 #bfc4ff meio sem-sombra
R 260,50 112x138 #0f0d33
R 264,54 104x130 #181550
I desenho em 264,54,104,87 (medidas em pontos do canvas de 1024 x 896)
T "DONA CUCA" 316,144 8 #ffffff meio
T "Nunca chega de" 316,160 6 #bfc4ff meio sem-sombra
T "mãos vazias" 316,170 6 #bfc4ff meio sem-sombra
R 380,50 112x138 #0f0d33
R 384,54 104x130 #181550
I desenho em 384,54,104,87 (medidas em pontos do canvas de 1024 x 896)
T "NINA NEBLINA" 436,144 8 #ffffff meio
T "Surge quando a" 436,160 6 #bfc4ff meio sem-sombra
T "cerração abre" 436,170 6 #bfc4ff meio sem-sombra
R 20,200 112x138 #0f0d33
R 24,204 104x130 #181550
I desenho em 24,204,104,87 (medidas em pontos do canvas de 1024 x 896)
T "LADY GARÇA" 76,294 8 #ffffff meio
T "Elegante até na" 76,310 6 #bfc4ff meio sem-sombra
T "curva fechada" 76,320 6 #bfc4ff meio sem-sombra
R 140,200 112x138 #0f0d33
R 144,204 104x130 #181550
I desenho em 144,204,104,87 (medidas em pontos do canvas de 1024 x 896)
T "TITO CHIMARRÃO" 196,294 7 #ffffff meio
T "Só larga depois" 196,310 6 #bfc4ff meio sem-sombra
T "do último mate" 196,320 6 #bfc4ff meio sem-sombra
R 260,200 112x138 #0f0d33
R 264,204 104x130 #181550
I desenho em 264,204,104,87 (medidas em pontos do canvas de 1024 x 896)
T "MAX VINIL" 316,294 8 #ffffff meio
T "Corre no ritmo" 316,310 6 #bfc4ff meio sem-sombra
T "dos anos 70" 316,320 6 #bfc4ff meio sem-sombra
R 380,200 112x138 #0f0d33
R 384,204 104x130 #181550
I desenho em 384,204,104,87 (medidas em pontos do canvas de 1024 x 896)
T "WILSON WI-FI" 436,294 8 #ffffff meio
T "Cai sempre na" 436,310 6 #bfc4ff meio sem-sombra
T "curva" 436,320 6 #bfc4ff meio sem-sombra
T "CILINDRADA: 100cc · MÉDIO" 256,362 12 #ffffff meio
T "Escolhida antes · Esc volta para trocar" 256,384 8 #bfc4ff meio
T "Melhor volta: --" 256,404 8 #9fe8a8 meio
T "ENTER para correr · Esc volta" 256,424 10 #ffd23f meio
```

## Controles

```
F tela inteira de y 0 até 448 #16143a
T "CONTROLES" 256,26 22 #ffd23f meio
T "CONTROLE: CONTROLE SEM FIO" 256,66 7 #9fe8a8 meio
R 56,96 400x30 rgba(10,8,40,0.6)
T "ACELERAR" 70,104 9 #ffffff esq
T "X" 442,104 9 #8fe0ff dir
R 56,136 400x30 rgba(255,210,63,0.18)
B 56,136 400x30 #ffd23f linha 2
T "FREAR" 70,144 9 #ffffff esq
T "QUADRADO" 442,144 9 #8fe0ff dir
R 56,176 400x30 rgba(10,8,40,0.6)
T "PULO / DERRAPAGEM" 70,184 9 #ffffff esq
T "R1" 442,184 9 #8fe0ff dir
R 56,216 400x30 rgba(10,8,40,0.6)
T "TURBO" 70,224 9 #ffffff esq
T "BOLINHA" 442,224 9 #8fe0ff dir
R 56,256 400x30 rgba(10,8,40,0.6)
T "PAUSA" 70,264 9 #ffffff esq
T "OPTIONS" 442,264 9 #8fe0ff dir
T "DIREÇÃO: SETAS OU ANALÓGICO ESQUERDO · R2 ACELERA · L2 FREIA" 256,318 6 #cfe0ff meio
T "↑ ↓ ESCOLHE · ENTER TROCA O BOTÃO · D VOLTA AO PADRÃO" 256,350 7 #ffffff meio
T "ESC OU C PARA VOLTAR" 256,376 8 #ffd23f meio
T "TECLADO: ↑ ACELERA · ↓ FREIA · ESPAÇO PULA · X TURBO · P PAUSA" 256,410 6 #b9b3ff meio
```

## Jogo aberto em outra janela

```
F tela inteira de y 0 até 448 rgba(16,14,48,0.92)
T "JOGO ENCERRADO NESTA JANELA" 256,190 12 #ffd23f meio
T "O KART FOI ABERTO OU REINICIADO EM OUTRA" 256,226 7 #ffffff meio
T "CLIQUE AQUI PARA JOGAR NESTA JANELA" 256,262 8 #8fe0ff meio
```

## Montando o circuito

```
F tela inteira de y 0 até 448 #1d1b4a
T "MONTANDO O CIRCUITO..." 256,200 14 #ffd23f meio
T "CIRCUITO DO CENTRO" 256,240 10 #ffffff meio
```

