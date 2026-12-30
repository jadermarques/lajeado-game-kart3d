# Pista 3 · Circuito do Taquari

Inverno: céu cinza, árvores sem folhas, 9 °C e chuva num trecho na maioria das corridas.

O que torna esta pista única:
- **CIR-301** 85 % de chance de chuva (CLI-01).
- **CIR-302** Beira do Rio Taquari de s 2380 a 3050, com o rio e os moinhos de Estrela à direita.
- **CIR-303** Praça da Matriz (s 1915, esquerda) e Igreja Matriz (s 1925, direita).
- **CIR-304** Duas passagens de ponte: s 3392 a 3852 e 4720 a 5180, com 8 m.

Dados prontos em `dados/circuito-3/`. s = metros ao longo da pista. Largada em s = 640; volta de 7776 m, 1 volta. Esquerda e direita são de quem dirige. Texto do menu: "Faleiro · Praça da Matriz · Beira do Taquari · Havan · Ponte" e "7,8 km · volta única · inverno, pode chover". Imagens: pasta `pistas/c3`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 216,7 s | 163,7 s | 145,1 s |
| pico | 155 km/h | 223 km/h | 271 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 0 | 738 | Av. Sen. Alberto Pasqualini | 10,0 a 10,0 m | -2,1 a 9,6 m |
| 738 | 1680 | Av. Benjamin Constant | 10,0 a 10,0 m | -16,4 a -2,2 m |
| 1680 | 1914 | Rua Marechal Deodoro | 10,0 a 10,0 m | -16,4 a -15,4 m |
| 1914 | 2010 | Rua Bento Gonçalves | 10,0 a 10,0 m | -15,8 a -15,2 m |
| 2010 | 2094 | Rua Borges de Medeiros | 10,0 a 10,0 m | -15,2 a -13,7 m |
| 2094 | 2484 | Rua Júlio de Castilhos | 10,0 a 10,0 m | -24,1 a -13,6 m |
| 2484 | 2700 | Rua Osvaldo Aranha | 10,0 a 10,0 m | -25,8 a -24,2 m |
| 2700 | 3342 | Rua Italo Reali | 7,6 a 10,0 m | -25,1 a -20,8 m |
| 3342 | 7410 | Rodovia BR-386 | 7,6 a 15,6 m | -25,4 a 8,4 m |
| 7410 | 7776 | Av. Sen. Alberto Pasqualini | 7,6 a 10,0 m | 1,3 a 4,5 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 640 | 664 | direita | curva | 26° | 140 km/h |
| 710 | 748 | esquerda | curva | 40° | 125 km/h |
| 1660 | 1688 | esquerda | curva | 85° | 68 km/h |
| 1898 | 1928 | esquerda | curva | 88° | 67 km/h |
| 1996 | 2024 | esquerda | curva | 88° | 66 km/h |
| 2078 | 2114 | esquerda | curva | 87° | 75 km/h |
| 2416 | 2452 | direita | chicane | 26° | 103 km/h |
| 2466 | 2494 | esquerda | curva | 74° | 72 km/h |
| 2686 | 2712 | esquerda | curva | 33° | 123 km/h |
| 2814 | 2896 | direita | chicane | 24° | 115 km/h |
| 3258 | 3286 | direita | curva | 73° | 75 km/h |
| 3914 | 4024 | direita | retorno | 183° | 84 km/h |
| 4162 | 4282 | direita | retorno | 171° | 96 km/h |
| 4486 | 4588 | direita | retorno | 185° | 81 km/h |
| 7198 | 7234 | direita | curva | 25° | 163 km/h |
| 7372 | 7464 | esquerda | curva | 113° | 90 km/h |

## Lugares anunciados no painel

- 71: DESCO (esquerda)
- 616: BENOIT (direita)
- 672: POSTO FALEIRO (direita)
- 948: SAÚDE 60+ (esquerda)
- 958: DIAMOND TOWER (direita)
- 1915: PRAÇA DA MATRIZ (esquerda)
- 1925: IGREJA MATRIZ (direita)
- 2500: RIO TAQUARI (direita)
- 2560: MOINHOS DE ESTRELA (direita)
- 2700: PONTE DO TAQUARI (direita)
- 3330: HAVAN (direita)
- 4284: PONTE DO RIO TAQUARI (esquerda)
- 5190: HAVAN · VOLTA (esquerda)
- 6610: FRUKI BEBIDAS (esquerda)
- 6621: FRUKI (esquerda)
- 7701: GALO PNEUS (direita)
- 7757: McDONALD'S (esquerda)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** 12 FARMÁCIAS SÃO JOÃO; 34 Desco; 110 BICHO DO COCO; 214 KIKÃO LANCHES; 246 FAROL LANCHES; 268 TAPEÇARIA DO VALE; 286 BEST AÇAÍ; 304 A MOBÍLIA; 340 LOJAS QUERO-QUERO; 414 SESC; 434 ITEC; 448 GERHARDT; 464 CASA DO CICLISTA; 490 MUNDO ANIMAL; 520 AUTO SURDINAS; 532 HOME; 1248 CAFETERIA; 1262 ESTÉTICA; 1278 CONSTRUTORA ZAGONEL; 1298 CAFÉ BARBERA; 1360 SD MODAS; 1368 CONSULTORIA; 1376 PROVALE; 1382 KING KOIL; 1442 DL MOTORS; 1466 VEÍCULOS; 1492 Madre Bárbara (Júlio May); 1506 Madre Bárbara; 1586 ÓTICA; 1612 ORTOBOM; 1620 LOJA; 1656 NEURI VEÍCULOS; 2496 BRAHMA; 2512 SORVETERIA; 7670 CONFECÇÕES.

