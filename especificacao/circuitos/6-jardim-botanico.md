# Pista 6 · Circuito do Jardim Botânico

Do centro até dentro do Jardim Botânico, terminando em trilha de saibro na mata.

O que torna esta pista única:
- **CIR-601** Pista aberta.
- **CIR-602** Barrancos de terra de s 6685 a 7127, à direita (ESP-06).
- **CIR-603** Saibro de s 7750 a 9072 (aderência menor).
- **CIR-604** Paralelepípedo em dois trechos.

Dados prontos em `dados/circuito-6/`. s = metros ao longo da pista. Largada em s = 150; pista aberta de 9072 m, 8626 m de corrida. Esquerda e direita são de quem dirige. Texto do menu: "Prefeitura · Matriz · 7 de Setembro · UPA · trilha da cascata" e "8,6 km · só largada e chegada · sobe e desce". Imagens: pasta `pistas/c6`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 264,0 s | 197,3 s | 173,2 s |
| pico | 147 km/h | 214 km/h | 262 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 6 | 852 | Av. Benjamin Constant | 8,4 a 15,0 m | -16,6 a 1,1 m |
| 852 | 1092 | Rua Coronel Júlio May | 9,4 a 9,9 m | -19,0 a -13,1 m |
| 1092 | 1284 | Rua Bento Gonçalves | 9,4 a 9,6 m | -19,3 a -15,7 m |
| 1284 | 1368 | Rua Marechal Deodoro | 9,6 a 9,6 m | -15,9 a -15,2 m |
| 1368 | 2520 | Rua Júlio de Castilhos | 8,4 a 14,2 m | -15,1 a 1,3 m |
| 2520 | 3600 | Av. Benjamin Constant | 9,4 a 11,6 m | 1,3 a 15,8 m |
| 3600 | 5190 | Av. 7 de Setembro | 9,3 a 11,2 m | -12,6 a 13,1 m |
| 5190 | 6678 | Rua Carlos Spohr Filho | 9,4 a 10,4 m | -12,0 a 1,2 m |
| 6678 | 7146 | RS-130 | 9,5 a 10,4 m | 1,0 a 6,9 m |
| 7146 | 7692 | Rua Carlos Spohr Filho | 9,4 a 10,4 m | 0,0 a 6,7 m |
| 7692 | 9072 | Jardim Botânico | 9,0 a 9,4 m | -8,8 a 18,7 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 832 | 870 | esquerda | curva | 87° | 76 km/h |
| 1072 | 1110 | direita | curva | 89° | 73 km/h |
| 1264 | 1300 | direita | curva | 86° | 75 km/h |
| 1356 | 1394 | direita | curva | 86° | 77 km/h |
| 2388 | 2424 | esquerda | curva | 27° | 152 km/h |
| 2500 | 2530 | direita | curva | 25° | 159 km/h |
| 2676 | 2712 | esquerda | curva | 20° | 201 km/h |
| 2816 | 2854 | direita | curva | 26° | 164 km/h |
| 3106 | 3148 | direita | curva | 26° | 171 km/h |
| 3466 | 3498 | esquerda | curva | 18° | 202 km/h |
| 3582 | 3618 | esquerda | curva | 105° | 62 km/h |
| 5168 | 5202 | direita | curva | 116° | 63 km/h |
| 6636 | 6704 | direita | curva | 96° | 95 km/h |
| 6866 | 6932 | esquerda | retorno | 171° | 72 km/h |
| 7110 | 7162 | direita | curva | 72° | 106 km/h |
| 7488 | 7526 | esquerda | curva | 22° | 174 km/h |
| 7660 | 7736 | direita | curva | 106° | 84 km/h |
| 7786 | 7864 | esquerda | curva | 119° | 96 km/h |
| 7878 | 8018 | direita | retorno | 179° | 102 km/h |
| 8028 | 8056 | esquerda | curva | 23° | 229 km/h |
| 8108 | 8150 | esquerda | curva | 39° | 146 km/h |
| 8246 | 8292 | esquerda | curva | 52° | 120 km/h |
| 8304 | 8360 | direita | curva | 109° | 83 km/h |
| 8370 | 8488 | esquerda | retorno | 152° | 102 km/h |
| 8506 | 8588 | direita | curva | 89° | 106 km/h |
| 8656 | 8728 | esquerda | curva | 58° | 151 km/h |
| 8790 | 8872 | esquerda | retorno | 146° | 73 km/h |

