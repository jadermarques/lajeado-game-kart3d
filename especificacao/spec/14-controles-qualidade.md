# 14 · Controles, modos de tela e qualidade

## Teclado
- **CTL-01**

| Ação | Teclas |
|---|---|
| acelerar | ↑ ou W |
| frear e ré | ↓ ou S |
| virar | ← → ou A D |
| pulo e derrapagem | Espaço ou Shift esquerdo |
| turbo | X, E ou Ctrl esquerdo |
| pausa | P ou Esc |
| câmera | V, na corrida |
| foto | G |
| música liga/desliga | M (os efeitos continuam) |
| reiniciar o jogo | R |
| tela cheia | F |
| botões do controle | C (na corrida, pausa) |
| qualidade | Q, fora da corrida |

- **CTL-02** Setas e Espaço não podem rolar a página. "Apertar" conta uma vez; segurar não repete.

## Toque
- **CTL-10** Botões redondos de 64: ◀ ▶ à esquerda; TURBO (amarelo), PULO (azul), FREIO (vermelho), ACEL (verde) à direita; pausa em cima. Aparecem no modo CELULAR ou em tela de toque. Deitado, ficam por cima da imagem com 60 % de opacidade. Vários dedos ao mesmo tempo; o botão segue apertado se o dedo escorregar.

## Controle (gamepad)
- **CTL-20** Leia a cada quadro. Padrão PlayStation: X acelera (0), quadrado freia (2), R1 pula (5), bolinha turbo (1), OPTIONS pausa (9). R2 (7) sempre acelera e L2 (6) sempre freia. Direção: cruzeta ou analógico esquerdo além de 0,4.
- **CTL-21** Nos menus: cruzeta ou analógico além de 0,5; X ou OPTIONS confirma; bolinha volta; triângulo abre as opções.
- **CTL-22** Os 5 botões podem ser trocados na tela de controles e ficam em `lbk3-cfg`.
- **CTL-23** Nomes dos botões 0 a 17: `botoesControle` em `constantes.json`.

## Modos de tela
- **CTL-30** PC, TV e CELULAR. Enquanto a pessoa não escolhe, descubra: navegador de TV (Google TV, Android TV, Tizen, webOS, Bravia, Fire TV...) = TV; tela só de toque = CELULAR; senão PC. O uso principal é no computador.
- **CTL-31** Largura da imagem: 512 no PC em janela e no celular em pé. Em tela cheia, na TV e no celular deitado, acompanha a proporção da tela, de 512 a 800, em múltiplos de 4.
- **CTL-32** Tela cheia: botão ⛶ e tecla F; no celular tente travar deitado; se o navegador negar, siga sem erro.

## Qualidade
- **CTL-40** Três níveis; automático começa em ALTA no PC e LEVE na TV e no celular. A tecla Q segue LEVE → NORMAL → ALTA → AUTO e fica salvo.

| | LEVE | NORMAL | ALTA |
|---|---|---|---|
| pontos por ponto da tela, no máximo | 1 | 1,35 | 2 |
| sombras do sol | não | 1536 | 2048 |
| fachadas até | 240 m | 380 m | 480 m |
| pessoas até (detalhadas até) | 70 m (16) | 125 m (34) | 125 m (34) |
| plantas | 62 % da distância | 100 % | 100 % |
| fim da névoa | 70 % | 100 % | 100 % |

- **CTL-41** Ajuste sozinho: se a média do quadro passa de 24 ms por 1,6 s, a resolução da imagem cai × 0,84, até 45 %. O painel (HUD) continua nítido, porque é desenhado em outra camada.
- **CTL-42** A qualidade **nunca** muda a física, os tempos ou as posições.
- **CTL-43** Meta: 60 quadros por segundo no PC comum, pelo menos 30 na TV e no celular em LEVE.
- **CTL-44** Se o navegador não consegue criar a imagem 3D, o jogo original continua com o desenho do Kart 2D. Numa recriação sem o 2D, mostre uma mensagem simples no lugar.
