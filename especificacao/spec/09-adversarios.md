# 09 · Adversários e dificuldade

- **IA-01** O rival usa a mesma física do jogador. Ele só decide acelerador, freio, direção e turbo. Não pula nem derrapa.
- **IA-02** Tabela por cilindrada:

| | v | uso da aderência | desvio | elástico (atrás / à frente) | qualificação | segundos entre erros |
|---|---|---|---|---|---|---|
| 50cc FÁCIL | 0,95 | 0,58 | 1,7 | 0,06 / 0,10 | 1,045 | 46 |
| 100cc MÉDIO | 0,99 | 0,68 | 1,1 | 0,07 / 0,13 | 1,012 | 54 |
| 150cc DIFÍCIL | 1,015 | 0,75 | 0,7 | 0,07 / 0,15 | 1,0 | 62 |

- **IA-03** Habilidade h por piloto: ver 01 (0,94 a 1,00).

## Direção
- **IA-10** Linha própria: um desvio lateral novo a cada 2 a 5 s, sorteado de −1 a 1 × desvio × (1,3 − 5·(h − 0,94)).
- **IA-11** Alvo: ponto a (6 + 0,45·v) m adiante (dividido pelo espaçamento real entre amostras ali, no mínimo 1), em d = linha ideal + desvio + desvios de perigo, sem passar de meia largura − 1.
- **IA-12** Desvios de perigo, somados, para o lado em que ele já está em relação ao obstáculo: kart a menos de 12 m à frente e 2,2 m de lado, 1,8 m; poça a menos de 30 m e (raio + 1,5) de lado, 3,2 m (só h > 0,93). Trânsito: TRA-21.
- **IA-13** Comando = 2,6 × (rumo até o alvo − rumo do kart), entre −1 e 1.

## Velocidade
- **IA-20** Aderência que ele usa: A = 26 × uso × (1 + 2·(h − 0,97)) × (1 − 0,45w) × (1 − 0,3·DN).
- **IA-21** Olha de 0 até o maior entre 90 e v²/24 metros, a cada 4 m. Em cada ponto, curva² = A / maior(0,0001; |curvatura da linha ideal| + 0,002·|desvio|); permitida agora = √(curva² + 2·(14 − 4·DN)·distância). Vale a menor. Acelera abaixo dela; freia 2 m/s acima.
- **IA-22** Não acelera para dentro de quem está à frente: kart a menos de 2 + 0,55·f metros (f = diferença de velocidade > 1,5) e 1,4 m de lado solta o acelerador; com f > 4 e menos de 2 + 0,4·f metros, freia.
- **IA-23** Depois da chegada passeia a 14 m/s. Em pista aberta para antes do fim, em fila: velocidade = limite((comprimento − 60 − 7·lugar − s)·0,4; 0; 14).

## Erros
- **IA-25** O rival às vezes erra a curva: aponta para fora dela (alvo na meia largura + 7 m) e entra 20 % mais rápido, por 0,6 a 1,2 s. Nada antes de 8 s de corrida.
- **IA-26** Espera entre erros: a da tabela × sorteio (0,3 a 1,7 no primeiro, 0,5 a 1,5 depois). O relógio anda mais rápido × equilíbrio × 1,4 com alguém a menos de 9 m × (1 + 9·(0,97 − h)), e × 0,45 se a saúde dele está abaixo de 30 %. Equilíbrio = limite(1 + 1,6·(saúde dele − saúde média dos humanos); 0,6; 2): se você se arrebentou, eles também erram mais ou menos junto.

## Elástico
- **IA-30** diferença = progresso do jogador − progresso do rival. Com `draft`: 1 + limite(diferença/260; −1º valor; 2º valor). Sem: 1 + limite(diferença/500; −(1º + 0,03); 2º − 0,03). A parte acima de 1 é multiplicada pela saúde dele. Na qualificação é 1.

## Rival do jogador
- **IA-35** Um rival é marcado no HUD: no online, o amigo; no campeonato, a partir da 2ª etapa, quem está mais perto em pontos; nos outros casos, o de maior habilidade.

## Qualificação simulada
- **IA-40** Tempo do rival = volta de referência × qualificação × (1 + 1,1·(0,97 − h)) × sorteio de ±0,6 %. A referência é a volta simulada, com esta mesma física, de um rival sozinho com h = 0,97.

## Conferência
- **IA-50** Melhor volta de um rival sozinho no seco (h = 0,97) e pico, nas três cilindradas: `testes/valores/voltas-ia.json` e a tabela de cada `circuitos/N.md`. Tolerância 2 %.