## Lugares anunciados no painel

- 320: SAÚDE 60+ (esquerda)
- 330: DIAMOND TOWER (direita)
- 1002: PREFEITURA DE LAJEADO (direita)
- 1221: PRAÇA DA MATRIZ (direita)
- 1236: IGREJA MATRIZ (esquerda)
- 1442: RUA JÚLIO DE CASTILHOS (direita)
- 2382: SEBRAE (direita)
- 2440: POSTO FALEIRO (direita)
- 2570: AV. BENJAMIN CONSTANT (esquerda)
- 3638: AV. 7 DE SETEMBRO (esquerda)
- 5236: RUA CARLOS SPOHR FILHO (direita)
- 6840: VIADUTO DA RS-130 (esquerda)
- 7610: UPA 24H (esquerda)
- 7704: JARDIM BOTÂNICO DE LAJEADO (direita)
- 7759: ALAMEDA DO JARDIM BOTÂNICO (direita)
- 7857: ESTUFAS E VIVEIRO (direita)
- 7960: LAGOA DO JARDIM (direita)
- 8086: SEDE DO JARDIM BOTÂNICO (direita)
- 8140: PONTE DO RIACHO (direita)
- 8235: CASCATA DO JARDIM (direita)
- 8599: AÇUDE DA MATA (direita)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** 618 CAFETERIA; 634 ESTÉTICA; 650 CONSTRUTORA ZAGONEL; 668 CAFÉ BARBERA; 732 SD MODAS; 738 CONSULTORIA; 746 PROVALE; 754 KING KOIL; 812 DL MOTORS; 980 CASA DO ARTESÃO; 1220 Igreja Matriz; 1244 Castelinho; 1294 TAFAREL LANCHES; 1336 CHURRASQUINHOS DO TIO HÉLIO; 1374 RESTAURANTE; 1380 BAR DO LULA; 1426 POLLY DOG; 1478 IDEAL TATTOO; 1504 CRIATIVA CALÇADOS; 1530 CELLCOM; 1584 RESTAURANTE CAIXEIRAL; 1596 MUNDO REAL; 1618 ITAÚ; 1654 FORMA; 1666 LOJAS CERTEL; 1686 BRED CAPAS; 1698 CLARO; 1734 CASA AMERICANA; 1770 VANUSA ESPORTES; 1778 MULTISOM; 1786 REGGLA; 1792 A FAVORITA; 1798 CASA DO CABELO; 1818 FARMÁCIA PREÇO POPULAR; 1838 PONTO FORTE; 1852 SERMAISNATURA; 1870 LOJAS POMPÉIA; 1898 BANCO DO BRASIL; 1920 GRAN NATTHU; 1930 MAGAZINE LUIZA; 1942 SCHROEDER; 1950 MAXXI ECONÔMICA; 2006 ÓTICAS CAROL; 2064 JOALHERIA E ÓTICA BRASIL; 2086 ÓTICA OTTO; 2100 LOJAS DULLIUS; 2114 CENTRAL FM.

**Direita:** 650 HB DENTAL DESIGN; 712 LOJA 10; 720 SUPER LOJA; 732 LANCHERIA; 762 BOM NEGÓCIO; 792 FRUTAS E VERDURAS; 816 CLÍNICA; 824 PIZZARIA; 844 D MOTORS; 860 Madre Bárbara; 904 Madre Bárbara (Júlio May); 1178 Carmelito e Beto; 1482 Casa de Cultura; 1550 Prefeitura; 1586 BAZAR SÃO PAULO; 1592 VIVO; 1640 BAZAR DREBES; 1668 BANRISUL; 1676 CENTRO CLÍNICO
E ODONTOLÓGICO; 1698 CENTRALTEC; 1722 WESSEL; 1760 EMPÓRIO; 1776 LOJAS CALCI; 1792 STAR; 1806 STATION TECH; 1856 AGAFARMA; 1906 O BOTICÁRIO; 1912 PIMENTA DOCE; 1918 ÓPTICA WILSON; 1924 PATCH WEAR; 1932 PETIT POÁ; 1942 MEGA ÓTICA; 1950 JOALHERIA LENZ; 1966 CONFECÇÕES; 1994 ÓTICAS DINIZ; 2006 BIG DA JÚLIO; 2020 PATTUSSI; 2038 CACAU SHOW; 2050 FARMÁCIAS SÃO JOÃO; 2076 LOJAS BECKER; 2098 YOUNG'S; 2130 CAIXA; 2422 Benoit.

