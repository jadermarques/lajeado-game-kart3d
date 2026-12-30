# 06 · Karts, pilotos, pessoas, veículos e plantas

Tudo vem pronto em `modelos/` (formato GLB comprimido, ver `modelos/LEIA-ME.md`). Eixos dos karts e pilotos: +x é a frente, +y é para cima, 1 unidade = 1 m.

## Karts
- **KAR-01** São 8, um por personagem (PIL-01 em 01-visao-geral). Cada arquivo tem: `corpo` (carroceria e piloto), quatro rodas (`pivo-0-frente` a `pivo-3-tras`, com a roda girando dentro) e `fogo` (chama do escapamento, escondida).
- **KAR-02** Corpo pousado no piso, com o centro do eixo traseiro perto da origem. A malha acompanha a inclinação da pista para frente (subida).
- **KAR-03** Inclinação da carroceria: limite(volante × velocidade × 0,0022 + derrapagem × 0,07; ±0,14 rad). Em derrapagem o corpo ainda gira 0,35 rad para dentro da curva.
- **KAR-04** Rodas da frente viram até 0,38 rad com o volante. Todas giram com velocidade ÷ raio (o raio está no nome da peça).
- **KAR-05** Chama no escapamento com impulso ou turbo, piscando no tamanho. Faíscas nas rodas de trás na derrapagem: azul #6ad0ff com carga acima de 0,9 s e laranja #ffb03a acima de 2 s.
- **KAR-06** À noite: dois faróis com cone de luz no asfalto e lanterna vermelha.
- **KAR-07** Poeira clara no saibro e fora da pista; poeira de pneu na derrapagem.

## Kart amassado (saúde, ver 08b)
- **KAR-10** Cada lado tem o próprio amassado (frente, direita, traseira, esquerda). Nível = 0 enquanto a saúde está em 65 % ou mais; abaixo, arredonde para cima, em décimos, (1 − saúde/0,65).
- **KAR-11** No nível 1 a traseira entra 0,19 m, o bico 0,12 m e as laterais 0,05 m, com ondas irregulares; a traseira também cai. Vértices com `_PILOTO` = 1 não se deformam.
- **KAR-12** Fuligem #2a211c e riscos claros #8b8f96 aumentam com o nível. A roda do lado amassado tomba 0,42 × nível² rad.
- **KAR-13** Abaixo de 40 % sai fumaça escura e há barulho de lata solta. O dano aparece em todos os karts, não só no do jogador.

## Pilotos no pódio e nos retratos
- **KAR-20** Cinco poses por personagem: `dn` (sentado ou em pé, braços baixos), `up` e `up2` (braços para cima, alternadas na festa), `w0` e `w1` (andando, alternadas).
- **KAR-21** Retrato: foto do piloto feita pelo próprio jogo, 312 × 261 pontos, abertura de 22°, guardada na memória. É usada no menu, no rival, no resultado e na tabela.
- **KAR-22** Avatares do jogador: `avatares.glb.gz`, um para cada tipo (0 menino, 1 menina, 2 homem, 3 mulher), cabelo (0 curto, 1 comprido, 2 cacheado, 3 preso, 4 raspado). Os arquivos com cabelo ímpar mostram também os óculos. Pele, cor do cabelo e roupa são trocas de cor nos vértices (ver 17).

## Pessoas do cenário
- **SPR-01** `cenario.json.gz` traz cada pessoa: lugar, giro, ação, cores de pele, roupa, calça e cabelo, comprimento de manga e perna, se é mulher, estampa, altura e largura do corpo, fase da animação e se anda.
- **SPR-02** Um corpo só, com ossos (`_OSSO`), recolorido por pessoa. Articulações em metros, na pessoa de altura 1: joelho 0,49; quadril 0,9; cotovelo (0,225; 1,12); ombro (0,19; 1,395); pescoço 1,5.
- **SPR-03** Ações: parada balança de leve; anda; torce (braços para cima, pulando); palma; filma com o celular; senta; acena; corre (foge da chuva).
- **SPR-04** Na torcida: 30 % torcem, 25 % batem palma, 17 % acenam, 12 % filmam e 16 % ficam paradas. Na rua à noite, 55 % ficam paradas. A fase de cada pessoa é sorteada, para não se mexerem juntas.
- **SPR-05** Aparecem até 125 m da câmera (70 m na LEVE); corpo detalhado até 34 m (16 m na LEVE), corpo simples depois. Sombra redonda no chão.
- **SPR-06** Caminhantes (`caminhantes`: [s, lado, velocidade, afastamento]) vão e voltam num pedaço da calçada livre. Nenhuma pessoa entra no asfalto.

## Plantas
- **SPR-10** Espécies em `plantas.glb.gz`: redonda, larga e alta (árvores), ruaA e ruaB (árvores de calçada), palmeira, jeriva, arau (araucária), cipreste, pinheiro, moita, flor, milho, capim, bambu. A lista de lugares está em `instancias` [x, y, altura, giro, escala, cor, escala vertical].
- **SPR-11** Balançam com o vento, com a copa mais que o tronco; na pista 10 dobram no temporal.
- **SPR-12** Distâncias em que aparecem: árvores 330 m; moita 160; milho 150; flor 90; capim 70. Na LEVE, 62 % disso. Entram e saem sem pular (diminuindo no limite).

## Veículos
- **SPR-20** `veiculos.glb.gz`: carro, suv, pick (picape), bau, tanque, lona (caminhões), onibus, toco, moto, samu, e modernos `moderno-NOME-perto` e `-longe`. `_PIN` = 1 é a pintura (recebe a cor do carro). `_ROD` marca a roda e o eixo dela.
- **SPR-21** Carros parados no meio-fio têm lugar em `objetos`; batem no kart (FIS-29). Os modernos usam o modelo `-perto` a curta distância e o `-longe` depois; somem a 320 m (900 m nas rodovias). À noite têm faróis #fff0c0 e lanternas #ff2a1a.
- **SPR-22** Ambulância e viaturas com giroflex: lista `girofaros`; piscam alternando vermelho e azul e iluminam o chão.

## Peças de rua
- **SPR-30** Postes de luz com 7 fios à direita da pista, a cada 33 m. Luminárias à esquerda, a cada 38 m, acesas à noite, com círculo claro no chão.
- **SPR-31** Semáforos: verde 8 s, amarelo 2 s, vermelho 4 s, só enfeite.
- **SPR-32** Lista `objetos` [nome, x, y, z, largura]: `pillar` pilar de posto, `pump` bomba, `led0` e `duo0` telões, `tree` árvore já contada nas instâncias, e outros. Os que têm malha em `cena.glb.gz` não devem ser desenhados de novo; a lista serve para colisão e para saber o que é.
- **SPR-34** Lista `luzes`: [x, y, altura, cor, raio do brilho, raio da mancha no chão, força].
- **SPR-35** Fachadas aparecem até 380 m (480 na ALTA, 240 na LEVE) e saem da memória 220 m depois disso.
