# Instruções gerais para criação e alteração de pistas

Considerar estas instruções sempre que Jader solicitar uma alteração no jogo (Kart 3D) ou for criar um novo circuito.

## Como usar

- Este arquivo vale para **todas** as pistas. O que é de uma pista só fica na ficha dela, em `regras/circuitos/`, que complementa este arquivo.
- Ordem de quem manda: o pedido que Jader fizer na conversa, depois a ficha do circuito, depois este arquivo.
- Jader pode pedir uma alteração direto num circuito já criado. Nesse caso: fazer a alteração, anotar o pedido na ficha daquele circuito e conferir se ele não quebra uma regra daqui. Se quebrar, vale o pedido, e a exceção fica escrita na ficha.
- Pedido que serve para todas as pistas entra aqui. Pedido sobre um endereço da cidade entra em "Locais da cidade", no fim deste arquivo, porque vale em toda pista que passa por ele.
- Pista nova: criar a ficha dela a partir de `regras/circuitos/00-modelo.md` antes de construir.
- Aqui estão só as regras e os pedidos. Medidas, dados e funcionamento ficam na especificação (`especificacao/`), sem repetir.
- Os itens marcados "Acrescentado em 30 dez 2026" vieram de pedidos antigos de Jader que não estavam no texto. Nada do texto dele foi retirado.

## Trajeto e mapa
- Usar Google Maps, Street View e outras ferramentas e soluções de mapas e mapeamento 3d para respeitar posições, endereços, trajeto e sentido das ruas.
- Dar a sensação de percorrer de verdade aquele caminho, com as subidas e descidas reais.
- Ficar nos limites de Lajeado e reaproveitar trechos prontos (quando necessário), criando novos quando preciso.
- Conferir se cada local está no lugar certo antes de publicar.

*Acrescentado em 30 dez 2026:*
- Planejar o trajeto antes de construir e entregar o mapa dele junto com a pista.
- Tirar ruas, contornos de prédios, relevo e alturas de dados medidos (mapas abertos e satélite). O que for inventado (ligação entre ruas, retorno, lomba, piso) é dito na ficha do circuito e na entrega.
- Não deixar quina seca nem retorno apertado demais no traçado: toda curva tem de dar passagem ao kart e aos rivais sem prender ninguém.
- Onde a pista cruza a si mesma, o cruzamento fica no mesmo nível, só de asfalto, sem zebra nem degrau.
- A pista pode ser fechada (voltas) ou aberta (largada e chegada em lugares diferentes).
- Nada de ruas de outras cidades. A única exceção é o retorno logo depois da ponte do Taquari, do lado de Estrela, porque a ponte obriga a ir e voltar.

## Prédios, cenário e renderização
- Construir fachadas em 3D com profundidade geométrica real (recuos de janelas, sacadas, marquises, pilares e relevos), evitando texturas lisas ou coladas em planos retos.
- Aplicar materiais fisicamente coerentes (PBR): contraste claro de rugosidade entre concreto fosco, vidro com reflexo especular e refração, metal escovado e asfalto granular; incluir oclusão de contato (AO) suave na base dos prédios, meios-fios e objetos para não parecerem flutuando.
- Manter a mesma fachada, paleta e geometria para cada endereço em todas as pistas.
- Mostrar pontos conhecidos da cidade e um horizonte real, com a Lyall na direção certa sempre que possível, usando separação atmosférica suave entre primeiro plano, plano médio e horizonte.
- Pôr pessoas nas calçadas (com sombras de contato no solo), sem carros estacionados nelas.
- Variar as pessoas, deixando a montagem aleatória e considerando as condições climáticas para comportamento e vestimentas das pessoas. Se está calor, deixe-as com poucas roupas, e se estiver frio, com casacos bem agasalhados. Se estiver muito sol, deixe-as com chapéu ou bonés, e mulheres com chapéus finos ou sombrinhas. Se estiver chovendo ou começar a chover, as pessoas devem abrir seus guarda-chuvas ou procurar ajuda em uma marquise para se protegerem.

