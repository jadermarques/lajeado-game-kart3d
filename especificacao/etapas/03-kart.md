# Etapa 3 · Kart, física e comandos

## Leia, nesta ordem

- `spec/08-fisica.md`
- `spec/08b-turbo-saude.md`
- `spec/06-karts-pessoas-objetos.md` (só Karts)
- `spec/14-controles-qualidade.md` (só Teclado)

Arquivos `.json` e `.gz`: carregue no programa, não abra inteiros.

## Entregue

1. Kart no mundo, com rodas, inclinação e chama (KAR-01 a KAR-06).
2. Física completa, na ordem do texto (FIS-10 a FIS-30).
3. Turbo e saúde, com o amassado (TUR, SAU, KAR-10 a KAR-13).
4. Câmera atrás do kart, lente e tecla V (CAM-01 a CAM-11).
5. Teclado e a função `simular`.

## Confira

```
node especificacao/testes/rodar.mjs <pasta do jogo> fisica
```

Corrija até passar. Se uma falha for de algo que ainda não chegou, diga qual é e siga.

Os casos da pista 2 e da 14 (saltos, SAL-01 a SAL-03 em `spec/18-pistas-especiais.md`) também precisam passar: a física só usa os dados.

Rode também, uma vez, os grupos das etapas anteriores: nada pode ter quebrado.

## O que mostrar ao dono

Dirija a Capivara pelo centro: acelera, freia, dá ré, pula com Espaço, derrapa segurando na curva e usa o turbo com X. Bata no muro de propósito: o kart amassa.

## Ao terminar

Escreva em `PROGRESSO.md`, em até 10 linhas: o que ficou pronto, em quais arquivos, o resultado dos testes e o que ficou pendente. Depois pare e espere o dono pedir a próxima etapa.
