# Testes: comparar o jogo novo com o original, em texto

`rodar.mjs` abre o jogo em um navegador sem janela, chama funções de teste e compara com os valores medidos no jogo original (`valores/`). A resposta é só texto: o que passou, o que falhou, quanto era esperado e quanto veio.

```
npm i -D playwright && npx playwright install chromium              # uma vez
node especificacao/testes/rodar.mjs <pasta do jogo>                 # tudo (alguns minutos)
node especificacao/testes/rodar.mjs <pasta do jogo> pista fisica    # só alguns grupos
node especificacao/testes/rodar.mjs <pasta do jogo> telas --tudo    # mostra todas as falhas
node especificacao/testes/rodar.mjs <pasta do jogo> pista --pista=5 # só a pista 5 (ou --pista=5,6)
```

Grupos: `pista terreno fisica voltas avisos tempo telas`. Rode só os grupos da etapa. **Nunca abra os arquivos de `valores/` inteiros.** O programa mostra o que importa.

## O que o jogo precisa oferecer
Quando o endereço tem `?teste=1`, o jogo cria `window.kartTeste`, com as funções abaixo. Elas usam **o mesmo código** do jogo, não uma cópia, e podem ser assíncronas. `pronto` vira verdadeiro quando a página terminou de carregar. Nesse modo o laço normal fica parado e o sorteio de perfil, vídeo e porta é pulado.

| Regra | Função | O que faz e devolve |
|---|---|---|
| **TST-01** | `carregar(n)` | monta a pista n (1 a 15) |
| | `comprimento()` | L da pista, em metros |
| **TST-02** | `ponto(s, d)` | [x, y, rumo, altura] |
| | `projetar(x, y)` | [s, d], sem posição anterior |
| | `terreno(x, y)` | altura do chão desenhado ali, em metros |
| **TST-04** | `simular(cenario)` | um kart sozinho, no seco, com 3 turbos. `cenario`: cilindrada (0 a 2), s, d, v, duracao, às vezes `saude` (0 a 1), `boost` (segundos de impulso) e `rodopio` (segundos), e `comandos` = [instante, acelera, freia, direção −1 a 1, pulo, turbo], cada um valendo até o próximo. Pulo e turbo contam como recém-apertados no primeiro passo em que viram 1. O kart começa no rumo da amostra de baixo de s. Devolve uma linha a cada 0,25 s, a partir de 0, **antes** do passo daquele instante: [t, x, y, rumo, v, altura do pulo, progresso desde o início, d, impulso restante, força do turbo, saúde] |
| **TST-05** | `voltaIA(cilindrada)` | um rival sozinho (h = 0,97, sem elástico, sem erros, sem turbo, no seco) parte da vaga 0; {melhorVolta em s, picoKmh}. Pista de volta: a melhor de 2 voltas lançadas (1 se a pista tem volta única), medida de passagem a passagem na largada. Pista aberta: da saída à chegada |
| **TST-06** | `avisosDeCurva()` | lista de [s inicial, s final, "direita"/"esquerda", "curva"/"retorno"/"chicane", giro em rad, velocidade segura em m/s] (HUD-50, HUD-51) |
| **TST-07** | `tempoMinuano(p)` | [p, escuridão, chuva, molhado, água, vento com tempo de corrida 0, temperatura, nome da fase] (CLI-30 a CLI-32) |
| **TST-09** | `textosDaTela(nome)` | monta a tela com esse nome e devolve [texto, x, y, tamanho, cor "#rrggbb", "esq"/"meio"/"dir"] de cada texto. Os nomes são os títulos dos blocos em `referencia/telas-*.md` (menos `telas-menu-novo`), e os dados de exemplo são os que aparecem lá |

## Tolerâncias
Pista 5 cm. Terreno 2 m (barrancos de rio ficaram fora). Física: posição 0,6 m e velocidade 0,4 m/s, crescendo com o tempo. Voltas 2 % e pico 6 km/h. Avisos 6 m. Telas 3 pontos.

## O que não tem teste pronto
Fachadas, luz, céu, pessoas, clima na tela, música, menu novo, perfil e online. Nesses, siga o texto, escreva um teste próprio que responda em texto e peça ao dono para olhar.

## Como foi conferido
As regras de pista, física, rivais, placa de curva e Minuano foram refeitas em outro programa só a partir destes textos e dos dados, e bateram com o jogo original dentro das tolerâncias acima.

## Como usar as falhas
1. Corrija na ordem: pista, terreno, física, voltas, avisos.
2. **Nunca** mude um valor de `valores/` para o teste passar. Só mude quando o dono pedir uma alteração do jogo; aí anote em `MUDANCAS.md`.
