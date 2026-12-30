# 09b · Trânsito dentro da corrida (pista 9, Hora do Rush)

- **TRA-01** Trechos em `traf` da configuração: [s0, s1, tipo (0 avenida, 1 rodovia), faixas]. As faixas são frações da meia largura. Avenida de 40 a 760, faixas ±0,5; rodovia de 3150 a 3430 e de 4325 a 6765, faixas −0,6, 0 e 0,6. Todos andam no sentido da corrida.
- **TRA-02** Frota em `transito` de `constantes.json`: [modelo, comprimento, largura, velocidade mínima e máxima como fração da velocidade de referência do kart, peso no sorteio da rodovia, peso na avenida, 1 = usa qualquer faixa]. Peso 0 = não aparece (carreta não anda na avenida). As malhas novas são `moderno-*` de `veiculos.glb.gz`.
- **TRA-03** Montagem: começando 20 a 80 m depois do início do trecho, um veículo, depois um espaço de 28 a 70 m (avenida) ou 28 a 83 m (rodovia); em 25 a 30 % das vezes um vazio grande, de 90 a 300 m. Ninguém nasce perto da largada (90 m antes a 25 m depois) nem completando uma fila que feche todas as faixas.
- **TRA-04** Quem chega ao fim do trecho some aos poucos nos últimos 45 m e volta no começo depois de 0,5 a 12 s; a espera segue uma onda, sen(tempo de corrida/21), que alterna trechos cheios e vazios.
- **TRA-05** Seguem quem vai na frente na mesma faixa, veículo ou kart, a 6 + 1,1·v metros. Presos atrás de alguém mais lento, trocam de faixa (até 1,7 m/s de lado) se a outra estiver livre e se nenhum kart estiver chegando nela.
- **TRA-06** **Sempre sobra uma faixa livre.** A cada 0,5 s, se veículos lado a lado (até 48 m) ocupam todas as faixas, o de trás anda a 70 % por 4 a 6 s.
- **TRA-07** Avisos de 200 a 150 m antes do trecho: CAMINHÕES NA PISTA: DESVIE! e TRÂNSITO NA AVENIDA: DESVIE!
- **TRA-08** Ao ultrapassar um carro ou moto, em 30 % das vezes ele resolve correr junto por 8 a 15 s, a 86 a 96 % da velocidade de referência; só acontece com mais de 600 m de trecho pela frente e um por vez. Avisos UM CARRO QUER CORRER JUNTO! e UMA MOTO QUER CORRER JUNTO!, com buzina.
- **TRA-09** Contra o relógio e online: semente fixa 90210, todos a 45 % da velocidade de referência e sem troca de faixa, para o trânsito ser igual para todos. Não há trânsito na qualificação.

## Batidas
- **TRA-20** Caixa do veículo com 0,70 m de folga no comprimento e 0,62 m na largura; só vale com menos de 2,2 m de diferença de altura. O kart sai pelo lado mais perto que não caia no muro. Com `into` = velocidade relativa contra o veículo:
  - Na traseira dele, into > 1: dano "muro" com 0,8·into; v do kart no máximo 90 % da do veículo; o veículo ganha até 2,5 m/s.
  - Kart atingido por trás: é empurrado até a velocidade do veículo (12 m/s²).
  - De lado, into > 0,5: dano com 1,6·into + 0,06·diferença de velocidade; o kart perde o menor entre 12 % e 1,2 + 0,6·into; o rumo se alinha (movimento 45 %, nariz 25 %).
  - Buzina de duas notas, 415 e 494 Hz.
- **TRA-21** O rival olha os veículos até 20 + 2,2·(diferença de velocidade) m à frente. Escolhe a vaga mais perto (1,5 m além do lado de cada veículo, ou a própria linha). Sem vaga, acompanha a velocidade do veículo.

## Trânsito só de enfeite
- **TRA-30** No viaduto e na BR vistos de outras pistas (perto de x −55, y −1110) passam carros, ônibus e caminhões nos dois sentidos, a 22,5 e 17,5 m/s, até 900 m da câmera. Não têm colisão.
