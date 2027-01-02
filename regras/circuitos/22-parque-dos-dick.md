# Circuito 22: Parque dos Dick

Complementa as [regras gerais](../REGRAS-GERAIS.md). Aqui fica só o que é desta pista.

## Ficha
- **Posição no menu:** 22 · **Número no código:** 22
- **Formato:** fechada, 3 voltas · **Extensão:** 2,2 km por volta (2.172 m)
- **Trajeto:** Rua Santos Filho (largada na frente do letreiro), margem leste do lago, trilha da mata com ponte sobre o Arroio Encantado, lado norte do estacionamento, Rua João Abott, Rua Pinheiro Machado, Av. Benjamin Constant (Hospital Bruno Born), Rua Santos Filho, rótula da João Abott pelo lado norte, gramado sul com a segunda ponte, reta norte da pista de corrida, concha acústica, Rua Norberto Domenico Schmatz, Rua Roberto Sthalschmidt (em volta do ginásio) e de novo a Santos Filho. Todas as ruas no sentido real do trânsito.
- **Relevo:** sobe 36 m por volta; o parque fica 20 m abaixo da Pinheiro Machado; rampa mais forte de 10,9%
- **Horário e clima:** fim de tarde dourado de domingo, sol baixo a oeste, nuvens de algodão
- **Piso:** paralelepípedo na Santos Filho, na Schmatz e na Sthalschmidt; brita na margem do lago, no estacionamento e no gramado sul; chão batido na mata; saibro vermelho na pista de corrida; tábuas nas duas pontes; asfalto na João Abott, na Pinheiro Machado e na Benjamin
- **Trânsito na corrida:** não
- **Novidade da pista:** o parque cheio de gente passeando (carrinhos de bebê, cachorros, corredores, crianças, gente sentada), sempre fora do piso
- **Tempos no piloto automático:** 3min35 em 50cc, 3min04 em 100cc, 2min50 em 150cc
- **Versão em que entrou:** 0.58.0

## O que Jader pediu
- 1 jan 2027, 20h43: um circuito na mesma ideia do Parque do Engenho, baseado no "Parque dos Diques" do centro: a placa de Lajeado com coração, o lago, as duas partes da rua, o ginásio perto. Analisar bem Street View, Maps e outros mapas. Achar um diferencial para não ficar parecido com o Engenho: mesclar com rua próxima ou volta na quadra do centro, e ter várias pessoas passeando no parque, crianças de carrinho, cachorros, pessoas sentadas.

## O que a pesquisa achou
- Nome oficial: Parque Professor Theobaldo Dick, inaugurado em 28 nov 2004, cerca de 16 hectares (178 mil m² no mapa). A Rua Santos Filho corta o parque em duas partes: ao norte o lago, a mata e o estacionamento; ao sul o ginásio, a concha acústica, a pista de corrida, as quadras e o skate.
- Letreiro "LAJEAD" em letras claras com um coração vermelho no lugar do O, no gramado da margem sul do lago, de frente para a Santos Filho.
- Lago com ilha; Arroio Encantado atravessa as duas partes. Ginásio Nelson Brancher de tijolo à vista com pilares claros. Concha acústica de 2008. Pista de corrida oval vermelha de 2009, duas quadras de vôlei de areia, campo de futebol de areia, campo gramado, pista de skate, quiosque.
- Santos Filho em paralelepípedo, com calçada de lajota vermelha; rótula na esquina com a João Abott.
- Fontes: OpenStreetMap e Overture Maps (ruas, sentido, lago, arroio, trilhas, prédios), fotos 360 do Mapillary (santamariense, 21 fev 2024, CC BY-SA 4.0), notícias locais, satélite e fotos do Google Maps (só consulta, nada copiado).

## Como ficou
- `parque` (piso e sons da pista 21) mais `dick` (cenário próprio em `dick.js`): as ruas desta pista têm poste, fio, calçada, zebra e plateia; o parque não.
- Quem passeia anda sem parar, em vai e vem, pelas trilhas do mapa que a corrida não usa e pelo arco sul da pista de corrida; um caminho só vale onde fica a mais de 2,2 m do piso da corrida, da água e dos prédios.
- `limpaXY`: clareiras sem árvore (skate, quadras, campo, pracinha, quiosque, letreiro, concha, ginásio, rótula, lago).
- Som de água perto do chafariz e das pontes, pássaros e patos como na pista 21.
- Trilha própria: xote em sol maior, 124 bpm, assobio, gaita e campainha de bicicleta.

## Inventado ou não conferido
- INVENTADO: a largura da pista dentro do parque, o pedaço da margem do lago entre as duas trilhas do mapa, a ligação de 90 m pelo gramado sul, as pontes largas, a pracinha e o lugar dela, o desenho do skate, do quiosque e da concha, o chafariz, a espécie e a posição das árvores, as pessoas e os bichos. A corrida entra e sai do parque por lugares onde carro não passa.
- Fachadas das ruas: as que outra pista já tem ficam iguais (fachada fixa); as demais são do modelo geral, não conferidas uma a uma pelas fotos.
- Nomes do mapa sem letreiro até Jader aprovar o nome fictício: Banco do Brasil, Casas Bahia, Edifício CDL, ampm; o trailer de lanches do parque também ficou de fora.
- Piso da Santos Filho a leste da rótula e das ruas Schmatz e Sthalschmidt: não conferido por foto.
- O relevo vem de satélite de 30 m, corrigido pela copa das árvores: dentro do parque é aproximado.
- Som e música não foram ouvidos em aparelho real; jogo online não testado nesta pista.
