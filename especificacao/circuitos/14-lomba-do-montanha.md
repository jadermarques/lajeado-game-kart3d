# Pista 14 · Lomba do Montanha

Sobe e desce de bairro com quatro saltos de ladeira e neblina no alto.

O que torna esta pista única:
- **CIR-1401** Saltos em s 2152, 2286, 2438 e 3012 (SAL-01).
- **CIR-1402** Neblina por altura (CLI-50).
- **CIR-1403** Paralelepípedo de s 1860 a 2738 e saibro de 2738 a 3184.

Dados prontos em `dados/circuito-14/`. s = metros ao longo da pista. Largada em s = 390; volta de 3184 m, 2 voltas. Esquerda e direita são de quem dirige. Texto do menu: "Av. dos Ipês · Benjamin · Castro Alves · Albino Korndörfer" e "3,2 km por volta · 2 voltas · saltos, ladeira e neblina". Imagens: pasta `pistas/c14`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 95,5 s | 72,1 s | 63,1 s |
| pico | 166 km/h | 232 km/h | 280 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 0 | 150 | Acesso À Carlos Spohr Filho | 11,2 a 11,2 m | 2,1 a 7,0 m |
| 150 | 240 | Rua Carlos Spohr Filho | 11,2 a 11,6 m | 1,7 a 3,0 m |
| 240 | 1500 | Av. dos Ipês | 11,7 a 13,2 m | 3,1 a 50,7 m |
| 1500 | 1578 | Av. Benjamin Constant | 11,6 a 12,8 m | 50,7 a 53,5 m |
| 1578 | 1734 | Rua Oswaldo Mathias Ely | 11,2 a 11,5 m | 53,5 a 60,1 m |
| 1734 | 1860 | Rua Castro Alves | 11,2 a 11,3 m | 51,9 a 60,1 m |
| 1860 | 2790 | Rua Albino Korndörfer | 11,2 a 11,8 m | 2,2 a 51,7 m |
| 2808 | 3184 | Rua Alcídio Bruinsma | 11,2 a 11,2 m | 7,0 a 15,7 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 138 | 188 | direita | curva | 72° | 107 km/h |
| 224 | 258 | direita | curva | 75° | 93 km/h |
| 1472 | 1510 | direita | curva | 85° | 86 km/h |
| 1592 | 1632 | esquerda | curva | 85° | 85 km/h |
| 1712 | 1748 | direita | curva | 93° | 81 km/h |
| 1854 | 1890 | direita | curva | 86° | 85 km/h |
| 2720 | 2756 | direita | curva | 64° | 87 km/h |
| 2814 | 2850 | esquerda | curva | 73° | 84 km/h |
| 3168 | 3200 | direita | curva | 34° | 132 km/h |

## Lugares anunciados no painel

- 530: AV. DOS IPÊS (esquerda)
- 1512: AV. BENJAMIN CONSTANT (direita)
- 1734: ALTO DO MONTANHA (esquerda)
- 1930: RUA ALBINO KORNDÖRFER (direita)
- 2858: RUA ALCÍDIO BRUINSMA (esquerda)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** nenhum.

**Direita:** nenhum.

## O que se vê de cada lado, a cada 300 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | janelas em grade; vidro | 6 m | 17 | 4 | 0 | — |
| 0 | D | janelas em grade; vidro | 7 m | 36 | 22 | 0 | — |
| 300 | E | janelas em grade; casa com moldura de madeira | 7 m | 168 | 7 | 0 | — |
| 300 | D | janelas em grade; casa com moldura de madeira | 7 m | 88 | 52 | 0 | — |
| 600 | E | janelas em grade; casa com moldura de madeira | 6 m | 33 | 27 | 0 | — |
| 600 | D | vidro; janelas em grade | 10 m | 16 | 33 | 0 | — |
| 900 | E | janelas em grade; casa com moldura de madeira | 6 m | 43 | 8 | 0 | — |
| 900 | D | janelas em grade; vidro | 5 m | 21 | 39 | 0 | — |
| 1200 | E | vidro; janelas em grade | 6 m | 23 | 27 | 0 | — |
| 1200 | D | janelas em grade; madeira | 4 m | 1 | 32 | 0 | — |
| 1500 | E | janelas em grade; casa com moldura de madeira | 8 m | 74 | 15 | 0 | — |
| 1500 | D | janelas em grade; vidro | 13 m | 100 | 15 | 0 | — |
| 1800 | E | janelas em grade; casa com moldura de madeira | 9 m | 35 | 10 | 0 | — |
| 1800 | D | janelas em grade; casa com moldura de madeira | 7 m | 49 | 8 | 0 | — |
| 2100 | E | janelas em grade; casa com moldura de madeira | 5 m | 50 | 10 | 0 | — |
| 2100 | D | janelas em grade; vidro | 5 m | 42 | 4 | 0 | — |
| 2400 | E | janelas em grade; vidro | 6 m | 34 | 14 | 0 | — |
| 2400 | D | janelas em grade; casa com moldura de madeira | 5 m | 57 | 5 | 0 | — |
| 2700 | E | janelas em grade; madeira | 5 m | 24 | 26 | 0 | — |
| 2700 | D | casa com moldura de madeira; janelas em grade | 5 m | 15 | 41 | 0 | — |
| 3000 | E | janelas em grade; casa com moldura de madeira | 5 m | 7 | 19 | 0 | — |
| 3000 | D | janelas em grade; prédio real (folha) | 7 m | 6 | 27 | 0 | — |
