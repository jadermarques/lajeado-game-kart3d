# Circuito 25: Fundo do Taquari

Complementa as [regras gerais](../REGRAS-GERAIS.md). Aqui fica só o que é desta pista.

## Ficha
- **Posição no menu:** 25 · **Número no código:** 25
- **Formato:** aberta (largada e chegada em pontos diferentes), 1 volta · **Extensão:** 7,9 km de corrida (8.112 m de pista)
- **Trajeto:** a pista não encosta em nenhuma rua: é um tubo de vidro deitado no leito do Rio Taquari. Segue o rio por 8,4 km do eixo dele, serpenteando até 46 m para cada lado e sempre a pelo menos 28 m da margem. Passa por baixo da ponte da BR-386 aos 3.376 m, entre os pilares.
- **Relevo:** o tubo muda de fundura o tempo todo. Quatro alturas: fundo (pista 11 m abaixo da água), sob a superfície (6,5 m abaixo), meio fora d'água (1,3 m abaixo, com a água dos dois lados na altura do ombro) e ao ar livre (2,6 m acima da água). Quatro mergulhos fundos e três trechos ao ar livre.
- **Horário e clima:** tarde de verão, sol alto, nuvens de algodão. Debaixo d'água a luz fica verde e os raios de sol descem pela água.
- **Piso:** asfalto dentro do tubo
- **Trânsito na corrida:** não; carros, caminhões e ônibus passam na ponte da BR-386, só como cenário
- **Novidade da pista:** correr dentro do rio vendo tudo do lado de fora pelo vidro; três saltos nos trechos ao ar livre (as regras do salto são as da Lomba do Montanha)
- **Tempos no piloto automático:** 4min55 em 50cc, 3min33 em 100cc, 2min58 em 150cc
- **Versão em que entrou:** a preencher na publicação

## O que Jader pediu
- 1 jan 2027, 23h00: uma pista subterrânea dentro do rio, por toda a extensão do rio, com uma tubulação transparente de onde se enxergue toda a parte externa do rio. Explorar esse recurso e essa jogabilidade durante todo o projeto.
- 1 jan 2027, 23h01: verificar ideias para pôr no trajeto, do tipo peixes, barcos passando, jet skis e iates (os iates têm de ficar visíveis), e explorar essa jogabilidade.

## Como ficou
- No fundo: leito de areia e lodo, pedras, troncos, plantas que balançam, três naufrágios, bolhas e cardumes de seis peixes do rio (dourado, pintado, jundiá, cascudo, lambari e piava). Os cardumes acompanham o kart dos dois lados do vidro e passam por cima do tubo. Os peixes têm 1,7 vez o tamanho real, para aparecerem atrás do vidro na água turva.
- Sob a superfície: vê-se a água por baixo, com os cascos dos barcos e os raios de sol.
- Meio fora d'água e ao ar livre: iates de dois e três conveses ancorados com gente a bordo, barcos de pesca, jet skis correndo ao lado do tubo com esteira de espuma, as margens com mata, a cidade e a Lyall no horizonte.
- Ponte da BR-386 no lugar real, com pilares até o leito (nenhum a menos de 14 m do tubo) e trânsito em cima.
- O tubo: vidro com arcos de aço a cada 12 m. Nos trechos fundos é fechado; nos trechos altos o vidro só sobe dos lados e o céu fica aberto.
- Saltos aos 2.250, 5.330 e 7.400 m, sempre em trecho ao ar livre.
- Tubo com 11,2 m de pista (mais largo que o primeiro rascunho, de 8,8 m, para caber a disputa lado a lado).
- Trilha própria: ré menor, 122 bpm.

## Particularidades do código
- `CIR.tubo` (base da pista 24, `tubo.js`): `alt` a cada 4 m e os trechos fechados com `mat: 'vidro'`. Os trechos meio fora d'água e ao ar livre são `{ aberto: 1, casca: 0 }`: a base só abre o buraco e o vidro é de `leito.js`.
- `CIR.leito` liga `leito.js` (raiz), que desenha o rio inteiro até as margens medidas (`mg`, a cada 8 m), o fundo, os bichos, os barcos, o vidro dos trechos altos e a ponte. `data25.json` vai sem `water`: a água do motor cobriria o tubo meio fora d'água.
- `mundo.js`: `leito.luz` troca neblina e luz quando a câmera está debaixo d'água; o capim da beira da pista não entra (`|| CIR.leito`). `limpaXY` tira as árvores de dentro do rio.
- O chão do motor (`RELEVOS.V25`) é plano, na cota da água; a pista fica em chão + `alt`.
- Gerar de novo: `python3 circuitos/25-fundo-do-taquari/circuito.py <dados>`, `node scripts/monta.js`, coleta 25, `horizontes.py 25`, `ruas.py 25`, `fixas.js`.

## Inventado ou não conferido
- INVENTADO: a pista inteira (não existe tubo no Rio Taquari), a fundura do rio (13 m em todo o trecho; não há batimetria), os naufrágios, as pedras, os iates, os jet skis, os barcos de pesca e os saltos.
- O contorno do rio e das margens é o do OpenStreetMap. A ponte da BR-386 usa os mesmos pontos da pista Rio Taquari; o número e o lugar dos pilares são aproximados.
- As espécies de peixe são do Rio Taquari, mas as cores e formas são simplificadas.
- Nenhum estabelecimento do mapa fica junto à pista, então não há nome novo para aprovar.
- Pedido de Jader atendido em parte: "toda a extensão do rio" virou o trecho de 8,4 km que passa por Lajeado (o rio tem 18,5 km no mapa do jogo). A ideia de subir na parede do tubo nas curvas não entrou.
- Som e música não foram ouvidos; a pista não foi jogada em aparelho real nem em sala online.
