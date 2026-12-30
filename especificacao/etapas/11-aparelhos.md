# Etapa 11 · TV, celular, controle e qualidade

## Leia, nesta ordem

- `spec/14-controles-qualidade.md`
- `spec/12-telas-menus.md`

Arquivos `.json` e `.gz`: carregue no programa, não abra inteiros.

## Entregue

1. Modos PC, TV e CELULAR, imagem larga e tela cheia (CTL-30 a CTL-32).
2. Botões de toque e controle, com a troca de botões (CTL-10 a CTL-23).
3. Qualidade automática e manual (CTL-40 a CTL-44).
4. Conferir em texto que nada se sobrepõe no painel, de 512 a 800 de largura (TEL-30).

## Confira

```
node especificacao/testes/rodar.mjs <pasta do jogo> fisica telas
```

Corrija até passar. Se uma falha for de algo que ainda não chegou, diga qual é e siga.

Rode também, uma vez, os grupos das etapas anteriores: nada pode ter quebrado.

## O que mostrar ao dono

Teste na TV com o controle e no celular deitado. Tudo deve caber na tela e andar sem engasgar.

## Ao terminar

Escreva em `PROGRESSO.md`, em até 10 linhas: o que ficou pronto, em quais arquivos, o resultado dos testes e o que ficou pendente. Depois pare e espere o dono pedir a próxima etapa.
