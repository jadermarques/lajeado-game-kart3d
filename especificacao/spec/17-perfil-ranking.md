# 17 · Perfil do jogador, ranking e nome único

## Perfil
- **PER-01** Vários jogadores no mesmo aparelho, em `lbk3-perfis`. Cada um: usuário, nome completo, avatar, número do kart e código secreto. Histórico em `lbk3-hist-usuário` e campeonato em `lbk3-camp-usuário`.
- **PER-02** Janela "SEU PILOTO E SEU KART": Nome completo, Nome de usuário, avatar (12 prontos ou montar) e kart. Botões Voltar, Apagar perfil (dois toques em 5 s: "Apagar X? Toque de novo") e CONTINUAR. Na lista: "+ Novo jogador" e "Outro jogador neste aparelho".
- **PER-03** **O nome completo nunca sai do aparelho.** Texto na tela: "Fica só neste aparelho. Os outros jogadores não veem." Os outros veem só o nome de usuário e o avatar.
- **PER-04** Usuário: de 3 a 12 letras minúsculas, números ou _, começando por letra. É o nome no jogo, em maiúsculas, no online e nos desafios.
- **PER-05** Com perfil, o jogador corre com o kart escolhido e o avatar vai ao volante no lugar do personagem.

## Avatar
- **PER-10** Cinco números [tipo, pele, cabelo, cor do cabelo, óculos]. Tipo: 0 menino, 1 menina, 2 homem, 3 mulher. Pele: 6 tons. Cabelo: 0 curto, 1 comprido, 2 cacheado, 3 preso, 4 raspado. Cor: 6. Óculos: 0 sem, 1 com.
- **PER-11** Prontos: menino de cabelo castanho curto [0,1,0,1,0]; menino negro de cabelo curto [0,5,0,0,0]; menino ruivo cacheado de óculos [0,0,2,4,1]; menina loira de cabelo comprido [1,0,1,3,0]; menina negra cacheada [1,4,2,0,0]; menina de cabelo preso e óculos [1,2,3,1,1]; homem de cabelo preto curto [2,1,0,0,0]; homem negro raspado [2,4,4,0,0]; homem grisalho de óculos [2,0,0,5,1]; mulher de cabelo preto comprido [3,2,1,0,0]; mulher negra cacheada de óculos [3,5,2,0,1]; mulher ruiva de cabelo preso [3,0,3,4,0].
- **PER-12** Karts pela cor: VERDE, VERMELHO, AMARELO, AZUL, TURQUESA, BRANCO, ROXO, GRAFITE (na ordem dos personagens).

## Mensagens do formulário
- **PER-20** "Escreva o nome e o sobrenome." · "Escolha um nome de usuário." · "Use de 3 a 12 letras, números ou _, começando por letra." · "Este nome já existe neste aparelho." · "Este nome já é de outro jogador. Escolha outro." · "De 3 a 12 letras, números ou _. É o nome que aparece no jogo." · "Conferindo o nome..." · "Nome livre." · "Nome reservado para você." · "Nome ainda não reservado: outra pessoa pode escolher o mesmo." · "Reserva pedida. A confirmação leva alguns minutos." · "Não deu para conferir agora se o nome está livre." · "Reservar no GitHub (precisa de conta)".

## Nome único entre aparelhos
- **PER-30** Lista pública de nomes na linha `usuarios` do repositório do jogo. A reserva é um pedido (issue) com título "usuario: nome" e a linha "Código: " seguida de 16 caracteres; um programa automático confere e grava. Até 5 nomes por conta.
- **PER-31** O código é a impressão digital (SHA-256, 16 primeiros caracteres) de um segredo guardado no aparelho. Só o código é publicado. Quem tem o segredo prova que o nome é seu.
- **PER-32** Reservar é opcional. Sem internet ou sem conta, joga-se do mesmo jeito.

## Ranking
- **RAN-01** Só dos jogadores do aparelho, calculado dos históricos. Geral: mais vitórias; depois mais pódios; depois menos corridas. Por pista: melhor tempo em cada cilindrada.
- **RAN-02** 16 páginas: o geral e as 15 pistas, trocadas com ◀ ▶. O jogador atual fica destacado.
- **RAN-03** Corrida abandonada conta como corrida, sem vitória. Contra o relógio não conta no geral.
