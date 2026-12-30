# Etapa 8 · As outras 14 pistas e o clima

## Leia, nesta ordem

- `spec/18-pistas-especiais.md` (só a seção da pista)
- `spec/07-clima.md`
- `spec/09b-transito.md` (só na pista 9)
- `circuitos/N.md da pista em que estiver`

Arquivos `.json` e `.gz`: carregue no programa, não abra inteiros.

## Entregue

1. Faça **uma pista por conversa**, na ordem 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14 e 15. Anote cada uma em `PROGRESSO.md`.
2. 2: anoitecer. 3 e 4: chuva, poças, guarda-chuvas e abrigo. 5 e 6: pistas abertas, ponte e saibro. 7: noite e shopping. 8: festa do GP.
3. 9: trânsito. 10: Minuano. 11: verão. 12: festa no parque. 13: arquibancadas e equipes. 14: saltos e neblina. 15: bifurcação.
4. Função `tempoMinuano` na pista 10.

## Confira

```
node especificacao/testes/rodar.mjs <pasta do jogo> pista terreno fisica voltas avisos tempo
```

Corrija até passar. Se uma falha for de algo que ainda não chegou, diga qual é e siga.

Em cada conversa, acrescente `--pista=N` para testar só a pista dela.

Rode também, uma vez, os grupos das etapas anteriores: nada pode ter quebrado.

## O que mostrar ao dono

Corra uma volta em cada pista nova. O texto do começo de `circuitos/N.md` diz o que ela tem de único.

## Ao terminar

Escreva em `PROGRESSO.md`, em até 10 linhas: o que ficou pronto, em quais arquivos, o resultado dos testes e o que ficou pendente. Depois pare e espere o dono pedir a próxima etapa.
