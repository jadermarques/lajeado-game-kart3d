# Circuito 23: Lajeado do Alto

Complementa as [regras gerais](../REGRAS-GERAIS.md). Aqui fica só o que é desta pista.

## Ficha
- **Posição no menu:** 23 · **Número no código:** 23
- **Formato:** fechada, 1 volta · **Extensão:** 6,9 km (6.850 m)
- **Trajeto:** a pista não encosta em nenhuma rua: é um viaduto de aço e vidro, de 17 a 86 m acima do chão. Larga sobre a Praça da Matriz, desce para a beira do Rio Taquari e segue por cima da água, volta sobre o Parque dos Dick, acompanha a Av. Senador Alberto Pasqualini até o trevo da BR-386, sobe ao ponto mais alto numa curva entre as duas torres do norte, mergulha sobre a BR-386 e o Parque do Engenho e chega entre os prédios do centro.
- **Relevo:** sobe 171 m na volta; rampa mais forte de 12,5% (fora as cinco rampas de salto)
- **Horário e clima:** tarde clara, sol de lado, nuvens de algodão
- **Piso:** asfalto na largada e na chegada; no resto, piso de vidro com travessas de aço, por onde se vê a cidade embaixo do kart
- **Trânsito na corrida:** não; os carros andam nas ruas lá embaixo, só como cenário
- **Novidade da pista:** pista aérea com piso de vidro e cinco rampas de salto nas retas (as regras do salto são as da Lomba do Montanha)
- **Tempos no piloto automático:** 3min21 em 50cc, 2min21 em 100cc, 1min57 em 150cc
- **Versão em que entrou:** 0.59.0

## O que Jader pediu
- 1 jan 2027, 20h55: um circuito bem inovador, uma pista aérea, toda bem acima da cidade, com largada e chegada no alto. Correndo, ver a cidade lá embaixo como ela é (estrutura, ruas, prédios, praças), como de um avião, usando Google Maps, Google Earth e outros recursos. Não precisa ser muito alto: tem de dar para ver as ruas. Pensar na ideia, ver se é viável e o que fazer para ficar bem divertido.

## Como ficou
- A cidade embaixo é a do mapa: ruas, quadras, praças, rio e áreas verdes do OpenStreetMap; prédios com a planta do mapa e a altura do mapa ou do Open Buildings; relevo de satélite. Perto de outras pistas, cada endereço mostra a mesma fachada delas.
- Foto de satélite do Google não pode ser copiada para o jogo: serviu só de consulta. Por isso o chão é desenhado (ruas, calçadas, lotes, grama), não fotografado.
- Nesta pista os prédios são pintados nos quatro lados, porque de cima todos aparecem, e a nitidez da pintura vai pela altura do prédio.
- As duas torres do norte aparecem: a Lyall, do horizonte de todas as pistas, e a segunda torre da Av. Piraí (130 m), que nas outras pistas é retirada para não repetir a Lyall. A curva mais alta passa entre as duas.
- Guarda-corpo de vidro com corrimão dos dois lados, linha branca e rodapé azul na beira, mastros de apoio a cada 60 m.
- No céu: balões de ar quente, bandos de pássaros e um avião pequeno com a faixa "LAJEADO DO ALTO" em círculo sobre o centro. Nas ruas, carros andando.
- Saltos em 1.420, 2.560, 4.640, 4.950 e 5.500 m, sempre em reta longa, marcados com setas amarelas e faixa vermelha. Dois ficam no mergulho depois das torres.
- Trilha própria: lá maior, 128 bpm, arpejo que sobe e sopro de vento.

## Particularidades do código
- `CIR.aereo` liga `aereo.js` (raiz). A altura do tabuleiro vem de `alt` em `circuitos/23-lajeado-do-alto/circuito.json` (a cada 4 m), somada ao chão.
- `marcos.js`: a pista não ocupa lugar no chão (`folga`), a segunda torre fica, e o prédio daqui só sai quando o dono do endereço tem mesmo um prédio pintado ali.
- `pista.js`: os prédios debaixo do tabuleiro ficam na altura do chão. `scripts/fachadas/gera.js`: pinta os quatro lados. `scripts/mapas/ruas.py`: calçadas e lotes em todas as ruas a até 190 m do eixo.

## Inventado ou não conferido
- INVENTADO: a pista inteira (não existe viaduto nem passarela assim em Lajeado), os mastros, os balões, o avião, os pássaros, os carros das ruas e as rampas de salto.
- As alturas dos prédios sem dado no mapa são estimativas de satélite (Open Buildings). A segunda torre está com 130 m e 38 andares, conforme o Skyscraper Center; a fachada dela é genérica.
- Três estabelecimentos novos no mapa (uma loja, um posto e um restaurante) estão sem letreiro até Jader aprovar os nomes fictícios.
- O chão entre as ruas é grama e lote genérico; quintais, árvores e telhados de cada casa não são os reais.
- Som e música não foram ouvidos; a pista não foi jogada em aparelho real nem em sala online.
