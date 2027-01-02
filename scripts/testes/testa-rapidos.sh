#!/bin/sh
# Os testes curtos, um atrás do outro
set -e
node scripts/testes/testa-marcas.js
node scripts/testes/testa-recordes.js
node scripts/testes/testa-desempenho.js
