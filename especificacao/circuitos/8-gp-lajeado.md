# Pista 8 · Gp Lajeado

O grande prêmio da cidade, no fim da tarde e à noite.

O que torna esta pista única:
- **CIR-801** Portal enxaimel, painéis, fita de luz e fogos sobre o Lyall (ESP-08 a ESP-10).
- **CIR-802** Três voltas; a noite cai durante a corrida.

Dados prontos em `dados/circuito-8/`. s = metros ao longo da pista. Largada em s = 2434; volta de 3934 m, 3 voltas. Esquerda e direita são de quem dirige. Texto do menu: "Faleiro · viaduto · shopping · Lyall · Sicredi" e "3,9 km por volta · 3 voltas · a tarde vira noite". Imagens: pasta `pistas/c8`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 120,3 s | 91,4 s | 81,6 s |
| pico | 149 km/h | 218 km/h | 268 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 0 | 150 | Av. Piraí | 6,8 a 9,2 m | -1,3 a 0,2 m |
| 150 | 2898 | Av. Sen. Alberto Pasqualini | 6,4 a 12,8 m | -3,0 a 10,2 m |
| 2898 | 3258 | Rua Visconde de Tamandaré | 9,1 a 14,0 m | 0,9 a 6,7 m |
| 3258 | 3378 | Rua Frederico Schardong Filho | 9,4 a 12,0 m | -0,5 a 0,8 m |
| 3378 | 3420 | Rua Paraná | 12,0 a 12,0 m | -0,3 a -0,3 m |
| 3420 | 3564 | Rua 11 de Junho | 9,0 a 12,0 m | -0,4 a -0,3 m |
| 3564 | 3864 | Rua Visconde de Tamandaré | 9,4 a 11,2 m | -2,2 a -0,4 m |
| 3876 | 3934 | Av. Piraí | 6,8 a 11,2 m | -1,7 a -1,3 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 118 | 176 | direita | curva | 81° | 108 km/h |
| 294 | 314 | direita | curva | 17° | 225 km/h |
| 618 | 636 | direita | curva | 14° | 162 km/h |
| 1562 | 1584 | direita | curva | 32° | 121 km/h |
| 1620 | 1666 | esquerda | retorno | 176° | 50 km/h |
| 2096 | 2154 | direita | chicane | 30° | 114 km/h |
| 2426 | 2448 | direita | curva | 14° | 172 km/h |
| 2642 | 2726 | esquerda | curva | 80° | 102 km/h |
| 2748 | 2776 | esquerda | curva | 28° | 147 km/h |
| 2834 | 2974 | direita | chicane | 83° | 105 km/h |
| 3240 | 3304 | direita | retorno | 140° | 75 km/h |
| 3368 | 3398 | direita | curva | 28° | 148 km/h |
| 3534 | 3586 | esquerda | curva | 103° | 81 km/h |
| 3854 | 3904 | direita | curva | 107° | 64 km/h |
| 3918 | 3936 | esquerda | curva | 16° | 152 km/h |

## Lugares anunciados no painel

- 852: GALO PNEUS (direita)
- 1546: BENOIT (direita)
- 1602: POSTO FALEIRO (direita)
- 2998: LAJEADO SHOPPING (esquerda)
- 3106: SUPERMERCADO PASSARELA (direita)
- 3178: BURGER KING (esquerda)
- 3803: TORRE DA LYALL (direita)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** 130 MINUANO SUL; 134 FARMÁCIAS SÃO JOÃO; 146 CACHORRÃO.COM; 164 MINUANO; 208 BANRISUL; 228 NOVACASA; 252 TUBÉTIO; 280 SEVERO GARAGE; 366 SUBWAY; 378 THE BURGER; 394 ELITE CELL; 424 BOUTIQUE.IN; 440 ARMAZÉM DA CARNE; 454 INSPIRE ENERGIA SOLAR; 480 BAITA XIS.

