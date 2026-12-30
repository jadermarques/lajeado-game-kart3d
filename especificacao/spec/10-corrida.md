# 10 · Corrida, vácuo, recordes e resultado

## Largada e fim
- **COR-01** Montar a corrida: sorteia a chuva (ou usa a do campeonato), põe os karts no grid (PIS-20), saúde 100 %, 3 turbos. Não há itens, caixas nem armas.
- **COR-02** Contagem de 4,8 s: luzes apagadas acima de 4; luz 1 e número 3 de 4 a 3; luz 2 e número 2; luz 3 e número 1; verde ao chegar em 1, com "JÁ!". Bipe em cada luz, mais agudo no verde. A corrida e o relógio começam no verde. Na pista 13 a contagem é de 11,5 s, com "EQUIPES NO GRID" acima de 8,2 s e "LIBEREM A PISTA!" de 8,2 a 4,7 s.
- **COR-03** Volta atual = parte inteira de progresso/comprimento + 1. O tempo da volta conta de uma passagem na linha à outra. "VOLTA FINAL!" ao entrar na última, nas pistas com mais de uma volta.
- **COR-04** Termina a corrida de um kart ao completar as voltas. Quando o jogador termina: "VITÓRIA!" ou "2º LUGAR"...; 5 s depois abre o resultado. Os outros continuam correndo atrás da tela. O kart do jogador passa a ser guiado pela IA.
- **COR-05** Colocação a cada passo: quem terminou, pela hora; depois por progresso; desclassificados por último.

## Regras
- **COR-10** Contramão: movimento apontando mais de 107° para trás da pista e v > 3, por mais de 1 s: "CONTRAMÃO!" piscando.
- **COR-11** Parado: se um kart de pessoa não avança 8 m em 90 s, está desclassificado, em qualquer modo. A partir de 30 s aparece "KART PARADO!" com a contagem.
- **COR-12** Pausa (P ou Esc) congela a corrida; não existe no online. Esc na pausa: na avulsa volta ao menu; no campeonato é abandono (0 ponto); na qualificação encerra com a melhor volta feita.
- **COR-13** Quem sai (abandono ou desclassificação) some da pista. No campeonato o resto da corrida é calculado na hora, sem desenhar, para valer a ordem final de verdade.

## Parciais
- **COR-20** A cada 1/4 de volta guarda-se a hora de cada kart. Quando o jogador passa por um deles, abre por 6 s a telinha com os 8 em ordem e a diferença para ele: "-" quem está à frente, "+" quem está atrás. Quem ainda não passou tem estimativa: tempo decorrido + distância que falta / v (no mínimo 4 m/s).

## Vácuo na tela
- **VAC-01** O indicador só mostra; quem decide é a FIS-20. Aparece com um kart de 1,5 a 40 m à frente e menos de 4,5 m de lado. Textos:

| Situação | Texto | Cor |
|---|---|---|
| a 24 m ou mais | APROXIME | #9aa0b4 |
| v baixa minha / dele | ACELERE / LENTO DEMAIS | #ffd23f |
| lado ≥ 1,7 m / perto demais | ALINHE ATRÁS / APROXIME | #ffd23f |
| pegando vácuo | NO VÁCUO, com barra que enche em 0,8 s | #5fe07a |
| barra cheia, < 10 m e não mais lento | ULTRAPASSE, com seta para o lado mais livre | #5fe07a |
| alguém pega o meu | VÁCUO EM VOCÊ, com DESVIE À ESQ. ou À DIR. | #ff7a3c |
| livrou-se dele (1,4 s) | VÁCUO CORTADO, NOME PERDEU | #5fe07a |

- **VAC-02** O próprio ataque tem prioridade sobre o aviso de defesa. O quadro aparece e some em cerca de 0,2 s.

## Recordes deste aparelho
- **REC-01** Por pista e cilindrada, em `lbk3-rec`: melhor corrida, melhor volta e as últimas 30 corridas (data e hora, tempo, melhor volta, colocação, piloto). A qualificação só conta recorde de volta.
- **REC-02** Recorde de volta: taça no HUD e "RECORDE DE VOLTA!" por 3,5 s. Recorde de corrida: "NOVO RECORDE!" por 5 s e taças no resultado. O primeiro tempo de todos não comemora.
- **REC-03** Tempo no formato 1'23"45. Sem tempo: --'--"--.
- **REC-04** Os "Recordes da cidade", compartilhados entre aparelhos, entraram na 0.34.0 e ainda não estão nesta especificação (ver MUDANCAS.md).

## Resultado
- **RES-01** Lista dos 8 com colocação, cor do kart, nome e tempo; quem não terminou mostra a distância que falta para o jogador ("+42 m"); ABANDONO ou DESCLASSIF. em vermelho. Embaixo, as voltas do jogador e os recordes.
- **RES-02** Avulsa: CORRER DE NOVO, PRÓXIMA PISTA e TROCAR PILOTO. Tecla G guarda uma foto da corrida. Campeonato: coluna de pontos e VER A CLASSIFICAÇÃO. Textos e posições em `referencia/telas-corrida.md`.
