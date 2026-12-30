# Pista 10 · Minuano

O tempo vira durante a corrida: sol, vento, trovoada, chuva e temporal.

O que torna esta pista única:
- **CIR-1001** Clima Minuano (CLI-30 a CLI-42).
- **CIR-1002** Poças que crescem, baixadas que alagam, rajadas que empurram o kart.

Dados prontos em `dados/circuito-10/`. s = metros ao longo da pista. Largada em s = 150; volta de 4766 m, 2 voltas. Esquerda e direita são de quem dirige. Texto do menu: "Benjamin · Parque dos Dick · Taquari · Matriz · Júlio" e "4,8 km · 2 voltas · do sol ao temporal". Imagens: pasta `pistas/c11`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 147,7 s | 115,5 s | 104,4 s |
| pico | 149 km/h | 212 km/h | 261 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 0 | 540 | Av. Benjamin Constant | 8,4 a 15,0 m | -18,2 a -0,6 m |
| 540 | 696 | Rua Santos Filho | 10,4 a 12,2 m | -23,9 a -18,3 m |
| 696 | 1086 | Rua João Abott | 10,4 a 10,4 m | -25,8 a -22,9 m |
| 1086 | 1356 | Rua Santos Filho | 10,4 a 11,6 m | -25,8 a -23,9 m |
| 1356 | 1596 | Rua João Abott | 9,4 a 11,6 m | -23,9 a -19,7 m |
| 1596 | 1716 | Rua Coronel Júlio May | 9,4 a 11,6 m | -22,4 a -19,9 m |
| 1716 | 2160 | Rua São Sebastião | 9,4 a 12,4 m | -24,9 a -19,4 m |
| 2160 | 2820 | Rua Osvaldo Aranha | 9,4 a 12,4 m | -28,3 a -24,7 m |
| 2820 | 2970 | Rua Italo Reali | 12,4 a 12,4 m | -24,7 a -20,9 m |
| 2970 | 3342 | Rua Capitão Leopoldo Heineck | 11,6 a 12,4 m | -23,0 a -20,5 m |
| 3342 | 3390 | Rua Bento Rosa | 11,6 a 11,6 m | -24,1 a -23,1 m |
| 3390 | 3474 | Av. Décio Martins Costa | 11,6 a 11,6 m | -25,1 a -24,1 m |
| 3474 | 3756 | Rua Coronel Júlio May | 9,4 a 11,6 m | -25,2 a -14,4 m |
| 3756 | 4698 | Rua Júlio de Castilhos | 8,4 a 14,2 m | -14,3 a -1,2 m |
| 4698 | 4766 | Av. Benjamin Constant | 10,5 a 15,0 m | -1,2 a -0,6 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 520 | 550 | direita | curva | 89° | 67 km/h |
| 676 | 708 | direita | curva | 87° | 68 km/h |
| 758 | 798 | esquerda | curva | 71° | 83 km/h |
| 834 | 902 | esquerda | chicane | 37° | 142 km/h |
| 1014 | 1046 | esquerda | curva | 94° | 65 km/h |
| 1062 | 1114 | esquerda | curva | 82° | 84 km/h |
| 1338 | 1370 | direita | curva | 79° | 76 km/h |
| 1580 | 1610 | direita | curva | 87° | 69 km/h |
| 1698 | 1730 | esquerda | curva | 88° | 69 km/h |
| 2140 | 2190 | esquerda | curva | 89° | 81 km/h |
| 2802 | 2830 | esquerda | curva | 32° | 130 km/h |
| 2928 | 2956 | esquerda | curva | 32° | 118 km/h |
| 2976 | 3006 | esquerda | curva | 36° | 111 km/h |
| 3026 | 3064 | esquerda | curva | 29° | 159 km/h |
| 3162 | 3192 | direita | curva | 19° | 157 km/h |
| 3310 | 3402 | direita | chicane | 66° | 96 km/h |
| 3448 | 3480 | esquerda | curva | 91° | 68 km/h |
| 3740 | 3772 | direita | curva | 89° | 67 km/h |
| 4576 | 4608 | esquerda | curva | 27° | 183 km/h |
| 4662 | 4712 | esquerda | retorno | 138° | 68 km/h |
| 4764 | 4786 | direita | curva | 15° | 158 km/h |

## Lugares anunciados no painel

