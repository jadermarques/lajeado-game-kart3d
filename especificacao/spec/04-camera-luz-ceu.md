# 04 · Câmera, luz e céu

Unidades do mundo: metros. A tela lógica tem 512 × 448 pontos no formato quase quadrado e fica mais larga em telas largas (ver 13-hud).

## Câmera de corrida
- **CAM-01** A câmera anda 8 m atrás do kart e a 3 m do chão, com distância focal de 360 pontos e horizonte a 156 pontos do topo. A altura do chão usada é a da pista no ponto onde a câmera está, não a do kart.
- **CAM-02** O giro da câmera segue o rumo do kart à razão de 7 por segundo (3 por segundo no rodopio, seguindo o movimento em vez do nariz). Na derrapagem o alvo é o rumo do kart menos 0,18 rad no sentido da derrapagem, então o kart aparece um pouco de lado.
- **CAM-03** Projeção. Com z = distância à frente da câmera, l = distância lateral e h = altura: x = meio + 360·l/z; y = horizonte + 360·(altura da câmera − h)/z. Em 3D isso é uma perspectiva com o centro fora do meio (o horizonte não fica na metade da tela). A câmera nunca inclina: subida e descida só movem o horizonte.
- **CAM-04** Inclinação do terreno: o horizonte sobe 360·p pontos, onde p persegue 60 % da inclinação da pista sob a câmera, a 3 por segundo.
- **CAM-05** Pista alta (viaduto, ponte): a câmera sobe até mais 2,2 m, em curva suave de 1 a 7 m de altura do tabuleiro, a 2,5 por segundo, e o horizonte desce o suficiente para o kart ficar no mesmo lugar da tela.
- **CAM-06** Pista 7: o horizonte desce mais 56 pontos perto do Triângulo e 16 na avenida, para mostrar telões e torre inteiros. Trechos em s com entrada e saída suaves: (K+6075 a K+6150, sai de K+6290 a K+6370), com K = comprimento − 8270; e (4400 a 4470, sai de 4530 a 4575).
- **CAM-07** Parede atrás do kart: a câmera se aproxima até parar 0,7 m antes da parede (mínimo 1,6 m do kart). Aproxima na hora e volta a 3 m/s. Só contam paredes opacas que começam abaixo de 2 m e passam de 1,5 m.
- **CAM-08** Tecla V, três câmeras guardadas em `lbk3-cam`: CÂMERA NORMAL; CÂMERA BAIXA (3,6 m mais perto e 1,3 m mais baixa); CÂMERA DO CAPACETE (no kart, 0,1 m à frente do centro, 1,02 m de altura, sem desenhar o próprio kart). O aviso com o nome fica 1,2 s.
- **CAM-09** Lente de velocidade (liga e desliga nas opções): abertura = 0,11 × limite((v/vmáx − 0,45)/0,55; 0 a 1,15) + 0,14 × (força do turbo, ou 0,6 com impulso). A focal é dividida por (1 + abertura). Abre a 4 por segundo e fecha a 2,2. No voo de ladeira some mais 0,18.
- **CAM-10** Voo de ladeira: a câmera sobe 45 % da altura do kart acima do chão.
- **CAM-11** Tremor de batida: o horizonte vibra em seno de 71 rad/s, amplitude até 7 pontos, perdendo 14 % por quadro. Paralelepípedo treme ±1,1 ponto ao acaso mais 0,5 em seno de 47 rad/s, com força v/16 (até 1); saibro usa 42 % disso.
- **CAM-12** Planos de corte: perto 0,3 m; longe 6 000 m, ou 24 000 m quando a pista tem horizonte de relevo.
- **CAM-13** Menu e vitrine: a câmera passeia pelas pistas. Pódio e fogos: ver 11 e 18.

## Luz
- **CEU-01** Uma luz de céu e chão (hemisférica) e um sol. Tabela de cenas de luz, com: topo do céu, horizonte, nuvem, cobertura de nuvem (0 a 1), cor dos morros, cor e força do sol, cor do céu e do chão na luz geral e sua força, cor da névoa com começo e fim (m) e direção do sol [x, altura, y].

