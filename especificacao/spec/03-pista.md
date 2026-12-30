# 03 · Pista: dados e contas

## Arquivos de cada pista (`dados/circuito-N/`)
- **PIS-01** Use os arquivos prontos; não refaça as contas que os geraram. `N` é a ordem do menu (1 a 15).

| Arquivo | Uso |
|---|---|
| `config.json` | opções da pista (voltas, largada, clima, trechos especiais) |
| `pista.json` | o eixo já amostrado e tudo que depende dele |
| `paredes.json.gz` | todas as paredes: posição, altura, tipo e recorte da folha de fachada (ver 05) |
| `cenario.json.gz` | plantas, carros parados, pessoas, luzes, objetos (ver 06) |
| `cena.glb.gz` | malha pronta dos prédios marcantes e das peças únicas da pista |

  `.gz` = comprimido com gzip. Abra com `DecompressionStream('gzip')`.

## pista.json
- **PIS-02** `N` amostras, uma a cada `passo` = 2 m; `L` = 2·N; `comprimentoCorrida` = LF. Cada lista tem N valores:
  - `x`, `y`: eixo. `tx`, `ty`: direção (tamanho 1).
  - `meiaLargura`: do eixo à borda do asfalto. `paredeEsq`, `paredeDir`: do eixo ao limite de cada lado (positivas).
  - `tipoEsq`, `tipoDir`: 0 calçada com prédio, 1 calçada com muro, 2 boca de rua, 3 guard-rail com brita, 4 grama ou talude.
  - `curvatura` (1/m, positiva para a direita).
  - `tracadoLateral`, `tracadoCurvatura`: linha ideal (d e curvatura), usada pela IA.
  - `altura` (m) e `inclinacao` (subida positiva).
  - `lombada`: só na pista 1, altura extra do piso.
  - `tabuleiroEsq`, `tabuleiroDir`, `perto_ponte`: nas pistas com ponte; largura do tabuleiro e se o trecho é ponte ou rampa dela.
  - `calcadaLivre`: 2 valores por amostra; 1 = há calçada para pedestre.
- **PIS-03** `ruas`: [amostra, NOME], vale até a próxima. `lugares`: [nome, s, lado]. `largada` = S0. `aberta` = pista sem volta. `pocas`: vazia nas pistas em que as poças são sorteadas.

## Contas básicas
- **PIS-10** **Ponto** (s, d) → (x, y, rumo): s dá a volta (resto por L). Com i = parte inteira de s/2 e f = fração, interpole x e y entre i e i+1. A normal é (−ty, tx), interpolada e com tamanho 1; o ponto é eixo + normal·d.
- **PIS-11** **Projeção** (x, y) → (s, d, amostra): ache o segmento i→i+1 mais perto. Com a posição anterior do kart conhecida, procure só de 14 amostras antes até 13 depois; sem ela, em todas (use uma grade para ser rápido). É a busca curta que impede o kart de pular de um trecho para outro que passa por cima ou ao lado.
- **PIS-12** **Altura em s**: interpolação entre amostras. **Altura de um ponto qualquer**: a da projeção; onde há ponte, um ponto fora do tabuleiro (com 0,4 m de folga) tem a altura do terreno. Barranco de rio ou de rodovia desce mais que isso: ali vale o relevo de CEU-21.
- **PIS-13** **Limite lateral do kart** em cada amostra e lado: o menor entre a parede e a quina de prédio que avança para dentro dela, menos 1 m; nunca menos que meia largura + 0,3 m. Depois suavize: o limite não pode crescer nem diminuir mais que 1 m de uma amostra (2 m) para a outra, sempre abaixando o maior. Entre amostras, interpole. Isso evita que o kart enrosque em degraus.

## Grid de largada
- **PIS-20** Vaga g (0 a 7): s = S0 − 6 − 7·g. Vagas ímpares à direita, pares à esquerda, com d = o menor entre 2,6 e (meia largura − 1,6).
- **PIS-21** Na corrida o jogador larga na 5ª vaga (g = 4) e os rivais ocupam as outras na ordem dos números. No campeonato vale o grid da etapa. Na qualificação e no contra o relógio ele larga sozinho na vaga 0.