**Direita:** 16 LOJAS BENOIT; 38 HONDA; 50 CONSAGRA MOTOS; 66 CASA NOSTRA; 78 MOTOMIL; 100 BOMBRICK; 122 CASA DE BOLOS; 140 GO JIU JITSU; 200 CAMPNEUS · PIRELLI; 236 HOTEL MARIANI; 244 ARACÊ; 262 APARELHOS E ACESSÓRIOS; 288 CRESOL; 304 TS BEBIDAS; 328 SENAYR; 366 CVC; 408 ESTÉTICA; 430 SICOOB; 454 VERDE & CIA; 464 STUDIO; 482 SCHMIDT CONTABILIDADE; 512 WINNER; 534 LOUNGE CONVENIÊNCIA; 548 BAR & GRILL; 624 Benoit; 1184 PURA; 1268 STAR; 1280 HB DENTAL DESIGN; 1340 LOJA 10; 1348 SUPER LOJA; 1362 LANCHERIA; 1392 BOM NEGÓCIO; 1422 FRUTAS E VERDURAS; 1444 CLÍNICA; 1454 PIZZARIA; 1476 D MOTORS; 1574 MARCHESE; 1594 BRAVA FORMA; 1610 SOFÁS · TAPETES; 1632 CONZATTI; 1660 IGREJA LAGOINHA; 1770 BAR DO LULA; 1808 RESTAURANTE; 1858 CHURRASQUINHOS DO TIO HÉLIO; 1900 TAFAREL LANCHES; 1952 Castelinho; 1976 Igreja Matriz; 2058 Carmelito e Beto; 2062 DOM GRILL; 2094 CRIATIVA CALÇADOS; 2094 Casa de Cultura; 2100 IDEAL TATTOO; 2104 CASA DE CULTURA; 2142 POLLY DOG; 3306 Estátua da Havan; 3392 Havan; 7414 CONDOMÍNIO; 7634 GT PNEUS; 7662 HONDA DREAM; 7672 SEGUROS; 7684 QUATRO RODAS; 7718 SURDITECH; 7744 IMÓVEIS; 7772 DI NÁPOLI.

## O que se vê de cada lado, a cada 500 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | janelas em grade; sacadas | 14 m | 38 | 64 | 0 | — |
| 0 | D | janelas em grade; prédio real (folha) | 9 m | 25 | 7 | 0 | — |
| 500 | E | janelas em grade; prédio real (folha) | 9 m | 87 | 18 | 0 | — |
| 500 | D | janelas em grade; prédio real (folha) | 19 m | 76 | 4 | 0 | bombas de posto, telão de LED |
| 1000 | E | prédio real (folha); sacadas | 16 m | 27 | 3 | 0 | — |
| 1000 | D | janelas em grade; vidro | 13 m | 30 | 4 | 0 | — |
| 1500 | E | janelas em grade; prédio real (folha) | 7 m | 51 | 17 | 0 | — |
| 1500 | D | janelas em grade; prédio real (folha) | 9 m | 26 | 12 | 0 | igreja |
| 2000 | E | vidro; janelas em grade | 10 m | 39 | 105 | 0 | — |
| 2000 | D | janelas em grade; sacadas | 8 m | 43 | 15 | 0 | — |
| 2500 | E | janelas em grade; prédio real (folha) | 7 m | 39 | 176 | 0 | — |
| 2500 | D | janelas em grade | 6 m | 32 | 90 | 0 | — |
| 3000 | E | sem prédio | — | 18 | 203 | 0 | — |
| 3000 | D | vidro | 14 m | 21 | 209 | 0 | estátua |
| 3500 | E | sem prédio | — | 0 | 16 | 0 | — |
| 3500 | D | sem prédio | — | 0 | 87 | 0 | — |
| 4000 | E | prédio real (folha) | 5 m | 0 | 121 | 0 | — |
| 4000 | D | sem prédio | — | 0 | 121 | 0 | — |
| 4500 | E | sem prédio | — | 0 | 14 | 0 | — |
| 4500 | D | sem prédio | — | 0 | 95 | 0 | — |
| 5000 | E | sem prédio | — | 0 | 3 | 0 | — |
| 5000 | D | sem prédio | — | 0 | 28 | 0 | — |
| 5500 | E | sem prédio | — | 0 | 36 | 0 | — |
| 5500 | D | janelas em grade; prédio real (folha) | 7 m | 0 | 59 | 0 | — |
| 6000 | E | sem prédio | — | 0 | 48 | 0 | — |
| 6000 | D | prédio real (folha); vidro | 7 m | 0 | 52 | 0 | — |
| 6500 | E | prédio real (folha); vidro | 7 m | 0 | 45 | 0 | — |
| 6500 | D | vidro; janelas em grade | 9 m | 0 | 80 | 0 | — |
| 7000 | E | sem prédio | — | 6 | 50 | 0 | — |
| 7000 | D | prédio real (folha); janelas em grade | 8 m | 4 | 72 | 0 | — |
| 7500 | E | vidro; prédio real (folha) | 7 m | 17 | 25 | 0 | — |
| 7500 | D | janelas em grade; prédio real (folha) | 9 m | 17 | 6 | 0 | — |
