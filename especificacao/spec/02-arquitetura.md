# 02 · Arquitetura, estados e laço

## Tecnologia
- **ARQ-01** HTML, CSS e JavaScript, sem etapa de compilação obrigatória. Three.js 0.188 para o 3D. PeerJS 1.5.5 só para o online. Nenhuma outra biblioteca.
- **ARQ-02** Duas telas `canvas` sobrepostas: embaixo a cena 3D (WebGL); em cima, transparente, o painel e as telas antigas em 2D. O menu novo é HTML por cima das duas.
- **ARQ-03** Módulos sugeridos: `dados`, `pista`, `terreno`, `fachadas`, `cenario`, `horizonte`, `ceu`, `clima`, `karts`, `pessoas`, `fisica`, `saude`, `turbo`, `ia`, `transito`, `corrida`, `relogio`, `campeonato`, `clipe`, `podio`, `menu`, `telas`, `hud`, `perfil`, `ranking`, `entrada`, `som`, `musica`, `online`, `principal`. **Um módulo de regras nunca chama um módulo de desenho**: a corrida precisa andar sem a cena 3D (é assim que os testes a medem).
- **ARQ-04** Números, tabelas, malhas e desenhos vêm de `dados/`, `modelos/` e das pastas de arte. Não copie valores grandes para dentro do programa.
- **ARQ-05** Sem WebGL, avise em português que o aparelho não abre o jogo 3D. (O original cai no desenho 2D do outro jogo; aqui isso é opcional.)

## Pastas de arte que vêm do repositório do jogo
- **ARQ-06** Copie do repositório `jadermarques/lajeado-game-kart3d` para a pasta do jogo novo, sem mudar nada:

| Pasta | Tamanho | O que é |
|---|---|---|
| `pistas/c1` a `pistas/c15` | 72 MB | fotos e pinturas das fachadas, em folhas `folhaN.webp` |
| `pistas/cartoes` | pequeno | 4 cartões-postais dos painéis da pista 8 |
| `horizonte` | 9,4 MB | relevo, prédios distantes e ruas em volta |
| `menu` | 6,7 MB | vídeo de abertura, logo, fundos, miniaturas p0 a p14 das pistas e r0 a r7 dos pilotos |

  O número da pasta `pistas/cN` é o `id` da pista, não a ordem do menu: pistas 1 a 9 = c1 a c9; 10 = c11; 11 = c12; 12 = c10; 13, 14 e 15 = c13, c14, c15.

## Página
- **ARQ-10** Fundo #16143a com clarão roxo #3b2f8f no alto. No PC em janela: moldura da tela, botões e ajuda do teclado embaixo; em tela cheia, TV e celular deitado a imagem ocupa tudo.
- **ARQ-11** Botões da página: ↺ REINICIAR, ⛶ TELA CHEIA, 🎮 CONTROLES. Botões de toque: ver CTL-10.
- **ARQ-12** Carga: mostre em que ponto está ("Montando as ruas e os prédios..."). O menu abre antes de a pista terminar de montar; a pista do menu carrega por trás.

## Tamanho da imagem
- **ARQ-20** O painel 2D usa coordenadas lógicas de altura 448 e largura (WL) de 512 a 800, em passos de 4: WL = proporção da tela × 448. Tudo que o texto chama de "ponto" no painel e nas telas antigas é nessa medida. O canvas 2D tem o dobro de pontos, para o texto ficar nítido.
- **ARQ-21** Telas antigas usam 512 × 448 centralizados: some (WL − 512)/2 ao x. No painel, o que fica na esquerda encosta na esquerda e o que fica na direita encosta na direita (ver 13).
- **ARQ-22** A cena 3D ocupa a mesma área, com quantos pontos a qualidade permitir (CTL-40). Regras e física não mudam com a qualidade.

## Estados
- **ARQ-30** O jogo está sempre em um estado:

