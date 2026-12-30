# Pista 5 · Circuito da Ponte de Ferro

Só largada e chegada, por caminhos antigos até a Ponte de Ferro.

O que torna esta pista única:
- **CIR-501** Pista aberta (COR-03 não se aplica: uma volta só).
- **CIR-502** Paralelepípedo de s 44 a 270.
- **CIR-503** Ponte de Ferro de s 7160 a 7248: treliça por cima e piso de madeira.

Dados prontos em `dados/circuito-5/`. s = metros ao longo da pista. Largada em s = 104; pista aberta de 7990 m, 7590 m de corrida. Esquerda e direita são de quem dirige. Texto do menu: "ACVAT · Imigrante · Univates · Sabiá · Ponte de Ferro" e "7,6 km · só largada e chegada · sobe e desce". Imagens: pasta `pistas/c5`.

## Tempo de referência

Rival sozinho, no seco (IA-50):

| | 50cc | 100cc | 150cc |
|---|---|---|---|
| melhor volta | 227,6 s | 165,1 s | 141,7 s |
| pico | 150 km/h | 218 km/h | 269 km/h |

## Ruas

| de | até | rua | largura do asfalto | altura do chão |
|---|---|---|---|---|
| 6 | 264 | Av. Acvat | 10,8 a 12,8 m | 3,6 a 7,3 m |
| 264 | 582 | Rua Expedicionários do Brasil | 9,4 a 10,5 m | -3,3 a 3,6 m |
| 582 | 774 | Rua Liberato Salzano Vieira da Cunha | 9,4 a 9,4 m | -9,1 a -3,4 m |
| 774 | 906 | Rua Capitão Leopoldo Heineck | 9,4 a 9,4 m | -10,3 a -7,9 m |
| 906 | 1128 | Rua Saldanha Marinho | 9,4 a 9,4 m | -15,4 a -10,4 m |
| 1128 | 1578 | Rua Lothar Felipe Christ | 9,4 a 9,9 m | -11,7 a 1,3 m |
| 1578 | 2040 | Rua 17 de Dezembro | 9,9 a 10,4 m | 1,4 a 16,0 m |
| 2040 | 2298 | Rua Nossa Senhora do Caravagio | 10,4 a 10,7 m | 12,4 a 15,6 m |
| 2298 | 2436 | Av. Parque do Imigrante | 10,7 a 10,9 m | 12,3 a 14,1 m |
| 2436 | 3984 | Av. Alberto Müller | 9,7 a 11,2 m | 9,1 a 30,6 m |
| 3984 | 4986 | Rua Sabiá | 9,6 a 9,8 m | 8,9 a 43,3 m |
| 4986 | 7704 | Av. Sen. Alberto Pasqualini | 7,4 a 10,4 m | -20,7 a 42,2 m |
| 7704 | 7990 | Rua Marechal Floriano Peixoto | 10,0 a 10,0 m | -18,9 a -11,8 m |

Trechos de menos de 28 m, que são cruzamentos, estão só em `pista.json`.

## Curvas

As que aparecem na placa do painel (HUD-50). Velocidade = a segura da placa.

| de | até | lado | tipo | giro | velocidade |
|---|---|---|---|---|---|
| 242 | 292 | direita | curva | 88° | 88 km/h |
| 582 | 646 | direita | curva | 60° | 124 km/h |
| 754 | 790 | esquerda | curva | 89° | 71 km/h |
| 886 | 920 | esquerda | curva | 99° | 64 km/h |
| 1106 | 1146 | direita | curva | 68° | 93 km/h |
| 1560 | 1592 | esquerda | curva | 90° | 68 km/h |
| 2278 | 2312 | esquerda | curva | 103° | 63 km/h |
| 2418 | 2454 | direita | curva | 88° | 73 km/h |
| 3964 | 3996 | esquerda | curva | 103° | 62 km/h |
| 4962 | 4996 | direita | curva | 88° | 71 km/h |

## Lugares anunciados no painel

- 164: AV. ACVAT (esquerda)
- 1870: VIADUTO DA BR-386 (direita)
- 2362: PARQUE DO IMIGRANTE (direita)
- 2576: AV. ALBERTO MÜLLER (direita)
- 3556: UNIVATES (esquerda)
- 4031: RUA SABIÁ (direita)
- 4998: AV. ALBERTO PASQUALINI (direita)
- 7088: PONTE DE FERRO (esquerda)
- 7338: ARROIO DO MEIO (direita)

## Letreiros e prédios com nome, na ordem da pista

