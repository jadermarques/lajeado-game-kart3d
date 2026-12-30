# Dados prontos

O programa carrega; a IA não precisa abrir inteiros. Unidade: metros, salvo indicação. Eixos: x para leste, y para sul (como na imagem de um mapa), altura para cima. Num motor 3D com y para cima use (x, altura, y).

| Arquivo | O que é |
|---|---|
| `constantes.json` | números das regras: cilindradas, dificuldade, turbo, dano, medalhas, trânsito, pódio |
| `pilotos.json` | os 8 personagens: nome, frase, cores, habilidade |
| `musicas.json` | as trilhas (15-som-musica) |
| `circuito-N/config.json` | opções da pista (tabela em 03-pista) |
| `circuito-N/pista.json` | eixo amostrado a cada 2 m e tudo que depende dele (PIS-02). Na pista 15, `desvios` traz os dois atalhos |
| `circuito-N/paredes.json.gz` | paredes, uma lista por coluna (FAC-01) |
| `circuito-N/cenario.json.gz` | plantas, pessoas, prédios com nome, luzes, objetos. Cada lista tem ao lado `colunas...` com o nome das colunas |
| `circuito-N/cena.glb.gz` | malha dos prédios marcantes e peças únicas, já no lugar, com texturas dentro |

## desvios (pista 15)
Cada atalho vale da amostra `primeira` à `ultima` da pista e tem listas próprias com um valor por amostra, com os mesmos nomes de `pista.json`. `comprimentoReal` é menor que 2 m × amostras: no meio do atalho as amostras ficam mais perto. `separadoDe` e `separadoAte`: entre elas os dois caminhos já não se tocam. `sCenario`: posição usada para saber o piso (`cobble` e `gravel` da configuração).

## Imagens
As folhas de fachada, o relevo do horizonte e as fotos do menu não estão aqui: são as pastas `pistas`, `horizonte` e `menu` do jogo original (ARQ-06).
