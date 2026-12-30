# Etapa 2 · Pista do centro, câmera, luz e céu

## Leia, nesta ordem

- `spec/03-pista.md`
- `spec/04-camera-luz-ceu.md`
- `circuitos/1-centro.md`

Arquivos `.json` e `.gz`: carregue no programa, não abra inteiros.

## Entregue

1. Contas de ponto, projeção e altura (PIS-10 a PIS-13).
2. Rua, calçada, meio-fio e pinturas (PIS-40 em diante).
3. Luz do dia, sombras, névoa, céu e horizonte com o vale (CEU-01 a CEU-24).
4. Edifício Lyall (CEU-30, CEU-31).
5. Câmera passeando pela pista a 14 m/s (CAM-01 a CAM-06).
6. Funções `comprimento`, `ponto`, `projetar` e `terreno`.

## Confira

```
node especificacao/testes/rodar.mjs <pasta do jogo> pista terreno
```

Corrija até passar. Se uma falha for de algo que ainda não chegou, diga qual é e siga.

Rode também, uma vez, os grupos das etapas anteriores: nada pode ter quebrado.

## O que mostrar ao dono

A câmera passeia pelas ruas: asfalto com linhas, calçada, ladeiras, sol com sombra, morros e a cidade ao longe, com o Lyall aparecendo.

## Ao terminar

Escreva em `PROGRESSO.md`, em até 10 linhas: o que ficou pronto, em quais arquivos, o resultado dos testes e o que ficou pendente. Depois pare e espere o dono pedir a próxima etapa.
