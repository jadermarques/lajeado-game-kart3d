# Pista 1 · Circuito do Centro

Dia claro no centro da cidade. É a pista de treino: curta, com esquinas de 90°.

O que torna esta pista única:
- **CIR-101** Lombada com salto entre s 664 e 684 (FIS-17).
- **CIR-102** Paralelepípedo da Rua Alberto Torres, de s 530 a 772 (CAM-11, SOM-04).
- **CIR-103** O pódio do campeonato é montado aqui, em S0 − 5 (POD-01).

Dados prontos em `dados/circuito-1/`. s = metros ao longo da pista. Largada em s = 150; volta de 1490 m, 3 voltas. Esquerda e direita são de quem dirige. Texto do menu: "Benjamin · Alberto Torres · Bento · Saldanha · Júlio" e "1,5 km por volta · 3 voltas". Imagens: pasta `pistas/c1`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 74,5 s | 52,0 s | 44,3 s |
| pico | 80 km/h | 119 km/h | 145 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 6 | 528 | Av. Benjamin Constant | 11,5 a 15,0 m | -11,4 a 0,0 m |
| 528 | 774 | Rua Alberto Torres | 8,4 a 10,9 m | -11,8 a -10,6 m |
| 774 | 1026 | Rua Bento Gonçalves | 8,4 a 9,5 m | -15,8 a -10,3 m |
| 1026 | 1122 | Rua Saldanha Marinho | 8,4 a 8,4 m | -10,2 a -6,7 m |
| 1122 | 1490 | Rua Júlio de Castilhos | 8,4 a 14,2 m | -6,7 a 0,0 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 68 | 92 | direita | curva | 15° | 174 km/h |
| 510 | 542 | esquerda | curva | 87° | 69 km/h |
| 754 | 786 | esquerda | curva | 86° | 71 km/h |
| 1012 | 1034 | esquerda | curva | 89° | 61 km/h |
| 1110 | 1132 | direita | curva | 89° | 61 km/h |
| 1372 | 1404 | esquerda | curva | 27° | 182 km/h |
| 1458 | 1508 | esquerda | retorno | 138° | 68 km/h |

## Lugares anunciados no painel

- 47: POSTO FALEIRO (esquerda)
- 320: SAÚDE 60+ (esquerda)
- 330: DIAMOND TOWER (direita)
- 508: CENTRO PROFISSIONAL (direita)
- 533: LEBES (direita)
- 542: ED. PIRÂMIDE (direita)
- 580: BIFÃO II (direita)
- 686: O BOTICÁRIO (esquerda)
- 844: CEAT (direita)
- 1020: PÃO QUENTE (direita)
- 1036: VOVÓ FAZ BOLO (direita)
- 1103: CAIXA (esquerda)
- 1116: HOSPITAL BRUNO BORN (esquerda)
- 1132: PANVEL (esquerda)
- 1218: LOJAS BECKER (direita)
- 1243: IMEC (direita)
- 1365: SEBRAE (direita)
- 1368: SUBWAY (direita)
- 1409: BENOIT (direita)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** 36 POSTO FALEIRO; 664 GRAN NATTHU; 664 MAGAZINE LUIZA; 664 SCHROEDER; 664 MAXXI ECONÔMICA; 680 O BOTICÁRIO; 680 PIMENTA DOCE; 680 ÓPTICA WILSON; 680 PATCH WEAR; 680 PETIT POÁ; 680 MEGA ÓTICA; 680 JOALHERIA LENZ; 1110 CAIXA; 1114 YOUNG'S; 1116 ÓTICA OTTO; 1118 LOJAS DULLIUS; 1118 CENTRAL FM.

**Direita:** 536 LEBES; 546 ED. PIRÂMIDE; 664 PONTO FORTE; 664 SERMAISNATURA; 664 LOJAS POMPÉIA; 680 AGAFARMA; 774 ALBERT SABIN; 1404 Benoit.

## O que se vê de cada lado, a cada 200 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | vidro; loja de rede | 7 m | 139 | 21 | 0 | bombas de posto |
| 0 | D | janelas em grade | 6 m | 162 | 11 | 0 | — |
| 200 | E | sacadas; janelas em grade | 19 m | 52 | 14 | 0 | — |
| 200 | D | janelas em fita; prédio real (folha) | 35 m | 53 | 0 | 0 | — |
| 400 | E | janelas em grade | 10 m | 52 | 18 | 0 | — |
| 400 | D | prédio real (folha); janelas em grade | 30 m | 62 | 5 | 0 | — |
| 600 | E | janelas em grade | 14 m | 56 | 1 | 0 | — |
| 600 | D | prédio real (folha); janelas em grade | 16 m | 46 | 8 | 0 | — |
| 800 | E | janelas em grade; janelas em fita | 6 m | 43 | 12 | 0 | — |
| 800 | D | janelas em grade; janelas em fita | 16 m | 50 | 3 | 0 | — |
| 1000 | E | prédio real (folha); janelas em fita | 7 m | 49 | 5 | 0 | — |
| 1000 | D | janelas em grade; janelas em fita | 20 m | 45 | 7 | 0 | — |
| 1200 | E | sem prédio | — | 49 | 7 | 0 | — |
| 1200 | D | janelas em grade | 10 m | 60 | 5 | 0 | — |
| 1400 | E | loja de rede | 5 m | 76 | 3 | 0 | bombas de posto, telão de LED |
| 1400 | D | janelas em grade | 13 m | 45 | 0 | 0 | — |
