# 05 · Prédios, fachadas e letreiros

As fachadas são fotos e desenhos já prontos. **Não redesenhe nem gere fachada nova para as pistas existentes**: use `paredes.json.gz`, `cena.glb.gz` e as folhas de imagem copiadas do jogo (ARQ-06).

## paredes.json.gz
- **FAC-01** Três grupos: `paredes` (perto da pista), `longe` (segunda fila) e `fixas` (endereços que têm a mesma fachada em todas as pistas). Cada grupo guarda uma lista por coluna; a parede i é o item i de todas as listas.

| Coluna | Significado |
|---|---|
| x1, y1, x2, y2 | pontas da parede no chão, em centímetros |
| zBase, zTopo | altura do pé e do topo em relação ao chão do lugar, em cm |
| elevacao | altura do chão do lugar, em cm |
| nx, ny | direção para fora da parede × 10 000 |
| u0, u1 | medida ao longo da fachada, em cm (para casar o desenho entre paredes do mesmo prédio) |
| tipo | 0 prédio; 1 muro; 2 faixa da largada; 3 guard-rail; outros valores são peças especiais já presentes na cena |
| estilo | família de fachada (FAC-20) |
| predio | número do prédio; paredes do mesmo prédio têm o mesmo número |
| cor | cor principal |
| retirada | 1 = não desenhe (foi trocada por malha da cena), mas ela **continua valendo para colisão da câmera** |
| transparente | 1 = se vê através; não bloqueia a câmera |
| letreiros | textos escritos nela, só como informação: já estão na imagem |
| folha | [folha, x, y, largura, altura] em pontos da imagem: o recorte a colar na parede |

- **FAC-02** As folhas têm 2048 pontos de largura; a altura de cada uma está em `alturaDasFolhas`. As de `paredes` e `longe` ficam na pasta da pista. As de `fixas` ficam na pasta indicada por `origem` (cN).
- **FAC-03** O recorte cobre a parede inteira: borda esquerda no ponto 1 para quem olha de fora, topo da imagem no zTopo. Se a parede aparecer espelhada (texto ao contrário), a ponta esquerda foi trocada.
- **FAC-04** Um endereço tem a **mesma fachada em todas as pistas**. Ao criar pista nova, os prédios já existentes vêm do grupo `fixas`.

## Volume
- **FAC-10** A parede não é um cartaz. Letreiros saem 0,30 m da parede no centro da cidade, 0,16 m nos bairros e 0,07 m nas rodovias. Toldos e marquises saem mais e fazem sombra. Os prédios marcantes têm malha própria em `cena.glb.gz`.
- **FAC-11** Janelas ganham moldura e profundidade em módulos de 3 m de altura. A largura do módulo por estilo: 0 = 2,6 m; 1 = 2,4; 2 = 3,4; 3 = 1,8; 4 = 4,2; 5 = 3; 12 = 3,2; 14 = 3.
- **FAC-12** Telhado: casa com menos de 7,2 m de altura e menos de 330 m² leva telhado de quatro águas em 3 de cada 5 casos; o resto leva laje com beirada, às vezes com caixa d'água.
- **FAC-13** Lateral e fundos sem foto levam reboco na cor da fachada, com poucas janelas.

## Transparência da folha
- **FAC-15** O canal alfa da folha guarda o tipo de vidro: acima de 0,9 parede comum; de 0,74 a 0,9 vidro que reflete o céu; de 0,40 a 0,68 janela que acende à noite; abaixo de 0,35 recortado (não desenha).
- **FAC-16** À noite 72 % das janelas acendem, cada uma sempre no mesmo estado, em luz quente (1; 0,8; 0,42) ou (1; 0,66; 0,26). Vitrines e letreiros ficam acesos.
- **FAC-17** Painéis de LED trocam de imagem a cada 4,5 s.

## Se precisar de fachada sem imagem (só em pista nova)
- **FAC-20** Estilos: 0 janelas simples; 1 janelas em fita; 2 janelas largas com sacada; 3 e 4 vidro; 5 casa com moldura de madeira; 7 obra; 9 Hospital Bruno Born; 12 madeira; 13 e acima, prédios reais. Térreo de loja: vitrine até 2,3 m, toldo listrado entre 2,35 e 2,85 m, letreiro de 1,15 m a partir de 2,95 m. Desenhe em folha própria com essas medidas e registre como parede nova.

## Prédios marcantes (já modelados)
| Lugar | Como reconhecer |
|---|---|
| Igreja Matriz Santo Inácio | duas torres claras com cúpulas escuras, na Praça da Matriz |
| Hospital Bruno Born | prédio branco alto com letreiro no topo |
| Edifício Lyall | torre de vidro mais alta da cidade (CEU-30) |
| Galo Pneus | Av. Senador Alberto Pasqualini, 830; frente de 17 m, placa preta com faixa vermelha inclinada |
| Ponte de Ferro | treliça metálica da pista 5 |
| Casa enxaimel e portais | madeira escura cruzada sobre parede clara, telhado inclinado |
| Shopping | a pista 7 passa por dentro, com piso claro, lojas dos dois lados e gente |
| Prefeitura | na Júlio de Castilhos |
| Estátua da Havan | réplica verde da Estátua da Liberdade, visível de longe |

Quem aparece em cada pista, com nome, lugar e lado: `circuitos/N.md` e `predios` em `cenario.json.gz` ([nome, x, y, direção da frente ux uy, largura, fundo, nível do chão, descrição]).

## Regras para mudanças
- **FAC-50** Nenhum prédio, pessoa, árvore ou placa fica sobre o asfalto. Ao criar cenário, remova paredes de base baixa (até 2 m) que invadem mais de 0,3 m, pessoas a menos de 0,6 m e árvores a menos de 1,2 m dele.
- **FAC-51** Não há placa flutuante: letreiro fica colado em parede ou em poste próprio até o chão.
- **FAC-52** Um letreiro não cobre outro e não aparece espelhado.
- **FAC-53** Todo lugar real precisa ser conferido na cidade antes de entrar (posição, lado da rua e fachada). Não invente comércio.
- **FAC-54** Entre a pista e o prédio há sempre calçada, com meio-fio. A pista não encosta na fachada.