| cena | topo | horizonte | nuvem | cob. | morro | sol | força | luz céu | luz chão | força | névoa | começo–fim | direção |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| dia | #2a72cc | #cfe4f2 | #ffffff | .52 | #5c8c74 | #fff1d6 | 2.55 | #dbe9fa | #97907c | 1.55 | #cfe2ef | 220–1700 | -60,95,-80 |
| verão | #1668d2 | #cdeafb | #ffffff | .34 | #5c9470 | #fff0cc | 3.05 | #dcebff | #a8977a | 1.5 | #cbe6f6 | 420–3000 | -84,41,36 |
| tarde | #3d63a8 | #ffc27a | #ffd9b0 | .5 | #6a6a72 | #ffb066 | 2.7 | #e2d3cf | #8f7460 | 1.25 | #eec39a | 200–1500 | -120,42,10 |
| ocaso | #2b3a7c | #f0786e | #e08a8c | .5 | #4a4460 | #ff7a5a | 1.1 | #b7a3c4 | #6a5560 | 1.45 | #b87f88 | 160–1300 | -120,24,10 |
| noite | #0b1236 | #3a3a72 | #39406e | .34 | #1b2042 | #9fb4ff | .5 | #8f9cd8 | #4a4462 | 1.15 | #2c2e58 | 150–1300 | 90,60,8 |
| inverno | #8f9da9 | #ccd3d8 | #d5dade | .86 | #7b8a8c | #e6ebf0 | .85 | #dfe6ec | #8b8a82 | 1.95 | #c6ced4 | 70–620 | -60,95,-80 |
| chuva | #6f7f8e | #b7c1c9 | #aab4bd | .95 | #66767a | #dfe6ee | .5 | #cfd8e0 | #7d7d78 | 1.7 | #aeb9c2 | 60–560 | -60,95,-80 |
| limpo | #1f66c4 | #cfe5f5 | #ffffff | .2 | #5f8f78 | #fff0d0 | 2.75 | #d9e8fb | #9a917c | 1.5 | #cfe3f1 | 260–2000 | -60,95,-80 |
| frio | #6f8fb0 | #d3dde4 | #e9edf0 | .66 | #73888c | #eef2f6 | 1.35 | #d8e4f0 | #8a8a84 | 1.7 | #cbd6de | 110–900 | -60,95,-80 |
| fechado | #4a5663 | #87939d | #6d7883 | .97 | #556168 | #c5d0da | .4 | #aebac6 | #66676a | 1.3 | #838f99 | 80–720 | -60,95,-80 |
| temporal | #1a2028 | #3f4a54 | #2c343d | 1 | #2a333a | #8a9aac | .12 | #8796a8 | #3f4247 | .86 | #3b454f | 60–560 | -60,95,-80 |
| raio | #93a3c4 | #dfe6f6 | #c9d3ee | 1 | #6b7690 | #e8eeff | 1 | #dfe8ff | #8a90a0 | 3 | #a9b4cc | 60–560 | -60,95,-80 |
| neblina, por cima | #4f86d6 | #ffd3a4 | #ffe6cc | .3 | #7d8aa6 | #ffd596 | 2.45 | #e9def0 | #93846f | 1.3 | #f6e1cc | 300–3200 | 96,20,-34 |
| neblina, dentro | #d3d6d8 | #dedbd6 | #dcdcdc | .3 | #d0d2d3 | #efe6da | .8 | #e6e8ea | #9c9a92 | 2 | #d9d8d4 | 3–68 | 96,20,-34 |

