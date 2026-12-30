# Pista 12 · Festa No Parque

Festa no Parque do Imigrante, com a noite caindo.

O que torna esta pista única:
- **CIR-1201** Roda-gigante, palco, barracas e fogos (ESP-12 a ESP-14).
- **CIR-1202** Anoitecer de d 0,3 a 0,85 (CEU-03).
- **CIR-1203** Paralelepípedo em vários trechos.

Dados prontos em `dados/circuito-12/`. s = metros ao longo da pista. Largada em s = 66; volta de 2654 m, 3 voltas. Esquerda e direita são de quem dirige. Texto do menu: "BR-386 · Alberto Müller · Parque do Imigrante" e "2,7 km por volta · 3 voltas · a noite cai e a festa começa". Imagens: pasta `pistas/c10`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 86,6 s | 72,2 s | 67,7 s |
| pico | 149 km/h | 217 km/h | 260 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 0 | 360 |  | 9,9 a 10,5 m | 13,7 a 20,7 m |
| 360 | 426 | Rua Lourenço Mayer da Silva | 10,0 a 10,0 m | 10,3 a 13,5 m |
| 426 | 684 | Av. Parque do Imigrante | 10,0 a 11,2 m | 10,1 a 14,3 m |
| 684 | 846 | Av. Alberto Müller | 10,4 a 14,8 m | 3,4 a 10,6 m |
| 846 | 1350 | Rodovia BR-386 | 9,2 a 14,8 m | -9,0 a 3,3 m |
| 1362 | 1476 | Rua Adão Ely Sobrinho | 9,2 a 9,2 m | -6,7 a -1,5 m |
| 1476 | 1680 | Rua José Alfredo Spohr | 9,2 a 9,2 m | -1,6 a -0,8 m |
| 1680 | 1722 | Rua João Wilibaldo Ely | 9,2 a 9,3 m | -0,7 a 0,3 m |
| 1722 | 1986 | Rua Emílio Alfredo Veit | 9,4 a 9,8 m | 0,3 a 11,4 m |
| 1986 | 2124 | Av. Alberto Müller | 9,7 a 11,2 m | 11,5 a 13,3 m |
| 2124 | 2580 | Av. das Azaleias | 9,6 a 10,0 m | 13,4 a 21,3 m |
| 2580 | 2654 | Av. Parque do Imigrante | 9,9 a 10,0 m | 15,4 a 15,6 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 146 | 230 | direita | retorno | 143° | 91 km/h |
| 290 | 352 | direita | curva | 36° | 188 km/h |
| 412 | 458 | direita | curva | 81° | 83 km/h |
| 660 | 696 | esquerda | curva | 87° | 72 km/h |
| 812 | 870 | direita | curva | 120° | 66 km/h |
| 1326 | 1388 | direita | curva | 79° | 108 km/h |
| 1462 | 1488 | direita | curva | 86° | 66 km/h |
| 1656 | 1694 | esquerda | curva | 88° | 75 km/h |
| 1702 | 1730 | direita | curva | 87° | 67 km/h |
| 1972 | 1998 | esquerda | curva | 88° | 65 km/h |
| 2080 | 2134 | direita | curva | 87° | 82 km/h |
| 2226 | 2276 | direita | retorno | 180° | 59 km/h |
| 2322 | 2362 | esquerda | curva | 84° | 76 km/h |
| 2542 | 2598 | esquerda | curva | 97° | 85 km/h |
| 2644 | 2668 | esquerda | curva | 83° | 67 km/h |

## Lugares anunciados no painel

- 20: PARQUE DO IMIGRANTE (esquerda)
- 220: RODA GIGANTE (direita)
- 474: AV. PARQUE DO IMIGRANTE (direita)
- 696: AV. ALBERTO MÜLLER (direita)
- 862: BR-386 (esquerda)
- 1022: TORRE DA LYALL (esquerda)
- 1284: RUA ADÃO ELY SOBRINHO (direita)
- 1534: RUA JOSÉ ALFREDO SPOHR (direita)
- 1758: RUA EMÍLIO ALFREDO VEIT (direita)
- 2140: AV. DAS AZALEIAS (direita)
- 2246: PORTAL DO PARQUE (direita)
- 2410: PAVILHÕES DA EXPOVALE (esquerda)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** nenhum.

**Direita:** nenhum.

## O que se vê de cada lado, a cada 300 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | janelas em grade; janelas em fita | 8 m | 86 | 17 | 0 | — |
| 0 | D | janelas em grade; casa com moldura de madeira | 6 m | 70 | 6 | 0 | — |
| 300 | E | janelas em grade; janelas em fita | 6 m | 80 | 26 | 0 | — |
| 300 | D | janelas em grade; prédio real (folha) | 6 m | 62 | 22 | 0 | — |
| 600 | E | janelas em grade; sacadas | 7 m | 111 | 34 | 0 | — |
| 600 | D | janelas em grade; prédio real (folha) | 7 m | 86 | 54 | 0 | — |
| 900 | E | prédio real (folha); vidro | 6 m | 0 | 23 | 0 | — |
| 900 | D | janelas em grade; vidro | 10 m | 0 | 27 | 0 | — |
| 1200 | E | janelas em grade; prédio real (folha) | 7 m | 119 | 13 | 0 | — |
| 1200 | D | vidro; janelas em grade | 8 m | 122 | 12 | 0 | — |
| 1500 | E | janelas em grade; prédio real (folha) | 8 m | 149 | 8 | 0 | — |
| 1500 | D | janelas em grade; sacadas | 13 m | 145 | 12 | 0 | — |
| 1800 | E | janelas em grade; vidro | 10 m | 148 | 107 | 0 | — |
| 1800 | D | janelas em grade | 8 m | 145 | 32 | 0 | — |
| 2100 | E | janelas em grade; casa com moldura de madeira | 8 m | 119 | 91 | 0 | — |
| 2100 | D | sem prédio | — | 39 | 70 | 0 | — |
| 2400 | E | janelas em grade | 6 m | 19 | 43 | 0 | — |
| 2400 | D | janelas em grade | 5 m | 0 | 78 | 0 | — |
