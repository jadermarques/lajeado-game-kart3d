# 07 · Clima: chuva, poças, neblina e Minuano

## Chuva
- **CLI-01** `rain` é a chance de a corrida ter chuva: pista 3 = 0,85; pista 4 = 0,7. O sorteio é um por corrida. No online o anfitrião sorteia e envia. No contra o relógio e na qualificação não chove.
- **CLI-02** A chuva cai num trecho da pista, não nela toda: começo em S0 + 500 m mais um sorteio e comprimento de 1 700 a 3 200 m. Nas pontas a força sobe e desce em rampas de 70 m. Molhado(s) vale de 0 a 1.
- **CLI-03** Efeitos na física, com w = molhado: aderência × (1 − 0,45w); freio × (1 − 0,45w); velocidade máxima × (1 − 0,05w) (IA: × (1 − 0,1w)); a traseira corrige mais devagar, × (1 − 0,72w).
- **CLI-04** Avisos: CHUVA! PISTA MOLHADA quando passa de 0,5; PISTA SECA quando volta abaixo de 0,05. No alto da tela, caixa de 156 pontos com desenho de sol ou nuvem.
- **CLI-05** Visual: gotas em riscos inclinados num cubo de 30 m em volta da câmera; céu e luz da cena "chuva"; asfalto escurece (× 0,56 a 0,72) e espelha a imagem do quadro anterior, mais forte em ângulo raso; respingos atrás das rodas. Som de chuva.
- **CLI-06** Público: 92 % abrem guarda-chuva aos poucos, em cerca de 4,5 s, e fecham quando para.

## Poças
- **CLI-10** Lugares em `pocas` de `pista.json`. Quantidade por cilindrada: 2, 5 e 8. Só existem onde está molhado, menos nas pistas com `pud`, que as têm sempre.
- **CLI-11** Passar numa poça acima de 9 m/s: tira velocidade e desvia o rumo na hora, com respingo e som; a mesma poça só vale de novo depois de sair dela. Números em FIS-24.
- **CLI-12** Os rivais desviam delas quando estão a menos de 30 m e a habilidade passa de 0,93.
- **CLI-13** Desenho: mancha arredondada no asfalto, que espelha o céu.

## Abrigo
- **CLI-20** Quando começa a chover, quem está a até 13 m de uma parede corre para baixo do toldo dela (2,7 a 3,8 m/s). Cada pessoa reage num nível de chuva próprio, sorteado entre 0,02 e 0,77. Volta andando (1,3 m/s) quando para.
- **CLI-21** Grupos de até 8 pessoas por parede, a 0,66 m uma da outra. Um toldo a cada 4,9 m, aberto na hora: 3,12 m de altura, 1,75 m para fora, listrado de creme com #8f2027, #1f4a7a, #2f5d43, #a8601c, #3a3d44 ou #6a2f52.
- **CLI-22** Onde não há parede, juntam-se em rodas de até 12 sob guarda-chuvas. Ninguém pisa no asfalto.

## Pista 10, Minuano
- **CLI-30** Todo o tempo depende de um único número p, de 0 a 1: o progresso do líder humano na corrida. Fases e nomes:

| p | nome | aviso |
|---|---|---|
| 0 | DIA DE SOL | |
| 0,13 | FRIO E VENTO | ESFRIOU E COMEÇOU A VENTAR |
| 0,25 | TEMPO FECHANDO | O TEMPO ESTÁ FECHANDO |
| 0,36 | TROVOADA | TROVOADA CHEGANDO! |
| 0,44 | CHUVA | COMEÇOU A CHOVER! |
| 0,64 | TEMPORAL | TEMPORAL! CUIDADO COM A ÁGUA |

- **CLI-31** Contas, com S(a, b) = 0 antes de a, 1 depois de b e curva suave t²(3 − 2t) no meio, sempre aplicada a p:
  - frio = S(0,08; 0,23); sol = 1 − frio.
  - escuridão = 0,12·S(0,1; 0,24) + 0,55·S(0,14; 0,44) + 0,33·S(0,46; 0,66) − 0,14·S(0,88; 1).
  - chuva = 0,14·S(0,40; 0,46) + 0,36·S(0,46; 0,56) + 0,5·S(0,60; 0,69) − 0,4·S(0,88; 0,97).
  - molhado = S(0,42; 0,52). água = S(0,45; 0,80).
  - temperatura = 15 − 6·S(0,04; 0,24) − 2·S(0,2; 0,36) − 3·S(0,3; 0,5) − S(0,6; 0,75) graus.
  - Tabela pronta de conferência em `testes/valores/tempo.json`.
