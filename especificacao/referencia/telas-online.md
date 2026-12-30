# Telas do online

Notação: `T "texto" x,y tamanho cor alinhamento` (x,y em pontos, tela de 512 × 448); `R x,y larguraxaltura cor` retângulo; `B` borda; `F` fundo; `I` desenho; `TAÇA`. Letra do jogo, salvo quando diz Barlow. Dados de exemplo: não são fixos. São o que `textosDaTela` deve devolver, com o título do bloco como nome.

## Digitar o nome

```
F fundo de listras de 16 de altura, cores alternadas #1e1a5c e #18144a
T "CORRIDA ONLINE" 256,22 20 #ffd23f meio
T "DIGITE SEU NOME" 256,140 12 #ffffff meio
R 126,170 260x40 #0d0b2a
B 126,170 260x40 #ffd23f linha 3
T "PILOTO 37" 256,182 14 #6f6aa8 meio
T "ENTER CONFIRMA · ESC VOLTA" 256,240 8 #b9b3ff meio
T "O nome aparece para os amigos na sala" 256,262 7 #9fe8a8 meio
T "Sem teclado? Aperte ENTER e você vira PILOTO 37" 256,280 7 #b9b3ff meio
```

## Lista de salas

```
F fundo de listras de 16 de altura, cores alternadas #1e1a5c e #18144a
T "CORRIDA ONLINE" 256,22 20 #ffd23f meio
T "OLÁ, CAPI" 256,76 10 #9fe8a8 meio
T "SALAS ABERTAS" 256,98 8 #ffffff meio
R 56,113 400x20 #3a35a0
T "▶ SALA 1 · TCHÊ" 64,118 8 #ffd23f esq
T "BR-386 · 1/2 · ENTRE!" 448,118 7 #9fe8a8 dir
R 56,135 400x20 #24206a
T "SALA 3 · DUDA" 64,140 8 #8f8cc8 esq
T "CENTRO · 2/2 · CORRENDO" 448,140 7 #ff9a8a dir
T "  CRIAR SALA" 256,300 10 #ffffff meio
T "  ENTRAR COM CÓDIGO" 256,320 10 #ffffff meio
T "  MEU PILOTO E KART" 256,340 10 #ffffff meio
T "  VOLTAR" 256,360 10 #ffffff meio
T "↑ ↓ ESCOLHE · ENTER CONFIRMA · ESC VOLTA" 256,410 7 #b9b3ff meio
T "Até 2 jogadores por sala" 256,426 6 #8f8cc8 meio
```

## Lista vazia

```
F fundo de listras de 16 de altura, cores alternadas #1e1a5c e #18144a
T "CORRIDA ONLINE" 256,22 20 #ffd23f meio
T "OLÁ, CAPI" 256,76 10 #9fe8a8 meio
T "SALAS ABERTAS" 256,98 8 #ffffff meio
T "Nenhuma sala aberta agora" 256,150 9 #b9b3ff meio
T "▶ CRIAR SALA" 256,300 10 #ffd23f meio
T "  ENTRAR COM CÓDIGO" 256,320 10 #ffffff meio
T "  MEU PILOTO E KART" 256,340 10 #ffffff meio
T "  VOLTAR" 256,360 10 #ffffff meio
T "↑ ↓ ESCOLHE · ENTER CONFIRMA · ESC VOLTA" 256,410 7 #b9b3ff meio
T "Até 2 jogadores por sala" 256,426 6 #8f8cc8 meio
```

## Criar sala

```
F fundo de listras de 16 de altura, cores alternadas #1e1a5c e #18144a
T "CORRIDA ONLINE" 256,22 20 #ffd23f meio
T "CRIAR SALA" 256,84 14 #ffffff meio
T "CIRCUITO" 256,118 7 #b9b3ff meio
T "◀ CIRCUITO DO CENTRO ▶" 256,134 11 #ffffff meio
T "CILINDRADA (VALE PARA TODOS DA SALA)" 256,168 7 #b9b3ff meio
T "◀ 100cc · MÉDIO ▶" 256,184 11 #ffffff meio
T "SALA" 256,218 7 #b9b3ff meio
T "◀ ABERTA ▶" 256,234 11 #ffffff meio
T "Aparece na lista para quem abrir o jogo" 256,254 6 #9fe8a8 meio
R 76,284 360x24 #3a35a0
T "▶ CRIAR SALA" 256,290 11 #ffd23f meio
T "VOLTAR" 256,318 11 #ffffff meio
T "Depois, na escolha dos pilotos, só você (dono da sala) pode trocar a cilindrada" 256,352 6 #b9b3ff meio
T "↑ ↓ ESCOLHE · ← → TROCA · ENTER CONFIRMA · ESC VOLTA" 256,410 7 #b9b3ff meio
```

