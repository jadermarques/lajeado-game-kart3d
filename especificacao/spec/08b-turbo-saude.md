# 08b · Turbo e saúde do kart

## Turbo
- **TUR-01** 3 por corrida, para todos. Tecla X, E ou Ctrl esquerdo; bolinha no controle; botão TURBO no toque. Dura 2,8 s. Não dá para usar na qualificação, no ar da largada, nem com outro ligado.
- **TUR-02** Força TP = o menor entre 1, (tempo ligado)/0,35 e (tempo que falta)/1: entra em 0,35 s e sai no último segundo.
- **TUR-03** Efeito: +24 % de velocidade máxima, aceleração extra, volante 22 % mais lento e 14 % menos aderência (FIS-16, 21, 23, 24). Usar em reta; em curva escapa.
- **TUR-04** Avisos: RESTA 1 TURBO e TURBO FINAL!. Visual: chama azul e grande, riscos de velocidade nas bordas da tela, lente mais aberta (CAM-09). Os riscos também aparecem acima de 28 m/s nas pistas com `vmul`.
- **TUR-05** Rivais: três momentos por corrida, sorteados, em fração da corrida: 0,03 a 0,25; 0,32 a 0,57; 0,62 a 0,86 (0,08 mais cedo com kart a menos de 22 m). Exigem v ≥ 60 % da máxima e reta: em toda a distância que o turbo cobre, |curvatura da linha ideal| × velocidade² até 80 % da aderência, meia largura de 2,4 m ou mais e sem poça. Atrasado 5 % da corrida, basta reta de 80 % da distância; 12 %, ou depois de 86 % da corrida, 60 %.
- **TUR-06** Impulso é outra coisa: vem da derrapagem, da largada foguete, do pouso perfeito e de levar batida por trás.

## Saúde
- **SAU-01** Todo kart começa a corrida com 100 % (sd = 1). No campeonato volta a 100 % em cada etapa. Não há conserto durante a corrida. O kart nunca para por dano: com 0 % ainda anda, mal.
- **SAU-02** Danos, com f = força da batida em m/s:

| Causa | Quando | Perda antes dos fatores |
|---|---|---|
| muro, árvore, carro parado | f ≥ 2,5; uma vez a cada 0,7 s | menor(0,12; 0,01 + (f − 2,5)·0,0055) × (1 + 0,2·repetições nos últimos 8 s, até 3) |
| sair da pista | v > 10; a cada 1,5 s | 0,03 + menor(0,02; (v − 10)·0,0007) |
| bater na traseira de outro | só quem bate; a cada 1 s | menor(0,04; 0,003 + (f − 1,5)·0,0025) |
| toque de lado | a cada 1 s | 0,005 + menor(0,015; (|f| − 3)·0,002), × 0,3 para quem foi tocado |

- **SAU-03** Fatores: × 0,4, 0,7 ou 1 por cilindrada e × 0,5 geral.
- **SAU-04** Lado atingido: 0 frente, 1 direita, 2 traseira, 3 esquerda. O amassado do lado soma perda × 3,2, até 1. O puxão da direção (FIS-23) vai para o lado mais amassado.
- **SAU-05** Avisos ao cruzar: 75 % KART AVARIADO; 50 % CONTROLE RUIM; 25 % KART MUITO AVARIADO; 0 % TRASEIRA SOLTA!.
- **SAU-06** Efeitos (já nas contas de 08): a 50 %, −4,5 % de velocidade, −12 % de aceleração, −17 % de freio e −14 % de aderência. Abaixo de 50 % o kart balança; abaixo de 25 % a traseira escapa.
- **SAU-07** Sem dano na qualificação, no contra o relógio depois da chegada, nem em karts de outros aparelhos (cada um calcula o seu e envia).
- **SAU-08** Cor da saúde: #35d04f a 100 %, #ffd23f com 40 % de perda, #ff2e20 com 80 %, #121216 com 96 %. Desenho do kart visto de cima no HUD: HUD-30.
- **SAU-09** Os rivais também se danificam e ficam mais lentos; o elástico para cima é multiplicado pela saúde (IA-30).
