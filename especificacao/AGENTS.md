# Lajeado Bit Kart 3D: comece por aqui

Você vai construir um jogo de corrida de kart em 3D para navegador, em português do Brasil, igual ao original descrito nesta pasta. Você não vê imagens: tudo o que é visual está em texto, com medidas e cores, ou em arquivos prontos que o jogo carrega, e os testes respondem em texto.

## Regras de trabalho
1. **Uma etapa por conversa.** Abra `PROGRESSO.md` na pasta do jogo (se existir), veja a última etapa pronta e faça a próxima de `etapas/`. Leia só o que ela manda. Na etapa 8, uma pista por conversa.
2. **Não abra arquivos `.json`, `.gz` nem imagens inteiros.** Eles são para o programa carregar. Para olhar, use um comando que mostre poucos campos. Imagens: nunca.
3. **Não invente.** Números, cores, textos e nomes vêm da especificação. Se faltar algo, escolha o mais simples, avise o dono e anote em `PROGRESSO.md`.
4. **Teste antes de dizer que está pronto.** Nunca mude os valores esperados para o teste passar. O que é visual, confira por programa que responda em texto (posição na tela, cor média de uma área, quantos triângulos, se algo ficou de fora).
5. Textos do jogo exatamente como estão aqui, com acentos. Uma regra tem um código (FIS-20); cite-o nos comentários do programa e nas conversas.
6. O dono não é programador. Fale com ele em português simples, diga o que mudou e o que ele deve olhar.

## Quando houver conflito
Valores medidos em `testes/valores/` > `dados/` > `spec/` > `circuitos/` e `referencia/`. Avise o dono do conflito.

## Onde está cada assunto

| Preciso de | Arquivo | Códigos |
|---|---|---|
| ideia geral, vocabulário, pistas, pilotos | `spec/01-visao-geral.md` | GER, PIL |
| tecnologia, página, laço, estados, arte a copiar | `spec/02-arquitetura.md` | ARQ |
| pista, posição, grid, configuração, piso | `spec/03-pista.md` | PIS |
| câmera, luz, céu, horizonte, Lyall | `spec/04-camera-luz-ceu.md` | CAM, CEU |
| prédios, letreiros, fachadas | `spec/05-predios.md` | FAC |
| karts, pilotos, pessoas, plantas, veículos | `spec/06-karts-pessoas-objetos.md` | KAR, SPR |
| chuva, poças, neblina, Minuano | `spec/07-clima.md` | CLI |
| velocidade, curva, derrapagem, batida | `spec/08-fisica.md` | FIS |
| turbo e saúde do kart | `spec/08b-turbo-saude.md` | TUR, SAU |
| rivais e dificuldade | `spec/09-adversarios.md` | IA |
| trânsito na pista 9 | `spec/09b-transito.md` | TRA |
| largada, voltas, vácuo na tela, recordes, resultado | `spec/10-corrida.md` | COR, VAC, REC, RES |
| contra o relógio, fantasma, desafios | `spec/10b-contra-o-relogio.md` | TEM |
| campeonato, clipe do campeão, pódio | `spec/11-campeonato-final.md` | CPT, CLP, POD |
| telas e menus | `spec/12-telas-menus.md` | TEL |
| painel da corrida | `spec/13-hud.md` | HUD |
| teclado, toque, controle, TV, qualidade | `spec/14-controles-qualidade.md` | CTL |
| som e música | `spec/15-som-musica.md` | SOM, MUS |
| online e publicação | `spec/16-online-publicacao.md` | NET, PUB |
| perfil, avatar, nome único, ranking | `spec/17-perfil-ranking.md` | PER, RAN |
| o que só uma pista tem | `spec/18-pistas-especiais.md` | ESP, SAL, DES |
| ruas, curvas e paisagem de cada pista | `circuitos/N-*.md` | CIR |
| cada tela, texto por texto | `referencia/telas-*.md` | |
| dados prontos | `dados/LEIA-ME.md` | |
| modelos 3D | `modelos/LEIA-ME.md` | |
| como testar | `testes/LEIA-ME.md` | TST |
| o que o dono quer ao criar ou mudar pistas | `../regras/` (fora desta pasta; se não existir, siga sem ela) | |
| pedir uma alteração | `MUDANCAS.md` | |

## Etapas
1 base · 2 pista · 3 kart · 4 prédios · 5 gente · 6 corrida · 7 menus e perfil · 8 outras pistas e clima · 9 contra o relógio · 10 som, campeonato e pódio · 11 aparelhos · 12 online

## Para alterar o jogo depois de pronto
Ache a regra pelo código ou pela tabela acima, mude a especificação, depois o jogo, rode os testes do assunto e registre em `MUDANCAS.md`.
