# 08 · Física do kart

Vale igual para o jogador e para a IA. Um passo = 1/60 s (dt). Faça as contas **nesta ordem**; a ordem muda o resultado. Confira com `testes/valores/fisica.json`. `limite(x; a; b)` = x preso entre a e b.

## O que cada kart guarda
Posição x, y; `a` = rumo do nariz; `m` = rumo do movimento; v = velocidade (m/s, negativa em ré); altura hz e velocidade vertical hv; derrapagem (−1, 0, 1) e carga; impulso, turbo, rodopio e aquaplanagem; direção suavizada; s, d, amostra e progresso; saúde sd (0 a 1) e amassado de cada lado.

## Valores usados nas contas
- **FIS-01** Cilindrada: 50cc 22; 100cc 31,8; 150cc 38,16 m/s. vm = `vmul` da pista na cilindrada (1 se não houver). V0 = cilindrada × vm; na IA, também × habilidade × elástico × v da dificuldade (09).
- **FIS-02** Do dano: DN = 1 − sd; SP = o maior entre 0 e 2·DN − 1; RT = limite(1 − sd/0,25; 0; 1). Kart inteiro: os três são 0.
- **FIS-03** TP = força do turbo, de 0 a 1 (08b). w = molhado, de 0 a 1 (07). kc = o maior entre 1 e √(cilindrada/26,5).

## Passo da física
1. **FIS-10 Turbo**: atualize TP (TUR-02).
2. **FIS-11 Ar.** hv diminui 30·dt (17·dt no voo de ladeira); hz soma hv·dt, nunca abaixo de 0. No chão hv = 0; se vinha de um voo, faça o pouso (SAL-03). Pistas com `salto`: ao cruzar uma crista no chão com v > 13, decola (SAL-02). No voo de ladeira os comandos não valem.
3. **FIS-12 Preso** (IA, ou qualquer kart depois da chegada em pista de volta): |v| < 2 por mais de 1,5 s → vai para 3 m adiante, na linha dele (até 3 m do eixo), alinhado, v = 4.
4. **FIS-13 Rodopio.** Se ativo: rumo gira 13 rad/s, v × 0,25^dt, só anda (passo 18) e termina o passo aqui. Hoje nada o provoca na corrida; fica pronto.
5. **FIS-14 Fora da pista** quando |d| > meia largura + 0,4 (não vale na boca da bifurcação). Vm = V0 × (0,55 se fora) + impulso (+8 m/s; +6 se vm > 1), tudo × (1 − 0,09·DN). Ao sair da pista com v > 10: dano "fora".
6. **FIS-15 Rampa.** sl = `inclinacao` da amostra, com sinal trocado se o movimento aponta para trás. Vm × limite(1 − sl·sk; 0,76; dmax), padrões 1,7 e 1,16.
7. **FIS-16** Com `hw2`, meia largura > 6,5 e na pista: Vm × 1,06. No atalho da bifurcação: Vm × `dvv`. Com turbo: Vm + V0·0,24·TP·limite(1 − 5·sl; 0,5; 1,4), e só 25 % disso fora da pista.
8. **FIS-17 Lombada com salto** (`bump`, meio do trecho): ao cruzar no chão com v > 17, hv = o menor entre 7 e (v − 15)/2.
9. **FIS-18** Jogador entre os 3 primeiros depois da chegada com `party`: Vm até 7,5. Chuva: Vm × (1 − 0,05w), ou 0,1 na IA. Minuano: vento de frente e baixada alagada (CLI-34, CLI-37).
10. **FIS-19 Preso fora da pista** (jogador): |v| < 1,5 fora ou a menos de 1 m da borda. Em 1,6 s: "SEGURE ↓ PARA DAR RÉ". Em 6 s: 2 m adiante, dentro da pista (1,5 m da borda), alinhado, v = 0, "DE VOLTA À PISTA".
11. **FIS-20 Vácuo** (`vac` ou `draft`). Kart de 3 a 24 m à frente, a menos de 1,7 m de lado, no mesmo caminho, com v dele > 0,4·V e a minha > 0,5·V (V = cilindrada × vm): Vm × 1,075 e aceleração +2,5. "VÁCUO!" depois de 0,6 s seguidos.
12. **FIS-21 Impulso**: se v < Vm, v = o menor entre Vm e v + 40·dt (não freia quem está acima). Impulso novo nunca encurta o que já existe. **Gravidade**: se v > 0 ou descendo, v −= sl·15·dt. **Turbo**: se 0 < v < Vm, v = o menor entre Vm e v + 11·TP·kc·dt (30 % fora).
13. **FIS-22 Pedais.**
    - Acelerando: se v < Vm, v += ((13 − 6·v/Vm)·vm·kc·(1 − 0,25·DN) + vácuo)·dt; senão v −= 12·dt. Acelerador ganha do freio.
    - Freando: v −= 26·vm·kc·(1 − 0,35·DN)·(1 − 0,45w)·dt; parado ou em ré, 8 m/s² até −7 m/s.
    - Solto: v vai a 0 a 5 m/s². Fora da pista e acima de Vm: mais −18·dt.