*Acrescentado em 30 dez 2026:*
- Fazer cada fachada o mais fiel possível ao prédio real, pela foto. As fachadas das pistas 1 a 4 são a referência; a que não estiver boa é refeita.
- Fotos que podem servir de fonte: Mapillary, fotos abertas e as que Jader mandar. O Street View serve só para olhar e conferir, porque as regras do Google proíbem copiar as imagens.
- Comparar cada prédio com a foto, lado a lado, antes de entregar. Não inventar volume que a foto não mostra. Letreiro ilegível na foto fica sem texto.
- Onde não há foto, o prédio fica com aspecto atual (vidro, porcelanato, sacada de vidro), sem cores sorteadas nem cara de prédio velho, e é marcado como inventado.
- Não deixar campo aberto no horizonte. As ruas fora do trajeto também têm prédios, árvores, postes e muros, sem carros.
- Mostrar o máximo de referências a Lajeado: quanto mais locais conhecidos, melhor.
- Carros, caminhões e ônibus com modelos atuais, parecidos com os reais, sem marcas, com sombra no chão para não parecerem voando. Carro estacionado faz colisão e nunca fica na calçada nem em cima de praça.
- Estrutura de evento (arquibancada, pórtico, painel) só onde não tapa prédio nem a vista de nenhum local.
- Anúncios e painéis de LED inventados são genéricos. Não recolocar as lojas que Jader mandou retirar (lista em "Locais da cidade").
- Pilotos com nomes genéricos, sem profissão, título nem nada que ofenda.

## Iluminação, céu e clima
- Separar fonte de luz direta de gradação de cor: definir ângulo/elevação solar lateral para criar uma face iluminada (quente) e outra sombreada (preenchimento frio do céu), evitando fachadas chapadas ou estouradas; aplicar *tone mapping* suave (ex.: ACES/AgX) para preservar detalhes nas altas luzes.
- Nuvens com volume cumuliforme ("nuvens de algodão"): base mais escura e densa, bordas difusas iluminadas por trás (*rim/subsurface scattering*) e variação de altitude ao longo do horizonte.
- Em pistas com sol ou fim de tarde: sombras direcionais coerentes sobre o asfalto, brilho especular alongado em superfícies lisas e neblina de profundidade (*depth fog*) de baixa densidade apenas para dar escala ao horizonte, sem reduzir a leitura da pista.
- Em pistas com chuva ou pós-tempestade: especificar *streaks* finos de chuva retroiluminados com ângulo de vento consistente, asfalto escurecido e úmido com reflexos especulares alongados, poças localizadas com ondulações concêntricas nos pontos de impacto e névoa baixa leve separando planos sem esconder curvas.

*Acrescentado em 30 dez 2026:*
- Em pistas à noite: postes acesos, janelas e prédios iluminados no horizonte, a Lyall iluminada e em destaque, painéis de LED e muita gente na rua.
- A poça tem de se destacar da pista molhada, porque o jogador precisa ver e desviar. A aquaplanagem cresce com a velocidade e a água espirra das poças.
- Clima que muda durante a corrida (anoitecer, temporal, neblina) acompanha o avanço do líder. No contra o relógio e na qualificação o clima fica fixo, para os tempos serem justos.
- O clima traz desafio, mas a pista continua gostosa de jogar: vento, areia, chão batido e água mexem só um pouco no kart.
- Os efeitos pesados desligam na qualidade leve. O jogo é pensado primeiro para o computador e tem de continuar abrindo em TV e celular.

## Corrida
- Ser rápida, competitiva e divertida, com a física funcionando bem em cada situação.
- Não deixar nada fora do lugar no meio da pista.
- Não deixar nenhum elemento da tela em cima de outro.

