# Circuitos

Uma pasta por circuito com o que é só dele: `circuito.js` (regras e entrada no jogo), `circuito.json` (medidas), `circuito.py` (como o traçado foi feito), `musica.js` e os arquivos próprios. O número da pasta é o da ficha em `regras/circuitos/`. As pistas 1 a 7 são mais antigas e têm só `pista.js` (fachadas, placas, objetos e ficha), que entra pela ordem de `scripts/motor/ordem.json`. Arquivos como `rio.js`, `obras.js` e `tempestade.js` são a parte do jogo feita para aquela pista e também estão nessa ordem.

O que o site carrega continua na raiz, porque o endereço não pode mudar: `dataN.json`, `pistas/cN/`, `horizonte/`. N é o número de código da pista, pela ordem em que foi feita.

## Como uma pista entra no jogo

1. Pôr o nome da pasta no **fim** de `ordem.json` (é a ordem do menu; nunca no meio, porque recorde e link de desafio usam a posição).
2. No `circuito.js`, usar os encaixes de `scripts/encaixes.js`:

```js
const fs = require('fs'), path = require('path'), encaixe = require('../../scripts/encaixes');
module.exports = s => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  s = encaixe.codigo(s, `const C99=${JSON.stringify(M)};\nconst CIRC99={n:'NOME DA PISTA',file:'data99.json',id:99,hz:99 /* ... */};\n`);
  s = encaixe.lista(s, 'CIRC99');
  s = encaixe.relevo(s, 'V99', rel);
  s = encaixe.musica(s, fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8'));
  return s;
};
```

Se a pista precisa de algo que o jogo ainda não faz, a mudança é feita direto na peça certa de `scripts/motor/` (ou num arquivo da pasta da pista, incluído em `scripts/motor/ordem.json`), ligada por um campo da ficha (`CIR.nome`), para as outras pistas continuarem iguais. Não se troca texto do jogo no `circuito.js`.

| Pasta | N | Ficha | Arquivos |
|---|---|---|---|
| `circuitos/01-centro` | 1 | [01-centro](../regras/circuitos/01-centro.md) | benjamin.js, centro.js, pista.js |
| `circuitos/02-br-386` | 2 | [02-br-386](../regras/circuitos/02-br-386.md) | pista.js |
| `circuitos/03-taquari` | 3 | [03-taquari](../regras/circuitos/03-taquari.md) | pista.js |
| `circuitos/04-univates` | 4 | [04-univates](../regras/circuitos/04-univates.md) | pista.js |
| `circuitos/05-ponte-de-ferro` | 5 | [05-ponte-de-ferro](../regras/circuitos/05-ponte-de-ferro.md) | pista.js |
| `circuitos/06-jardim-botanico` | 6 | [06-jardim-botanico](../regras/circuitos/06-jardim-botanico.md) | pista.js |
| `circuitos/07-lajeado-by-night` | 7 | [07-lajeado-by-night](../regras/circuitos/07-lajeado-by-night.md) | pista.js |
| `circuitos/08-gp-lajeado` | 8 | [08-gp-lajeado](../regras/circuitos/08-gp-lajeado.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/09-hora-do-rush` | 9 | [09-hora-do-rush](../regras/circuitos/09-hora-do-rush.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/10-minuano` | 11 | [10-minuano](../regras/circuitos/10-minuano.md) | circuito.js, circuito.json, circuito.py, musica.js, tempestade.js |
| `circuitos/11-verao-na-beira-rio` | 12 | [11-verao-na-beira-rio](../regras/circuitos/11-verao-na-beira-rio.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/12-festa-no-parque` | 10 | [12-festa-no-parque](../regras/circuitos/12-festa-no-parque.md) | circuito.js, circuito.json, circuito.py, dados, fogos.js, musica.js |
| `circuitos/13-gp-da-br-386` | 13 | [13-gp-da-br-386](../regras/circuitos/13-gp-da-br-386.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/14-lomba-do-montanha` | 14 | [14-lomba-do-montanha](../regras/circuitos/14-lomba-do-montanha.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/15-dois-caminhos` | 15 | [15-dois-caminhos](../regras/circuitos/15-dois-caminhos.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/16-rio-taquari` | 16 | [16-rio-taquari](../regras/circuitos/16-rio-taquari.md) | circuito.js, circuito.json, circuito.py, musica.js, rio.js |
| `circuitos/17-da-lua-ao-sol` | 17 | [17-da-lua-ao-sol](../regras/circuitos/17-da-lua-ao-sol.md) | circuito.js, circuito.json, circuito.py, luar.js, musica.js |
| `circuitos/18-noite-na-mata` | 18 | [18-noite-na-mata](../regras/circuitos/18-noite-na-mata.md) | circuito.js, circuito.json, circuito.py, musica.js, susto.js |
| `circuitos/19-primavera-florida` | 19 | [19-primavera-florida](../regras/circuitos/19-primavera-florida.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/20-cidade-em-obras` | 20 | [20-cidade-em-obras](../regras/circuitos/20-cidade-em-obras.md) | circuito.js, circuito.json, circuito.py, musica.js, obras.js |
| `circuitos/21-parque-do-engenho` | 21 | [21-parque-do-engenho](../regras/circuitos/21-parque-do-engenho.md) | circuito.js, circuito.json, circuito.py, engenho.js, musica.js |
| `circuitos/22-parque-dos-dick` | 22 | [22-parque-dos-dick](../regras/circuitos/22-parque-dos-dick.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/23-lajeado-do-alto` | 23 | [23-lajeado-do-alto](../regras/circuitos/23-lajeado-do-alto.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/24-lajeado-subterraneo` | 24 | [24-lajeado-subterraneo](../regras/circuitos/24-lajeado-subterraneo.md) | circuito.js, circuito.json, circuito.py, marcas.json, musica.js |
| `circuitos/25-fundo-do-taquari` | 25 | [25-fundo-do-taquari](../regras/circuitos/25-fundo-do-taquari.md) | circuito.js, circuito.json, circuito.py, musica.js |
| `circuitos/26-lajeado-2075` | 26 | [26-lajeado-2075](../regras/circuitos/26-lajeado-2075.md) | circuito.js, circuito.json, circuito.py, futuro.py, musica.js |
