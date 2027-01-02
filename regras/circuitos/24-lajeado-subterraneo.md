# Circuito 24: Lajeado Subterrâneo

Complementa as [regras gerais](../REGRAS-GERAIS.md). Aqui fica só o que é desta pista.

## Ficha
- **Posição no menu:** 24 · **Número no código:** 24
- **Formato:** fechada, 4 voltas · **Extensão:** 1,6 km por volta (1.560 m)
- **Trajeto:** larga na Av. Benjamin Constant, logo depois da Rua Alberto Torres, para o norte. Desce pela vala da obra e entra no túnel 1 (galeria em obras), que passa por baixo da avenida e da esquina e sai na Rua Pinheiro Machado. Vira na Rua Bento Gonçalves para o sul, desce para o túnel 2 (adutora de aço, com água no piso) por baixo da própria Bento, sobe de volta à rua, vira na Rua Cel. Francisco Oscar Karnal e desce para o túnel 3 (galeria de serviço), que passa por baixo da Karnal e da esquina e devolve a pista à Benjamin, antes da largada.
- **Relevo:** o chão é o real do centro; a pista fica até 7 m abaixo dele. Três descidas e três subidas de 100 m por volta, rampa de até 13%.
- **Horário e clima:** tarde clara; dentro dos túneis, luz de luminárias no teto e o clarão das bocas
- **Piso:** asfalto; 188 m com lâmina de água (túnel 2)
- **Trânsito na corrida:** não
- **Novidade da pista:** alterna rua e subterrâneo. Pista abaixo do chão (valas, bocas e tubos fechados), água dentro do tubo, salto em cada saída de túnel
- **Tempos no piloto automático:** 3min08 em 50cc, 2min26 em 100cc, 2min10 em 150cc
- **Versão em que entrou:** 0.61.0

## O que Jader pediu
- 1 jan 2027, 22h58: uma pista que explore um túnel subterrâneo. Descer no túnel, andar por baixo da terra, subir em alguns pontos e descer em outros, oscilando entre subir e descer, como se fossem tubulações subterrâneas, algumas com água, outras fechadas. Circuito rápido e não tão grande, explorando a jogabilidade de alternar entre estar no solo e no subterrâneo. Uma entrada em construção: entrar pela obra, descer num túnel e andar pelas tubulações. Jogabilidade boa.

## Como ficou
- 45% da volta é rebaixada: 586 m de tubo fechado e 372 m de vala aberta (as rampas), em três mergulhos.
- **Túnel 1, a obra da galeria** (176 m, concreto): cerca de tela laranja nas valas, placa de obra na boca, arcos amarelos de escoramento, ramais fechados com tábuas e faixa zebrada ou com grade, cabos provisórios. Em cima da boca, na avenida fechada: escavadeira cavando, grua, caminhão basculante, pilhas de manilhas, montes de terra, contêiner, cones, barreiras e sete operários que acenam e filmam.
- **Túnel 2, a adutora da Bento** (188 m, aço corrugado): 16 cm de água no piso, canos despejando dos dois lados, grades e tampas, tubulação azul e amarela na parede.
- **Túnel 3, os tubos da Karnal** (222 m, concreto): fileira de ramais fechados com tampa e volante vermelho, alguns com grade, tubos verde, amarelo e vermelho e bandeja de cabos.
- Nas saídas (394, 914 e 1.464 m) uma lomba de 0,7 m faz o kart sair do chão ao voltar para a rua (regras do salto: as da Lomba do Montanha).
- A água segura um pouco o kart (cerca de 2 m/s² na velocidade máxima), respinga e avisa "ÁGUA NA TUBULAÇÃO". Não há aquaplanagem: o túnel é reto.
- Dentro do tubo o sol e o céu escurecem conforme a câmera entra, a sombra do sol desliga e o motor ganha eco.
- Trilha própria: ré menor, 138 bpm, baixo corrido, pingos com eco e batida de cano na virada.

## Particularidades do código
- `CIR.tubo` liga a base de pista abaixo do chão: `tubo.js` (raiz, desenho e luz) e `scripts/motor/tubo.js` (altura, chão do cenário, água e eco). Serve a qualquer pista; as opções estão no começo de `tubo.js`. A altura vem de `alt` em `circuito.json` (decímetros a cada 4 m, negativa abaixo do chão); `RELEVOS.V24` é o chão de cima.
- `CIR.galeria` liga `galeria.js` (raiz), o cenário só desta pista.
- O chão pintado ganha um buraco em cima das valas (alfa zero e `alphaTest` no material do chão). Em cima dos trechos fechados a rua de cima continua lá.
- `pista.js`: prédios e muros usam a altura do chão de cima; os muros e calçadas do jogo não são desenhados nos trechos rebaixados.
- `marcas.json` nesta pasta: nome fictício de cada estabelecimento, pela chave do nome real.

## Inventado ou não conferido
- INVENTADO: os três túneis, as valas, as rampas, as lombas de salto, a obra, as placas ("Obra da Galeria", "Adutora da Bento", "Tubos da Karnal"), os ramais, os canos e a água. Não existe galeria, adutora nem obra assim debaixo dessas ruas.
- Do mapa: o traçado das ruas, os prédios (planta e altura) e o relevo. As ruas reais têm sentido único em parte do trajeto; a corrida não segue a mão de cada uma.
- Onde a pista é vala, a rua de cima fica interrompida, e a faixa de rua em cima do túnel 1 aparece mais estreita que a avenida real, com grama nos lados.
- Os 16 estabelecimentos do mapa têm nome fictício aprovado por Jader (2 jan 2027). O nome fica nos dados do prédio; nenhum deles tem letreiro desenhado na fachada, nem aqui nem nas outras pistas.
- Som e música não foram ouvidos; a pista não foi jogada em aparelho real nem em sala online.

## Ajustes pedidos depois de pronta
- 2 jan 2027, 00h38: usar as sugestões de nome da tabela. Feito na 0.61.1.
- 2 jan 2027, 00h41: a pista estava sem música. A trilha tocava, mas fraca e encoberta pelo eco do motor; reforçada na 0.61.1.

## Pendências
