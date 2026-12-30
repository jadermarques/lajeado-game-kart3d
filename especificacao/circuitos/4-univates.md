# Pista 4 · Circuito da Univates

Sobe e desce até a Univates, com sol forte ou chuva.

O que torna esta pista única:
- **CIR-401** 70 % de chance de chuva (CLI-01).
- **CIR-402** Rampas fortes: força da subida e ganho na descida próprios (`sk` e `dmax`).

Dados prontos em `dados/circuito-4/`. s = metros ao longo da pista. Largada em s = 3654; volta de 7212 m, 1 volta. Esquerda e direita são de quem dirige. Texto do menu: "Faleiro · Pasqualini · Univates · Piraí · Lyall" e "7,2 km · volta única · sobe e desce, até 280 km/h". Imagens: pasta `pistas/c4`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 217,7 s | 158,6 s | 137,6 s |
| pico | 150 km/h | 218 km/h | 268 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 0 | 624 | Av. Avelino Talini | 6,8 a 10,0 m | 26,8 a 35,5 m |
| 624 | 1398 | Av. Sen. Alberto Pasqualini | 6,8 a 10,0 m | 1,0 a 31,7 m |
| 1398 | 2088 | Av. Piraí | 6,8 a 9,6 m | -1,6 a 0,9 m |
| 2088 | 5850 | Av. Sen. Alberto Pasqualini | 6,8 a 10,0 m | -3,1 a 31,7 m |
| 5850 | 6786 | Av. Avelino Talini | 6,8 a 10,0 m | 26,5 a 37,5 m |
| 6786 | 6900 | Av. Alberto Müller | 7,6 a 9,6 m | 25,6 a 27,4 m |
| 6900 | 7212 | Av. Avelino Talini | 6,8 a 10,0 m | 27,5 a 36,9 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 552 | 576 | esquerda | curva | 20° | 171 km/h |
| 620 | 658 | esquerda | curva | 91° | 78 km/h |
| 740 | 802 | direita | curva | 37° | 168 km/h |
| 1362 | 1426 | direita | curva | 95° | 101 km/h |
| 1720 | 1762 | esquerda | retorno | 197° | 58 km/h |
| 2054 | 2120 | direita | curva | 82° | 111 km/h |
| 2238 | 2258 | direita | curva | 17° | 221 km/h |
| 3506 | 3528 | direita | curva | 32° | 119 km/h |
| 3566 | 3610 | esquerda | retorno | 175° | 50 km/h |
| 4370 | 4390 | direita | curva | 14° | 164 km/h |
| 5682 | 5762 | esquerda | curva | 40° | 160 km/h |
| 5812 | 5934 | direita | curva | 109° | 93 km/h |
| 6544 | 6580 | esquerda | curva | 22° | 247 km/h |
| 6780 | 6900 | esquerda | retorno | 224° | 76 km/h |
| 6922 | 6956 | direita | curva | 20° | 175 km/h |

## Lugares anunciados no painel

- 195: MEDICINA UNIVATES (direita)
- 1460: SICREDI (direita)
- 1660: PRAÇA DA PONTE (esquerda)
- 1700: ED. LYALL (direita)
- 2790: GALO PNEUS (direita)
- 3482: BENOIT (direita)
- 3538: POSTO FALEIRO (direita)
- 4258: DESCO (direita)
- 4346: McDONALD'S (direita)
- 4583: FRUKI (direita)
- 6200: UNIVATES (direita)
- 6470: CENTRO CULTURAL UNIVATES (direita)
- 6550: BIBLIOTECA UNIVATES (direita)
- 6740: SICREDI UNIVATES (direita)
- 6840: PRÉDIO 13 UNIVATES (esquerda)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** nenhum.