- **CEU-02** Qual cena vale: `night` (pista 7) noite; `verao` (11) verão; `winter` (3) inverno, misturada com chuva em até 80 % da força da chuva; `wx` (4, 5, 6) dia misturado com chuva; `dusk` (2, 8, 9, 12) anoitecer; `temp` (10) Minuano, ver 07-clima; `nebl` (14) neblina, ver 07-clima; as demais, dia. As chaves estão em `dados/circuito-N/config.json`.
- **CEU-03** Anoitecer: d anda com o progresso do líder humano na corrida. De d 0 a 0,72 mistura tarde com ocaso (d/0,72); de 0,6 a 1 mistura o resultado com noite ((d − 0,6)/0,4). Na pista 12, d vai de 0,3 a 0,85. As luzes da cidade acendem de d 0,55 a 0,95.
- **CEU-04** Sombras: mapa de sombra cobrindo ±62 m em volta de um ponto 38 m à frente da câmera, travado em passos do tamanho do ponto do mapa para não tremer; 2048 pontos na ALTA e 1536 na NORMAL. Desligada na LEVE ou com sol de força até 0,6.
- **CEU-05** Névoa linear entre começo e fim; na LEVE o fim vale 70 %. O horizonte distante usa névoa própria, mais lenta, de no máximo 86 %.
- **CEU-06** Reflexo do céu nos metais: 22 % à noite; de dia, força do sol/2,5 entre 30 % e 75 %.

## Céu
- **CEU-10** Domo com degradê do horizonte ao topo pela potência 0,62 de 1,35 × a altura do olhar. Nuvens de ruído suave que andam devagar, com a cobertura da tabela; brilho em volta do sol; à noite, estrelas e uma lua de raio aparente 0,095 rad, a 0,34 de altura.
- **CEU-11** Duas linhas de morros azulados na cor "morro", só como fundo, atrás do horizonte de relevo.
- **CEU-12** Pista 11: 34 nuvens de algodão com volume e sol com raios (18-pistas-especiais).

## Horizonte de relevo e cidade
- **CEU-20** Atrás do cenário próximo há o vale real. Os arquivos ficam na pasta `horizonte/` do jogo, um conjunto por pista: pista 1 usa os sem número; pista 8 usa os da 7; pista 9 usa os da 3; as outras usam o seu número (ou a chave `hz` da configuração).
- **CEU-21** Arquivos: {z: texto em base64 de um JSON comprimido com deflate}.
  - `relevoN`: `z1` grade fina com passo `p1` e raio `r1` (alturas em meio metro), `z2` grade larga com passo `p2` e raio `r2` (metros), centro `ox, oy`, imagens `t1` e `t2` vistas de cima.
  - `cidadeN` e `centro`: `b` prédios em grupos de 8 [x, y, ângulo, largura, comprimento, altura, base, cor]; `a` árvores em grupos de 4 [x, y, base, cor]; `cx` caixas d'água; `to` torres; `ly` posição do Lyall.
  - `ruasN`: `r` ruas [largura, é de pedra, família, vista, pontos]; `z` faixas de pedestres; `c` calçadas; `l` lotes [x0, y0, x1, y1, fundo, jeito 0 a 4, cor]; `p` postes; `a` árvores; `s` placas.
- **CEU-22** Prédio com menos de 9 m é casa, com telhado de duas águas em 4 cores; os maiores levam faixas de janelas a cada 3,2 × 3 m. À noite, parte das janelas acende.
- **CEU-23** O terreno próximo da pista vence: onde o relevo grosso passaria por cima da pista ou do chão desenhado, ele é abaixado.
- **CEU-24** Dá para ver as ruas do bairro descendo para os lados, com casas, postes e árvores. É esse conjunto que tira a cara de "ilha" da pista.

## Edifício Lyall
- **CEU-30** Torre real mais alta da cidade, vista de quase todo lugar. Fica sempre em x −210, y −1700: vidro azul-claro, com antena de três faixas, verde #12a84a, vermelha #e01b24 e amarela #ffd400 (as cores do Rio Grande do Sul). À noite, vidro aceso e luzes da antena em #19e06a, #ff2a36 e #ffe030.
- **CEU-31** O tamanho muda para ela aparecer: altura = o maior entre 150 m e k × distância + desnível. O k (0,36 a 0,5) vem da lista `lyall` de `cenario.json.gz` [x, y, k], interpolando os pontos mais próximos e suavizando 6 % por quadro. Prédios da frente continuam escondendo a torre: é uma torre no lugar, não um adesivo.