14. **FIS-23 Direção.** A direção suavizada anda 10·(1 − 0,4·DN)·dt da diferença até o comando (−1 a 1).
    - Pulo: tecla recém-apertada, no chão, v > 3: hv = 6, hz = 0,01.
    - Começa a derrapar: tecla segurada, caindo do pulo, |comando| > 0,3 e v > 10; o lado é o do comando.
    - Termina ao soltar a tecla ou v < 8. Carga > 2: impulso de 1,1 s; > 1: 0,6 s.
    - Fator de baixa velocidade f: abaixo de 9 m/s, o maior entre |v|/9 e 0,75·menor(1; |v|/2,5); senão 1.
    - Giro normal = direção·2,15·f·(1 − 0,25·|v|/V0). Em derrapagem = lado·(1,15 + 0,95·direção·lado)·f; a carga cresce 1 por segundo, ou 1,9 virando para dentro (> 0,3).
    - Com turbo: giro × (1 − 0,22·TP). Kart avariado (SP > 0, v > 8, no chão): soma ao giro SP·(0,1·puxão + 0,13·sen(5,3t + n) + 0,07·sen(12,7t + 2n)), com n = número do piloto. Em ré o giro inverte.
    - Traseira solta (RT > 0, v > 9, no chão): a cada 2 a 4,2 s, um escorregão de 0,6 s gira o nariz até 0,95·RT rad/s para o lado do volante; além disso o nariz gira direção·0,3·RT rad/s.
15. **FIS-24 Aderência.** G = 26·(1 − 0,45w)·(0,9 no saibro)·(0,5 em aquaplanagem)·(0,8 fora)·(1 − 0,14·TP)·(1 − 0,28·DN). Força lateral F = |giro·v|. Com F > G e v > 6, ex = F/G:
    - normal: giro × (1 + 0,3·(ex − 1))/ex e v −= (F − G)·0,32·dt;
    - derrapando e ex > 1,35: v −= (F − 1,35·G)·0,12·dt.
    - Depois: a += giro·dt. Sem derrapar, v −= |giro|·v·0,05·dt.
    - **Poça** (menos na pista 10, que usa CLI-36): no chão, a menos de (1,4·raio + 0,6) m em s e (raio + 0,5) m em d. Ao entrar com v > 6: aquaplanagem por 0,75 + menor(0,5; v/60) s; guinada sorteada para um lado de (0,8 a 1,9)·menor(1; v/30)·(0,55, 0,7 ou 0,85 por cilindrada) rad/s; v × 0,86; "POÇA! AQUAPLANAGEM". Durante ela o nariz gira com a guinada, que perde 0,35^dt.
16. **FIS-25 Escorregamento.** m persegue a com taxa (3,2 derrapando; senão 12·(1 − 0,66·RT)) × (1 − 0,72w) × (0,5 no saibro) × (0,12 em aquaplanagem) por segundo. No molhado, v −= w·|a − m|·v·0,9·dt.
17. **FIS-26 Vento** da pista 10 (CLI-34).
18. **FIS-27 Mover e limite lateral.** x += cos m·v·dt; y += sen m·v·dt. Pista aberta: barreira no começo (amostra < 20) e no fim (> N − 22). Projete; se |d| passa do limite (PIS-13), volte o kart ao limite pela perpendicular. Só perde velocidade quem vai **contra** a parede (parte do movimento na direção dela, com o sinal de v, > 0,12): dano "muro" com força |v| × essa parte; v × 0,6 se |v| > 5, senão × 0,85; depois, se |v| > 6, m vira 50 % e a vira 25 % do que falta para a direção da pista (ou a contrária, se ia para trás). Som no máximo a cada 0,3 s e tremor de até 7 pontos.
19. **FIS-28 Árvores** com colisão: raio 1 m; contra ela, v × 0,5.
20. **FIS-29 Carros parados e trânsito.** Carro parado é uma caixa com 0,75 m de folga. O kart sai pelo lado mais perto que não caia no muro. Contra a caixa: de frente (> 0,6) v × 0,5; de raspão × 0,85 e o rumo se alinha ao carro (m 40 %, a 20 %); abaixo de 5 m/s × 0,85 e × 0,98. Desliza 3 m/s para o lado da pista, para não ficar preso. Trânsito em movimento: TRA-20.
21. **FIS-30** Projete de novo; a diferença de s (dando a volta) soma no progresso.

## Batida entre karts
- **FIS-40** Depois de mover todos: cada par a menos de 1,6 m, no mesmo caminho e com menos de 2,5 m de diferença de altura, é afastado metade para cada um.
- **FIS-41** Por trás (o de trás aponta para o da frente: alinhamento > 0,55, e não está mais de 0,5 m/s mais lento): o da frente ganha menor(3,5; 1,2 + 0,45·diferença); o de trás fica com v·0,62 − 0,8. Só o de trás se danifica.
- **FIS-42** De lado: cada um fica com 80 % da sua v + 20 % da média, menos 0,4 no primeiro toque (0,05 enquanto continuam encostados).

## Largada
- **FIS-50** Contagem em COR-02. **Largada foguete**: apertar o acelerador pela primeira vez com a contagem entre 1,5 e 1 → impulso de 1,2 s e "LARGADA FOGUETE!". Quem aperta antes não ganha nada.
