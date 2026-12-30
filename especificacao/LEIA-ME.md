# Especificação do Lajeado Bit Kart 3D

Esta pasta descreve o jogo inteiro (versão 0.33.0) para outra inteligência artificial refazer o mesmo jogo e, depois, alterá-lo. Ela não leva o código atual. Regras, telas e medidas estão em texto, porque a outra IA não vê imagens. O que não dá para contar em texto (modelos dos karts, prédios marcantes, fotos das fachadas) vai pronto, para o jogo novo carregar.

## Como usar
1. Crie um projeto vazio na outra IA, que precisa poder criar arquivos e rodar programas (Node.js).
2. Copie esta pasta inteira para dentro dele, com o nome `especificacao`.
3. Copie do jogo atual, sem mudar nada, as pastas `pistas`, `horizonte` e `menu` (só arte e dados, sem código; a lista está na regra ARQ-06).
4. Se a ferramenta lê um arquivo de instruções na raiz (como `AGENTS.md`), copie também o `AGENTS.md` para a raiz.
5. Peça: **"Leia especificacao/AGENTS.md e faça a etapa 1."**
6. Olhe o que a etapa pede para conferir ("O que mostrar ao dono"). Se algo estiver diferente, diga em uma frase.
7. Abra uma **conversa nova** e peça a etapa 2. Repita até a 12. Na etapa 8, uma conversa para cada pista.

Uma conversa por etapa evita que a IA fique com a memória cheia e se perca.

## Tamanho
Cada arquivo de texto tem até 15 KB, e cada etapa manda ler poucos deles. Os arquivos grandes (`dados/` e `modelos/`, uns 34 MB) são carregados pelo programa, sem a IA ler.

## O que conferir com os próprios olhos
Os testes comparam números e textos, mas não substituem você. Olhe principalmente os prédios de lugares conhecidos, os karts, a sensação de velocidade, a música e o jogo rodando na TV e no celular.

## Para mudar alguma coisa depois
Diga o que quer; a IA muda a regra aqui e depois o jogo. Os detalhes estão em `MUDANCAS.md`.
