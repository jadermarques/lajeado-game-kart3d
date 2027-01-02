# Lajeado Bit Kart 3D

Corrida de kart em 3D (Three.js) pelas ruas reais de Lajeado (RS), com as 23 pistas e regras próprias em cima das do [Lajeado Bit Kart](https://github.com/jadermarques/lajeado-game-kart) 0.30.0: sem objetos, três turbos por corrida e saúde do kart. Versão atual: **0.52.1** (30 dez 2026).

**Jogar no navegador:** https://jadermarques.github.io/lajeado-game-kart3d/

## Circuitos

1. **Centro** (`data.json`, 3 voltas)
2. **BR-386** (`data2.json`), fim de tarde
3. **Taquari** (`data3.json`), inverno com chuva
4. **Univates** (`data4.json`), sol ou chuva, com poças
5. **Ponte de Ferro** (`data5.json`)
6. **Jardim Botânico** (`data6.json`)
7. **Lajeado by Night** (`data7.json`), noturno
8. **GP Lajeado** (`data8.json`, 3 voltas), a tarde vira noite
9. **Hora do Rush** (`data9.json`), fim de tarde, com trânsito na ponte, na BR-386 e na Alberto Pasqualini
10. **Minuano** (`data11.json`, 2 voltas), larga com sol e termina em temporal
11. **Verão na Beira Rio** (`data12.json`, 2 voltas), dia de sol e calor; no código é a pista de `id: 12`
12. **Festa no Parque** (`data10.json`, 3 voltas), a noite cai, chegada dentro do Parque do Imigrante com roda gigante e fogos; no código é a pista de `id: 10`
13. **GP da BR-386** (`data13.json`, 2 voltas), só a rodovia, com arquibancadas e equipes no grid; no código é a pista de `id: 13`
14. **Lomba do Montanha** (`data14.json`, 2 voltas), amanhecer com neblina no vale, saltos de ladeira, paralelepípedo e chão batido
15. **Dois Caminhos** (`data15.json`, 2 voltas), manhã de sol; em dois pontos da volta a pista se divide: avenida longa e rápida ou atalho curto e estreito
16. **Rio Taquari** (`data16.json`, só largada e chegada, 4,6 km), dia de sol de verão; larga no Parque Ney Santos Arruda, desce para a areia na beira do rio, corre 2,1 km numa pista flutuante de madeira por baixo da ponte da BR-386 e chega na Rua da Amizade
17. **Da Lua ao Sol** (`data17.json`, só largada e chegada, 7,1 km), da madrugada de lua cheia ao amanhecer; larga na BR-386, passa pelo Parque Ney Santos Arruda, pela areia e pela pista flutuante do Taquari, volta pela Bento Rosa e chega em frente ao shopping
18. **Noite na Mata** (`data18.json`, 2 voltas de 4,3 km), noite escura com lua cheia, cerração e faróis; sai da Carlos Spohr Filho, pega o acesso à RS-130, entra na mata pela Rua Frederico Henrique Dellbrugge, passa pela Av. Henrique Stein Filho e sobe a Rua Arnoldo Uhry entre as árvores; trechos de chão batido e um animal que salta na frente do kart
19. **Cidade em Obras** (`data20.json`, 3 voltas de 2,7 km), dia claro; larga na Av. 7 de Setembro, segue pelas ruas Pedro Kolling, Irmão Emílio Conrado, Benjamin Constant e Carlos Jacob Kieling; a rua está em obras e o caminho muda a cada volta: três quadras fecham e reabrem com desvio de terra ou paralelepípedo, faixas interditadas trocam de lugar e aparecem rampas de aço
20. **Primavera Florida** (`data19.json`, 2 voltas de 3,8 km), manhã de outubro nas ruas com nome de árvore ao lado do Jardim Botânico: Av. dos Ipês, Benjamin Constant, João Sebastiany, das Cerejeiras, Paulo José Schlabitz, das Laranjeiras, João Alberto Schmidt, João Weiler Klein e dos Cinamomos; árvores floridas por rua e pétalas no asfalto e no ar
21. **Parque do Engenho** (`data21.json`, 5 voltas de 1,0 km), só por dentro do Parque Municipal Schlabitz: em volta do lago, pela mata do Arroio do Engenho, pela trilha da encosta e pelo acesso calçado até a roda d'água do antigo moinho, com patos, garças, pássaros e som de água.
22. **Parque dos Dick** (`data22.json`, 3 voltas de 2,2 km), o parque do centro misturado com as ruas em volta: Santos Filho na frente do letreiro de Lajeado, margem do lago, trilha da mata, João Abott, Pinheiro Machado, Benjamin Constant, rótula, pista de corrida, concha acústica e a volta no ginásio, com o parque cheio de gente passeando.
23. **Lajeado do Alto** (`data23.json`, 1 volta de 6,9 km), pista aérea: um viaduto de aço com piso de vidro, de 17 a 86 m do chão, sobre a Praça da Matriz, o Rio Taquari, o Parque dos Dick, a Av. Senador Alberto Pasqualini, o trevo da BR-386, entre as duas torres do norte e os prédios do centro, com a cidade real embaixo, cinco rampas de salto, balões, pássaros e um avião.

Tem corrida avulsa, campeonato e online. As teclas e os modos de tela são os do Kart: F tela cheia, C controles, Q qualidade, T recordes, O online. L liga e desliga a lente de velocidade. V troca a câmera durante a corrida. Na qualidade automática, o jogo baixa sozinho a nitidez e depois a qualidade (ALTA, NORMAL, LEVE) quando o computador não acompanha, e sobe a nitidez de volta quando sobra folga; para voltar à ALTA, troque a qualidade com Q ou nas Opções.

## Especificação

A pasta `especificacao/` descreve o jogo inteiro (versão 0.33.0) em texto, sem o código, para outra IA refazer ou alterar o mesmo jogo. Comece por `especificacao/LEIA-ME.md`. Ela não vai para o site.

## Como rodar

O jogo precisa de um servidor web. Nesta pasta: `python3 -m http.server 8000` e abra http://localhost:8000.

## Pastas

| Caminho | O que é |
|---|---|
| `index.html` | Página do jogo. |
| `contador.js`, `acessos.html` | Contador de visitas por dia (serviço gratuito Abacus) e a página que mostra os números. |
| `jogo.js` | Regras, menus e placar. **Gerado** por `scripts/monta.js` a partir de `base/game.js`; não editar direto. |
| `mundo.js` | Câmera, luz, clima, karts, trânsito, itens e pódio. A versão fica em `VERSAO3D`. |
| `pista.js` | Ruas, calçadas, relevo, pontes, fachadas e shopping. |
| `menu.js`, `menu/` | Abertura em vídeo, tela inicial de cartazes, "Preparar corrida", Garagem e Opções: camada por cima do jogo, ligada a ele por `scripts/menu.js`. |
| `alivio.js` | O que a placa de vídeo não precisa receber: versões simples dos karts, malhas grandes em pedaços e corte do que a neblina já cobriu. |
| `medidor.js` | Medidor de desempenho, só com `?medir` no endereço: quadros por segundo, triângulos, chamadas e memória. Um toque copia o resumo. |
| `telas.js` | Telas de campeonato, online, ranking, recordes, escolha do piloto e "montando a pista", no estilo do menu novo. Só desenha: lê o estado do jogo (`TAPI`, em `scripts/telas.js`, onde ficam as teclas). Conferir com `node scripts/testa-telas.js` |
| `karts.js` | Karts e pilotos em 3D (corrida, pódio e retratos do menu) e a lataria amassada pela saúde (`amassa`). |
| `agua.js` | Pista molhada, reflexos e pingos (usado por `pista.js` e pelas poças de `mundo.js`). As poças e respingos do motor ficam em `scripts/chuva.js`. |
| `scripts/nivela.js` | Cruzamentos da pista com ela mesma na mesma altura e piso plano no shopping. Mudou aqui: rodar `monta.js`. |
| `scripts/movimento.js` | Trânsito da BR-386 e da RS-130 e pedestres da noite: espaço entre veículos, rampas e altura do chão. |
| `scripts/pilotos.js`, `scripts/turbo.js`, `scripts/saude.js`, `scripts/som.js`, `scripts/placar.js` | O que muda nas regras do Kart: pilotos e retirada dos objetos; turbos, placa de curva e posição; saúde do kart, erros dos rivais e visor; som da derrapagem e da avaria. `placar.js` acerta tempos, resultado, recordes e campeonato salvo. Mudou aqui: rodar `monta.js`. |
| `scripts/reparo.js`, `reparo.js` | Faixa de reparo: `repPronto` acha o lugar em cada pista (`REP`), `repPasso` devolve a saúde e segura o kart, `repD` leva os rivais avariados até ela; `reparo.js`, na raiz, desenha a pintura e a placa. Mudou a regra: rodar `monta.js`. |
| `scripts/circuito9.py`, `scripts/circuito9.js`, `scripts/musica9.js` | Pista 9, Hora do Rush: traçado (a pista 3 sem o quarteirão da Praça da Matriz), ficha da pista e trilha. Mudou: rodar `circuito9.py`, `monta.js` e `gera.js 9`. |
| `scripts/transito.js` | Trânsito dentro da corrida (pista 9): veículos que andam, trocam de faixa e batem no kart; desvio dos rivais; carro que corre junto. O desenho fica em `mundo.js` (`window.LBTRF`). Mudou aqui: rodar `monta.js`. |
| `scripts/circuito14.py`, `scripts/circuito14.js`, `scripts/musica14.js` | Pista 14, Lomba do Montanha: traçado no morro do bairro Montanha (ruas, prédios e relevo dos mapas abertos; a ligação de 70 m entre a Albino Korndörfer e a Alcídio Bruinsma e as lombas dos saltos são inventadas), ficha da pista e trilha. Mudou: rodar `circuito14.py <pasta>`, `monta.js`, `coleta.js <pasta> 14`, `horizontes.py <pasta> 14`, `ruas.py <pasta> 14` e `gera.js 14`. |
| `scripts/ladeira.js` | Saltos de ladeira (lombas de `CIR.salto`: no ar o kart não vira, pouso alinhado dá impulso, pouso torto tira velocidade e saúde) e a tecla V, que troca a câmera em qualquer pista (normal, baixa, capacete). A câmera é aplicada em `mundo.js` (`R3D.camv`, `R3D.vooK`). Mudou aqui: rodar `monta.js`. |
| `neblina.js` | Pista 14: luz do amanhecer, neblina por altura (`CIR.nebl` = cota em que é fechada e cota em que acaba) e o mar de neblina visto do alto. |
| `scripts/circuito15.py`, `scripts/circuito15.js`, `scripts/musica15.js` | Pista 15, Dois Caminhos: traçado (Castelo Branco, Benjamin Constant, 7 de Setembro e Carlos Spohr Filho; atalhos pelo bairro), ficha da pista e trilha. São inventados: piso dos atalhos, sinalização, largura da Castelo Branco e a falta do canteiro central. Mudou: rodar `circuito15.py <pasta>`, `monta.js`, `horizontes.py <pasta> 15`, `ruas.py <pasta> 15`, `gera.js 15`, `fixas.js`, `fixas.js manter` e `testa-fachadas.js`. |
| `scripts/circuito16.py`, `scripts/circuito16.js`, `scripts/musica16.js`, `scripts/rio.js`, `rio.js` | Pista 16, Rio Taquari: traçado (Rua Osvaldo Aranha, beira do rio, Rua Bento Rosa, Rua da Amizade), ficha e trilha; `scripts/rio.js` é a física (areia que puxa de leve, pulinho e batida a cada emenda da madeira, som das tábuas) e `rio.js` o cenário (módulos que boiam, cavaletes, ponte com trânsito e público, parque com chafariz, lanchas, gente nas ruas). São reais o lugar do parque, da ponte e das ruas. São inventados: a pista flutuante, a faixa de areia e a trilha que sobe até a Bento Rosa, o desenho do chafariz e dos enfeites do parque, as lanchas e o público. |
| `scripts/circuito17.py`, `scripts/circuito17.js`, `scripts/musica17.js`, `scripts/luar.js`, `luar.js` | Pista 17, Da Lua ao Sol: traçado (BR-386, Osvaldo Aranha, beira do rio, Rua Bento Rosa, BR-386 até o shopping), ficha e trilha; `scripts/luar.js` é a hora do dia (`LUK`, de 0 a 1 pelo metro do jogador, tabela `CIR.luar`) e a câmera que se vira para o sol na chegada; `luar.js` é o céu, a lua, o brilho na água e os barcos que navegam. São inventados: a pista flutuante, a areia, o retorno no fim da madeira, os barcos e o ritmo acelerado do amanhecer. Mudou: rodar `circuito17.py <pasta>`, `monta.js`, `coleta.js <pasta> 17`, `horizontes.py <pasta> 17`, `ruas.py <pasta> 17`, `gera.js 17`, `fixas.js`, `fixas.js manter` e `testa-fachadas.js`. |
| `scripts/circuito18.py`, `scripts/circuito18.js`, `scripts/musica18.js`, `scripts/susto.js`, `mata.js` | Pista 18, Noite na Mata: traçado (Carlos Spohr Filho, acesso à RS-130, Frederico Henrique Dellbrugge, Henrique Stein Filho, Arnoldo Uhry), ficha e trilha; `circuito18.py` lê a cobertura de árvores do mapa (`wc.npy`) e grava em `circuito18.json` os trechos de mata de cada lado; `scripts/susto.js` sorteia onde o animal salta (`CIR.susto`), faz o rugido e os sons da noite, sem mexer na física; `mata.js` (`CIR.breu`) é a luz da noite, a lua, o farol do kart, a cerração, a parede de árvores (`CIR.mata3`), os olhos na mata e o animal. São inventados: o chão batido, a mata mais fechada que a do mapa, o animal e o tamanho da lua. A pista divide 250 m da Arnoldo Uhry com a 12, que não é dona de fachada: `EXTRA` em `scripts/fixas.js` empresta as paredes dela. Mudou: rodar `circuito18.py <pasta>`, `monta.js`, `coleta.js <pasta> 18`, `horizontes.py <pasta> 18`, `ruas.py <pasta> 18`, `gera.js 18`, `fixas.js`, `fixas.js manter` e `testa-fachadas.js`. |
| `scripts/circuito19.py`, `scripts/circuito19.js`, `scripts/musica19.js`, `primavera.js` | Pista Primavera Florida (número 19 no código): traçado, ficha e trilha; `primavera.js` desenha as árvores floridas (`CIR.flora`: trecho, espécie e espaço entre elas), o tapete de pétalas, as pétalas no ar e as que os karts levantam, os canteiros, as borboletas e as nuvens, sem mexer na física |
| `scripts/circuito21.py`, `scripts/circuito21.js`, `scripts/musica21.js`, `scripts/engenho.js`, `engenho.js` | Pista Parque do Engenho (número 21): traçado, ficha e trilha; `engenho.js` na raiz desenha lago, arroio, roda d'água, pontes, mata e bichos (`CIR.parque`); `scripts/engenho.js` cuida do piso compactado e dos sons da água, dos pássaros e dos patos |
| `scripts/circuito22.py`, `scripts/circuito22.js`, `scripts/musica22.js`, `dick.js` | Pista Parque dos Dick (número 22): traçado, ficha e trilha; `dick.js` na raiz desenha o lago com ilha e chafariz, o letreiro de Lajeado com o coração, o ginásio, a concha acústica, as quadras, o skate, a pracinha, a mata e quem passeia no parque (`CIR.dick`, junto com `CIR.parque`, que continua cuidando do piso e dos sons). `limpaXY` na ficha da pista são as clareiras onde não entra árvore. Mudou o traçado: rodar `circuito22.py`, `monta.js`, `coleta.js`, `horizontes.py`, `ruas.py`, `gera.js 22` e as fachadas fixas |
| `scripts/circuito23.py`, `scripts/circuito23.js`, `scripts/musica23.js`, `aereo.js` | Pista Lajeado do Alto (número 23): traçado, altura do tabuleiro, ficha e trilha; `aereo.js` na raiz desenha a viga, o piso e o guarda-corpo de vidro, os mastros, as rampas de salto, os balões, os pássaros, o avião e os carros das ruas (`CIR.aereo`) |
| `scripts/circuito20.py`, `scripts/circuito20.js`, `scripts/musica20.js`, `scripts/obras.js`, `canteiro.js` | Pista Cidade em Obras (número 20 no código): traçado, ficha e trilha; `CIR.obras` diz, para cada volta, quais dos três desvios valem (`planos`) e onde ficam as faixas interditadas, a ilha e as rampas (`z`); `scripts/obras.js` monta as barreiras, a linha dos rivais e o salto da rampa de cada volta, e cada kart segue a obra da volta em que está; `canteiro.js` desenha barreiras, cones, placas, máquinas, valas, operários e guindastes e troca o canteiro 100 m depois que o jogador passa. Mudou o traçado: rodar `circuito20.py`, `monta.js`, `gera.js 20`, `fixas.js`, `limites.js` |
| `scripts/bento.py`, `horizonte/bento.json`, `bento.js` | Rua Bento Rosa depois da BR-386 (mata, casas simples, obras), por coordenada da cidade. `python3 scripts/bento.py DADOS` gera `horizonte/bento.json`; pista nova que passe ali usa `from bento import tira_casas, baixa` no gerador do traçado e `CIR.rural` no trecho |
| `scripts/desvio.js` | Pista que se divide e se junta (`D.dv`): a avenida e o atalho têm listas de amostras do mesmo tamanho e cada kart usa as do caminho em que está. `CIR.dvp` = chance de o rival pegar o atalho; `CIR.dvv` = velocidade no atalho em 50, 100 e 150cc. Mudou aqui: rodar `monta.js`. |
| `bifurca.js` | Pórtico AVENIDA e ATALHO, setas no asfalto e canto listrado da bifurcação. |
| `scripts/fisica.js` | Correções de física e de teclas: batida entre karts, muros, pontas das pistas abertas, pausa na contagem, teclas em telas de mais de 60 Hz. Mudou aqui: rodar `monta.js`. |
| `scripts/tela.js` | Telas e toque: pausa e saída pelo toque, botões de voltar, placar que desvia dos botões, recordes. Mudou aqui: rodar `monta.js`. |
| `scripts/lugares.js` | Lugar de cada elemento na tela de corrida, para nada ficar em cima de nada. Entra por último em `monta.js`. Elemento novo na tela: escolher um lugar livre pelo mapa no começo do arquivo, incluir a função em `G` de `scripts/testa-tela.js` e rodar `node scripts/testa-tela.js`. |
| `scripts/online.js`, `scripts/camera.js` | Consertos da sala online (terceiro recusado, entrada atrasada, resultado e revanche) e a câmera que não entra nos prédios. Mudou aqui: rodar `monta.js`. |
| `scripts/relogio.js` | CONTRA O RELÓGIO (corrida sozinho, fantasma da melhor volta, medalhas), desafio do dia, desafio por link (`?d=`), cartão do resultado e foto da corrida (tecla G). O fantasma é desenhado em `mundo.js` a partir de `KG.FANT`. Guarda em `lbk3-tt`. Mudou aqui: rodar `monta.js`. |
| `scripts/corrida.js` | Lente que abre com a velocidade e tremor (lidos em `mundo.js` por `R3D.lente`), rival da corrida e distâncias ao vivo, JOGAR AGORA e PRÓXIMA PISTA, dicas da primeira corrida. Guarda as escolhas em `lbk3-e1`. Mudou aqui: rodar `monta.js`. |
| `scripts/camponline.js` | Campeonato na sala online: o anfitrião guarda e soma os pontos e envia tudo pronto (mensagem `camp`); o convidado só mostra. Mudou aqui: rodar `monta.js` e `testa-camponline.js` (dois navegadores e um servidor de salas local, instruções no começo do arquivo). |
| `perfil.js`, `scripts/perfil.js` | Perfil do jogador no campeonato e no online: nome completo (só no aparelho), nome de usuário, avatar e kart. O primeiro é a tela e os dados; o segundo liga o perfil às regras (rodar `monta.js`). |
| `scripts/usuarios.js`, `.github/workflows/usuarios.yml` | Reserva de nome de usuário: o botão do jogo abre uma issue `usuario: nome`, a automação confere e grava em `usuarios.json`, no galho `usuarios`, que o jogo consulta. |
| `recordes.js`, `scripts/cidade.js` | Recordes da cidade: a página da Garagem, os melhores tempos de cada usuário neste aparelho (`lbk3-cid`) e a leitura da lista. `LBKREC.cidade(pista, cc)` devolve o recorde da cidade. |
| `scripts/recordes.js`, `scripts/limites.json`, `.github/workflows/recordes.yml` | O botão do jogo abre uma issue `recorde: nome`; a automação confere e grava em `recordes.json`, no galho `usuarios` (10 melhores por pista e cilindrada). Só a conta do GitHub que reservou o nome envia por ele. O dono tira alguém da lista com uma issue `apagar-recorde: nome`. Pista nova ou velocidade diferente: rodar `node scripts/limites.js`, senão os tempos dela são recusados. Conferir com `node scripts/testa-recordes.js`. |
| `malha.js`, `pessoas.js`, `natureza.js`, `veiculos.js`, `ceu.js` | Peças do cenário. |
| `modernos.js` | Carros, caminhões e ônibus atuais de todas as pistas, andando e estacionados. Modelo novo: acrescentar em `CARROS` ou `PESADOS` e em `TROCA`. |
| `pistas/cN/` | Fachadas pintadas por `scripts/gera.js`; o jogo carrega só as que estão perto. |
| `data*.json` | Traçado, prédios, relevo e locais de cada circuito. |
| `base/` | Cópia do Kart 0.30.0 (`game.js`, `index.html`), de onde saem as regras. |
| `scripts/detalhe.js`, `scripts/revisao.js` | Vitrines e letreiros; correções pelas fotos de rua do Google. |
| `scripts/centro.js` | Os outros prédios, muros e árvores do circuito 1. Fachadas pelas fotos do Mapillary (santamariense, 21/02/2024; sulriograndense, 25/04 e 04/06/2023; CC BY-SA 4.0); Saldanha e parte da Alberto Torres pela descrição, sem foto aberta. As fotos não entram no jogo. Mudou aqui: rodar `monta.js` e `gera.js 1`. |
| `scripts/relevo.js` | Altura da rua do circuito 1 a cada 10 m, do Copernicus DEM GLO-30 (margem de uns 2 m). Mudou aqui: rodar `monta.js`. |
| `scripts/benjamin.js` | Largura da Benjamin (três pistas), recuo dos prédios e lugar das paradas. Mudou aqui: rodar `monta.js` e `gera.js 1`. |
| `horizonte.js`, `horizonte/relevo.json`, `horizonte/centro.json` | Horizonte do circuito 1. Dados de `scripts/horizonte.py`: Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Google Open Buildings 2.5D Temporal (CC BY 4.0) e Overture Maps / OpenStreetMap (ODbL). |
| `obra.js` | Peças de prédio em 3D montadas na hora (paredes com aberturas, placas, toldos, telhados, arcos) e a folha de texturas desenhada em tela. |
| `lojas.js` | Ficha lote a lote da Av. Senador Alberto Pasqualini, da Rua Júlio de Castilhos, da Av. Benjamin Constant (da Santos Filho até depois da Borges) e das outras ruas refeitas por foto (eixos em `EIXO`, entre elas João Abott e Lothar Felipe Christ): posição ao longo da rua, recuo, altura, cores e letreiros. `inv: 1` marca desenho inventado. A Galo Pneus fica de fora de propósito (segue a do jogo base). |
| `predios.js` | Prédios de destaque: Prefeitura, Casa de Cultura, Biblioteca, Igreja Matriz, Castelinho, Madre Bárbara, Havan e estátua, Benoit, Desco, Atacadão, Carmelito e Beto, Hospital Bruno Born (Júlio), Big da Júlio, Lili Presentes. |
| `br386.js` | BR-386, lado direito no sentido norte: passarela "Bem-vindos a Lajeado", viaduto da 17 de Dezembro, passarela da Fruki e os prédios da Apomedil até a saída 347-A. `MARCOS386` são os lotes; `montaTravessias` faz as três travessias. |
| `marcos.js` | Coloca tudo no mapa em qualquer pista (coordenadas do mundo), esconde as paredes antigas no mesmo lugar, faz o viaduto da BR-386 com trânsito, e a Praça da Matriz. |
| `lyall.js` | Edifício Lyall: em cada ponto da pista acha o vão entre os prédios por onde a torre aparece e quanto ela precisa crescer. |
| `hospital.js` | Pessoas de roupa branca abanando panos brancos nas janelas do Hospital Bruno Born, em toda pista que passa na frente dele. |
| `scripts/fixas.js`, `pistas/fixas/` | **Fachadas fixas: cada endereço tem um desenho só, em todas as pistas.** O dono de um endereço é a primeira pista (1 a 7) que passa na frente dele; as outras escondem o prédio próprio e mostram o do dono, com a pintura de `pistas/cN/` do dono (`carregaFixas` e `planeja` em `marcos.js`). Para mudar um prédio, mude na pista dona. Mudou fachada, traçado ou pista nova: `gera.js N`, depois `node scripts/fixas.js && node scripts/fixas.js manter`. |
| `scripts/testa-fachadas.js` | Compara cada parede na beira da rua entre todas as pistas e termina com erro se alguma mudar de desenho, fora os casos conhecidos em que o asfalto de uma pista ocupa o lote. |
| `scripts/testa-corrida.js`, `scripts/corridas.json` | Corrida gravada: o computador corre todas as pistas em 50, 100 e 150cc com o sorteio fixo, e tempos, chegada e saúde têm de sair iguais aos gravados. Mudou a pista ou a física de propósito: `node scripts/testa-corrida.js grava 1,20`. |
| `scripts/testa-peso.js` | Teto de triângulos e de chamadas de desenho por pista, na LEVE e na ALTA. Pista nova que passar precisa ser aliviada. |
| `galo.js` | Galo Pneus modelada pela foto da loja, no mesmo lugar em todas as pistas que passam na frente. |
| `ruas.js`, `horizonte/ruas.json` | Ruas fora do trajeto no circuito 1. Dados de `scripts/ruas.py`: ruas e prédios do Overture Maps / OpenStreetMap (ODbL); a posição de postes, árvores, muros e placas é inventada. |
| `horizonte/relevoN.json`, `horizonte/cidadeN.json`, `horizonte/ruasN.json` | Horizonte e ruas fora do trajeto dos circuitos 2 a 7. Dados de `scripts/horizontes.py` (rodar antes) e `scripts/ruas.py <pasta> N`, com as mesmas fontes do circuito 1. Árvores perto da pista, postes, muros e placas em posição inventada. |
| `scripts/relevos.js`, `scripts/alturas.js` | Relevo das pistas 2 a 7 (Copernicus DEM GLO-30, por `scripts/relevos.py`) e altura dos prédios (Google Open Buildings 2.5D Temporal, CC BY 4.0, por `scripts/alturas.py`). `scripts/coleta.js` lê a pista do jogo para esses scripts. Mudou aqui: rodar `monta.js` e `gera.js 2 3 4 5 6 7`. |
| `scripts/quadra.js` | Benjamin entre a rua do hospital e a Alberto Torres (circuito 1), refeita pelas fotos 360 do Mapillary (santamariense, 21/02/2024, CC BY-SA 4.0). As fotos não entram no jogo. Mudou aqui: rodar `monta.js` e `gera.js 1`. |
| `scripts/circuito11.py`, `scripts/circuito11.js`, `scripts/musica11.js` | Pista 11, Minuano: traçado, cenário e trilha. O campo `id` da pista dá o nome das pastas (`pistas/c11`) e `hz` diz de que pista vêm o horizonte e as ruas; a ordem na lista do jogo pode mudar. Mudou aqui: rodar `monta.js` e `gera.js 11`. |
| `scripts/circuito10.py`, `scripts/circuito10.js`, `scripts/musica10.js`, `festa.js` | Pista 10, Festa no Parque: traçado (ruas e prédios do Overture em `scripts/c10/`), ficha, trilha e a festa (roda gigante, palco, barracas, cordões de luz, portal, fogos com clarão e som). `rz` diz de qual arquivo `horizonte/ruasN.json` vêm as ruas em volta. Prédio que já existe em outra pista herda dela altura, estilo e nome. |
| `scripts/fogos.js` | Som dos fogos da pista 10: estouros, estalinhos e assobios sintetizados. |
| `scripts/tempestade.js`, `temporal.js` | Clima da pista 11. O primeiro tem as regras (fases do tempo pelo avanço do líder, vento, poças que crescem, baixadas alagadas, aquaplanagem, trovões e som); o segundo desenha (luz, raios, árvores ao vento, folhas, lâmina d'água). Vale para pistas com `temp:1`. |
| `abrigo.js` | Onde o público se protege da chuva, os toldos e a corrida até lá. As roupas de frio e o guarda-chuva ficam em `pessoas.js`. |
| `three.module.min.js` | Three.js 0.188.0 só com as peças usadas (`scripts/three.js` refaz). |
| `imagens/` | Capturas de cada versão. |
| `HISTORICO.md` | Histórico de versões. |

## Trazer uma mudança do Kart

Copie `game.js` e os `data*.json` do repositório do Kart (`game.js` vai em `base/`), rode `node scripts/monta.js` e depois `node scripts/gera.js` (1 a 2 minutos por pista). Precisa de `playwright`, `sharp` e `esbuild`. Sem WebGL, o jogo abre no desenho 2D do Kart.

## Numeração

MAIOR.MENOR.CORREÇÃO: circuito ou grande novidade sobe o MENOR; ajuste ou correção sobe a CORREÇÃO.

`scripts/moderno.js` desenha as paredes sem fachada própria com aspecto de prédio atual (pele de vidro, porcelanato, sacada de vidro, brise, madeira). Só entra na pintura: depois de mudar, rodar `node scripts/gera.js 1` a `7`.
