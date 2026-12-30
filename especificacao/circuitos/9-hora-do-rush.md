# Pista 9 · Hora do Rush

Corrida no meio do trânsito de fim de tarde.

O que torna esta pista única:
- **CIR-901** Carros, motos, ônibus e caminhões andando na pista (09b-transito).
- **CIR-902** Usa o horizonte da pista 3 (CEU-20).

Dados prontos em `dados/circuito-9/`. s = metros ao longo da pista. Largada em s = 640; volta de 7380 m, 1 volta. Esquerda e direita são de quem dirige. Texto do menu: "Benjamin · Taquari · Havan · Ponte · BR-386 · Pasqualini" e "7,4 km · volta única · trânsito na pista". Imagens: pasta `pistas/c9`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 204,7 s | 153,0 s | 135,0 s |
| pico | 155 km/h | 226 km/h | 274 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 0 | 738 | Av. Sen. Alberto Pasqualini | 10,0 a 10,0 m | -2,2 a 9,6 m |
| 738 | 1680 | Av. Benjamin Constant | 10,0 a 10,0 m | -16,4 a -2,2 m |
| 1680 | 1812 | Rua Marechal Deodoro | 10,0 a 10,0 m | -16,4 a -15,6 m |
| 1812 | 2100 | Rua Júlio de Castilhos | 10,0 a 10,0 m | -24,2 a -15,7 m |
| 2100 | 2322 | Rua Osvaldo Aranha | 10,0 a 10,0 m | -25,8 a -24,3 m |
| 2322 | 2964 | Rua Italo Reali | 7,6 a 10,0 m | -25,1 a -20,8 m |
| 2964 | 7026 | Rodovia BR-386 | 7,6 a 15,6 m | -25,4 a 8,4 m |
| 7026 | 7380 | Av. Sen. Alberto Pasqualini | 7,6 a 10,0 m | 1,7 a 4,5 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 640 | 664 | direita | curva | 26° | 141 km/h |
| 710 | 748 | esquerda | curva | 40° | 126 km/h |
| 1660 | 1688 | esquerda | curva | 85° | 68 km/h |
| 1798 | 1840 | direita | curva | 89° | 85 km/h |
| 2036 | 2070 | direita | chicane | 25° | 104 km/h |
| 2084 | 2114 | esquerda | curva | 75° | 72 km/h |
| 2304 | 2332 | esquerda | curva | 33° | 122 km/h |
| 2432 | 2514 | direita | chicane | 23° | 116 km/h |
| 2878 | 2906 | direita | curva | 73° | 75 km/h |
| 3478 | 3498 | direita | curva | 14° | 183 km/h |
| 3532 | 3642 | direita | retorno | 183° | 84 km/h |
| 3780 | 3900 | direita | retorno | 171° | 95 km/h |
| 4104 | 4206 | direita | retorno | 185° | 81 km/h |
| 6816 | 6852 | direita | curva | 25° | 166 km/h |
| 6990 | 7068 | esquerda | curva | 113° | 84 km/h |

## Lugares anunciados no painel

- 71: DESCO (esquerda)
- 616: BENOIT (direita)
- 672: POSTO FALEIRO (direita)
- 948: SAÚDE 60+ (esquerda)
- 958: DIAMOND TOWER (direita)
- 2119: RIO TAQUARI (direita)
- 2179: MOINHOS DE ESTRELA (direita)
- 2319: PONTE DO TAQUARI (direita)
- 2949: HAVAN (direita)
- 3902: PONTE DO RIO TAQUARI (esquerda)
- 4809: HAVAN · VOLTA (esquerda)
- 6229: FRUKI BEBIDAS (esquerda)
- 6239: FRUKI (esquerda)
- 7306: GALO PNEUS (direita)
- 7362: McDONALD'S (esquerda)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** 12 FARMÁCIAS SÃO JOÃO; 34 Desco; 110 BICHO DO COCO; 214 KIKÃO LANCHES; 246 FAROL LANCHES; 268 TAPEÇARIA DO VALE; 286 BEST AÇAÍ; 304 A MOBÍLIA; 340 LOJAS QUERO-QUERO; 414 SESC; 434 ITEC; 448 GERHARDT; 464 CASA DO CICLISTA; 490 MUNDO ANIMAL; 520 AUTO SURDINAS; 532 HOME; 1246 CAFETERIA; 1262 ESTÉTICA; 1278 CONSTRUTORA ZAGONEL; 1296 CAFÉ BARBERA; 1360 SD MODAS; 1368 CONSULTORIA; 1376 PROVALE; 1382 KING KOIL; 1442 DL MOTORS; 1464 VEÍCULOS; 1492 Madre Bárbara (Júlio May); 1506 Madre Bárbara; 1586 ÓTICA; 1612 ORTOBOM; 1618 LOJA; 1804 POLLY DOG; 1832 CHURRASQUINHOS DO TIO HÉLIO; 7274 CONFECÇÕES.

