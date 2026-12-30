# Pista 15 · Dois Caminhos

A pista se divide em avenida e atalho, duas vezes.

O que torna esta pista única:
- **CIR-1501** Atalho da Waldemar Ely: sai em s 900 e volta em s 1744; paralelepípedo.
- **CIR-1502** Atalho da Riachuelo: sai em s 2714 e volta em s 3564; chão batido.
- **CIR-1503** Regras em DES-01 a DES-06. As curvas e letreiros abaixo são da avenida; os atalhos estão em `desvios` de `pista.json`.

Dados prontos em `dados/circuito-15/`. s = metros ao longo da pista. Largada em s = 200; volta de 3786 m, 2 voltas. Esquerda e direita são de quem dirige. Texto do menu: "Castelo Branco · Benjamin · 7 de Setembro · Carlos Spohr" e "3,8 km por volta · 2 voltas · avenida ou atalho: você escolhe". Imagens: pasta `pistas/c15`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 110,4 s | 79,3 s | 67,8 s |
| pico | 146 km/h | 213 km/h | 261 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 0 | 1098 | Av. Presidente Castelo Branco | 13,1 a 14,0 m | -5,1 a 21,3 m |
| 1098 | 1430 | Av. Benjamin Constant | 11,9 a 13,0 m | 10,5 a 21,3 m |
| 1430 | 3000 | Av. 7 de Setembro | 11,6 a 11,8 m | -12,8 a 13,4 m |
| 3000 | 3364 | Rua Carlos Spohr Filho | 11,6 a 12,1 m | -7,5 a -1,6 m |
| 3364 | 3786 | Av. Presidente Castelo Branco | 12,2 a 14,0 m | -1,6 a 6,0 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 1082 | 1120 | direita | curva | 95° | 86 km/h |
| 1170 | 1246 | direita | chicane | 17° | 158 km/h |
| 1410 | 1440 | direita | curva | 66° | 85 km/h |
| 2986 | 3032 | direita | curva | 118° | 81 km/h |
| 3350 | 3370 | direita | curva | 65° | 71 km/h |

## Lugares anunciados no painel

- 420: AV. CASTELO BRANCO (direita)
- 1850: AV. 7 DE SETEMBRO (direita)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** nenhum.

**Direita:** nenhum.

## O que se vê de cada lado, a cada 300 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | janelas em grade | 7 m | 58 | 63 | 0 | — |
| 0 | D | janelas em grade; casa com moldura de madeira | 5 m | 63 | 46 | 0 | — |
| 300 | E | prédio real (folha) | 24 m | 3 | 51 | 0 | — |
| 300 | D | janelas em grade | 18 m | 5 | 48 | 0 | — |
| 600 | E | janelas em grade; prédio real (folha) | 7 m | 33 | 24 | 0 | — |
| 600 | D | janelas em grade; casa com moldura de madeira | 8 m | 40 | 10 | 0 | — |
| 900 | E | janelas em grade; casa com moldura de madeira | 8 m | 62 | 8 | 0 | — |
| 900 | D | janelas em grade; vidro | 7 m | 38 | 42 | 0 | — |
| 1200 | E | janelas em grade; vidro | 8 m | 32 | 6 | 0 | — |
| 1200 | D | janelas em grade; vidro | 12 m | 33 | 21 | 0 | — |
| 1500 | E | janelas em grade; vidro | 11 m | 74 | 2 | 0 | — |
| 1500 | D | janelas em grade; vidro | 10 m | 79 | 5 | 0 | — |
| 1800 | E | janelas em grade; casa com moldura de madeira | 8 m | 53 | 3 | 0 | — |
| 1800 | D | janelas em grade; vidro | 10 m | 33 | 18 | 0 | — |
| 2100 | E | janelas em grade; casa com moldura de madeira | 11 m | 45 | 5 | 0 | — |
| 2100 | D | prédio real (folha); janelas em grade | 10 m | 9 | 35 | 0 | — |
| 2400 | E | janelas em grade; vidro | 7 m | 36 | 3 | 0 | — |
| 2400 | D | janelas em grade; casa com moldura de madeira | 6 m | 25 | 4 | 0 | — |
| 2700 | E | janelas em grade; vidro | 7 m | 82 | 4 | 0 | — |
| 2700 | D | janelas em grade; prédio real (folha) | 7 m | 68 | 7 | 0 | — |
| 3000 | E | janelas em grade; prédio real (folha) | 8 m | 34 | 10 | 0 | — |
| 3000 | D | janelas em grade; casa com moldura de madeira | 7 m | 46 | 6 | 0 | — |
| 3300 | E | janelas em grade; vidro | 8 m | 89 | 4 | 0 | — |
| 3300 | D | janelas em grade; vidro | 6 m | 76 | 28 | 0 | — |
| 3600 | E | janelas em grade; casa com moldura de madeira | 6 m | 19 | 18 | 0 | — |
| 3600 | D | madeira; janelas em grade | 6 m | 9 | 31 | 0 | — |