*Acrescentado em 30 dez 2026:*
- Trazer uma novidade em cada pista, sem perder a essência do jogo. (Estava na primeira lista e saiu do texto de Jader; voltou porque ele pediu isso em quase todas as pistas. Ele pode mandar retirar.)
- Nenhuma pista muda as regras do jogo: 8 karts, 3 turbos por corrida para todos, saúde do kart de 0 a 100% (sempre 100% na largada), vácuo como está, sem caixinhas, objetos ou arremesso, sem torcida empurrando o kart.
- Saúde (escolha de Jader, 30 dez 2026): cada erro conta uma vez só. Fora do asfalto só tira saúde depois de meio segundo e uma vez a cada 4 s; muro conta uma vez a cada 2,5 s, sem multa por repetição.
- Faixa de reparo em toda pista, uma a cada 2,4 km mais ou menos: trecho verde pintado num lado do asfalto que devolve até 25% da saúde e custa cerca de 1 s. O jogo acha o lugar sozinho (`scripts/motor/reparo.js`); em pista nova, conferir se ela caiu em reta e se não ficou em cima de nada. Vale também para os rivais.
- As três cilindradas valem em toda pista: 50cc é a base, 100cc anda 20% a mais e 150cc 20% a mais que a 100cc. O dano é menor nas cilindradas menores.
- Na tela: placa da próxima curva no alto, nome da rua no topo, posição sempre no mesmo lugar. Sem avisos amarelos com nome de loja e sem mensagens no meio da tela.
- Conferir que não há árvore, poste, cavalete, pedaço de fachada, carro ou pessoa sobre o asfalto, medindo a cena inteira e não só por fotos.
- Trânsito dentro da corrida só na pista que pedir e só nos trechos largos; não entra na qualificação.
- Piso diferente (paralelepípedo, chão batido, areia, madeira) é sentido de leve: trepidação, som e um pouco menos de aderência.
- Toda pista tem de funcionar em corrida avulsa, campeonato, contra o relógio (com fantasma e medalhas), desafio do dia, online e recordes da cidade.
- A corrida não pode ficar longa demais. Nas pistas feitas até aqui ela dura de 2 a 5 minutos em 100cc; passou disso, tirar uma volta.

## Música e som
*Seção acrescentada em 30 dez 2026:*
- Criar uma música nova que combine com o clima da pista. (Também estava na primeira lista; Jader pode mandar retirar.)
- Toda trilha é composição própria, nada copiado. Ela acelera na última volta ou no último quarto da pista aberta, e o final é alegre ou triste conforme o resultado.
- Sons de efeito parecidos com os reais (pneu cantando sem ser agudo, fogos, trovão, tábuas, sirene).
- Entregar a música em arquivo para Jader ouvir, porque o Claude não ouve o que compõe.

## Trabalho e entrega
- Seguir a própria recomendação nas dúvidas, sem parar para perguntar.
- Testar a corrida completa em 50, 100 e 150cc e conferir as outras pistas.
- Validar visualmente os efeitos de iluminação, fachadas e clima com capturas em ângulos fixos (câmera atrás do kart e vista elevada/lateral) para garantir contraste e legibilidade da pista.
- Mostrar o link do jogo a cada publicação.
- Sempre incrementar a versão do jogo.
- Verificar sempre o equilíbrio da jogabilidade, se não tem um ponto da pista que ficou muito difícil e que tira o interesse e a diversão de jogar.

*Acrescentado em 30 dez 2026:*
- Link do jogo: https://jadermarques.github.io/lajeado-game-kart3d/
- Numeração MAIOR.MENOR.CORREÇÃO: pista ou grande novidade sobe o número do meio; ajuste ou correção sobe o último. Registrar a versão no `HISTORICO.md`.
- Publicar é juntar a mudança no `main`, conferir que o site mostra a versão nova e só então mostrar o link. (A trava automática das conversas costuma segurar essa junção até Jader dar o sim; é uma trava do sistema, não uma regra dele.)
- Na entrega, dizer sempre o que é real e o que foi inventado, e o que não foi testado (aparelho real, TV, celular, controle, online com dois aparelhos, música ouvida).
- Entregar imagens do jogo, o mapa do trajeto e a música da pista.
- Depois de mexer numa pista, as outras têm de dar o mesmo tempo de corrida de antes.
- Atualizar a ficha do circuito em `regras/circuitos/` a cada pedido atendido. A especificação (`especificacao/`) só é atualizada quando Jader pedir.
- Várias conversas mexem no mesmo repositório: partir sempre do `main` atual e juntar de novo antes de testar e antes de publicar.

