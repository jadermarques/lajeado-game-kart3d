# Circuito 24: Lajeado Subterrâneo

Complementa as [regras gerais](../REGRAS-GERAIS.md). Aqui fica só o que é desta pista.

## Ficha
- **Posição no menu:** 24 · **Número no código:** 24
- **Formato:** fechada, 4 voltas · **Extensão:** 1,6 km por volta (1.570 m)
- **Trajeto:** larga na Av. Benjamin Constant, logo depois da Rua Alberto Torres, para o norte. Desce pelo buraco da obra e entra na tubulação 1 (concreto), que passa por baixo da avenida e da esquina e sai na Rua Pinheiro Machado. Vira na Rua Bento Gonçalves para o sul, desce pelo segundo buraco para a tubulação 2 (adutora de aço) por baixo da própria Bento, sobe de volta à rua, vira na Rua Cel. Francisco Oscar Karnal e volta à Benjamin pela esquina, na superfície.
- **Relevo:** o chão é o real do centro; a pista fica até 7 m abaixo dele. Duas descidas e duas subidas de 100 m por volta, rampa de até 13%.
- **Horário e clima:** tarde clara; dentro das tubulações, fio de lâmpadas provisórias, refletores e a luz do dia que entra pelas bocas e pelo vão aberto
- **Piso:** asfalto, com lama na beira dentro da obra e seis poças fixas
- **Trânsito na corrida:** não
- **Novidade da pista:** alterna rua e subterrâneo. A pista entra numa reforma de tubulação: buraco escorado, operários, goteiras, poças que aquaplanam e salto em cada saída
- **Tempos no piloto automático:** 3min05 em 50cc, 2min27 em 100cc, 2min11 em 150cc
- **Versão em que entrou:** 0.61.0

## O que Jader pediu
- 1 jan 2027, 22h58: uma pista que explore um túnel subterrâneo. Descer no túnel, andar por baixo da terra, subir em alguns pontos e descer em outros, oscilando entre subir e descer, como se fossem tubulações subterrâneas, algumas com água, outras fechadas. Circuito rápido e não tão grande, explorando a jogabilidade de alternar entre estar no solo e no subterrâneo. Uma entrada em construção: entrar pela obra, descer num túnel e andar pelas tubulações. Jogabilidade boa.

## Como ficou
- É uma **reforma temporária**, não um túnel (pedido de Jader). Nada de portal de concreto, placa com nome de túnel ou parede lisa nas descidas.
- **Avisos**, antes de cada descida, na calçada dos dois lados: "Obras a 60 metros", o losango de homens trabalhando, "Devagar, rua aberta", "Poças, desvie", cones e quatro homens com bandeira.
- **O buraco**: paredes de terra com pranchas de madeira entre perfis de aço, monte de terra e tela laranja na beira, escoras de um lado ao outro, lama na beira do asfalto. Mais à frente, chapas de aço sobre vigas cobrem a vala para a rua de cima, com frestas de luz.
- **Duas tubulações**: a 1 (concreto, com remendos que mostram a terra e a ferragem) e a 2 (aço corrugado). No meio de cada uma há um **vão de 12 m aberto para a rua** (s 204 a 216 e 742 a 754), com escada de mão; por ele entra a luz do dia e se vê a cidade.
- **Homens trabalhando**: 14 frentes de duas ou três pessoas atrás de barreiras, rente à parede e fora do asfalto, com refletor, ferramentas e material; um homem em cada andaime e um em cada escada.
- **Goteiras**: pingos do teto com o anel onde batem, e um fio contínuo em cima de cada poça, que a marca de longe.
- **Poças**: s 188, 237, 692, 724, 784 e 817. Em 50cc aparecem três, em 100cc cinco, em 150cc todas. Cada uma toma um lado (raio de 1,8 m) e deixa mais de 5 m livres no outro, com placa 16 m antes. Abaixo de 45% da velocidade máxima só espirra; acima disso o kart perde a direção por 0,8 a 1 s (medido). Nenhuma fica na curva.
- Em cima, na rua fechada: duas escavadeiras, grua, caminhão, pilhas de manilhas, montes de terra, contêiner e barreiras.
- Nas saídas (394 e 916 m) uma lomba de 0,7 m faz o kart sair do chão ao voltar para a rua (regras do salto: as da Lomba do Montanha).
- Dentro da tubulação o sol e o céu escurecem conforme a câmera entra, a sombra do sol desliga e o motor ganha um eco leve.
- Trilha própria: ré menor, 138 bpm, baixo corrido, pingos com eco e batida de cano na virada.