Número = s. Os que ficam a mais de 60 m da pista estão só nos dados.

**Esquerda:** 0 CAMPNEUS · PIRELLI; 1676 DR. PET VETERINARIO 24H; 1838 FLYUP; 1892 FLORICULTURA AQUARELA; 2058 SUPERGASBRAS; 2140 O PATEO STEAKHOUSE; 2248 VALLER PARQUE HOTEL; 5248 BENOIT; 6196 MOBILLA.

**Direita:** 0 APARELHOS E ACESSÓRIOS; 0 ARACÊ; 0 HOTEL MARIANI; 8 TAPEÇARIA DO VALE; 12 FAROL LANCHES; 62 IMOBILIÁRIA; 92 MARRETA; 234 BANCO; 250 LANCHERIA; 278 OBRA; 380 FILTROS; 812 SPORT LIFE; 1598 MINATO MIRAI SUSHI; 2326 PANORAMICO; 5014 PISCINAS E FERRAGENS; 5538 VERSALE MERCADO DE BAIRRO.

## O que se vê de cada lado, a cada 500 m

Resumo do que a cena pronta já traz a até 30 m da pista, para conferir em texto.

| s | lado | prédios mais comuns | altura média | pessoas | árvores | carros parados | marcantes |
|---|---|---|---|---|---|---|---|
| 0 | E | janelas em grade; madeira | 7 m | 150 | 6 | 5 | — |
| 0 | D | sacadas; janelas em grade | 15 m | 169 | 14 | 0 | — |
| 500 | E | sacadas; casa com moldura de madeira | 17 m | 65 | 137 | 0 | — |
| 500 | D | janelas em grade; sacadas | 16 m | 72 | 16 | 0 | — |
| 1000 | E | janelas em grade; sacadas | 15 m | 75 | 160 | 0 | — |
| 1000 | D | sacadas; madeira | 11 m | 83 | 122 | 0 | — |
| 1500 | E | prédio real (folha); sacadas | 8 m | 66 | 69 | 0 | — |
| 1500 | D | janelas em grade; prédio real (folha) | 8 m | 48 | 40 | 0 | — |
| 2000 | E | janelas em grade; madeira | 8 m | 45 | 63 | 0 | — |
| 2000 | D | prédio real (folha); janelas em grade | 8 m | 44 | 289 | 0 | — |
| 2500 | E | janelas em grade; vidro | 9 m | 0 | 178 | 0 | — |
| 2500 | D | vidro; janelas em grade | 7 m | 24 | 205 | 0 | — |
| 3000 | E | casa com moldura de madeira; vidro | 9 m | 0 | 146 | 7 | — |
| 3000 | D | janelas em grade | 7 m | 44 | 312 | 0 | — |
| 3500 | E | janelas em grade; prédio real (folha) | 20 m | 6 | 61 | 0 | — |
| 3500 | D | sacadas; janelas em grade | 18 m | 130 | 97 | 0 | — |
| 4000 | E | vidro; janelas em grade | 6 m | 92 | 74 | 0 | — |
| 4000 | D | vidro; janelas em grade | 8 m | 75 | 14 | 0 | — |
| 4500 | E | vidro; casa com moldura de madeira | 8 m | 51 | 226 | 0 | — |
| 4500 | D | janelas em grade; prédio real (folha) | 7 m | 79 | 12 | 0 | — |
| 5000 | E | janelas em grade; prédio real (folha) | 7 m | 70 | 51 | 0 | — |
| 5000 | D | prédio real (folha); janelas em grade | 6 m | 59 | 49 | 0 | — |
| 5500 | E | janelas em grade; casa com moldura de madeira | 6 m | 49 | 234 | 0 | — |
| 5500 | D | janelas em grade; sacadas | 8 m | 64 | 83 | 0 | — |
| 6000 | E | janelas em grade; sacadas | 8 m | 83 | 75 | 0 | — |
| 6000 | D | janelas em grade; madeira | 6 m | 82 | 26 | 0 | — |
| 6500 | E | janelas em grade; madeira | 6 m | 8 | 224 | 0 | — |
| 6500 | D | janelas em grade | 6 m | 0 | 248 | 0 | — |
| 7000 | E | sem prédio | — | 0 | 445 | 0 | — |
| 7000 | D | sem prédio | — | 0 | 439 | 0 | — |
| 7500 | E | janelas em grade; vidro | 7 m | 110 | 119 | 0 | — |
| 7500 | D | janelas em grade; prédio real (folha) | 8 m | 92 | 85 | 0 | — |