**Direita:** 188 CERTEL; 298 ZÉ PNEUS; 334 GIRAFFAS; 344 LEGADO; 356 LOLANA; 382 SALÃO PAROQUIAL; 414 igrejaSC; 468 MONTANA HOME; 486 ASPEN HOTEL; 502 DESTRA; 530 CONDOMÍNIO; 780 GT PNEUS; 808 HONDA DREAM; 818 SEGUROS; 830 QUATRO RODAS; 864 SURDITECH; 890 IMÓVEIS; 918 DI NÁPOLI; 938 LOJAS BENOIT; 960 HONDA; 972 CONSAGRA MOTOS; 986 CASA NOSTRA; 1000 MOTOMIL; 1020 BOMBRICK; 1042 CASA DE BOLOS; 1060 GO JIU JITSU; 1122 CAMPNEUS · PIRELLI; 1158 HOTEL MARIANI; 1164 ARACÊ; 1184 APARELHOS E ACESSÓRIOS; 1208 CRESOL; 1224 TS BEBIDAS; 1248 SENAYR; 1286 CVC; 1328 ESTÉTICA; 1352 SICOOB; 1376 VERDE & CIA; 1384 STUDIO; 1402 SCHMIDT CONTABILIDADE; 1432 WINNER; 1454 LOUNGE CONVENIÊNCIA; 1468 BAR & GRILL; 1546 Benoit; 1850 HOME; 1862 AUTO SURDINAS; 1892 MUNDO ANIMAL; 1918 CASA DO CICLISTA; 1934 GERHARDT; 1948 ITEC; 1968 SESC; 2040 LOJAS QUERO-QUERO; 2076 A MOBÍLIA; 2098 BEST AÇAÍ; 2128 TAPEÇARIA DO VALE; 2142 FAROL LANCHES; 2172 KIKÃO LANCHES; 2176 IMOBILIÁRIA; 2276 BICHO DO COCO; 2318 Desco (loja antiga); 2352 Desco; 2376 FARMÁCIAS SÃO JOÃO; 2484 CONFECÇÕES.

## O que se vê de cada lado, a cada 300 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | vidro largo; janelas em grade | 9 m | 14 | 25 | 0 | — |
| 0 | D | vidro; obra | 10 m | 73 | 22 | 0 | — |
| 300 | E | madeira; casa com moldura de madeira | 8 m | 0 | 31 | 0 | — |
| 300 | D | sacadas; vidro | 12 m | 57 | 32 | 0 | — |
| 600 | E | sem prédio | — | 0 | 1 | 0 | — |
| 600 | D | janelas em grade; prédio real (folha) | 9 m | 40 | 28 | 0 | — |
| 900 | E | sem prédio | — | 0 | 2 | 0 | — |
| 900 | D | janelas em grade; prédio real (folha) | 9 m | 45 | 30 | 0 | — |
| 1200 | E | campo ou rua aberta | — | 0 | 0 | 0 | — |
| 1200 | D | janelas em grade; vidro | 11 m | 44 | 13 | 0 | — |
| 1500 | E | sem prédio | — | 17 | 1 | 0 | — |
| 1500 | D | prédio real (folha); vidro | 10 m | 64 | 18 | 0 | bombas de posto, telão de LED |
| 1800 | E | sem prédio | — | 0 | 11 | 0 | — |
| 1800 | D | janelas em grade; casa com moldura de madeira | 9 m | 66 | 18 | 0 | — |
| 2100 | E | sem prédio | — | 3 | 0 | 0 | — |
| 2100 | D | sacadas; janelas em grade | 13 m | 133 | 9 | 6 | — |
| 2400 | E | sem prédio | — | 47 | 0 | 0 | — |
| 2400 | D | janelas em grade; prédio real (folha) | 8 m | 180 | 17 | 0 | — |
| 2700 | E | janelas em grade | 11 m | 72 | 17 | 0 | — |
| 2700 | D | janelas em grade; prédio real (folha) | 12 m | 61 | 8 | 0 | — |
| 3000 | E | janelas em grade; casa com moldura de madeira | 7 m | 114 | 10 | 0 | — |
| 3000 | D | janelas em grade | 9 m | 128 | 5 | 0 | — |
| 3300 | E | janelas em grade; vidro | 8 m | 70 | 12 | 0 | — |
| 3300 | D | janelas em grade; sacadas | 15 m | 76 | 11 | 0 | — |
| 3600 | E | vidro; janelas em grade | 8 m | 192 | 7 | 0 | — |
| 3600 | D | janelas em grade; vidro | 12 m | 164 | 9 | 0 | — |
| 3900 | E | sem prédio | — | 5 | 4 | 0 | — |
| 3900 | D | janelas em grade | 9 m | 3 | 2 | 0 | — |