## Particularidades do código
- `CIR.tubo` liga a base de pista abaixo do chão: `tubo.js` (raiz, desenho e luz) e `scripts/motor/base.js`, `camera.js` e `movimento.js` (altura, chão do cenário, água e eco). Serve a qualquer pista; as opções estão no começo de `tubo.js`. A altura vem de `alt` em `circuito.json` (decímetros a cada 4 m, negativa abaixo do chão); `RELEVOS.V24` é o chão de cima.
- `CIR.galeria` liga `galeria.js` (raiz), o cenário só desta pista. Os trechos (`caixa`, `janela`, buraco e tubo) estão em `circuito.js`; `casca: 0` e `testa: 0` desligam o muro e a boca lisos da base, `lamp: 0` tira a luminária, e `junta: 1` trata trechos fechados vizinhos como um só.
- `CIR.pocas` liga `largada-da-corrida.js`, `fisica.js` e `rivais.js` (em `scripts/motor`): poças de lugar fixo `[s, d, raio, cilindrada mínima]`, sem chuva, com a mesma regra das poças do temporal; os rivais desviam para o lado livre. Serve a qualquer pista.
- `amb.buraco` (mundo.js e ruas.js) tira a calçada e o asfalto das transversais de cima da vala.
- O chão pintado ganha um buraco em cima das valas (alfa zero e `alphaTest` no material do chão). Em cima dos trechos fechados a rua de cima continua lá.
- `pista.js`: prédios e muros usam a altura do chão de cima; os muros e calçadas do jogo não são desenhados nos trechos rebaixados.
- `marcas.json` nesta pasta: nome fictício de cada estabelecimento, pela chave do nome real.

## Inventado ou não conferido
- INVENTADO: a reforma inteira: as duas tubulações, os buracos, as rampas, as lombas de salto, os avisos, os operários, as máquinas, as goteiras e as poças. Não existe essa obra nem essas tubulações debaixo dessas ruas.
- Do mapa: o traçado das ruas, os prédios (planta e altura) e o relevo. As ruas reais têm sentido único em parte do trajeto; a corrida não segue a mão de cada uma.
- Onde a pista é vala, a rua de cima fica interrompida, e a faixa de rua em cima da tubulação 1 aparece mais estreita que a avenida real, com grama nos lados.
- Os 16 estabelecimentos do mapa têm nome fictício aprovado por Jader (2 jan 2027). O nome fica nos dados do prédio; nenhum deles tem letreiro desenhado na fachada, nem aqui nem nas outras pistas.
- Som e música não foram ouvidos; a pista não foi jogada em aparelho real nem em sala online.

## Ajustes pedidos depois de pronta
- 2 jan 2027, 00h38: usar as sugestões de nome da tabela. Feito na 0.61.2.
- 2 jan 2027, 00h41: a pista estava sem música. A trilha tocava, mas fraca e encoberta pelo eco do motor; reforçada na 0.61.2.
- 2 jan 2027, 00h41: deixar só umas duas tubulações; homens trabalhando dentro, para parecer uma reforma e não um túnel; pingos na pista; poças com aquaplanagem, que dê para reduzir e desviar; avisos e homens sinalizando antes de entrar; em vez de túnel, um buraco em que se submerge no solo, sem descaracterizar a cidade: uma reforma temporária. Feito na 0.62.1. A lâmina de água da adutora e a galeria da Karnal, da versão 0.61.0, saíram.

## Pendências