### Lista de conferência de pista nova
*Acrescentada em 30 dez 2026. Os comandos estão explicados no `README.md`.*
1. A pista entra no **fim** da lista de pistas, nunca no meio (recordes e tempos são guardados pela posição), com `id` próprio.
2. Criar a pasta `circuitos/NN-nome/` (mesmo nome da ficha) com `circuito.js`, `circuito.json`, `circuito.py`, `musica.js` e o que for só dessa pista; pôr a pasta no fim de `circuitos/ordem.json`, usar os encaixes de `scripts/encaixes.js`, fazer mudança de regra ou de tela direto na peça de `scripts/motor/` e incluir a linha em `circuitos/LEIA-ME.md`. Os dados que o site carrega (`dataN.json`, `pistas/cN/`, `horizonte/`) ficam onde sempre ficaram. Gerar o traçado, rodar `scripts/monta.js` e pintar as fachadas com `scripts/fachadas/gera.js N`.
3. Fachadas fixas: `node scripts/fachadas/fixas.js && node scripts/fachadas/fixas.js manter` e depois `node scripts/testes/testa-fachadas.js`, que tem de terminar com 0 paredes diferentes.
4. Tela sem sobreposição: `node scripts/testes/testa-tela.js` com `PISTA=N`.
5. Recordes da cidade: `node scripts/site/limites.js` e `node scripts/testes/testa-recordes.js`, senão os tempos da pista são recusados.
6. Miniatura da pista no menu, pista no campeonato, no contra o relógio e no desafio do dia, e o número de circuitos acertado na página e no `README.md`.
7. Corrida completa simulada em 50, 100 e 150cc, sem kart parado, e as outras pistas com o mesmo tempo de antes. Conferir com `node scripts/testes/testa-corrida.js`; a pista nova ou alterada é gravada com `node scripts/testes/testa-corrida.js grava N`.
   Peso da cena: `node scripts/testes/testa-peso.js N` tem de dar "ok", porque o jogo roda em TVs e celulares.
8. Varredura da cena: nada sobre o asfalto.
9. Capturas nos ângulos fixos, mapa, música e ficha do circuito prontos.

## Inteligência dos NPCs (rivais e pedestres)
- Rivais com leitura antecipada de curva (olhar waypoints à frente para ajustar velocidade e direção sem oscilar).
- Cada rival deve seguir um desvio lateral próprio na pista para evitar que andem empilhados em fila indiana.
- Implementar desvio dinâmico de obstáculos/karts à frente e rotina automática de destravamento (ré curta + direção invertida se ficar parado por mais de 1,5s).
- Variar o estilo de pilotagem entre os rivais (ex.: agressividade na freada e uso de drift) com dificuldade elástica leve para manter disputa justa em 50, 100 e 150cc.
- Pedestres restritos exclusivamente às calçadas, com movimento contínuo e sem invadir o asfalto.
- Pedestres e público que assiste à corrida devem reagir com emoção às etapas do jogo, como ultrapassagens, batidas, término da corrida e largada.

*Acrescentado em 30 dez 2026:*
- Os rivais também erram, batem e estragam o kart. O jogador não pode ser o único prejudicado.
- Os rivais lidam com a novidade de cada pista: desviam do trânsito, escolhem um dos caminhos na bifurcação, tiram o pé na poça, alinham o kart no salto.
- Kart parado por 1min30 é desclassificado. Quem sai da pista recebe a dica de ré e volta sozinho depois de alguns segundos.
- Pessoas variadas: homens, mulheres, crianças e idosos, com gestos diferentes (aceno, palmas, bandeira, olhando o celular).

## Marcas e estabelecimentos
*Seção acrescentada em 30 dez 2026, na 0.53.0. Vale para o Lajeado Bit.*
- O jogo escreve só nomes fictícios. A única marca real é a **Galo Pneus**, que tem acordo de patrocínio: a loja dela fica com o layout, a estrutura e o logo como estão (`galo.js`).
- Toda marca ou estabelecimento novo que aparecer no mapa ao criar um circuito vai para uma tabela antes de entrar no jogo: nome original, 3 nomes fictícios parecidos, uma 4ª opção para Jader digitar o nome e a indicação de se o logo muda. Só entra com o nome que ele aprovar. Essa aprovação continua necessária mesmo com a regra de publicar direto.
- Letreiro que é só o nome em letras sobre a cor da loja: muda só o nome; cor, tamanho e lugar ficam.
- Símbolo, emblema, estátua ou fachada desenhados como os reais: redesenhar com forma própria do jogo.
- A mesma marca tem o mesmo nome fictício em todas as pistas, na ficha da pista, no mapa e no nome dos prédios dos arquivos de dados.
- Ruas, praças, escolas estaduais, Prefeitura, UPA, SAMU e outros lugares públicos ficam com o nome real.
- Conferir com `node scripts/testes/testa-marcas.js` (tem de dar "nenhum nome real no jogo"). Depois de aprovada uma marca nova, incluir o nome real com `node scripts/testes/testa-marcas.js + "Nome Real"`: o arquivo guarda só um resumo dele, não o nome.
- Trocado um nome, rodar `gera.js` com o número de todas as pistas, `fixas.js`, `fixas.js manter` e `testa-fachadas.js`, porque os letreiros são pintados nas folhas de `pistas/`.

