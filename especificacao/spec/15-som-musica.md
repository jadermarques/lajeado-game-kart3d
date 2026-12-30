# 15 · Som e música

Tudo é sintetizado no navegador; não há arquivos de áudio. O som só começa depois do primeiro toque ou tecla. Com a aba escondida, o áudio pausa.

## Efeitos
- **SOM-01** Nota simples: onda, frequência, duração e volume; o volume cai em curva até quase zero no fim. Ruído: ruído branco que cai em linha reta.

| Som | Receita (onda, Hz, segundos, volume) |
|---|---|
| beep (contagem) | quadrada 440, 0,25, 0,10 |
| go (JÁ!) | quadrada 880, 0,6, 0,12 |
| hop (pulo) | triângulo 300, 0,08, 0,08 |
| boost (impulso e turbo) | ruído 0,5 s 0,15 + serra 220, 0,4, 0,05 |
| bump (batida) | ruído 0,15 s 0,25 + quadrada 90, 0,15, 0,10 |
| item | quadrada 1200, 0,1, 0,06 |
| final (última volta) | quadrada 523, 659, 784, 1047 a cada 0,12 s; 0,15, 0,08 |
| win (chegada) | 523, 659, 784, 1047, 784, 1047 a cada 0,15 s; 0,2, 0,08 |

- **SOM-02** Motor: serra com filtro que corta acima de 900 Hz, volume 0,035; frequência = 50 + 5,5·v + 40 com impulso ou turbo. Toca na contagem, corrida e depois da chegada; mudo na pausa.
- **SOM-03** Pneu cantando: ruído em três faixas graves (560, 880 e 1.250 Hz) mais uma serra que varia de 450 a 650 Hz, tudo cortado acima de 1.600 Hz, volume conforme q. Acima de 9 m/s, q é o maior entre: derrapagem 0,8; (|giro|·v/V0 − 1,15)/0,6; (|a − m| − 0,1)/0,25; 2 × (força/G − 1), até 0,9; e 0,7·v/V0 ao frear acima de 14 m/s. q fica de 0 a 1 e é suavizado em 9 por segundo.
- **SOM-04** Paralelepípedo: ruído grave (até 170 Hz e um pouco em 420 Hz), volume até 0,32 conforme a velocidade (máximo em 18 m/s); o motor treme até ±4,5 Hz.
- **SOM-05** Também sintetizados: água (poça e respingo); buzina de duas notas (415 e 494 Hz); lata solta abaixo de 40 % de saúde; chuva; torcida perto da pista; roda gigante, palco e fogos da pista 12, com atraso conforme a distância.
- **SOM-06** Pista 10: vento = ruído em faixa de 300 a 820 Hz, volume 0,03 + 0,17·vento. Chuva = ruído agudo (acima de 1.500 Hz) 0,05 mais grave (até 480 Hz) 0,14·chuva². Trovão atrasado pela distância.

## Como tocar a música (`dados/musicas.json`)
- **MUS-01** A menor unidade é a semicolcheia: 60/bpm/4 segundos; 16 por compasso. Agende as notas 0,25 s antes. Volume geral 0,055.
- **MUS-02** `L` é a melodia em compassos separados por "|": número = semitons acima de `k` (nota MIDI), "-" segura a nota anterior, "." silêncio. `p` = um acorde por compasso: deslocamento em semitons + tipo (tabela `acordes`). `b` = nota base do baixo.
- **MUS-03** Campos:

| Campo | Significado |
|---|---|
| lw, lv, llp | onda, volume e filtro da melodia |
| bs, bw, bv, blp | desenho do baixo (tabela `baixos`, 16 passos, nulo = silêncio), onda, volume, filtro |
| stab | passos com acorde curto |
| arp, pad | arpejo em semicolcheias; acorde sustentado de fundo |
| dk, ds, dh | bumbo, caixa e pratos ("x" toca, "o" prato aberto, "h" suave) |
| B, dw | a partir deste compasso a melodia é dobrada uma oitava abaixo, com esta onda |
| C, cw, cv, cbs, cst, cdk, cds, cdh, H | seção C (só no centro, 8 compassos de polca): versões próprias dos campos acima; H é a segunda voz |
| once, next, crash | toca uma vez e segue para a próxima; prato no início |

- **MUS-04** Ondas: p50, p25, p12 = pulso de 50%, 25% e 12,5%; tri = triângulo; saw = serra; acc = acordeão (duas serras desafinadas ±9 centésimos de semitom, filtro 2.300 Hz). Notas longas da melodia têm vibrato de 5,6 Hz depois de 0,16 s. Eco de 3 semicolcheias, 30% de envio e 32% de repetição.
- **MUS-05** A cada 8 compassos, os 4 últimos passos viram uma virada de caixa. 

