#!/bin/sh
# Os testes curtos, um atrás do outro
set -e
node scripts/testa-marcas.js
node scripts/testa-recordes.js
node scripts/testa-desempenho.js