## config.json, campo a campo
| Campo | Significado |
|---|---|
| n, sub, km | textos da pista no menu |
| id, hz, rz | número da pasta em `pistas/`; horizonte; ruas em volta (ver CEU-20) |
| laps, sz, p2p | voltas; S0; pista aberta |
| vmul | multiplicador de velocidade por cilindrada |
| hw2 | meia largura acima de 6,5 m dá +6% de velocidade |
| sk, dmax | força da subida (padrão 1,7) e ganho máximo na descida (padrão 1,16) |
| hump, humpN | pontes: [início da subida, topo, fim do topo, fim da descida, altura] e os nomes |
| bump | lombada com salto: [início, fim, altura] |
| salto | s de cada crista em que o kart decola (SAL-01) |
| vac, draft | vácuo ligado; `draft` também usa o elástico de pistas longas |
| cobble, gravel, wood | trechos de paralelepípedo, saibro e madeira [s0, s1] |
| bank | barrancos de terra ao lado da pista: [s0, s1, lado (1 direita, −1 esquerda), altura em metros] |
| zebra | s das faixas de pedestres |
| crowd, stu, chairs, fans | trechos com torcida, estudantes, gente sentada; densidade |
| rain, pud, winter, wx | chance de chuva; poças; inverno; sol forte com chuva possível |
| dusk, d0, d1, night, verao, limpo | anoitece (de d0 a d1); noite; verão; lados sem árvores [s0, s1, lado] |
| temp | clima da pista 10 (CLI-30) |
| nebl | camada de neblina: altura de baixo e de cima (CLI-50) |
| traf | trechos com trânsito (TRA-01) |
| dvp, dvv | bifurcações: chance da IA e velocidade no atalho (DES-01) |
| gp, pro, festa, party | eventos das pistas 8, 13 e 12; festa na chegada |
| cruz, dupla, paineis, arq, totens, outdoors, passarela(s), mureta, frentes, shop, palmas, praia, beira, vista, alto, over, siren, galo | cenário já aplicado nos dados prontos; guardam a posição de cada peça |
| boxs, res, tex, svd, xb, file, cut, logo, drop | restos do jogo 2D; **ignore** |

## Bordas, piso e pintura
- **PIS-40** O asfalto vai de −meia largura a +meia largura. Depois dele: tipos 0 e 1 têm calçada 0,14 m mais alta até a parede, com meio-fio #b2aea2 de lado e #d2cec2 em cima; tipo 2 é asfalto que segue 9 m para fora, descendo 0,45 m; tipo 3 é brita até o guard-rail; tipo 4 é grama até 4 m além do limite, descendo 0,9 m, e então o terreno.
- **PIS-41** Cor e textura média de cada piso (ruído fino de tons próximos): asfalto #5a5c61, paralelepípedo #55514b, saibro #a5785b, madeira #8a6640, calçada #c6bda9, brita #8b8a82, grama #79993f. Textura repete a cada 8 m no asfalto, 5 m na calçada e no paralelepípedo, 3 m nos outros.
- **PIS-42** Pintura, 1 a 3 cm acima do piso: linha de borda #e6e4da de 0,34 a 0,48 m para dentro; no meio, tracejado amarelo #e8b62c de 4 m a cada 10 m; quando a meia largura passa de 5,6 m (e no centro antes de s = 534), duas linhas brancas tracejadas a 1/3 da largura. Não pinte linha em paralelepípedo, saibro ou madeira.
- **PIS-43** Zebra de corrida vermelha #d2362a e branca #efeee8 nas curvas com raio de até 45 m: de 0,3 m dentro do asfalto a 1,05 m fora, em blocos de 2 m.
- **PIS-44** Largada: 3 fileiras quadriculadas em S0; 8 vagas pintadas (S0 − 4,6 − 7·g); "LAJEADO" amarelo #ffd23f, com 5 m de comprimento, em S0 + 14. Nas pistas abertas há outra faixa quadriculada na chegada.
- **PIS-45** Pórtico da largada: postes #aeb4ba, faixa preta entre 5,05 e 6,95 m de altura e 4 luzes a 4,45 m. As pistas 8 e 12 têm pórtico próprio, já em `cena.glb.gz`.
- **PIS-46** Faixa de pedestres: 3,2 m de comprimento, barras de 0,5 m a cada 1 m, nos s de `zebra` e nas bocas de rua a pelo menos 60 m uma da outra.
- **PIS-47** Ponte: tabuleiro com 1,3 m de espessura, guarda-corpo, pilares até o chão ou a água. Rampa com menos de 2,3 m de altura é aterro de grama.

## Terreno em volta
- **PIS-50** Altura do terreno perto da pista: grade de 8 m; cada ponto usa a média das alturas da pista até 240 m, com peso (1 − dist²/240²)² / (dist² + 3)^1,7. Até 7 m além das paredes ele nunca passa da altura da pista − 0,22 m.
- **PIS-51** De 70 a 240 m da pista, passe suavemente para o relevo real de `horizonte/` (CEU-20).
- **PIS-52** Rio Taquari e arroios: plano de água 0,9 m abaixo da margem (0,15 nos lagos pequenos), leito a 1,2 m. Pista, prédio e pessoa nunca ficam dentro da água.
- **PIS-53** O teste `terreno` compara a altura com 0,8 m de tolerância; pontos embaixo de ponte ou na água têm 2 m.

## Para uma pista nova
- **PIS-60** Linha ideal: comece em d = 0, com limite de meia largura − 1. Com passos de 24, 12, 6 e 3 amostras (60, 120, 160 e 200 repetições), mova cada ponto 70% em direção ao meio dos dois vizinhos a essa distância. Depois, com passos 8 e 4 e deslocamentos de 0,6, 0,25 e 0,1 m (10 repetições cada), troque d por d ± deslocamento se a soma dos quadrados das curvaturas dos três círculos pelo ponto e vizinhos diminuir. No fim, 6 médias móveis de 7 amostras.
- **PIS-61** Regra do dono: toda pista nova usa, para cada endereço já existente, a mesma fachada, altura e nome das outras; confira a posição de cada prédio no mapa real.
