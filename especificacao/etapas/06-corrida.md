# Etapa 6 · Rivais, voltas e painel

## Leia, nesta ordem

- `spec/09-adversarios.md`
- `spec/10-corrida.md`
- `spec/13-hud.md`
- `referencia/telas-corrida.md`

Arquivos `.json` e `.gz`: carregue no programa, não abra inteiros.

## Entregue

1. Sete rivais, com erros, turbo e elástico (IA-01 a IA-35).
2. Contagem, voltas, colocação, parciais e chegada (COR-01 a COR-20).
3. Batidas entre karts (FIS-40 a FIS-42) e vácuo (FIS-20, VAC-01).
4. Painel completo, com placa de curva e visor de saúde (HUD-10 a HUD-54).
5. Funções `voltaIA` e `avisosDeCurva`, e as telas da corrida em `textosDaTela`.

## Confira

```
node especificacao/testes/rodar.mjs <pasta do jogo> voltas avisos telas
```

Corrija até passar. Se uma falha for de algo que ainda não chegou, diga qual é e siga.

O grupo `telas` ainda acusa as telas das próximas etapas; aqui valem as que começam com "Corrida", "Contagem", "Kart parado", "Contramão" e "Pausa".

Rode também, uma vez, os grupos das etapas anteriores: nada pode ter quebrado.

## O que mostrar ao dono

Uma corrida inteira de 3 voltas no centro contra 7 rivais, com placar, mapa, placa de curva e saúde do kart.

## Ao terminar

Escreva em `PROGRESSO.md`, em até 10 linhas: o que ficou pronto, em quais arquivos, o resultado dos testes e o que ficou pendente. Depois pare e espere o dono pedir a próxima etapa.