**Direita:** 606 ANDREA FEINE; 632 SORVETES GELÍCIA; 680 DALLÉ BEBIDAS; 728 PLANUS ENGENHARIA; 764 FINGER MÓVEIS; 800 PORCA MISÉRIA; 862 FIUTO PET; 894 CAFÉ; 942 PIMPÃO; 1052 SENAI; 1198 IMEC SUPERMERCADOS; 1230 CEGONHA LANCHES; 1368 MINUANO SUL; 1414 SÃO JOÃO; 1472 SICREDI; 1862 MEU ESCRITÓRIO; 1864 KAPPEL; 2056 DI BENTO; 2076 SICOOB; 2130 CERTEL; 2152 MÜLLER; 2240 ZÉ PNEUS; 2276 GIRAFFAS; 2288 LEGADO; 2300 LOLANA; 2302 CANTINA DIVINO SABOR; 2324 SALÃO PAROQUIAL; 2358 igrejaSC; 2412 MONTANA HOME; 2428 ASPEN HOTEL; 2446 DESTRA; 2474 CONDOMÍNIO; 2724 GT PNEUS; 2752 HONDA DREAM; 2760 SEGUROS; 2774 QUATRO RODAS; 2808 SURDITECH; 2832 IMÓVEIS; 2862 DI NÁPOLI; 2882 LOJAS BENOIT; 2902 HONDA; 2914 CONSAGRA MOTOS; 2930 CASA NOSTRA; 2942 MOTOMIL; 2964 BOMBRICK; 2986 CASA DE BOLOS; 3004 GO JIU JITSU; 3064 CAMPNEUS · PIRELLI; 3102 HOTEL MARIANI; 3108 ARACÊ; 3126 APARELHOS E ACESSÓRIOS; 3152 CRESOL; 3168 TS BEBIDAS; 3192 SENAYR; 3230 CVC; 3272 ESTÉTICA; 3318 VERDE & CIA; 3328 STUDIO; 3346 SCHMIDT CONTABILIDADE; 3376 WINNER; 3398 LOUNGE CONVENIÊNCIA; 3412 BAR & GRILL; 3488 Benoit; 3796 HOME; 3810 AUTO SURDINAS; 3838 MUNDO ANIMAL; 3866 CASA DO CICLISTA; 3880 GERHARDT; 3894 ITEC; 3914 SESC; 3990 LOJAS QUERO-QUERO; 4024 A MOBÍLIA; 4044 BEST AÇAÍ; 4060 TAPEÇARIA DO VALE; 4082 FAROL LANCHES; 4114 KIKÃO LANCHES; 4118 IMOBILIÁRIA; 4218 BICHO DO COCO; 4260 Desco (loja antiga); 4294 Desco; 4318 FARMÁCIAS SÃO JOÃO; 4426 CONFECÇÕES; 4764 BAITA XIS; 4786 INSPIRE ENERGIA SOLAR; 4800 ARMAZÉM DA CARNE; 4818 BOUTIQUE.IN; 4850 ELITE CELL; 4868 THE BURGER; 4882 SUBWAY; 4966 SEVERO GARAGE; 4990 TUBÉTIO; 5014 NOVACASA; 5034 BANRISUL; 5088 MINUANO; 5130 CACHORRÃO.COM; 5172 PANVEL FARMÁCIA; 5242 M1 FITNESS; 5256 FOTO VISÃO; 5284 AGRO PET; 5294 CLÍNICA; 5326 MAXXI ECONÔMICA; 5478 CONVALE; 5508 VERA MODAS; 5538 ASTERFARMA; 5556 DEGASPERI; 5592 EMPÓRIO GASTRÔ; 5620 BADYNHO; 5664 ARRUDA & MUNHOZ; 5690 AVANTI ACADEMIA; 5940 WEB.

## O que se vê de cada lado, a cada 500 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | campo ou rua aberta | — | 0 | 0 | 0 | — |
| 0 | D | sacadas; vidro largo | 12 m | 293 | 408 | 0 | — |
| 500 | E | sem prédio | — | 2 | 7 | 0 | — |
| 500 | D | janelas em grade; sacadas | 9 m | 131 | 54 | 0 | — |
| 1000 | E | sem prédio | — | 6 | 0 | 0 | — |
| 1000 | D | janelas em grade; vidro largo | 7 m | 125 | 91 | 0 | — |
| 1500 | E | sem prédio | — | 8 | 0 | 0 | — |
| 1500 | D | janelas em grade; casa com moldura de madeira | 14 m | 98 | 60 | 0 | — |
| 2000 | E | sem prédio | — | 3 | 0 | 0 | — |
| 2000 | D | janelas em grade; vidro | 10 m | 105 | 24 | 0 | — |
| 2500 | E | campo ou rua aberta | — | 0 | 0 | 0 | — |
| 2500 | D | janelas em grade; prédio real (folha) | 9 m | 86 | 37 | 0 | — |
| 3000 | E | campo ou rua aberta | — | 0 | 0 | 0 | — |
| 3000 | D | janelas em grade; prédio real (folha) | 10 m | 138 | 14 | 0 | — |
| 3500 | E | sem prédio | — | 46 | 0 | 0 | — |
| 3500 | D | janelas em grade; prédio real (folha) | 8 m | 237 | 10 | 0 | bombas de posto, telão de LED |
| 4000 | E | campo ou rua aberta | — | 0 | 0 | 0 | — |
| 4000 | D | janelas em grade; sacadas | 10 m | 75 | 20 | 6 | — |
| 4500 | E | campo ou rua aberta | — | 0 | 0 | 0 | — |
| 4500 | D | janelas em grade; vidro | 6 m | 134 | 50 | 0 | — |
| 5000 | E | sem prédio | — | 5 | 0 | 0 | — |
| 5000 | D | sacadas; vidro largo | 9 m | 148 | 17 | 0 | — |
| 5500 | E | sem prédio | — | 0 | 18 | 0 | — |
| 5500 | D | vidro; sacadas | 9 m | 147 | 272 | 0 | — |
| 6000 | E | campo ou rua aberta | — | 0 | 0 | 0 | — |
| 6000 | D | sacadas; janelas em grade | 12 m | 296 | 236 | 0 | — |
| 6500 | E | sem prédio | — | 34 | 45 | 0 | — |
| 6500 | D | janelas em grade; sacadas | 20 m | 177 | 307 | 0 | — |
| 7000 | E | sem prédio | — | 10 | 29 | 0 | — |
| 7000 | D | sem prédio | — | 112 | 89 | 0 | — |