## Locais da cidade
*Seção acrescentada em 30 dez 2026. Vale em qualquer pista que passe pelo local ou o mostre. Os nomes abaixo são os dos lugares reais; no jogo aparecem com o nome fictício da tabela.*
- **Edifício Lyall** (Av. Piraí, 300): o mais alto do estado. De qualquer ponto, olhando na direção dele, aparece ao fundo, sempre grande, com a antena de três cores (verde, vermelho e amarelo). À noite fica iluminado.
- **Viaduto da BR-386 sobre a Alberto Pasqualini**: a rodovia passa por cima e o kart por baixo. Quando a corrida não entra na rodovia, o viaduto tem bastante ônibus, caminhão e carro passando em cima.
- **Av. Senador Alberto Pasqualini**: prédio por prédio pelas fotos. Desco, Farmácia São João e McDonald's no lado leste; Galo Pneus no lado oeste, bem bonita e iluminada, no mesmo lugar em todas as pistas.
- **Av. Benjamin Constant**: sempre com pelo menos três pistas e as paradas de ônibus no lado direito.
- **Benoit**, em frente ao Posto Shell: alta e imponente, de esquina arredondada, vidro contínuo e moldura vermelha, sem LED em cima. Os painéis de LED ficam no **Posto Faleiro**, onde os frentistas abanam.
- **Prefeitura**: fachada atual pela foto, com o logo e as bandeiras dentro do pátio.
- **Praça da Matriz, Igreja Matriz, Castelinho, Casa de Cultura e Biblioteca**: bem visíveis e fiéis; nenhum carro estacionado em cima da praça.
- **Hospital Bruno Born**: pessoas felizes abanando panos brancos nas janelas.
- **Padaria Pão Quente**: na esquina da Bento Gonçalves com a Saldanha Marinho, em frente à Vovó Faz Bolo, depois do cruzamento.
- **Beef House**: Bento Gonçalves, 997, em frente ao prédio alto do estacionamento.
- **Rua Alberto Torres**: em paralelepípedo com faixa de lajota vermelha no meio, da Benjamin até a Júlio; asfalto da Júlio até a Bento. **Rua Júlio de Castilhos**: em paralelepípedo do cruzamento com a Saldanha até o grampo do Benoit. *(vídeos de Jader, 1º jan 2027)* **CEAT** recuado, com pátio.
- **Rádio A Hora**: com a antena e gente trabalhando no estúdio.
- **Havan** (no jogo, Ravan): com o monumento da cuia de chimarrão no lugar da estátua. **Ponte do Taquari**: elevada sobre o rio.
- **Passarela "Bem-vindos a Lajeado"** (BR-386, perto do nº 739): em todas as pistas que passam ali, com o letreiro na cor e no tipo de letra da foto (azul-marinho sobre branco), um pouco maior que o real. Só na face de quem entra na cidade, vindo da Havan; no outro sentido, saindo de Lajeado, a passarela não tem letreiro. *(30 dez 2026)*
- **BR-386, lado direito no sentido norte**: prédio por prédio, do ABC Lajeado (testeira vermelha igual à foto) até a saída 347-A, em todas as pistas que passam no trecho. *(30 dez 2026)*
- **Shopping**: prédio real, com a passarela de pedestres sobre a BR-386.
- **Univates**: os prédios dela aparecem no horizonte de quem passa perto.
- **Sem estas lojas**, a pedido de Jader: Bradesco, Casas Bahia, Droga Raia, Chiquinho Sorvetes, Lojas Colombo, Connect e o comercial Pneus Capi. Empório e Banco do Brasil só com o logo na fachada.
