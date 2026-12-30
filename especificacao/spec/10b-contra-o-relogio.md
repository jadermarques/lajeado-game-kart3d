# 10b · Contra o relógio, fantasma e desafios

- **TEM-01** O jogador corre sozinho, voltas livres, com os 3 turbos e a saúde normais. Vale a melhor volta. Chega-se por PREPARAR CORRIDA, no modo CONTRA O RELÓGIO.
- **TEM-02** Condições iguais para todos: sem chuva; Minuano parado em p 0,24; trânsito de semente fixa.
- **TEM-03** Medalhas sobre a volta de referência (IA sozinha, h = 0,97, IA-40): bronze até 1,16 × referência, prata até 1,07, ouro até 1,00. Uma para cada cilindrada. Cores #d98a4a, #d5dbe2 e #ffd23f. Sem medalha: #55527a.
- **TEM-04** Fantasma: durante a volta grave a cada 0,2 s posição, rumo e altura. O da melhor volta corre junto, transparente, sem bater em ninguém. No HUD, a diferença ao vivo para ele: verde se à frente, vermelho se atrás.
- **TEM-05** Guardado em `lbk3-tt`: melhor tempo, piloto e fantasma por pista e cilindrada, e os dias do desafio.

## Desafio do dia
- **TEM-10** Uma pista por dia, a 100cc, igual para todos: o número do dia no calendário percorre `desafioOrdem` de `constantes.json` (índices que começam em 0), em círculo. Mostra "N dias seguidos" quando a pessoa correu em dias em sequência.

## Desafiar um amigo
- **TEM-20** O jogo copia um endereço com `?d=1.pista.cilindrada.piloto.tempo.duração.nome.fantasma`: tempo em milésimos; nome em até 12 letras; fantasma com até 300 pontos de 3 bytes (diferenças de posição) em base64 próprio para endereço. Trate como dado de fora: confira números e corte o nome.
- **TEM-21** Quem abre vê "X DESAFIOU VOCÊ", a pista, a cilindrada e "VOLTA A BATER", e corre contra aquele fantasma. No fim, diz se bateu e oferece desafiar de volta.

## Telas
- **TEM-30** Lista das pistas com pista, melhor tempo e medalha das três cilindradas. Textos: "CONTRA O RELÓGIO"; "Sozinho na pista, contra o seu fantasma. Vale a melhor volta."; "DESAFIO DO DIA · data"; "N dias seguidos"; "AINDA NÃO CORREU"; "sem tempo"; "← → CILINDRADA: 100cc (as três medalhas são de 50, 100 e 150cc)"; "↑ ↓ ESCOLHE · ENTER CORRE · ESC VOLTA".
- **TEM-31** Resultado: tempo da volta, medalha, quanto falta para a próxima e as opções TENTAR DE NOVO, DESAFIAR UM AMIGO (COPIA O LINK), CARTÃO DO RESULTADO e SAIR.
- **TEM-32** Cartão: imagem quadrada de 1080 × 1080 com logotipo, pista, piloto, tempo e medalha, para guardar ou compartilhar.
