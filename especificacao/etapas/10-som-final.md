# Etapa 10 · Música, campeonato, clipe e pódio

## Leia, nesta ordem

- `spec/15-som-musica.md`
- `spec/11-campeonato-final.md`
- `referencia/telas-campeonato.md`

Arquivos `.json` e `.gz`: carregue no programa, não abra inteiros.

## Entregue

1. Efeitos, motor, pneus e ambientes (SOM-01 a SOM-06).
2. As 15 trilhas, pressão no fim e vinhetas (MUS-01 a MUS-15).
3. Quinze etapas, qualificação, pontos e desempate (CPT-20 a CPT-26).
4. Clipe do campeão, pódio e festa (CLP, POD, SOM-20, MUS-13, MUS-14).
5. Um atalho de teste, só com `?teste=1`, para abrir o clipe e o pódio sem correr tudo.

## Confira

```
node especificacao/testes/rodar.mjs <pasta do jogo> telas
```

Corrija até passar. Se uma falha for de algo que ainda não chegou, diga qual é e siga.

Não há medição pronta da música: compare compassos, notas e andamento com `musicas.json` por um teste próprio.

Rode também, uma vez, os grupos das etapas anteriores: nada pode ter quebrado.

## O que mostrar ao dono

Cada pista tem a sua música, que acelera na última volta. Jogue duas etapas do campeonato e use o atalho para ver o pódio.

## Ao terminar

Escreva em `PROGRESSO.md`, em até 10 linhas: o que ficou pronto, em quais arquivos, o resultado dos testes e o que ficou pendente. Depois pare e espere o dono pedir a próxima etapa.