## Qual música toca
- **MUS-10** Uma trilha original por pista. Nos menus, a da pista escolhida ou da próxima etapa. As das pistas 1 a 6 usam os campos de MUS-03. A 6 tem ainda tambores de mata (`jg`) e chamados de bichos (`cl`).
- **MUS-15** As das pistas 7 a 15 têm arranjo próprio, descrito abaixo em passos de semicolcheia (0 a 15). Notas em `temas` de `musicas.json`: `ch` e `cA`/`cB` são os acordes por compasso, `bs`/`bA`/`bB` os baixos e `A`, `B`, `A8`, `B8` as melodias, como [passo, nota MIDI, duração em passos]; as versões com 8 são as terminações do 8º compasso. Forma: 16 ou 32 compassos, A B A B, com o último B mais cheio.

| Pista | Estilo | Bateria | Baixo | Acordes e melodia |
|---|---|---|---|---|
| 7 Lajeado by Night | disco | bumbo nos 4 tempos, palma em 2 e 4 | oitavas: 0, –, 12, 0, –, 0, 12, –, 0, –, 12, 0, –, 7, 12, 10 | guitarra curta nos passos 2, 4, 6, 9, 12 e 14; cordas; três partes |
| 8 GP Lajeado | eletrônica de festa | bumbo nos 4 tempos, palma em 2 e 4, rufo no fim | no contratempo | arpejo na A, acordes marcados na B |
| 9 Hora do Rush | urgente | bumbo nos 4 tempos, caixa em 2 e 4 | contínuo: 0, 0, 12, 0, 0, 12, 0, 12, 0, 0, 12, 0, 0, 12, 7, 12 | acordes nos passos 3, 6, 11 e 14; buzinas no fim dos compassos 4 (67 + 71) e 8 (68 + 71) |
| 10 Minuano | milonga gaúcha | pesa conforme o tempo fecha (escuridão > 0,3 e > 0,55) | passos 0, 3, 6, 8, 11, 14 | ver `temas` |
| 11 Verão na Beira Rio | ska de praia | bumbo em 1 e 3, caixa em 2 e 4 | colcheias 0, 0, 7, 7, 12, 12, 7, 7 | guitarra no contratempo, marimba na A, voz no refrão |
| 12 Festa no Parque | bandinha alemã | bumbo e prato de banda | 1ª e 5ª alternadas | acordeão no contratempo; na B, terça abaixo |
| 13 GP da BR-386 | hino de corrida | galope na A (0, 6, 8), reta no refrão | acompanha o bumbo | metais em serra, cordas |
| 14 Lomba do Montanha | vanera gaúcha | de baile | 0, 6 (5ª), 8, 14 (5ª abaixo) | melodia no acordeão |
| 15 Dois Caminhos | dançante, 152 bpm | leve | caminha 1ª, 3ª, 5ª, 6ª | guitarra no contratempo; na A pulso e acordeão conversam; na B em terças |

- **MUS-11** **Pressão**: na última volta, ou no último quarto nas pistas de uma volta: 14% mais rápida e um semitom acima, com mais pratos.
- **MUS-12** Fim da corrida: entre os 3 primeiros (ou qualificação com tempo), vinheta alegre e volta da vitória em laço; senão, o lamento. Usam a tônica da trilha do circuito.
- **MUS-13** Clipe: 10 compassos a 120 bpm = 20 s, ré menor que vira ré maior; os cortes caem no tempo forte. Pódio: hino em ré maior a 99 bpm, 6 compassos de entrada e 8 em laço.
- **MUS-14** As duas do final são de orquestra: `P` acordes (dois quando o compasso é dividido), `F` melodia, `E` força de 0 a 1 por compasso, `drum` (0 nada, 1 marcha, 2 cheio, 3 rufo crescente), `choir` compassos com coro. Melodia em trompas (serra dupla filtrada) e trompete uma oitava acima quando `drum` ≥ 2; cordas em acorde longo e desenho rápido; baixo, tímpanos, pratos e sino. `g` = ganho extra.

## Torcida do final
- **SOM-20** Vozes sintetizadas: serra passando por 3 filtros de vogal (`vogais`), com homens (105–160 Hz), mulheres (190–260) e crianças (300–360). Monte uma vez gritos, palmas e o coro de 14 vozes "É CAMPEÃO!" (quatro sílabas em 1,75 s) e misture.
- **SOM-21** Clipe: ronco da multidão que sobe a cada lance, gritos, assobios, e "É CAMPEÃO!" nos 3,9 e 2,1 s finais. Pódio: vibração a cada subida e troféu, mais forte no campeão; o coro na festa, a cada 1,9 s.
