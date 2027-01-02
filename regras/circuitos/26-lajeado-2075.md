# Circuito 26: Lajeado 2075

Complementa as [regras gerais](../REGRAS-GERAIS.md). Aqui fica só o que é desta pista.

## Ficha
- **Posição no menu:** 26 · **Número no código:** 26
- **Formato:** fechada, 1 volta · **Extensão:** 7,4 km (7.382 m)
- **Trajeto:** pista de vidro sobre a Lajeado de 2075, de 1,8 a 93 m acima do chão. Larga rente à Rua Bento Gonçalves, ao lado da Igreja Matriz e da praça, sobe entre as torres do centro, passa sobre a fábrica da Fruti, salta a BR-386, dá a volta no distrito das torres (prédio Lial e Torre Lajeado), desce pelo trevo e pela Galo Pneus, corre rente à Av. Senador Alberto Pasqualini, passa baixo sobre o lago do Parque dos Dick, segue a beira do Rio Taquari e volta pela Bento Gonçalves até a igreja.
- **Relevo:** cerca de 215 m de subida na volta; rampa mais forte de 12,5% (fora as rampas de salto)
- **Horário e clima:** tarde clara, sol de lado, nuvens de algodão
- **Piso:** vidro com travessas de aço e filetes de luz nas bordas; cerca de 1,2 km rente à rua (a menos de 4,2 m do chão)
- **Trânsito na corrida:** não; a cidade tem trânsito e pessoas só como cenário. Onde a pista fica rente à rua, a rua é calçadão: sem carro, poste, árvore ou pedestre no caminho do kart
- **Novidade da pista:** cidade do futuro (torres, carros voadores, drones, trem magnético, hologramas, show de drones), pista que desce até a rua, kart elétrico que flutua e trilha eletrônica com vozes próprias
- **Tempos no piloto automático:** 3min32 em 50cc, 2min43 em 100cc, 2min16 em 150cc
- **Versão em que entrou:** 0.63.0

## Pedido de Jader
2 jan 2027, 10h11 a 10h13: circuito novo com a ideia da pista aérea de vidro, mas sobre a Lajeado do futuro, de 2075, com drones e carros voadores. Análise das tecnologias de 2075 e de como seriam as pistas e as corridas. A pista desce em alguns pontos e fica rente à rua de asfalto (exemplo: Alberto Pasqualini). Muito mais prédios ao fundo, cidade bem moderna, lembrando Dubai e Abu Dhabi, sem perder a essência: a igreja fica, prédios como a Lial mais altos e modernos, a fábrica da Fruti mais moderna e ainda lá. Música bem moderna e realista. Kart elétrico, sem combustão, flutuando sobre a pista.

## Como ficou
- A cidade de baixo é a mesma da Lajeado do Alto (ruas, lotes, trânsito e pessoas de `cidade.js`), com outra pintura (`FUT` em `pinta.js`): asfalto escuro, faixas ciano, telhados verdes e solares, estacionamentos virados em praça.
- 336 torres novas em terrenos grandes que já existiam, em sete formas (`futuro.js`). Nenhuma a menos de 95 m da Igreja Matriz, nem sobre a praça, os parques, a Lial ou a Galo Pneus. Cerca de 200 prédios atuais ficaram mais altos.
- A Lial continua no lugar; em volta dela ficam torres irmãs com a mesma antena tricolor e a Torre Lajeado, de 640 m.
- A fábrica da Fruti está no mesmo terreno, com galpões brancos de faixa verde, telhado solar e silos.
- 300 carros voadores em corredores aéreos (110 no aparelho leve), 170 drones de entrega, 4 drones de câmera que seguem o jogador, trem magnético sobre o canteiro da BR-386 e show de 320 drones (2075, LAJEADO, GP) sobre o Parque dos Dick.
- Hologramas com o nome da prova, da avenida, do parque, do salto, do distrito, da Galo Pneus e da Fruti.
- Quatro rampas de salto (2.300, 3.740, 4.600 e 6.020 m) e o salto no vão sobre a BR-386 (1.558 a 1.622 m, 64 m sem pista).
- Nos trechos rentes à rua os prédios foram recuados para a pista caber, menos a igreja; o eixo passa 4 m a oeste dela.
- Fachada fixa de outra pista recua ou sai onde o tabuleiro passa abaixo do topo dela (pedido de Jader em 2 jan 2027, 13h26: o kart passava por dentro de um prédio). Corrigido na 0.63.2.
- Kart: rodas recolhidas, discos de luz embaixo, 0,3 m acima do piso, chama do turbo azul e som de motor elétrico (`CIR.flutua`). Vale só nesta pista.
- Trilha própria, 126 bpm, em si menor: acordes de serra empilhada que pulsam com o bumbo, subgrave, sala com reverberação e voz sintética.

## Código
- `circuitos/26-lajeado-2075/circuito.py` (traçado, altura, recuo dos prédios), `futuro.py` (torres, fábrica, trem e horizonte), `circuito.js`, `musica.js`.
- `futuro.js` (raiz), ligado por `CIR.futuro`; `flutuaKart` no mesmo arquivo, ligado por `CIR.flutua`.
- `circuitos/23-lajeado-do-alto/cidade.py` e `pinta.js` aceitam o número da pista como 3º argumento; `cidade.js` esconde quem estiver sobre a pista rente (`rente` em `horizonte/vida26.json`); `scripts/mapas/ruas.py` tira poste, placa e árvore dali.
- Ordem para gerar de novo: `circuito.py`, `futuro.py torres`, `monta.js`, `coleta.js 26`, `horizontes.py 26`, `futuro.py horizonte` (uma vez só), `ruas.py 26`, `gera.js 26`, `cidade.py <dados> <rascunho> 26`, `pinta.js <rascunho>/pinta.json "" 26`, `fixas.js` e `fixas.js manter`.

## Inventado ou não conferido
- INVENTADO: tudo o que é de 2075 (torres, Torre Lajeado, trem magnético, corredores aéreos, carros voadores, drones, hologramas, fábrica nova, telhados verdes e solares, calçadão nos trechos rentes), além do que já era inventado na Lajeado do Alto (veículos, pessoas, nuvens, rampas, divisão dos lotes, pintura das ruas).
- Reais: o traçado das ruas, os endereços, a Igreja Matriz, a praça, o rio, o lugar da Lial, da fábrica e da Galo Pneus.
- Som e música conferidos só por medição de volume, não ouvidos; não houve teste em aparelho real nem em sala online.
