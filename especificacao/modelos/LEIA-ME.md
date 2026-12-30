# Modelos 3D

Formato: glTF binário (`.glb`) comprimido com gzip. Descomprima com `DecompressionStream('gzip')` e entregue os bytes ao leitor de glTF. Os arquivos usam três extensões do padrão: `KHR_mesh_quantization`, `EXT_meshopt_compression` (no Three.js, ligue o `MeshoptDecoder` ao `GLTFLoader`) e, quando há imagem, `EXT_texture_webp`. As cores vêm nos vértices (`COLOR_0`).

| Arquivo | Conteúdo |
|---|---|
| `kart-N-nome.glb.gz` | kart com piloto (N de 0 a 7). Nós: `corpo`, `fogo`, `pivo-J-frente` ou `-tras`, e dentro dele `roda-J-raio-R` |
| `piloto-N-nome.glb.gz` | piloto em pé, cinco poses: `dn`, `up`, `up2`, `w0`, `w1` (KAR-20) |
| `avatares.glb.gz` | 20 avatares do jogador: `tipoT-cabeloK-oculosO` (KAR-22) |
| `pessoas.glb.gz` | `corpo-perto`, `corpo-longe`, `guarda-chuva` (SPR-02) |
| `plantas.glb.gz` | 15 espécies (SPR-10); recorte pela transparência da imagem (0,42) |
| `veiculos.glb.gz` | carros, caminhões, ônibus, motos (SPR-20) |

## Dados extras por vértice
- `_MAL`: três valores de 0 a 255, metal, aspereza e luz própria. Sem ele, use superfície fosca.
- `_PILOTO` = 1: faz parte do piloto; não amassa com o kart (KAR-11).
- `_PIN` = 1: pintura; multiplique pela cor do veículo.
- `_ROD`: [distância do eixo da roda até o centro do veículo, altura do eixo (= raio), 1 se é roda]. Gire esses vértices em volta do eixo por distância ÷ raio.
- `_OSSO`: primeiro valor = osso (0 tronco, 1 e 2 pernas esquerda e direita, 3 e 4 braços esquerdo e direito, 5 cabeça); segundo = parte, que diz a cor (0 camisa, 1 perna, 2 braço, 3 pele, 4 cabelo curto, 5 cabelo longo, 6 saia, 7 sapato, 8 cabeça, 9 pescoço). Mostre só o cabelo e a saia ou calça da pessoa.
- `_GOMO`: primeiro valor 0 = tecido do guarda-chuva (feche encolhendo para o cabo), senão cabo; segundo = número do gomo, para alternar as cores.

O material é descrito no arquivo só pelo básico; o campo extra `tipo` diz como era no original: `MeshStandardMaterial` reage ao céu refletido, `MeshLambertMaterial` é fosco, `MeshBasicMaterial` não recebe luz (letreiros acesos).