| Estado | O que é | Sai para |
|---|---|---|
| load | abrindo | title |
| title | menu novo em HTML (porta, vídeo, início, preparar, garagem, opções) | ccsel, cmenu, net, recs, rank, perfil, pad, count |
| perfil | janela do perfil | de onde veio |
| ccsel | escolha da cilindrada (campeonato) | select |
| select | escolha do piloto (campeonato, online, trocar piloto) | count, camp, net |
| tt | lista do contra o relógio | select, title |
| loading | montando uma pista | o estado que pediu |
| count | contagem da largada | race |
| race | corrida | done |
| done | jogador chegou ou saiu | result em 5 s; camp em 3 s na qualificação |
| result | resultado | count, select, camp, tt |
| cmenu | há campeonato salvo | camp, ccsel, title |
| camp | intro, qres, table, end | count, loading, title |
| clip | clipe do campeão, 20 s | podio |
| podio | cerimônia | camp (end) |
| net | telas do online | select, title |
| recs, rank | recordes, ranking | title |
| pad | controles | de onde veio |

## Laço
- **ARQ-40** Um quadro por atualização da tela. dt = tempo desde o quadro anterior, no máximo 0,1 s.
- **ARQ-41** Em `count`, `race` e `done` o tempo acumula e a simulação anda em **passos fixos de 1/60 s**. Depois a cena é desenhada uma vez e o painel por cima.
- **ARQ-42** Tecla apertada entre dois passos não pode se perder: guarde o "recém-apertada" até um passo usá-la, mesmo que o quadro não tenha passo nenhum.
- **ARQ-43** Ordem de um passo: tempo do clima (pista 10); respingos; contagem (se `count`, para aqui); se em pausa, para; relógio; trânsito; elástico; simulação da qualificação ou da referência; para cada kart: caminho (pista 15), comandos, física, voltas, regra do parado; batidas entre karts; parciais; colocação; gravação do clipe; contramão; nome da rua; fim da corrida; tremor do piso; câmera; som.
- **ARQ-44** Montar uma pista não pode travar o menu: faça em fatias de poucos milissegundos e mostre o fundo antes. O sorteio de cada fatia não pode depender do tempo.

## Sorteio
- **ARQ-50** Sorteio com semente para tudo da pista e da IA: semente nova = (semente × 16807) resto 2147483647; valor = semente / 2147483647. A semente volta a 12345 ao carregar uma pista. Chuva, poças da pista 3 e 4 e efeitos usam o sorteio comum.

## Uma janela por vez
- **ARQ-60** Ao abrir ou reiniciar, avise as outras abas (BroadcastChannel; localStorage como reserva). Quem recebe para o laço e o som e mostra "JOGO ENCERRADO NESTA JANELA". Clicar retoma ali e encerra as outras.
- **ARQ-61** Aba escondida suspende o som e solta todas as teclas.

## O que fica guardado no navegador (localStorage)
| Chave | Conteúdo |
|---|---|
| lbk3-cfg | modo de tela, qualidade, botões do controle |
| lbk3-rec | recordes por "pista-cilindrada" (0 a 14, 0 a 2) |
| lbk3-perfis | {atual, lista de perfis} |
| lbk3-camp-USUARIO | campeonato em andamento de cada perfil |
| lbk3-hist-USUARIO | histórico, até 500 corridas |
| lbk3-tt | contra o relógio: melhor volta com fantasma, referência, desafios do dia |
| lbk3-e1 | última corrida (pista, cilindrada, piloto), dicas já usadas, lente ligada |
| lbk3-cam | câmera escolhida: 0, 1 ou 2 |

- **ARQ-65** Todo dado lido do navegador pode vir estragado: confira tipo e faixa e, se não servir, ignore só aquele registro.

## Reiniciar
- **ARQ-70** Tecla R ou ↺: volta ao menu de qualquer estado, menos na carga. Sai da sala online. O campeonato salvo continua salvo.
