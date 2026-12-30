# 01 · Visão geral, vocabulário e pilotos

## O que é o jogo
- **GER-01** Lajeado Bit Kart 3D é um jogo de corrida de kart em 3D, visto por trás, pelas ruas reais de Lajeado (RS, Brasil). Roda no navegador, com WebGL, sem servidor próprio e sem instalação.
- **GER-02** Versão descrita: **0.33.0** (regras vindas do Kart 2D 0.30.0). O número segue MAIOR.MENOR.CORREÇÃO: pista ou novidade grande sobe o MENOR; ajuste sobe a CORREÇÃO. Aparece no canto da tela inicial: "versão 0.33.0".
- **GER-03** Todo texto é em português do Brasil. Fontes: "Russo One" nos títulos do menu, "Barlow Condensed" no menu e nos avisos da corrida, "Press Start 2P" nas telas antigas e em parte do painel. Todas são livres (OFL). Sem a fonte em 2,5 s, o jogo abre com a reserva do sistema.
- **GER-04** São 8 karts: o jogador e 7 rivais do computador (ou 1 amigo e 6 rivais, no online).
- **GER-05** Quinze pistas, nesta ordem no menu. A pasta de dados segue o número da ordem.

| Nº | Nome | Volta | Voltas | Marca |
|---|---|---|---|---|
| 1 | CIRCUITO DO CENTRO | 1.490 m | 3 | dia claro, prédios do centro, lombada, paralelepípedo |
| 2 | CIRCUITO BR-386 | 8.196 m | 1 | rodovia, duas pontes, a tarde vira noite |
| 3 | CIRCUITO DO TAQUARI | 7.776 m | 1 | inverno, chuva e poças em 85% das corridas |
| 4 | CIRCUITO DA UNIVATES | 7.212 m | 1 | sobe e desce, sol ou chuva (70%) |
| 5 | CIRCUITO DA PONTE DE FERRO | 7.590 m | aberta | paralelepípedo, viaduto, ponte de ferro com piso de madeira |
| 6 | CIRCUITO DO JARDIM BOTÂNICO | 8.626 m | aberta | cidade, barrancos de terra, trilha de saibro na mata |
| 7 | LAJEADO BY NIGHT | 8.384 m | aberta | noite de lua cheia, passagem por dentro do shopping |
| 8 | GP LAJEADO | 3.934 m | 3 | pórtico, painéis, fita de luz, fogos sobre a Lyall |
| 9 | HORA DO RUSH | 7.380 m | 1 | carros, motos, ônibus e caminhões na pista |
| 10 | MINUANO | 4.766 m | 2 | do sol ao temporal, vento, aquaplanagem |
| 11 | VERÃO NA BEIRA RIO | 5.534 m | 2 | sol forte, rio com barcos, pandorgas |
| 12 | FESTA NO PARQUE | 2.654 m | 3 | a noite cai, roda gigante, palco e fogos |
| 13 | GP DA BR-386 | 4.802 m | 2 | arquibancadas cheias, equipes no grid |
| 14 | LOMBA DO MONTANHA | 3.184 m | 2 | saltos de ladeira, neblina no alto |
| 15 | DOIS CAMINHOS | 3.786 m | 2 | a pista se divide em avenida e atalho, duas vezes |

  "Aberta" = só largada e chegada, em lugares diferentes.
- **GER-06** Jeitos de jogar: CORRIDA, CONTRA O RELÓGIO, DESAFIO DO DIA, CAMPEONATO (as 15 pistas em ordem) e ONLINE (2 pessoas por sala).
- **GER-07** Três cilindradas, que também são a dificuldade: 50cc FÁCIL, 100cc MÉDIO (a inicial), 150cc DIFÍCIL.

## Sensação que o jogo deve dar
- **GER-10** Direção fácil de aprender e com técnica: quem freia antes, abre a curva e passa por dentro anda mais rápido. Derrapar segurando o pulo carrega um empurrão.
- **GER-11** Os rivais ficam perto do jogador (elástico fraco), usam turbo, batem e erram.
- **GER-12** A cidade tem de ser reconhecível: cada endereço tem a mesma fachada em todas as pistas, na posição e na altura do mapa real. Não troque nem "melhore" um prédio conhecido.
- **GER-13** Humor local e leve, nos pilotos e nos textos.
- **GER-14** Não existem itens nem caixas de item (existiam no 2D). No lugar há **3 turbos** por corrida e a **saúde** do kart.

## Vocabulário
| Termo | Significado |
|---|---|
| s | distância em metros ao longo do eixo da pista, de 0 até L |
| d | distância lateral ao eixo, em metros; **positiva para a direita** de quem corre |
| L | comprimento do eixo; LF = comprimento da corrida em uma volta (menor que L nas pistas abertas) |
| amostra | ponto do eixo a cada 2 m; a amostra i fica em s = 2·i |
| S0 | s da linha de largada |
| prog | progresso do kart em metros desde a largada; começa negativo no grid |
| cilindrada | 0 = 50cc, 1 = 100cc, 2 = 150cc nas tabelas |
| V0 | velocidade máxima base do kart (FIS-01) |
| saúde (sd) | 1 = kart inteiro, 0 = destruído. Dano = 1 − sd |
| molhado | 0 a 1: quanto a pista está molhada no ponto |
| suave(a, b, x) | 0 antes de a, 1 depois de b; no meio, t²(3 − 2t) com t = (x − a)/(b − a) |

- **GER-20** Mundo: metros, segundos, radianos. x cresce para o leste, y para o **sul**; altura para cima. Ângulo 0 aponta para o leste e cresce no sentido horário visto de cima. Na biblioteca 3D: X = x, Y = altura, Z = y; giro em Y = −ângulo.

## Pilotos
- **PIL-01** São 8, sempre nesta ordem. O piloto só muda a aparência de quem joga. Entre os rivais, cada um tem uma habilidade fixa. Dados em `dados/pilotos.json`.

| Nº | Nome | Descrição na tela | Kart | Camisa | Habilidade |
|---|---|---|---|---|---|
| 0 | DOM CAPIVARA | Dono de meia beira do rio | #2a8a55 | #23252d | 0,94 |
| 1 | ASTOR COSTELÃO | Doze horas de fogo de chão | #d8302a | #efe9dc | 0,96 |
| 2 | DONA CUCA | Nunca chega de mãos vazias | #f0c419 | #c2453a | 0,98 |
| 3 | NINA NEBLINA | Surge quando a cerração abre | #2c78d8 | #7a4a2a | 1,00 |
| 4 | LADY GARÇA | Elegante até na curva fechada | #17b3ab | #e86f86 | 0,95 |
| 5 | TITO CHIMARRÃO | Só larga depois do último mate | #e6eaea | #2f6b3a | 0,97 |
| 6 | MAX VINIL | Corre no ritmo dos anos 70 | #9450d8 | #f08a1e | 0,99 |
| 7 | WILSON WI-FI | Cai sempre na curva | #8a93a3 | #2f6fd0 | 0,94 |

- **PIL-02** Os corpos e karts prontos estão em `modelos/` (ver `06-karts-pessoas-objetos.md`). Use os modelos; não redesenhe os personagens pela descrição.
- **PIL-03** Quem tem perfil (PER-01) aparece no lugar do piloto escolhido, com o avatar e o nome de usuário, no mesmo kart.