**Direita:** 16 LOJAS BENOIT; 38 HONDA; 50 CONSAGRA MOTOS; 66 CASA NOSTRA; 78 MOTOMIL; 100 BOMBRICK; 122 CASA DE BOLOS; 140 GO JIU JITSU; 200 CAMPNEUS · PIRELLI; 236 HOTEL MARIANI; 244 ARACÊ; 262 APARELHOS E ACESSÓRIOS; 288 CRESOL; 304 TS BEBIDAS; 328 SENAYR; 366 CVC; 408 ESTÉTICA; 430 SICOOB; 454 VERDE & CIA; 464 STUDIO; 482 SCHMIDT CONTABILIDADE; 512 WINNER; 534 LOUNGE CONVENIÊNCIA; 548 BAR & GRILL; 624 Benoit; 1268 STAR; 1280 HB DENTAL DESIGN; 1340 LOJA 10; 1348 SUPER LOJA; 1360 LANCHERIA; 1390 BOM NEGÓCIO; 1420 FRUTAS E VERDURAS; 1444 CLÍNICA; 1454 PIZZARIA; 1474 D MOTORS; 1574 MARCHESE; 1592 BRAVA FORMA; 1610 SOFÁS · TAPETES; 1632 CONZATTI; 1660 IGREJA LAGOINHA; 1768 BAR DO LULA; 2926 Estátua da Havan; 3012 Havan; 7022 CONDOMÍNIO; 7238 GT PNEUS; 7266 HONDA DREAM; 7276 SEGUROS; 7290 QUATRO RODAS; 7324 SURDITECH; 7348 IMÓVEIS; 7376 DI NÁPOLI.

## O que se vê de cada lado, a cada 500 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | janelas em grade; sacadas | 14 m | 59 | 64 | 0 | — |
| 0 | D | janelas em grade; prédio real (folha) | 9 m | 50 | 6 | 0 | — |
| 500 | E | janelas em grade; prédio real (folha) | 9 m | 120 | 15 | 0 | — |
| 500 | D | janelas em grade; prédio real (folha) | 19 m | 97 | 8 | 0 | bombas de posto, telão de LED |
| 1000 | E | sacadas; prédio real (folha) | 17 m | 59 | 1 | 0 | — |
| 1000 | D | janelas em grade; vidro | 12 m | 53 | 7 | 0 | — |
| 1500 | E | janelas em grade; vidro | 8 m | 66 | 6 | 0 | — |
| 1500 | D | janelas em grade; prédio real (folha) | 9 m | 55 | 17 | 0 | — |
| 2000 | E | janelas em grade; prédio real (folha) | 8 m | 65 | 21 | 0 | — |
| 2000 | D | janelas em grade | 7 m | 55 | 27 | 0 | — |
| 2500 | E | sem prédio | — | 60 | 31 | 0 | — |
| 2500 | D | vidro | 14 m | 40 | 41 | 0 | estátua |
| 3000 | E | sem prédio | — | 0 | 2 | 0 | — |
| 3000 | D | sem prédio | — | 0 | 57 | 0 | — |
| 3500 | E | prédio real (folha) | 5 m | 1 | 115 | 0 | — |
| 3500 | D | sem prédio | — | 0 | 145 | 0 | — |
| 4000 | E | sem prédio | — | 0 | 43 | 0 | — |
| 4000 | D | sem prédio | — | 0 | 138 | 0 | — |
| 4500 | E | sem prédio | — | 0 | 1 | 0 | — |
| 4500 | D | sem prédio | — | 0 | 13 | 0 | — |
| 5000 | E | sem prédio | — | 0 | 31 | 0 | — |
| 5000 | D | janelas em grade; prédio real (folha) | 7 m | 0 | 62 | 0 | — |
| 5500 | E | sem prédio | — | 0 | 44 | 0 | — |
| 5500 | D | prédio real (folha) | 8 m | 0 | 47 | 0 | — |
| 6000 | E | prédio real (folha); vidro | 7 m | 0 | 43 | 0 | — |
| 6000 | D | vidro; prédio real (folha) | 8 m | 0 | 59 | 0 | — |
| 6500 | E | sem prédio | — | 0 | 52 | 0 | — |
| 6500 | D | prédio real (folha); janelas em grade | 8 m | 0 | 91 | 0 | — |
| 7000 | E | vidro; prédio real (folha) | 7 m | 45 | 35 | 0 | — |
| 7000 | D | janelas em grade; prédio real (folha) | 9 m | 33 | 11 | 0 | — |