- 248: SAÚDE 60+ (esquerda)
- 258: DIAMOND TOWER (direita)
- 980: PARQUE DOS DICK (direita)
- 2618: RIO TAQUARI (direita)
- 2820: PARQUE NEY SANTOS ARRUDA (esquerda)
- 3726: PREFEITURA DE LAJEADO (esquerda)
- 3816: CASA DE CULTURA (direita)
- 4060: RUA JÚLIO DE CASTILHOS (direita)
- 4500: TRIÂNGULO DA FALEIRO (esquerda)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** 534 CAFETERIA; 538 ESTÉTICA; 538 CONSTRUTORA ZAGONEL; 548 STAR; 548 HB DENTAL DESIGN; 3746 Prefeitura; 3752 CELLCOM; 3762 CASA DO ARTESÃO; 3770 RESTAURANTE CAIXEIRAL; 3782 MUNDO REAL; 3802 ITAÚ; 3838 FORMA; 3852 LOJAS CERTEL; 3870 BRED CAPAS; 3884 CLARO; 3920 CASA AMERICANA; 3954 VANUSA ESPORTES; 3962 MULTISOM; 3970 REGGLA; 3976 A FAVORITA; 3984 CASA DO CABELO; 4002 FARMÁCIA PREÇO POPULAR; 4022 PONTO FORTE; 4036 SERMAISNATURA; 4054 LOJAS POMPÉIA; 4082 BANCO DO BRASIL; 4104 GRAN NATTHU; 4116 MAGAZINE LUIZA; 4128 SCHROEDER; 4136 MAXXI ECONÔMICA; 4190 ÓTICAS CAROL; 4248 JOALHERIA E ÓTICA BRASIL; 4270 ÓTICA OTTO; 4284 LOJAS DULLIUS; 4298 CENTRAL FM.

**Direita:** 3770 BAZAR SÃO PAULO; 3776 VIVO; 3826 BAZAR DREBES; 3852 BANRISUL; 3860 CENTRO CLÍNICO
E ODONTOLÓGICO; 3884 CENTRALTEC; 3906 WESSEL; 3946 EMPÓRIO; 3962 LOJAS CALCI; 3978 STAR; 3990 STATION TECH; 4042 AGAFARMA; 4092 O BOTICÁRIO; 4098 PIMENTA DOCE; 4104 ÓPTICA WILSON; 4110 PATCH WEAR; 4118 PETIT POÁ; 4126 MEGA ÓTICA; 4134 JOALHERIA LENZ; 4152 CONFECÇÕES; 4180 ÓTICAS DINIZ; 4192 BIG DA JÚLIO; 4206 PATTUSSI; 4224 CACAU SHOW; 4236 FARMÁCIAS SÃO JOÃO; 4262 LOJAS BECKER; 4284 YOUNG'S; 4316 CAIXA; 4608 Benoit.

## O que se vê de cada lado, a cada 300 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | janelas em grade; vidro | 9 m | 189 | 4 | 0 | — |
| 0 | D | prédio real (folha); janelas em grade | 25 m | 162 | 2 | 0 | — |
| 300 | E | prédio real (folha); sacadas | 19 m | 168 | 2 | 0 | — |
| 300 | D | prédio real (folha); janelas em grade | 22 m | 138 | 29 | 0 | — |
| 600 | E | janelas em fita | 21 m | 41 | 147 | 0 | — |
| 600 | D | janelas em grade; vidro | 10 m | 84 | 158 | 0 | — |
| 900 | E | sem prédio | — | 0 | 100 | 0 | — |
| 900 | D | sem prédio | — | 0 | 65 | 0 | — |
| 1200 | E | vidro; janelas em grade | 7 m | 21 | 36 | 0 | — |
| 1200 | D | janelas em grade | 7 m | 23 | 45 | 0 | — |
| 1500 | E | janelas em grade; casa com moldura de madeira | 9 m | 54 | 5 | 0 | — |
| 1500 | D | janelas em grade; casa com moldura de madeira | 12 m | 41 | 4 | 0 | — |
| 1800 | E | janelas em grade; casa com moldura de madeira | 8 m | 46 | 26 | 0 | — |
| 1800 | D | vidro; janelas em grade | 8 m | 31 | 12 | 0 | — |
| 2100 | E | vidro; janelas em grade | 12 m | 20 | 63 | 0 | — |
| 2100 | D | sem prédio | — | 0 | 214 | 0 | — |
| 2400 | E | janelas em grade; prédio real (folha) | 10 m | 58 | 50 | 0 | — |
| 2400 | D | sem prédio | — | 0 | 145 | 0 | — |
| 2700 | E | sem prédio | — | 6 | 211 | 0 | — |
| 2700 | D | janelas em grade | 5 m | 5 | 84 | 0 | — |
| 3000 | E | janelas em fita | 28 m | 19 | 222 | 0 | — |
| 3000 | D | sem prédio | — | 29 | 199 | 0 | — |
| 3300 | E | janelas em grade; prédio real (folha) | 7 m | 33 | 12 | 0 | — |
| 3300 | D | janelas em grade; vidro | 6 m | 55 | 16 | 0 | — |
| 3600 | E | janelas em grade; sacadas | 12 m | 118 | 4 | 1 | — |
| 3600 | D | janelas em grade; casa com moldura de madeira | 9 m | 163 | 2 | 0 | — |
| 3900 | E | vidro; prédio real (folha) | 13 m | 40 | 3 | 0 | — |
| 3900 | D | janelas em grade; prédio real (folha) | 14 m | 37 | 3 | 0 | — |
| 4200 | E | sacadas; prédio real (folha) | 13 m | 171 | 1 | 0 | — |
| 4200 | D | janelas em grade; prédio real (folha) | 12 m | 173 | 1 | 0 | — |
| 4500 | E | prédio real (folha); vidro | 7 m | 59 | 11 | 0 | bombas de posto, telão de LED |
| 4500 | D | janelas em grade; sacadas | 9 m | 50 | 11 | 0 | — |
