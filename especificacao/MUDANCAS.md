# Mudanças da especificação

A especificação descreve o jogo como ele está na versão indicada na linha mais nova.

| Data | Versão do jogo | O que mudou na especificação |
|---|---|---|
| 30/12/2026 | 0.33.0 | Primeira versão completa do Kart 3D: 15 pistas, 8 pilotos, turbo e saúde do kart, clima, trânsito, saltos, bifurcação, contra o relógio, campeonato, perfil, ranking e online a dois |

## O que o jogo já tem ou vai ter e ainda não está aqui
- **Recordes da cidade**, compartilhados entre aparelhos (0.34.0).
- **Campeonato online** (em preparação).
- **Telas novas** de campeonato, online, ranking e recordes; aqui estão as da 0.33.0, com o estilo antigo.
- Ajustes de cenário feitos depois da 0.33.0.

## Como pedir uma alteração na outra IA
1. Diga o que quer em uma frase. Exemplo: "No 50cc, quero os rivais mais lentos".
2. A IA procura a regra no índice do `AGENTS.md` (aqui, IA-02), muda **primeiro** o arquivo da especificação e só depois o jogo.
3. Se a mudança altera um valor dos testes, ela explica qual e atualiza só aquele valor.
4. Ela acrescenta uma linha na tabela acima e aumenta a versão do jogo.

## Códigos das regras
Cada regra tem um código que não muda (FIS-20 é sempre o vácuo). Regra nova recebe um número livre; regra removida fica escrita como "removida em (data)". Os códigos são desta pasta: o mesmo número pode querer dizer outra coisa na especificação do Kart 2D.