## O que se vê de cada lado, a cada 500 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | prédio real (folha); vidro | 9 m | 213 | 27 | 0 | bombas de posto |
| 0 | D | prédio real (folha); janelas em grade | 24 m | 197 | 3 | 0 | — |
| 500 | E | sacadas; janelas em grade | 16 m | 71 | 22 | 6 | — |
| 500 | D | janelas em grade; vidro | 12 m | 76 | 6 | 0 | — |
| 1000 | E | janelas em grade; casa com moldura de madeira | 9 m | 147 | 9 | 1 | igreja |
| 1000 | D | vidro; janelas em grade | 8 m | 150 | 33 | 0 | — |
| 1500 | E | prédio real (folha); vidro | 14 m | 59 | 5 | 0 | — |
| 1500 | D | janelas em grade; sacadas | 13 m | 58 | 3 | 0 | — |
| 2000 | E | prédio real (folha); sacadas | 12 m | 57 | 2 | 0 | bombas de posto, telão de LED |
| 2000 | D | janelas em grade; prédio real (folha) | 11 m | 77 | 2 | 0 | — |
| 2500 | E | janelas em grade; vidro | 8 m | 79 | 7 | 7 | — |
| 2500 | D | janelas em grade; prédio real (folha) | 10 m | 93 | 14 | 14 | — |
| 3000 | E | janelas em grade; prédio real (folha) | 5 m | 81 | 12 | 10 | — |
| 3000 | D | janelas em grade; vidro | 8 m | 83 | 13 | 7 | — |
| 3500 | E | vidro; janelas em grade | 11 m | 65 | 71 | 2 | — |
| 3500 | D | prédio real (folha); janelas em grade | 8 m | 70 | 12 | 6 | — |
| 4000 | E | janelas em grade; casa com moldura de madeira | 8 m | 65 | 90 | 0 | — |
| 4000 | D | madeira; vidro | 9 m | 20 | 436 | 0 | — |
| 4500 | E | janelas em grade; prédio real (folha) | 8 m | 51 | 105 | 0 | — |
| 4500 | D | janelas em grade; casa com moldura de madeira | 6 m | 85 | 29 | 0 | — |
| 5000 | E | janelas em grade; prédio real (folha) | 8 m | 46 | 77 | 4 | — |
| 5000 | D | casa com moldura de madeira; janelas em grade | 5 m | 71 | 68 | 9 | — |
| 5500 | E | prédio real (folha); janelas em grade | 10 m | 58 | 184 | 17 | — |
| 5500 | D | madeira; vidro | 10 m | 29 | 238 | 5 | — |
| 6000 | E | prédio real (folha); vidro | 7 m | 33 | 169 | 1 | — |
| 6000 | D | janelas em grade; sacadas | 6 m | 48 | 329 | 9 | — |
| 6500 | E | vidro; janelas em grade | 8 m | 32 | 24 | 8 | — |
| 6500 | D | janelas em grade; casa com moldura de madeira | 8 m | 16 | 109 | 5 | — |
| 7000 | E | janelas em grade; janelas em fita | 8 m | 31 | 182 | 6 | — |
| 7000 | D | janelas em grade | 7 m | 26 | 51 | 3 | — |
| 7500 | E | janelas em fita | 6 m | 14 | 124 | 9 | — |
| 7500 | D | casa com moldura de madeira; janelas em grade | 6 m | 0 | 183 | 0 | — |
| 8000 | E | sem prédio | — | 0 | 221 | 0 | — |
| 8000 | D | janelas em fita | 7 m | 0 | 204 | 0 | — |
| 8500 | E | janelas em fita | 10 m | 40 | 250 | 0 | — |
| 8500 | D | sem prédio | — | 41 | 196 | 0 | — |
| 9000 | E | janelas em fita | 10 m | 0 | 27 | 0 | — |
| 9000 | D | sem prédio | — | 0 | 17 | 0 | — |