## Entrar com código

```
F fundo de listras de 16 de altura, cores alternadas #1e1a5c e #18144a
T "CORRIDA ONLINE" 256,22 20 #ffd23f meio
T "CÓDIGO DA SALA (4 NÚMEROS)" 256,140 11 #ffffff meio
R 176,170 160x44 #0d0b2a
B 176,170 160x44 #ffd23f linha 3
T "12" 256,184 16 #ffd23f meio
T "ENTER ENTRA · ESC VOLTA" 256,240 8 #b9b3ff meio
```

## Entrando na sala

```
F fundo de listras de 16 de altura, cores alternadas #1e1a5c e #18144a
T "CORRIDA ONLINE" 256,22 20 #ffd23f meio
T "CIRCUITO DO CENTRO · 100cc" 256,54 8 #b9b3ff meio
T "ENTRANDO NA SALA 1234..." 256,190 12 #ffd23f meio
T "ESC CANCELA" 256,240 8 #b9b3ff meio
```

## Sala de espera, sala aberta, dono

```
F fundo de listras de 16 de altura, cores alternadas #1e1a5c e #18144a
T "CORRIDA ONLINE" 256,22 20 #ffd23f meio
T "CIRCUITO DO CENTRO · 100cc" 256,54 8 #b9b3ff meio
T "SALA ABERTA" 256,84 10 #ffffff meio
T "2" 256,100 32 #ffd23f meio
T "Aparece na lista de salas de quem abrir o jogo" 256,146 7 #b9b3ff meio
T "L COPIA O LINK" 256,162 8 #8fe0ff meio
T "JOGADORES 2/2" 256,196 9 #ffffff meio
R 116,213 280x20 #3a35a0
R 124,218 10x10 #2a8a55
T "CAPI (SALA)" 142,218 8 #ffd23f esq
T "KART VERDE" 388,218 7 #9fe8a8 dir
R 116,235 280x20 #24206a
R 124,240 10x10 #9450d8
T "TCHÊ" 142,240 8 #ffffff esq
T "carregando..." 388,240 7 #ff9a8a dir
T "ESPERANDO O AMIGO ENTRAR..." 256,396 9 #ffffff meio
T "ESC SAI DA SALA" 256,424 7 #b9b3ff meio
```

## Sala de espera, sala privada, convidado

```
F fundo de listras de 16 de altura, cores alternadas #1e1a5c e #18144a
T "CORRIDA ONLINE" 256,22 20 #ffd23f meio
T "CIRCUITO DO CENTRO · 100cc" 256,54 8 #b9b3ff meio
T "SALA" 256,84 10 #ffffff meio
T "4821" 256,100 32 #ffd23f meio
T "JOGADORES 2/2" 256,196 9 #ffffff meio
R 116,213 280x20 #24206a
R 124,218 10x10 #2a8a55
T "CAPI (SALA)" 142,218 8 #ffd23f esq
T "KART VERDE" 388,218 7 #9fe8a8 dir
R 116,235 280x20 #3a35a0
R 124,240 10x10 #9450d8
T "TCHÊ" 142,240 8 #ffffff esq
T "KART ROXO" 388,240 7 #9fe8a8 dir
T "ESPERANDO CAPI COMEÇAR" 256,396 9 #ffffff meio
T "ESC SAI DA SALA" 256,424 7 #b9b3ff meio
```

## Escolha do piloto na sala (dono)

```
F fundo de listras de 16 de altura, cores alternadas #27237a e #211d62
T "ESCOLHA O KART" 256,16 16 #ffd23f meio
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
T "CILINDRADA:  ◀ 100cc ▶  MÉDIO" 256,362 12 #ffffff meio
T "↑ ↓ troca a cilindrada da sala (você é o dono)" 256,384 8 #bfc4ff meio
T "Melhor volta: 0'52"30" 256,404 8 #9fe8a8 meio
T "ENTER para correr" 256,424 10 #ffffff meio
F tela inteira de y 394 até 448 #14123e
T "CAPI (KART VERDE)   ·   TCHÊ (KART ROXO)" 256,398 7 #ffffff meio
T "ENTER LARGA PARA TODOS · ESC SAI DA SALA" 256,416 8 #ffffff meio
T "38 ms" 500,436 6 #b9b3ff dir
```
