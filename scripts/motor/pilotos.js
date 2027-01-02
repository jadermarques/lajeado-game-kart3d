// Só no Kart 3D (pedidos de Jader, 27 dez 2026): oito pilotos novos e corrida sem caixas, objetos nem arremesso.
// As malhas dos karts e pilotos ficam em karts.js, na mesma ordem.
const ITEMN=['','CHIMARRÃO','BERGAMOTA','PINHÃO'];

// ---------------------------------------------------------------- karts em voxel (16 ângulos)
const CHARS=[{"n":"DOM CAPIVARA","d":"Dono de meia beira do rio","kart":"#2a8a55","shirt":"#23252d","head":"capi"},
 {"n":"ASTOR COSTELÃO","d":"Doze horas de fogo de chão","kart":"#d8302a","shirt":"#efe9dc","head":"astor"},
 {"n":"DONA CUCA","d":"Nunca chega de mãos vazias","kart":"#f0c419","shirt":"#c2453a","head":"cuca"},
 {"n":"NINA NEBLINA","d":"Surge quando a cerração abre","kart":"#2c78d8","shirt":"#7a4a2a","head":"nina"},
 {"n":"LADY GARÇA","d":"Elegante até na curva fechada","kart":"#17b3ab","shirt":"#e86f86","head":"garca"},
 {"n":"TITO CHIMARRÃO","d":"Só larga depois do último mate","kart":"#e6eaea","shirt":"#2f6b3a","head":"tito"},
 {"n":"MAX VINIL","d":"Corre no ritmo dos anos 70","kart":"#9450d8","shirt":"#f08a1e","head":"vinil"},
 {"n":"WILSON WI-FI","d":"Cai sempre na curva","kart":"#8a93a3","shirt":"#2f6fd0","head":"wilson"}];
const KCOR=['VERDE','VERMELHO','AMARELO','AZUL','TURQUESA','BRANCO','ROXO','GRAFITE'],AVS={};