- **CLI-32** Vento, com t = tempo de corrida em segundos: onda g = sen(0,52t) + 0,6·sen(0,87t + 1,7) + 0,4·sen(1,63t + 0,4). base = 0,03 + 0,31·frio + 0,22·S(0,18; 0,40) + 0,3·S(0,6; 0,7) − 0,15·S(0,9; 1). rajada = limite((g − 0,35)/1,25; 0 a 1). vento = o maior entre 0 e base·(0,55 + 0,95·rajada) + 0,03 + 0,07·frio. Direção = −1,1 + 0,35·sen(0,11t) rad.
- **CLI-33** Pista molhada para a física: w = molhado·(0,62 + 0,38·chuva).
- **CLI-34** Vento no kart: empurrão de lado de até 2,2 m/s × vento × (componente de lado) × lugar aberto; 35 % disso com kart logo à frente (vácuo) e 170 % no ar. De frente ou de costas muda a velocidade máxima em até 3,5 %. O quanto cada lugar é aberto está em `ventoAberto` de `constantes.json` [s0, s1, valor]; no resto, 0,3.
- **CLI-35** Água crescente: 8, 12 ou 16 poças por cilindrada, sorteadas com semente fixa 7919: raio de 1,15 a 2,1 m; a pelo menos 90 m depois e 50 m antes da largada; nunca em curva de raio menor que 48 m; sobram sempre 3,3 m livres de um lado; 110 m entre elas. Cada uma tem um começo próprio; tamanho atual = raiz de limite((água − começo)/0,5; 0 a 1).
- **CLI-36** Aquaplanagem numa dessas poças: f = limite((v/V0 − 0,45)/0,42; 0 a 1) × (0,5 + 0,5·tamanho). Velocidade × (0,96 − 0,12f); aderência cai (× 0,5 no limite e × 0,12 na correção da traseira) por 0,3 + 0,75f s; o kart gira para o lado da poça (0,5 a 1,4 rad/s) × f × 0,55, 0,7 ou 0,85 por cilindrada. Aviso POÇA! AQUAPLANAGEM.
- **CLI-37** Até 4 baixadas alagam: os pontos mais baixos com desnível de pelo menos 0,35 m, a 260 m um do outro, até 32 m para cada lado. Nível = 0,24 m × S(0,3; 1; água). O arrasto cresce com o quadrado da velocidade (17·f·u²) e acima de 58 % da máxima o kart aquaplana. Avisos BAIXADA ALAGADA e BAIXADA ALAGADA! MANTENHA RETO.
- **CLI-38** Raios a partir de p 0,34: um a cada 6 a 12 s, e a cada 4 a 10 s no temporal. Clarão usa a cena de luz "raio"; o trovão chega depois, conforme a distância.
- **CLI-39** Luz = mistura(frio, limpo; sol), depois para "fechado" com S(0; 0,62; escuridão) e para "temporal" com S(0,6; 1; escuridão). A névoa encurta: começo × (1 − 0,45·chuva), fim × (1 − 0,35·chuva).
- **CLI-40** Tela: barra do tempo em x 204, y 33, 184 × 13 pontos, com as faixas #a8660f, #5a6a78, #1f4fb8 e #7a1f2e e uma marca no p atual; temperatura e nome da fase; seta do vento em x 376, y 39,5, girando com a direção e piscando na rajada (RAJADA DE VENTO! SEGURE O KART).
- **CLI-41** No ar: 260 folhas e papéis voando num cubo de 60 m, chuva deitada pelo vento, árvores e bandeiras dobrando. Sons em 15-som-musica.
- **CLI-42** No contra o relógio e na qualificação o tempo fica parado em p = 0,24 (frio e vento, sem chuva), para todos correrem igual.

## Pista 14, neblina
- **CLI-50** Há uma camada de neblina entre as alturas b0 = 12 m e b1 = 34 m (`nebl`), que baixa ao longo da corrida: base = b0 − 5p, topo = b1 − 9p, com p = progresso da corrida.
- **CLI-51** Dentro da camada: cena de luz "neblina, dentro", névoa de 3 a 68 m, sol pálido. Fora dela, por cima: cena "neblina, por cima", sol dourado baixo. A passagem é gradual, em poucos metros de altura.
- **CLI-52** De cima se vê um mar de nuvem: três discos claros de raio 9 000 m nas alturas topo − 2, − 3,6 e − 5,4 m, com opacidade 0,62, 0,7 e 0,8. Morros e torres altas furam o mar.
- **CLI-53** A neblina não muda a física. As placas de curva do HUD continuam iguais; são elas que salvam o piloto.
