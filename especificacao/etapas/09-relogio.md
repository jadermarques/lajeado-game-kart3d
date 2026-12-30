# Etapa 9 · Contra o relógio, fantasma e desafios

## Leia, nesta ordem

- `spec/10b-contra-o-relogio.md`
- `referencia/telas-listas.md` (só a lista de pistas)

Arquivos `.json` e `.gz`: carregue no programa, não abra inteiros.

## Entregue

1. Fantasma, diferença ao vivo e medalhas (TEM-01 a TEM-05, HUD-60).
2. Desafio do dia e desafio por endereço (TEM-10 a TEM-21).
3. Lista, resultado e cartão (TEM-30 a TEM-32).

## Confira

```
node especificacao/testes/rodar.mjs <pasta do jogo> telas
```

Corrija até passar. Se uma falha for de algo que ainda não chegou, diga qual é e siga.

Escreva um teste próprio: gerar um endereço de desafio, abrir e conferir pista, tempo e nome; e um endereço estragado, que não pode dar erro.

Rode também, uma vez, os grupos das etapas anteriores: nada pode ter quebrado.

## O que mostrar ao dono

Corra duas voltas sozinho: na segunda, o seu fantasma corre junto. Copie o desafio e abra em outra janela.

## Ao terminar

Escreva em `PROGRESSO.md`, em até 10 linhas: o que ficou pronto, em quais arquivos, o resultado dos testes e o que ficou pendente. Depois pare e espere o dono pedir a próxima etapa.
