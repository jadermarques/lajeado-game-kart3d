# 18 · O que é só de uma pista

Leia só a seção da pista em que for trabalhar. Lugares em `config.json` da pista; prédios e objetos em `cena.glb.gz` e `cenario.json.gz`.

## Pista 6 · barrancos e saibro
- **ESP-06** `bank` são barrancos de terra vermelha ao lado da pista, com até 4,6 m, que sobem e descem em 30 m. O saibro (`gravel`) tem poeira, aderência × 0,9 e correção × 0,5; na mata a luz é filtrada pelas copas.

## Pista 7 · noite
- **ESP-07** Passa por dentro do shopping (piso claro, forro, lojas dos dois lados, gente passeando). Fora: telões, letreiros acesos, lua cheia. Inclinação da câmera em CAM-06.

## Pista 8 · GP Lajeado
- **ESP-08** Portal enxaimel sobre a pista em S0 + 34 com "GP LAJEADO". Quatro painéis em `paineis` com cartões-postais: IGREJA MATRIZ, JARDIM BOTÂNICO, PONTE DE FERRO e PARQUE HISTÓRICO, com "LAJEADO · RS".
- **ESP-09** Fita de luz no canteiro, de 0,07 a 0,3 m de altura, em #ff3fb4, #35d6ff e #ffd84a, trocando a cada 8 m; opacidade = noite × (0,82 + 0,18·sen 5t).
- **ESP-10** Fogos sobre o Lyall por 16 s quando o líder abre a última volta e quando o jogador chega.

## Pista 9 · Hora do Rush
- Ver 09b-transito.

## Pista 10 · Minuano
- Ver CLI-30 a CLI-42 em 07-clima.

## Pista 11 · Verão na Beira Rio
- **ESP-11** Sol com raios, 34 nuvens de algodão, ondas de calor no asfalto longe (55 a 520 m), pipas de 6 cores sobre os campos, 4 barcos no Taquari, 3 bandos de 7 garças. Na praia (`praia`): guarda-sóis, cadeiras e caixas térmicas.

## Pista 12 · Festa no Parque
- **ESP-12** Arco na chegada em S0 + 42, "FESTA NO PARQUE"; portal em s 2270, "PARQUE DO IMIGRANTE". Cordões de lâmpadas a cada 13 m.
- **ESP-13** Roda-gigante de raio 22 m com 18 cabines acesas, girando 0,11 rad/s. Palco com telão ("LAJEADO", "FESTA NO PARQUE") e 4 canhões de luz. 14 barracas nos lugares de `festa.barracas` [s, lado].
- **ESP-14** Fogos: 6 s a cada volta aberta pelo líder (9 s na última), contínuos durante a última volta e 30 s grandes na chegada. Clareiam a cidade; o som chega atrasado pela distância.

## Pista 13 · GP da BR-386
- **ESP-15** Arquibancadas cobertas de 14 degraus: 0,85 m de fundo, 0,42 m de altura, a primeira a 1,55 m; um lugar a cada 0,62 m, 90 % cheias.
- **ESP-16** No grid, cada kart tem uma equipe de 3 pessoas com guarda-sol na cor dele. Ficam até a contagem chegar em 8,2 s, saem andando até 4,7 s e depois torcem atrás da mureta. A contagem dessa pista é de 11,5 s (COR-02).

## Pista 14 · Lomba do Montanha: saltos
- **SAL-01** Cristas em `salto`: s 2152, 2286, 2438 e 3012.
- **SAL-02** Decolar: cruzar a crista no chão com v > 13. hv = o menor entre 9,5 e 3 + 0,15·v; gravidade de 17 m/s² até pousar. No ar os comandos não valem, a derrapagem acaba e o kart segue no rumo em que estava: alinhe antes.
- **SAL-03** Pousar, com e = ângulo entre o movimento e a pista: e < 0,1 rad e na pista → impulso de 0,6 s, "POUSO PERFEITO!". e > 0,26 ou fora da pista → v × 0,84, dano "muro" com força 5 + 18e, "POUSO TORTO". No meio, nada.
- **SAL-04** Neblina: CLI-50.

## Pista 15 · Dois Caminhos: bifurcação
- **DES-01** Em dois lugares a pista se divide em avenida (larga e rápida) e atalho (curto, estreito, lento). `pista.json` traz o eixo da avenida e, em `desvios`, o de cada atalho, com o **mesmo número de amostras**: assim s e progresso valem igual nos dois.
- **DES-02** Quem escolhe é a posição do kart na boca: vale o caminho cujo meio está mais perto, com 0,3 m de preferência para o atual. Na boca não há parede entre os dois e a direção ajuda a alinhar (até 3,2 rad/s). Depois dela, cada kart só vê o próprio caminho: colisão, vácuo e parede são separados.
- **DES-03** Velocidade máxima no atalho × `dvv`: Waldemar Ely (paralelepípedo) 0,70, 0,72 e 0,74 por cilindrada; Riachuelo (chão batido) 0,47, 0,49 e 0,49. Esses números fazem os dois caminhos empatarem para quem corre bem.
- **DES-04** Rivais: em cada volta, 40 % de chance de pegar cada atalho (`dvp`).
- **DES-05** Sinalização: pórtico 4 m antes, painel de 11,4 × 1,9 m a 6,9 m de altura; esquerda verde #0f5c3a "AVENIDA", "N m · larga e rápida" e seta para cima; direita #8a2a12 "ATALHO", "N m · paralelepípedo" ou "chão batido" e seta virando. Setas brancas de 9 m no chão a 8 e 30 m. Quina listrada #f2c230 e preto.
- **DES-06** O minimapa mostra os dois caminhos.

## Pista nova
- **ESP-20** Uma pista nova precisa de: pasta em `dados/` com os cinco arquivos; horizonte; foto para o menu; música; trecho em `circuitos/N.md`; fachadas `fixas` nos endereços já existentes; valores de teste; e passar em FAC-50 a FAC-54.
