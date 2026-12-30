// Lojas e prédios da Av. Senador Alberto Pasqualini, da Rua Júlio de Castilhos e da Av. Benjamin Constant
// (da Rua Santos Filho até depois da Borges de Medeiros), um por um.
// Posição: metros ao longo do eixo da rua (t0, t1) e distância do eixo até a frente (d), medidos no contorno real dos
// prédios (Overture/OSM). Nomes e números: Overture Places e placas vistas nas fotos de rua. Cores e desenho: fotos de rua
// (Mapillary, 2023 e 2024); onde não há foto o desenho é inventado e a linha leva inv: 1.
export const EIXO = {
  av: [-282.4, -150, -250, -230, -250, -250, -246.8, -290, -190.4, -870, -184.2, -910, -177.7, -930, -166.4, -950, -152.7, -970, -64.7, -1090, -43.4, -1130, -17.7, -1210, 48, -1430, 57.9, -1470, 125.9, -1650, 144.2, -1690, 157.3, -1710, 218.3, -1790, 246.7, -1830, 279.4, -1870, 300.4, -1890, 378.7, -1950, 406.5, -1970, 473.7, -2010, 500.6, -2030, 515.8, -2050, 524.6, -2070, 538.6, -2130, 533.6, -2150, 544.9, -2190, 545.6, -2210, 549.9, -2230, 599.1, -2330],
  ju: [196, 648, 174, 592, 152, 536, 130, 481, 108, 425, 86, 369, 64, 313, 42, 257, 20, 202, -2, 146, -29, 92, -59, 40, -89, -12],
  be: [-132.6, 223.1, -116.7, 261.9, -100.8, 300.8, -84.8, 339.6, -68.9, 378.5, -52.9, 417.4, -37, 456.2, -21, 495.1, -5, 533.9, 10.9, 572.7, 26.9, 611.6, 42.8, 650.5, 58.8, 689.3, 80.9, 721.6],
  md: [97.2, 716.4, 111.2, 711.2, 125.3, 706, 139.4, 700.9, 153.5, 695.7, 167.4, 690.1, 181.2, 684.4, 195.1, 678.6, 209.1, 673.2, 223.3, 668.3, 237.3, 662.9, 251.2, 657.3, 265.1, 651.7, 279, 646.1],
  ss: [-235.7, 742.9, -229.2, 759.7, -222.8, 776.6, -216.4, 793.4, -210, 810.2, -203.6, 827, -196.9, 843.7, -189.8, 860.3, -182.6, 876.8, -175.5, 893.3, -168.4, 909.8, -161.3, 926.4, -154.2, 942.9, -146.9, 959.4, -139.5, 975.8, -132, 992.2],
  ex: [-206.3, -663.2, -194.3, -663.6, -170.3, -664.5, -146.3, -665.4, -134.3, -666, -116.4, -667.4, -98.5, -669.2, -74.6, -671.7, -50.8, -675, -27.1, -678.7, -3.4, -682.3, 26.3, -686.7, 38.2, -687.9, 44.2, -688, 51, -686.7, 57.5, -684, 61, -682.6, 64.5, -678, 67.1, -672.5, 69.4, -660.7, 70.7, -648.7, 72, -636.8, 73.3, -624.9, 74.8, -613, 76.4, -601.1, 78.5, -589.3, 81.6, -577.7, 85.6, -566.4, 89.9, -555.2, 94.3, -544, 98.6, -532.8, 103, -521.6, 107.3, -510.4, 111.6, -499.2, 115.9, -488.1, 120.3, -476.9, 124.6, -465.7, 128.9, -454.5, 133.3, -443.3, 137.5, -432.1, 141.5, -420.7, 144.9, -409.2, 148.3, -397.7, 151.6, -386.2, 153.8, -374.4, 153.7, -362.4, 151, -350.8, 145.5, -340.1, 137.9, -330.8, 129.3, -322.5, 120.1, -314.8, 110.5, -307.6, 100.7, -300.7],
  sf: [-111.1, 326.4, -122.2, 330.8, -133.4, 335.1, -144.6, 339.5, -155.8, 343.9, -166.9, 348.2, -178.1, 352.6, -189.3, 357, -200.5, 361.4, -211.6, 365.7, -222.8, 370.1],
  ja: [-244, 378.4, -151.1, 606.5],
  lo: [291.6, -263.3, 349.2, -223.4, 405.1, -185.5, 517.9, -102.8, 551.9, -76.5, 636.2, -11.8],
  sm: [-9.4, -79, 85.5, -138.6, 96.1, -147.8, 158.1, -198.5, 193.1, -227.6, 203.1, -234.7, 264.9, -279.9, 286.2, -299.4],
  br: [-509.1, 1134.8, -517.8, 1141.1, -525.2, 1147.5, -537.4, 1159.8, -549.3, 1173.2, -576.4, 1205.3, -589.5, 1220.8, -603.5, 1237.2, -614.8, 1248.9, -627.8, 1262.1, -646.8, 1281.3, -664.5, 1301.3, -677.6, 1319.4, -715.9, 1381, -731, 1404.8, -745.6, 1427.5, -762.5, 1453.5, -777.8, 1474.2, -791.3, 1491.4, -800.9, 1503.4, -808.5, 1510.7, -817.9, 1518.5, -871.2, 1548.9, -909.2, 1574.5, -930.1, 1589.5, -950.7, 1607.7, -967.8, 1623.3, -1003.1, 1662.8, -1016.8, 1681.2, -1022.5, 1689.9, -1029.2, 1703.1, -1035.4, 1717.6, -1053.2, 1761.3, -1059.4, 1773.1, -1083, 1804.3, -1097, 1821.2, -1152.4, 1878.8, -1174.5, 1903.5, -1179.8, 1909.5, -1208.6, 1944.9, -1217.2, 1957.5, -1219.4, 1960.6, -1225.7, 1974.3, -1230.4, 1997, -1232, 2010, -1234.1, 2027.5, -1238.1, 2062, -1244.6, 2096, -1251.9, 2122.9, -1262.6, 2143.7, -1276.4, 2162.8, -1297.3, 2184.3, -1322, 2205.7, -1336.5, 2215.6, -1346.3, 2222.3, -1362.8, 2235.4, -1381.2, 2252.9, -1410.5, 2281.2, -1428.7, 2298.8]
};
const B = '#ffffff', K = '#17181b', OU = '#e8b93a', VM = '#d0202a', AZ = '#1f4fa8', VD = '#1f8a4a';
// [t0, t1, d, fundo, desenho]
export const AV_O = [
  [139, 158, 15, 13, { h: 5.4, cor: '#dfe6d2', base: '#4c9a50', tr: '#2f6e35', S: [['SÓ DA ROÇA', '#2f7d3a', '#ffe680', 'm', { vt: 'prat' }], ['SALÃO DE BELEZA', '#f2efe8', '#7a4a6a', 'a']], telha: '#b5583a', pa: 2 }],
  [162, 169.5, 16, 12, { h: 4.8, cor: '#efe9dc', S: [['CONSERTOS', '#e8e2d4', '#40424a', 'a', { vt: 'prat' }]], pa: 1 }],
  [170.5, 184, 16, 14, { h: 6.4, cor: '#f2c93a', base: '#f2c93a', tr: '#26241c', S: [['AGROPECUÁRIA CAMPESTRE', '#17181b', OU, 'b', { vt: 'prat' }]] }],
  [186, 198, 16, 12, { h: 6.8, n: 1, cor: '#3a3634', base: '#2a2725', tr: '#191817', S: [['BAR & GRILL', '#1d1b1a', '#f0b050', 'i', { vt: 'mesa' }]], jan: 'f', vid: '#ffd9a0' }],
  [200, 214, 16, 11, { h: 4.9, cor: '#efeae2', base: VM, tr: '#f4f2ee', S: [['LOUNGE CONVENIÊNCIA', '#c61f28', B, 'b', { vt: 'prat' }]], tol: [VM, B] }],
  [222, 239.5, 17, 24, { h: 16.4, n: 4, cor: '#c9c5bd', base: '#8f8c87', tr: '#efece6', S: [['WINNER', '#6e1a30', B, 'b', { vt: 'roupa' }], ['POINT FASHION', '#8a8d92', B, 'b', { vt: 'roupa' }]], jan: 's' }],
  [252, 269, 18, 22, { h: 18.8, n: 5, cor: '#f1f0ec', base: '#e2e2de', tr: '#9da2a6', S: [['SCHMIDT CONTABILIDADE', '#20374f', B, 'a'], ['MARIA GEORGINA', '#efe4dc', '#8a5a5a', 's', { vt: 'roupa' }]], jan: 's', al: '#9da2a6' }],
  [270, 278, 18, 12, { h: 5, cor: '#26272b', S: [['STUDIO', K, OU, 's']] }],
  [279, 293, 19, 12, { h: 4.8, cor: '#7dab6a', tr: '#e8efe0', S: [['VERDE & CIA', '#4f8a3c', B, 'a', { vt: 'prat' }]] }],
  [303, 324, 19, 14, { h: 7.6, n: 1, cor: '#0f4a4a', base: '#0d3f40', tr: '#c8d42a', S: [['SICOOB', '#0c3c3d', B, 'b', { w: 1.3 }], null], jan: 'v', topo: ['SICOOB', '#0c3c3d', '#c8d42a', 'b', {}, 9, 1.5], pa: 3 }],
  [325.5, 346, 18, 25, { h: 19.4, n: 5, cor: '#e3d3b4', base: '#cbb892', tr: '#f7f2e6', S: [['ESTÉTICA', '#f3ece0', '#8a6a3a', 's'], ['CONTÁBIL', '#e9e1cf', '#5a4a30', 'a']], jan: 's' }],
  [368, 389, 17, 20, { h: 17.6, n: 4, cor: '#e6d8bd', base: '#f4f2ec', tr: '#fbf8f0', S: [['CVC', '#ffd400', '#0a3a8a', 'b', { vt: 'movel' }], ['MILTON TINTAS', '#1f4fa8', B, 'b', { vt: 'prat' }]], jan: 's', tol: ['#0a3a8a', null] }],
  [405, 426, 15, 22, { h: 12.6, n: 2, cor: '#eef0f0', base: '#8d9296', tr: '#a5abb0', S: [['SENAYR', '#e8e8e4', '#3a3d44', 's', { vt: 'roupa' }], ['LOJA PARATI', '#f4f4f2', VM, 'b', { vt: 'roupa', w: 1.4 }]], jan: 'f' }],
  [429, 445, 18, 14, { h: 7.4, n: 1, cor: '#ece6da', S: [['TS BEBIDAS', VM, B, 'i', { vt: 'prat' }], ['SENAC', '#f08a12', '#1f3f9a', 'b']], jan: 'j' }],
  [446, 464, 17, 26, { h: 22, n: 6, cor: '#d9d6ce', base: '#f0ede6', tr: '#f7f6f2', S: [['CRESOL', '#f58220', '#0c4a3a', 'b', { w: 1.5 }], ['ESTAÇÃO 450', '#2a2d33', B, 'a', { vt: 'mesa' }]], jan: 's' }],
  [471, 488, 18, 13, { h: 7.6, n: 1, cor: '#3f78c2', base: '#3a70b6', tr: '#f08a2a', S: [['APARELHOS E ACESSÓRIOS', '#f08a2a', B, 'b', { vt: 'prat' }]], jan: 'g' }],
  [489.5, 495.5, 18, 12, { h: 4.6, cor: '#43b7b0', tr: '#e6f6f4', S: [['ARACÊ', '#2f9a94', B, 's', { vt: 'roupa' }]] }],
  [496.5, 519, 20, 21, { h: 16, n: 4, cor: '#a3a6a8', base: '#6c7074', tr: '#d8dadb', S: [['HOTEL MARIANI', '#33373c', '#f0d9a0', 's', { vt: 'movel' }]], jan: 'b', al: '#cf9a2c', topo: ['HOTEL MARIANI', '#cf9a2c', B, 'b', {}, 13, 1.4], pa: 4 }],
  [533, 545, 18, 14, { h: 5.6, cor: '#1c1d20', base: '#1c1d20', tr: '#f5c800', S: [['CAMPNEUS · PIRELLI', '#141414', '#f5d000', 'b', { vt: 'gar' }]] }],
  [548, 580, 17, 26, { posto: ['CHARRUA', '#1f8a4a', '#f5d000', '#f08a12'] }],
  [594, 610.5, 18, 20, { h: 15.6, n: 4, cor: '#b3b6b8', base: '#1f2023', tr: '#e6e7e8', S: [['GO JIU JITSU', '#141414', B, 'i'], ['BAR DO CHICO', '#4a2a18', '#f2d38a', 's', { vt: 'mesa' }], ['LOTÉRICA', '#1f5fb8', B, 'b']], jan: 's' }],
  [611.5, 625, 18, 18, { h: 5.2, cor: '#f1efea', S: [['CASA DE BOLOS', '#f4c5cc', '#7a2a3a', 'm', { vt: 'mesa' }], ['ACADEMIA', '#2a2d33', B, 'i']] }],
  [634, 654, 15, 16, { h: 7.2, n: 1, cor: '#efede6', base: '#e2ded4', S: [['BOMBRICK', '#d0202a', '#ffe14a', 'b', { vt: 'prat' }], ['TAQI', '#e2231a', B, 'b', { vt: 'movel' }]], jan: 'f' }],
  [655, 664, 15, 18, { h: 6.8, n: 1, cor: '#4b4e53', base: '#2f3236', S: [['MOTOMIL', '#c81f28', B, 'i', { vt: 'moto' }]], jan: 'f' }],
  [668, 682, 17, 12, { h: 5.6, tex: 'tij', cor: '#8a2f34', base: '#8a2f34', tr: '#3a1c1a', S: [['CASA NOSTRA', '#4a1a1e', '#f4e3c0', 's', { vt: 'mesa' }]], pergola: 1 }],
  [683, 694, 15, 22, { h: 16.4, n: 4, cor: '#8e9296', base: '#1c1d1f', tr: '#d8dadc', S: [['CONSAGRA MOTOS', '#131416', B, 'i', { vt: 'moto' }]], jan: 'f' }],
  [695, 713, 16, 24, { h: 6.8, cor: '#f6f6f4', base: '#f6f6f4', tr: VM, S: [['HONDA', '#f6f6f4', '#cc0000', 'b', { vt: 'moto', w: 2 }], ['MOTO CENTER', '#cc0000', B, 'b', { vt: 'moto' }]], totem: ['HONDA', '#cc0000', B] }],
  [716.5, 734, 16, 16, { h: 8.8, n: 1, cor: '#f4f4f2', base: '#f4f4f2', tr: '#d8202a', S: [['LOJAS BENOIT', '#d8202a', B, 'b', { vt: 'movel' }]], jan: 'v', vert: ['BENOIT', '#d8202a', B, 'd'], pil: '#d8202a' }],
  [735.5, 747, 16, 14, { h: 11.8, n: 2, cor: '#d29a2c', base: '#c48c22', tr: '#f4e6c4', S: [['DI NÁPOLI', '#7a1f1c', '#f6e2b0', 's', { vt: 'mesa' }]], jan: 'a', tol: ['#7a1f1c', null] }],
  [765, 786, 18, 16, { h: 12.4, n: 3, tex: 'tij', cor: '#c96f3c', base: '#b05c30', tr: '#ecdcc8', S: [['IMÓVEIS', '#3a4a2c', B, 'a'], ['ESCRITÓRIO', '#ecdcc8', '#5a3a24', 'a']], jan: 'g', hera: 1 }],
  [788.5, 797.6, 13, 15, { h: 10.6, n: 2, cor: '#f0e6cf', base: '#efe6d2', tr: '#fbf7ea', S: [['SURDITECH', '#1f6fc4', B, 'b']], jan: 'j', bal: 1 }],
  [820, 828, 13, 12, { h: 7.2, n: 1, cor: '#e8a7ae', base: '#e39aa3', tr: '#fbeff0', S: [['QUATRO RODAS', '#f8f2f0', '#8a2a3a', 'a']], jan: 'j', telha: '#a8553a' }],
  [833, 841.5, 12, 12, { h: 10, n: 2, cor: '#f4f3ef', S: [['SEGUROS', '#2f5a8c', B, 'a']], jan: 'j' }],
  [842.5, 865, 12, 17, { h: 9.4, n: 1, cor: '#1d1f23', base: '#1a1b1e', tr: '#cc0000', S: [['HONDA DREAM', '#cc0000', B, 'b', { vt: 'moto' }]], jan: 'v', vid: '#9fb4c4', topo: ['HONDA', '#17181b', B, 'b', {}, 8, 1.6] }],
  [870, 896, 18, 22, { h: 6.4, cor: '#d5262c', base: '#d5262c', tr: '#f6f6f4', S: [['GT PNEUS', '#d5262c', B, 'i', { vt: 'gar', w: 1.4 }], ['DUNLOP · MICHELIN', '#f5d000', '#16325c', 'b', { vt: 'gar' }], ['MAXXIS · PIRELLI', '#f08a12', '#141414', 'b', { vt: 'gar' }]], fas: 1.6, xadrez: 1 }],
  // depois da BR-386
  [1121, 1145, 12, 18, { h: 15.6, n: 4, cor: '#c6c9cb', base: '#e9eaea', tr: '#f4f5f5', S: [['CONDOMÍNIO', '#5a6066', B, 'a', { cheia: 0 }]], jan: 's', gc: '#dfe3e5' }],
  [1146, 1164, 16, 18, { h: 10.6, n: 2, tex: 'con', cor: '#b2b4b3', base: '#9a9c9b', tr: '#d2d4d3', S: [['DESTRA', '#26425f', B, 'b']], jan: 'b', al: '#c9cbca' }],
  [1165.5, 1176, 14, 24, { h: 18.4, n: 5, cor: '#e8e2d4', base: '#c8b896', S: [['ASPEN HOTEL', '#2f3f36', '#f2e2b8', 's', { vt: 'movel' }]], jan: 'j', topo: ['ASPEN', '#2f3f36', '#f2e2b8', 's', {}, 6, 1.4] }],
  [1182, 1194, 15, 22, { h: 7.2, n: 1, cor: '#e8e4da', S: [['MONTANA HOME', '#3a2a20', '#ecd9b0', 's', { vt: 'movel' }]], jan: 'f' }],
  [1198, 1226, 14, 26, { posto: ['BR', '#0f7a3c', '#ffd400', '#f6f6f2', "DOMINO'S"] }],
  [1236, 1283, 25, 27, { igrejaSC: 1 }],
  [1268, 1278, 14, 9, { h: 5, cor: '#f3f2ee', S: [['SALÃO PAROQUIAL', '#f3f2ee', '#39424c', 'a']] }],
  [1294, 1305, 20, 14, { h: 6, cor: '#f3f1ea', S: [['LOLANA', '#f7d9dd', '#8a2a4a', 'm', { vt: 'roupa' }]] }],
  [1306.5, 1318, 17, 18, { h: 7.4, n: 1, cor: '#2b2d31', base: '#232428', tr: '#5a5e64', S: [['LEGADO', '#17181b', OU, 's', { vt: 'roupa' }]], jan: 'f' }],
  [1319.5, 1343, 29, 24, { h: 8.2, cor: '#f1efe8', base: '#c8202a', tr: '#ffd200', S: [['GIRAFFAS', '#d8222a', '#ffd200', 'b', { vt: 'mesa' }]], fas: 1.8, totem: ['GIRAFFAS', '#d8222a', '#ffd200'], pa: 2 }],
  [1351, 1377, 28, 22, { h: 7.8, cor: '#1f4fa8', base: '#f2f2ee', tr: '#ffd23a', S: [['ZÉ PNEUS', '#1f4fa8', '#ffd23a', 'i', { vt: 'gar', w: 1.5 }], ['GOODYEAR', '#1a3f94', '#ffd23a', 'b', { vt: 'gar' }], ['SUL CORES', '#f07a1a', B, 'b', { vt: 'prat' }]], fas: 1.9, totem: ['ZÉ PNEUS', '#1f4fa8', '#ffd23a'] }],
  [1462, 1482, 24, 24, { h: 8.8, n: 1, cor: '#2f3b46', base: '#2a343e', tr: '#f0a01a', S: [['CERTEL', '#f4f4f2', '#0f7a3c', 'b', { vt: 'movel' }]], jan: 'v', topo: ['CERTEL', '#0f7a3c', B, 'b', {}, 8, 1.5] }],
  [1484, 1506, 23, 24, { h: 9, n: 1, cor: '#12484a', base: '#0f3f41', tr: '#c8d42a', S: [['SICOOB', '#0f3f41', B, 'b']], jan: 'v', topo: ['SICOOB', '#0c3638', '#c8d42a', 'b', {}, 9, 1.5] }],
  [1524, 1545, 21, 18, { h: 7.4, cor: '#f4f4f2', base: '#26282c', tr: '#c8102e', S: [['FARMÁCIAS SÃO JOÃO', '#c8102e', B, 'b', { vt: 'prat' }]], fas: 1.7, totem: ['SÃO JOÃO', '#c8102e', B] }],
  [1548, 1569, 19, 20, { h: 10.4, n: 2, cor: '#ddd9cf', S: [['MINUANO SUL', '#e8e4da', '#2f5a34', 'a'], ['ESCRITÓRIO', '#4a5058', B, 'a']], jan: 'f' }],
  [1610, 1640, 19, 24, { posto: ['ACCO', '#d8202a', '#f4f4f2', '#1f4fa8'] }],
  [1681, 1697, 16, 14, { h: 5.4, cor: '#e8dcc4', S: [['CEGONHA LANCHES', '#e2a01c', '#4a1a12', 'm', { vt: 'mesa' }]], telha: '#b0563a' }],
  [1715, 1778, 27, 42, { h: 9.6, tex: 'cor', cor: '#f0f0ec', base: '#f4f4f1', tr: '#1f4fb8', S: [['IMEC SUPERMERCADOS', '#1f4fb8', B, 'b', { vt: 'prat', w: 2 }], null, null], fas: 2.2, imec: 1, totem: ['IMEC', '#1f4fb8', '#ffd23a'] }],
  [1857, 1917, 34, 26, { h: 11, n: 2, cor: '#f1f2f2', base: '#1f4f94', tr: '#f08a1a', S: [['SENAI', '#1f4f94', B, 'b', {}], null, null], jan: 'f', topo: ['SENAI', '#f4f4f2', '#e2231a', 'b', {}, 10, 2], pa: 4 }],
  [1968, 1998, 18, 24, { h: 13.2, n: 3, cor: '#eceded', base: '#1a1b1e', tr: '#9ea4a8', S: [['PIMPÃO', '#17181b', '#f2c230', 'i', { vt: 'mesa' }], ['ED. ALTHAUS', '#eceded', '#3a4046', 'a']], jan: 's' }],
  [2016, 2041, 16, 18, { h: 19.4, n: 5, cor: '#8fa6bd', base: '#4a5866', tr: '#eef1f3', S: [['CAFÉ', '#3a2a20', '#f2dfb8', 's', { vt: 'mesa' }], ['IMOBILIÁRIA', '#f2f3f4', '#23466e', 'a']], jan: 's' }],
  [2048, 2071, 16, 16, { h: 10.8, n: 2, cor: '#e8e6e0', S: [['FIUTO PET', '#7ac4b8', B, 'm', { vt: 'prat' }], ['HAIR', '#2a2a2e', '#e8c890', 's']], jan: 'g', inv: 1 }],
  [2109, 2132, 16, 13, { h: 13.4, n: 3, cor: '#c8b49a', base: '#8a7356', S: [['PORCA MISÉRIA', '#7a1a1a', '#f4e0b0', 'i', { vt: 'mesa' }], ['AVANTI', '#24323e', B, 'a']], jan: 's', inv: 1 }],
  [2151, 2167, 17, 18, { h: 9.8, n: 2, cor: '#33383e', base: '#2a2e33', tr: '#c8ccd0', S: [['FINGER MÓVEIS', '#e6e2da', '#2a2e33', 'a', { vt: 'movel' }]], jan: 'v', inv: 1 }],
  [2187, 2204, 16, 14, { h: 9.6, n: 2, cor: '#e9ebe9', S: [['PLANUS ENGENHARIA', '#1f5a8a', B, 'a']], jan: 'f', inv: 1 }],
  [2240, 2254, 15, 20, { h: 7, n: 1, cor: '#e6ddcb', S: [['DALLÉ BEBIDAS', '#1f7a3c', '#ffe14a', 'b', { vt: 'prat' }]], jan: 'j', inv: 1 }],
  [2332, 2352, 18, 24, { h: 10, n: 2, cor: '#f3e2ea', base: '#e24a86', tr: B, S: [['SORVETES GELÍCIA', '#e24a86', B, 'm', { vt: 'mesa' }]], jan: 'g', tol: ['#e24a86', B], inv: 1 }],
  [2397, 2416, 16, 20, { h: 9.4, n: 2, cor: '#dfe1e0', S: [['SBB IMÓVEIS', '#1c4a78', B, 'b'], ['OUSE BARBEARIA', '#17181b', OU, 's']], jan: 'f', inv: 1 }]
];
export const AV_L = [
  [11, 44, 12, 20, { h: 7.6, n: 1, cor: '#b8babb', base: '#8f9294', S: [['MALWEE', '#f07a1a', B, 'b', { vt: 'roupa' }], ['STOCK SHOP', '#17181b', B, 'b', { vt: 'roupa' }], ['MODAS', '#efe8e0', '#7a2a4a', 'm', { vt: 'roupa' }]], jan: 'f' }],
  [45, 79, 12, 18, { h: 9.6, n: 2, cor: '#2f6fae', base: '#1d3f66', tr: '#c8d6e2', S: [['ESCRITÓRIOS', '#1d3f66', B, 'a'], null, null], jan: 'v', vid: '#8fc4f0' }],
  [87, 107, 18, 20, { h: 7.2, n: 1, cor: '#eceae4', S: [['LOJAS PRATA', '#c9ced2', '#1f2a36', 'b', { vt: 'roupa' }], ['JOALHERIA KIPPER', '#1f1a17', OU, 's', { vt: 'joia' }]], jan: 'g' }],
  [109, 117, 18, 18, { h: 6.4, cor: '#17181b', base: '#17181b', tr: '#0f8a3c', S: [['SUBWAY', '#0f7a3a', '#ffd200', 'i', { vt: 'mesa' }]] }],
  [131, 155, 21, 40, { h: 8.4, n: 1, ht: 4.6, cor: '#efe6d4', base: '#d9cdb4', tr: '#8a5a34', S: [['GALERIA ALVORADA', '#8a5a34', B, 's', { vt: 'roupa', w: 1.6 }], ['LOJAS', '#f2efe6', '#8a5a34', 'a', { vt: 'roupa' }]], jan: 'f' }],
  [167, 183.5, 20, 16, { h: 11.4, n: 2, ht: 4.6, tex: 'cor', cor: '#26282b', base: '#8a837a', texb: 'ped', tr: '#17181a', S: [['QUIERO CAFÉ', '#17181a', B, 's', { vt: 'mesa' }]], jan: 'g', tol: ['#c8202a', B], topo: ['Q', '#c8202a', B, 's', {}, 2.6, 2.6] }],
  [186, 201, 21, 15, { h: 17.4, n: 4, cor: '#e6d7bc', base: '#1f1c18', tr: '#f7f0e0', S: [['HOME', '#17150f', OU, 's', { vt: 'movel' }]], jan: 's' }],
  [203, 214, 19, 15, { h: 10.4, n: 2, cor: '#e4d6bd', base: '#7d8186', tr: '#b5653f', S: [['AUTO SURDINAS', '#7d8186', '#f58a1f', 'i', { vt: 'gar' }]], jan: 'g', topo: ['TÊXTIL', '#e4d6bd', '#7a3a24', 's', {}, 5, .9], pil: '#b5653f' }],
  [230, 243, 20, 15, { h: 5.4, cor: '#f2cf3f', base: '#1f4a34', tr: '#f2cf3f', S: [['MUNDO ANIMAL', '#1f4a34', '#ffe14a', 'b', { vt: 'prat' }]], telha: '#a9543a' }],
  [255, 270, 20, 18, { h: 6.2, cor: '#2f74c4', base: '#2a68b4', tr: '#f4f4f2', S: [['CASA DO CICLISTA', '#2a68b4', '#ff9a2a', 'b', { vt: 'moto' }]] }],
  [271, 285, 21, 18, { h: 6.8, n: 1, cor: '#ece8de', S: [['GERHARDT', '#f1ede2', '#4a3a28', 's', { vt: 'prat' }], ['ALVEAR MÓVEIS', '#5a2a1c', '#f1dfb8', 's', { vt: 'movel' }]], jan: 'j' }],
  [286.5, 299, 20, 14, { h: 6, cor: '#26292d', base: '#202326', tr: '#3a8ad0', S: [['ITEC', '#17191c', '#58b4f0', 'b', { vt: 'prat' }]] }],
  [304, 319, 18, 18, { h: 15.2, n: 4, cor: '#e2cfa8', base: '#cbb58a', tr: '#f8f1df', S: [['SESC', '#1f4f9e', '#ffd23a', 'b'], ['SESC', '#f4f4f2', '#1f4f9e', 'b']], jan: 'j' }],
  [327, 394, 18, 40, { h: 8.2, cor: '#bfe0cf', base: '#bfe0cf', tr: '#ffd400', S: [['LOJAS QUERO-QUERO', '#0f7a3c', '#ffd400', 'b', { vt: 'movel', w: 1.4 }], ['QUERO-QUERO', '#0f7a3c', '#ffd400', 'b', { vt: 'prat' }], ['MATERIAIS DE CONSTRUÇÃO', '#ffd400', '#0f5a2c', 'b', { vt: 'prat' }]], fas: 2.1 }],
  [403, 429, 19, 22, { h: 17.2, n: 4, cor: '#e8d9ba', base: '#1f5fb0', tr: '#b8926a', S: [['A MOBÍLIA', '#1f5fb0', B, 'b', { vt: 'movel' }], ['MÓVEIS', '#174a8c', B, 'a', { vt: 'movel' }]], jan: 'f' }],
  [430, 448, 18, 20, { h: 5.2, cor: '#3a3c3e', S: [['BEST AÇAÍ', '#5a1f7a', '#f4d8ff', 'm', { vt: 'mesa' }], ['OFICINA', '#2a2c2f', B, 'a', { vt: 'gar' }]] }],
  [457, 465, 20, 16, { h: 5.4, cor: '#7c7a48', base: '#6b693c', S: [['TAPEÇARIA DO VALE', '#55532e', '#f4ecc8', 's', { vt: 'movel' }]] }],
  [466, 487, 21, 18, { h: 8, n: 1, cor: '#e8dcc0', S: [['FAROL LANCHES', '#d8202a', '#ffe14a', 'b', { vt: 'mesa' }], ['GUTH', '#1f4fa8', B, 'b', { vt: 'prat' }], ['AGROPET', '#3a8a3c', B, 'b', { vt: 'prat' }]], jan: 'j' }],
  [498, 519, 18, 18, { h: 10.8, n: 2, tex: 'ped', cor: '#cbb9a0', base: '#b8a58a', tr: '#6b4324', S: [['KIKÃO LANCHES', '#8a1c1c', '#ffdf6a', 'i', { vt: 'mesa' }]], jan: 'g', tol: ['#6b4324', null], topo: ['KIKÃO', '#8a1c1c', '#ffdf6a', 'i', {}, 6, 1.5] }],
  [570, 601, 18, 26, { posto: ['BR', '#0f7a3c', '#ffd400', '#f6f6f2', 'BR MANIA'] }],
  [605, 623, 21, 18, { h: 7, tex: 'ped', cor: '#a7a39b', base: '#97938b', tr: '#4a3424', S: [['BICHO DO COCO', '#3a2a1c', '#a8d850', 'm', { vt: 'mesa' }]], pa: 3 }],
  [705, 722, 20, 20, { h: 7.8, cor: '#f4f4f2', base: '#2a2c30', tr: '#c8102e', S: [['FARMÁCIAS SÃO JOÃO', '#c8102e', B, 'b', { vt: 'prat' }]], fas: 1.8, totem: ['SÃO JOÃO', '#c8102e', B] }],
  [741, 763, 18, 19, { mc: 1 }],
  [801, 834, 21, 18, { h: 13.8, n: 3, cor: '#f3f3f0', base: '#1d1e21', tr: '#c9ccce', S: [['CONFECÇÕES', '#17181b', B, 'a', { vt: 'roupa' }], ['BEUREN', '#1f4a7a', B, 'b']], jan: 'j' }],
  // depois da BR-386
  [1159, 1171, 13, 16, { h: 5, cor: '#f3f1ea', base: '#17181b', S: [['BAITA XIS', '#141414', '#ffd400', 'i', { vt: 'mesa' }]] }],
  [1181.5, 1194, 13, 22, { h: 6, cor: '#7fc142', base: '#6cb038', tr: B, S: [['INSPIRE ENERGIA SOLAR', '#58a02c', B, 'b']] }],
  [1195, 1209, 12, 18, { h: 14.6, n: 4, cor: '#a9adb0', base: '#8a8e92', tr: '#eceeef', S: [['ARMAZÉM DA CARNE', '#7a1a1a', '#f4e4c4', 's', { vt: 'prat' }]], jan: 's', gc: '#d9dde0' }],
  [1214, 1226, 14, 17, { h: 7.8, n: 1, cor: '#efe6cf', S: [['BOUTIQUE.IN', '#9a4a28', '#fbeedd', 's', { vt: 'roupa' }]], jan: 'g' }],
  [1247, 1257, 14, 12, { h: 5.4, cor: '#17181b', base: '#17181b', tr: '#5a5e64', S: [['ELITE CELL', '#101113', '#4ac0f0', 'b', { vt: 'prat' }]] }],
  [1258.5, 1274, 14, 14, { h: 6.2, cor: '#2f2c29', base: '#26231f', S: [['THE BURGER', '#17150f', '#f4b030', 'i', { vt: 'mesa' }], ['FLOW', '#e8e4da', '#2a2a2a', 'a', { vt: 'roupa' }]] }],
  [1275, 1287, 15, 11, { h: 5.2, cor: '#16181a', base: '#16181a', tr: '#0f8a3c', S: [['SUBWAY', '#0f7a3a', '#ffd200', 'i', { vt: 'mesa' }]], guarda: '#0f8a3c' }],
  [1304, 1342, 16, 26, { posto: ['IPIRANGA', '#1f3f94', '#ffd400', '#f08a12', 'AM PM'] }],
  [1347, 1372, 14, 13, { h: 5.2, cor: '#1a1b1e', base: '#1a1b1e', tr: '#7a5a34', S: [['SEVERO GARAGE', '#141518', '#f0a030', 'i', { vt: 'mesa' }]], pa: 3 }],
  [1378, 1398, 18, 30, { h: 9.6, n: 1, cor: '#e3d2b2', base: '#cdb88f', tr: '#8a7a5a', S: [['TUBÉTIO', '#e3d2b2', '#7a1a1a', 's', { vt: 'movel' }]], jan: 'v' }],
  [1399, 1421, 18, 30, { h: 8.8, n: 1, cor: '#f1e8d2', base: '#17181b', tr: '#17181b', S: [['NOVACASA', '#17181b', '#f1e8d2', 's', { vt: 'movel', w: 2 }], ['GL AR', '#1f6fc4', B, 'b', { vt: 'prat' }]], jan: 'a' }],
  [1426, 1441, 17, 18, { h: 8.6, n: 1, cor: '#eef2f6', base: '#1f5fb8', tr: '#1f5fb8', S: [['BANRISUL', '#0f5fb0', B, 'b']], jan: 'v' }],
  [1456, 1494, 21, 32, { h: 14.6, n: 3, cor: '#dcc79e', base: '#8a5f3a', tr: '#8a5f3a', S: [['MINUANO', '#c8202a', B, 'b', { vt: 'prat', w: 1.5 }], ['ALIMENTOS', '#8a5f3a', B, 'a', { vt: 'prat' }], null], jan: 'f', frango: 1 }],
  [1518, 1537, 16, 22, { h: 7.8, n: 1, cor: '#245c3c', base: '#1a2420', tr: '#d8202a', S: [['CACHORRÃO.COM', '#d8202a', B, 'i', { vt: 'mesa' }]], jan: 'f' }],
  [1551, 1579, 18, 18, { h: 7.8, cor: '#f6f6f4', base: '#f6f6f4', tr: '#16325c', S: [['PANVEL FARMÁCIA', '#16325c', B, 'b', { vt: 'prat', w: 1.6 }], ['PANVEL', '#f07a1a', B, 'b', { vt: 'prat' }]], fas: 2, totem: ['PANVEL', '#16325c', B] }],
  [1600, 1651, 18, 20, { h: 16.4, n: 4, cor: '#b9d3e4', base: '#f3f3f0', tr: '#f6f8fa', S: [['M1 FITNESS', '#17181b', '#e8e8e8', 'i'], ['LABORATÓRIO HERMANN', '#f4f4f2', '#1f5fb8', 'a'], ['COMPRE MUITO PAGANDO POUCO', VM, B, 'b', { vt: 'prat', w: 1.4 }]], jan: 's' }],
  [1652, 1664, 16, 14, { h: 13.6, n: 3, cor: '#e8dac0', S: [['FOTO VISÃO', '#1f3f7a', B, 'b', { vt: 'joia' }]], jan: 'j' }],
  [1673, 1692, 16, 16, { h: 14.8, n: 4, cor: '#e4d4b4', base: '#c9b58c', S: [['AGRO PET', '#2f7a34', '#ffe14a', 'b', { vt: 'prat' }], ['LOTÉRICA', '#1f5fb8', B, 'b']], jan: 's' }],
  [1693, 1702, 17, 14, { h: 5.6, cor: '#3f86c4', base: '#3f86c4', tr: B, S: [['CLÍNICA', '#f4f8fb', '#1f5f9e', 'a']] }],
  [1704, 1735, 20, 18, { h: 8.2, n: 1, cor: '#f4f2ec', base: '#d8202a', tr: '#1f8a4a', S: [['MAXXI ECONÔMICA', '#d8121c', B, 'b', { vt: 'prat', w: 1.6 }], ['FARMÁCIA POPULAR', '#1f8a4a', B, 'b', { vt: 'prat' }]], jan: 'f' }],
  [1861, 1888, 17, 14, { h: 7.4, n: 1, cor: '#f3f5f7', base: '#2a5fa8', tr: '#2a5fa8', S: [['CONVALE', '#f3f5f7', '#1f4f9e', 'b']], jan: 'f' }],
  [1902, 1920, 20, 18, { h: 11, n: 2, cor: '#f4f4f2', S: [['VERA MODAS', '#efe6ea', '#8a2a5a', 'm', { vt: 'roupa' }], ['DIJOIA', '#17181b', OU, 's', { vt: 'joia' }]], jan: 's' }],
  [1934, 1949, 15, 18, { h: 7.8, n: 1, cor: '#1c2f5a', base: '#1c2f5a', tr: '#f07a1a', S: [['ASTERFARMA', '#f07a1a', B, 'b', { vt: 'prat' }]], jan: 'f' }],
  [1950, 1966, 15, 18, { h: 8.2, n: 1, tex: 'mad', cor: '#8a5a34', base: '#5a3a22', tr: '#e8dcc8', S: [['DEGASPERI', '#5a3a22', '#f4e8d0', 's', { vt: 'movel' }]], jan: 'v' }],
  [1978, 2003, 16, 14, { h: 7.6, n: 1, cor: '#2f7a44', base: '#17181b', tr: '#17181b', S: [['EMPÓRIO GASTRÔ', '#17181b', '#9ad05a', 's', { vt: 'mesa' }], ['CONDADOS', '#e8e2d4', '#4a3a28', 's', { vt: 'mesa' }]], jan: 'g', totem: ['EMPÓRIO', '#17181b', '#9ad05a'] }],
  [2006, 2031, 15, 14, { h: 13.8, n: 4, cor: '#d9dcde', base: '#8a9096', S: [['BADYNHO', '#c8202a', B, 'i', { vt: 'mesa' }], ['PAPELARIA', '#f2c23a', '#2a3a6a', 'b', { vt: 'prat' }]], jan: 's', inv: 1 }],
  [2075, 2100, 20, 16, { h: 9.8, n: 2, cor: '#e8e2d2', S: [['AVANTI ACADEMIA', '#1f2a36', '#6ad0ff', 'i'], ['STUDIO', '#e8e2d2', '#5a4a3a', 's']], jan: 'f', inv: 1 }],
  [2317, 2344, 19, 14, { h: 8.4, n: 1, cor: '#ebe5d6', S: [['ANDREA FEINE', '#f4e8ec', '#8a2a4a', 'm', { vt: 'roupa' }], ['ATELIER', '#3a3d42', B, 's', { vt: 'roupa' }]], jan: 'j', inv: 1 }]
];
// Júlio de Castilhos, da Marechal Deodoro (t = 0) até a Saldanha Marinho (t = 735). Lado leste: números ímpares.
export const JU_L = [
  [95, 111, 9.5, 18, { bib: 1 }],
  [175.5, 185, 8.6, 15, { h: 7.8, n: 1, cor: '#e8d7b4', base: '#d8c496', tr: '#8a6a3a', S: [['BAZAR SÃO PAULO', '#f2c23a', '#8a1a1a', 'b', { vt: 'prat' }]], jan: 'j', telha: '#b0563a' }],
  [185.5, 191.5, 8.6, 14, { h: 5, cor: '#26232a', base: '#26232a', S: [['VIVO', '#6a1f9a', B, 'b', { vt: 'prat' }]] }],
  [193, 240, 9, 24, { h: 25, n: 6, ht: 5, cor: '#f1ece0', base: '#e4dccb', tr: '#fbf9f2', S: [['BAZAR DREBES', '#f7f3ea', '#c8202a', 'm', { vt: 'prat', w: 1.4 }], ["SALÃO SENHOR'S", '#3a2a22', '#f1dfb8', 's'], ['CELL EVOLUTION', '#141414', '#5ad04a', 'b', { vt: 'prat' }], ['MUNDO REAL FLORES E DECORAÇÕES', '#2f6fc0', B, 'a', { vt: 'prat', w: 1.4 }]], jan: 'g', marq: ['#26282c', 2.1], topo: ['CENTRO EXECUTIVO', '#f1ece0', '#4a4438', 's', {}, 15, 1.1], pa: 4 }],
  [254.5, 267, 8.2, 20, { h: 9.4, n: 1, ht: 5, cor: '#f4f6f8', base: '#e6eaee', tr: '#0f5fb0', S: [['BANRISUL', '#0f5fb0', B, 'b', { vt: 'limpo' }]], jan: 'v', vert: ['BANRISUL', '#0f5fb0', B, 'd'] }],
  [267.5, 275, 8.4, 16, { h: 13.6, n: 3, cor: '#e4e0d8', S: [['CENTRO CLÍNICO\nE ODONTOLÓGICO', '#7a1a34', B, 'a']], jan: 'f', marq: ['#7a1a34', 1.8] }],
  [275.5, 298, 8.4, 22, { h: 22.4, n: 6, cor: '#a9adae', base: '#8d9192', tr: '#d9dcdc', S: [['CENTRALTEC', '#1f3f7a', B, 'b', { vt: 'prat' }], ['FOTOCOLOR', '#1f7ac0', '#d8f04a', 'b', { vt: 'joia' }], ['ASPECIR', '#e8e4da', '#1f4f9a', 'b']], jan: 's', gc: '#3f9a78', vid: '#a8e0c8', tol: ['#1f7ac0', '#58b04a'] }],
  [299, 321.5, 8.2, 24, { h: 18.2, n: 4, ht: 5, cor: '#f2e3b0', base: '#e2cf94', tr: '#fbf4dc', S: [['WESSEL', '#f4f4f2', '#1f5f9a', 'b', { vt: 'prat' }], ['AGAFARMA', '#f2c200', '#0f5a34', 'b', { vt: 'prat' }], ['JOALHERIA HEXSEL', '#1d1620', OU, 's', { vt: 'joia' }]], jan: 'g', pa: 3 }],
  [337, 360, 8, 20, { h: 7.9, n: 1, cor: '#bfe3cf', base: '#b2d9c3', tr: '#f6faf6', S: [['EMPÓRIO', '#c8202a', B, 'b', { vt: 'prat', w: 1.4 }], ['UTILIDADES', '#c8202a', B, 'a', { vt: 'prat' }]], jan: 'j', telha: '#b5583a' }],
  [361, 376.5, 8, 22, { h: 9.4, n: 1, tex: 'mad', cor: '#5a3d2a', base: '#26221f', tr: '#1c1a18', S: [['LOJAS CALCI', '#26221f', '#f2c230', 'b', { vt: 'roupa' }]], jan: 'v', topo: ['CALCI', '#f2c230', '#26221f', 'b', {}, 6, 1.5] }],
  [377.5, 392.5, 8, 22, { h: 9.8, n: 1, cor: '#d8dee2', base: '#c4ccd1', tr: '#8f9aa1', S: [['STAR', '#1c2a3a', B, 'b', { vt: 'roupa' }]], jan: 'v', fas: 1.3 }],
  [393, 405, 8, 20, { h: 8.6, n: 1, cor: '#f3f3f0', base: '#17181b', tr: '#d8d8d4', S: [['STATION TECH', '#101113', '#5ae05a', 'b', { vt: 'prat' }], ['JÚLIO', '#f3f3f0', '#2a2a2a', 's', { vt: 'roupa' }]], jan: 's' }],
  [418, 456, 8, 24, { h: 34.5, n: 10, ht: 5, cor: '#f3ebe6', base: '#eadfd8', tr: '#dca8a4', S: [['AGAFARMA', '#f2c200', '#0f5a34', 'b', { vt: 'prat' }], ['PANVEL', '#16325c', B, 'b', { vt: 'prat' }], ['PEQUENO MUNDO', '#5ab4e0', B, 'm', { vt: 'roupa' }], ['COMETA LIVRARIA', '#d8202a', '#ffe14a', 'b', { vt: 'prat' }]], jan: 's', topo: ['FÜHR CONTABILIDADE', '#f3ebe6', '#8a2a34', 'b', {}, 13, 1.1] }],
  [500.5, 506.5, 7.8, 18, { h: 7.6, n: 1, cor: '#0f4a36', base: '#0d3f2e', tr: '#dfe8e2', S: [['O BOTICÁRIO', '#0d3f2e', B, 's', { vt: 'joia' }]], jan: 'v' }],
  [506.8, 512, 7.8, 18, { h: 6.8, n: 1, cor: '#d8322a', base: '#c02820', S: [['PIMENTA DOCE', '#c02820', '#ffe6b0', 'm', { vt: 'roupa' }]], jan: 'g' }],
  [512.3, 518, 7.8, 18, { h: 6.8, n: 1, cor: '#e8ecf0', base: '#1f4fa0', S: [['ÓPTICA WILSON', '#1f4fa0', B, 'b', { vt: 'joia' }]], jan: 'f' }],
  [518.3, 524.2, 7.8, 18, { h: 7, n: 1, cor: '#efe3cc', S: [['PATCH WEAR', '#2a2d33', B, 'a', { vt: 'roupa' }], ['BABY KIDS', '#7ac8e8', B, 'm', { vt: 'roupa' }]], jan: 'j' }],
  [524.6, 532.7, 7.8, 18, { h: 7.4, n: 1, cor: '#f3d9e0', base: '#e8b8c6', tr: B, S: [['PETIT POÁ', '#c84a7a', B, 'm', { vt: 'roupa' }]], jan: 'g', tol: ['#c84a7a', B] }],
  [533, 541, 7.8, 18, { h: 7.4, n: 1, cor: '#e6e4de', S: [['MEGA ÓTICA', '#1f4fa8', '#ffe14a', 'b', { vt: 'joia' }], ['CHARMOSA', '#d8408a', B, 'm', { vt: 'roupa' }]], jan: 'j' }],
  [541.3, 549, 7.8, 18, { h: 7.8, n: 1, cor: '#2a2420', base: '#1f1a17', tr: OU, S: [['JOALHERIA LENZ', '#1f1a17', OU, 's', { vt: 'joia' }]], jan: 'v' }],
  [549.5, 566, 7.8, 22, { h: 16.5, n: 4, cor: '#e2dccd', base: '#cfc6b2', S: [['CONFECÇÕES', '#efece4', '#3a3a3a', 'a', { vt: 'roupa' }], ['CALÇADOS', '#8a4a24', B, 'b', { vt: 'roupa' }]], jan: 'j' }],
  [581, 594.6, 7.8, 20, { h: 8.8, n: 1, cor: '#f4f4f2', base: '#c8161c', tr: '#c8161c', S: [['ÓTICAS DINIZ', '#c8161c', B, 'b', { vt: 'joia' }]], jan: 'v', topo: ['DINIZ', '#c8161c', B, 'b', {}, 7, 1.6] }],
  [595.2, 606.8, 7.8, 22, { h: 25.8, n: 7, ht: 5.4, cor: '#ece8de', base: '#f2c200', tr: '#f7f5ee', S: [['BIG DA JÚLIO', '#d8121c', '#ffe600', 'i', { vt: 'prat', w: 1 }]], fas: 1.7, jan: 'j', tol: ['#d8121c', '#ffe600'], topo: ['BIG', '#d8121c', '#ffe600', 'i', {}, 5.4, 2.4, .5, 17.6], vert: ['BIG', '#d8121c', '#ffe600'] }],
  [607.4, 620.6, 7.8, 20, { h: 9.6, n: 1, cor: '#ecebe6', base: '#26282c', S: [['PATTUSSI', '#26282c', B, 's', { vt: 'roupa' }], ['ESPAÇO VISÃO', '#1f8a9a', B, 'a', { vt: 'joia' }]], jan: 'f' }],
  [621, 638.6, 7.8, 20, { h: 8.8, n: 1, cor: '#efe8da', base: '#4a2414', S: [['CACAU SHOW', '#4a2414', '#f2dfb0', 'm', { vt: 'prat' }], ['ÓTICA MERCADÃO', '#1f3f8a', '#ffd400', 'b', { vt: 'joia' }]], jan: 'g' }],
  [639.4, 650.4, 7.8, 20, { h: 7.8, cor: '#f4f4f2', base: '#f4f4f2', tr: '#c8102e', S: [['FARMÁCIAS SÃO JOÃO', '#c8102e', B, 'b', { vt: 'prat' }]], fas: 1.8 }],
  [665, 676.5, 7.8, 22, { h: 9, n: 1, cor: '#1f3f9a', base: '#1a3684', tr: '#ffd400', S: [['LOJAS BECKER', '#1f3f9a', B, 'b', { vt: 'movel' }]], jan: 'v', topo: ['BECKER', '#ffd400', '#1f3f9a', 'b', {}, 7, 1.6] }],
  [677, 698, 7.8, 20, { h: 8, n: 1, cor: '#e8e2d6', S: [["YOUNG'S", '#26292d', B, 'i', { vt: 'roupa' }], ['ÓTICA SUÍÇA', '#d8121c', B, 'b', { vt: 'joia' }], ['MODAS', '#efe0e6', '#8a2a5a', 'm', { vt: 'roupa' }]], jan: 'j' }],
  [700, 730, 8.4, 24, { h: 13.4, n: 2, ht: 5.4, cor: '#eef1f4', base: '#1f5fb0', tr: '#1f5fb0', S: [['CAIXA', '#1f5fb0', B, 'b', { d: caixa }], null, null], fas: 1.6, jan: 'f', topo: ['CAIXA', '#1f5fb0', B, 'b', { d: caixa }, 10, 1.9], al: '#f08a12' }]
];
function caixa(g, W, H, escreve, R) { R(g, '#1f5fb0', 0, 0, W, H); escreve(g, 'CAI', W * .08, H * .12, W * .36, H * .8, '#ffffff', 'b'); escreve(g, 'XA', W * .56, H * .12, W * .3, H * .8, '#ffffff', 'b'); g.strokeStyle = '#f08a12'; g.lineWidth = H * .13; g.beginPath(); g.moveTo(W * .46, H * .16); g.lineTo(W * .57, H * .86); g.moveTo(W * .57, H * .16); g.lineTo(W * .46, H * .86); g.stroke(); }
export function lili(g, W, H, escreve, R) { // "li (presente) li" em letras brancas sobre preto
  R(g, '#121214', 0, 0, W, H); escreve(g, 'li', W * .06, H * .08, W * .3, H * .84, '#ffffff', 'b'); escreve(g, 'li', W * .64, H * .08, W * .3, H * .84, '#ffffff', 'b'); const s = H * .5, x = W / 2 - s / 2, y = H * .4; R(g, '#d8182a', x, y, s, s * .95); R(g, '#a81020', x - s * .06, y - s * .02, s * 1.12, s * .22); R(g, '#ffffff', x + s * .43, y, s * .14, s * .95); g.strokeStyle = '#ffffff'; g.lineWidth = s * .1; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(W / 2 + q * s * .2, y - s * .16, s * .2, s * .12, q * .5, 0, 7); g.stroke(); }
}
export const JU_O = [
  [25, 47, 9, 18, { h: 9.6, n: 2, cor: '#e7ddc6', S: [['POLLY DOG', '#f2a23a', '#4a1a12', 'm', { vt: 'prat' }], ['PET SHOP', '#5ab4a8', B, 'b', { vt: 'prat' }]], jan: 'j' }],
  [77.5, 99, 8.6, 18, { h: 7.8, n: 1, cor: '#d9c9ac', base: '#c4b08c', S: [['IDEAL TATTOO', '#17181b', B, 'i'], ['LANCHERIA 3 PASSOS', '#c8202a', '#ffe14a', 'b', { vt: 'mesa' }]], jan: 'j', telha: '#a9533a' }],
  [103.5, 122, 8.6, 18, { h: 10.8, n: 2, cor: '#f0ece2', S: [['CRIATIVA CALÇADOS', '#d8408a', B, 'b', { vt: 'roupa' }], ['EXCLUSIVA MODAS', '#17181b', OU, 's', { vt: 'roupa' }]], jan: 'f' }],
  [130.5, 158, 8.6, 20, { h: 13.8, n: 3, cor: '#dfe2e2', S: [['CELLCOM', '#1f6fd8', B, 'b', { vt: 'prat' }], ['MABELLE', '#f0dfe4', '#8a2a4a', 'm', { vt: 'roupa' }], ['LANCHES', '#e8a01c', '#4a1a12', 'b', { vt: 'mesa' }]], jan: 's' }],
  [175.5, 183.4, 8.6, 15, { h: 5.8, cor: '#e8c88a', base: '#d8b470', tr: '#7a4a24', S: [['CASA DO ARTESÃO', '#7a4a24', '#f8ecd0', 'm', { vt: 'prat' }]], telha: '#b5583a' }],
  [184, 195.4, 8.6, 18, { h: 9, n: 1, cor: '#efe0b8', base: '#e4d2a2', tr: B, S: [['RESTAURANTE CAIXEIRAL', '#5a1f1c', '#f6e2b0', 's', { vt: 'mesa' }]], jan: 'a', telha: '#a9533a' }],
  [196.5, 216, 8.8, 18, { h: 8, n: 1, cor: '#3f7fd0', base: '#356fbc', tr: B, S: [['MUNDO REAL', '#2f62a8', B, 'b', { vt: 'prat', w: 1.4 }], ['DECORAÇÕES', '#f4f6f8', '#2f62a8', 'a', { vt: 'movel' }]], jan: 'g' }],
  [217, 240, 8.4, 24, { h: 25.8, n: 7, ht: 5, cor: '#e2dfd6', base: '#d0ccc0', tr: '#f6f4ec', S: [['ITAÚ', '#f07a1a', '#1f3f94', 'b', { w: 1 }], ['SANTANDER', '#ec1c24', B, 'b', { w: 1.2 }]], jan: 's' }],
  [253.4, 265.6, 8.2, 18, { h: 12.2, n: 2, cor: '#f5f5f2', base: '#1a1b1e', tr: '#dcdedd', S: [['FORMA', '#141518', B, 'b', {}]], jan: 'f', topo: ['ACADEMIA EM FORMA', '#141518', B, 'i', {}, 10, 1.2] }],
  [266.3, 284, 8.2, 22, { h: 10, n: 1, ht: 5, cor: '#f4f4f2', base: '#0f7a3c', tr: '#f0a01a', S: [['LOJAS CERTEL', '#0f7a3c', B, 'b', { vt: 'movel' }]], jan: 'v', topo: ['CERTEL', '#f4f4f2', '#0f7a3c', 'b', {}, 8, 1.5] }],
  [285, 297.3, 8.2, 16, { h: 5.4, cor: '#dcd6c8', S: [['BRED CAPAS', '#f2b8c8', '#7a1a3a', 'm', { vt: 'joia' }], ['CELULARES', '#26282c', '#58c0f0', 'b', { vt: 'prat' }]] }],
  [298.5, 321.6, 8.2, 22, { h: 11.4, n: 2, cor: '#ecebe8', base: '#17181b', S: [['CLARO', '#d8121c', B, 'b', { vt: 'prat' }], ['HG SMART', '#1f2a36', '#6ad0ff', 'b', { vt: 'prat' }], ['LUPO', '#101113', B, 's', { vt: 'roupa' }]], jan: 'f' }],
  [334.6, 351, 8.2, 24, { h: 11.4, n: 2, ht: 4.8, cor: '#f6f5f1', base: '#e8e6df', tr: '#d0202a', S: [['CASA AMERICANA', '#d0202a', B, 'b', { vt: 'movel' }]], jan: 'f', topo: ['CASA AMERICANA', '#f6f5f1', '#d0202a', 'b', {}, 12, 1.4] }],
  [352, 369, 8.2, 20, { lili: 1 }],
  [369.6, 377, 8.2, 18, { h: 7.8, n: 1, cor: '#2a2c30', base: '#1f2124', tr: '#4a4e54', S: [['VANUSA ESPORTES', '#1f2124', '#ffb020', 'i', { vt: 'roupa' }]], jan: 'v' }],
  [377.5, 384.5, 8.2, 18, { h: 8.2, n: 1, cor: '#e06a10', base: '#d05f0c', tr: B, S: [['MULTISOM', '#e06a10', B, 'b', { vt: 'prat' }]], jan: 'v' }],
  [385, 391, 8.2, 18, { h: 7.6, n: 1, cor: '#17181b', base: '#17181b', tr: '#5a5e64', S: [['REGGLA', '#17181b', B, 's', { vt: 'roupa' }]], jan: 'g' }],
  [391.5, 398, 8.2, 18, { h: 8.2, n: 1, cor: '#ecb8bc', base: '#e4a8ae', tr: B, S: [['A FAVORITA', '#7a1a34', '#fbe6ea', 'm', { vt: 'roupa' }]], jan: 'j', tol: ['#7a1a34', null] }],
  [398.5, 406, 8.2, 18, { h: 7.2, n: 1, cor: '#efeae0', base: '#c8102e', S: [['CASA DO CABELO', '#5a2a6a', B, 'm', { vt: 'prat' }], ['MONDÊ', '#f2f0ea', '#8a2a3a', 's', { vt: 'roupa' }]], jan: 'g' }],
  [417.5, 436.6, 8.2, 20, { h: 8.6, n: 1, cor: '#5aa84a', base: '#4a9a3c', tr: '#ffe14a', S: [['FARMÁCIA PREÇO POPULAR', '#2f7a2c', '#ffe14a', 'b', { vt: 'prat', w: 1.4 }], ['PAYOL PRESENTES', '#7a1f5a', B, 'm', { vt: 'prat' }]], jan: 'f' }],
  [437.2, 450.4, 8.2, 20, { h: 7.8, n: 1, cor: '#eee9dd', S: [['PONTO FORTE', '#d8202a', B, 'b', { vt: 'roupa' }], ['BLAU BLAU', '#1f3f9a', B, 'm', { vt: 'roupa' }]], jan: 'j' }],
  [451, 461, 8.2, 18, { h: 7.4, n: 1, cor: '#cfe0b8', base: '#5a8a3c', S: [['SERMAISNATURA', '#4a7a30', B, 's', { vt: 'prat' }]], jan: 'g' }],
  [469, 483.4, 8.2, 26, { h: 11.8, n: 2, ht: 5, cor: '#f2f1ee', base: '#e8e6e2', tr: '#c8202a', S: [['LOJAS POMPÉIA', '#c8202a', B, 'b', { vt: 'roupa' }]], jan: 'v', topo: ['POMPÉIA', '#c8202a', B, 'b', {}, 9, 1.7] }],
  [497, 519, 8.4, 26, { h: 15.4, n: 3, ht: 5.4, cor: '#e0dccf', base: '#c8c2b0', tr: '#ffe600', S: [['BANCO DO BRASIL', '#ffe600', '#1f3f9a', 'b', {}]], jan: 'b', al: '#ece8dc', topo: ['BANCO DO BRASIL', '#1f3f9a', '#ffe600', 'b', {}, 11, 1.3] }],
  [520, 530, 8.2, 20, { h: 7.8, n: 1, cor: '#eef0e6', base: '#2f5a2c', S: [['GRAN NATTHU', '#2f5a2c', '#e8f0b8', 's', { vt: 'prat' }]], jan: 'g' }],
  [530.5, 542.7, 8.2, 26, { h: 9.8, n: 1, ht: 5, cor: '#0f86d8', base: '#0b78c4', tr: B, S: [['MAGAZINE LUIZA', '#0b86de', B, 'b', { vt: 'movel' }]], jan: 'v', topo: ['MAGALU', '#0b86de', B, 'b', {}, 7, 1.5] }],
  [543.2, 550.4, 8.2, 18, { h: 7.4, n: 1, cor: '#e3dccb', S: [['SCHROEDER', '#1f2a44', OU, 's', { vt: 'joia' }], ['SMARTCELL', '#26282c', '#58e08a', 'b', { vt: 'prat' }]], jan: 'j' }],
  [551, 567, 8.2, 22, { h: 9.6, n: 1, cor: '#f4f2ee', base: '#d8121c', tr: '#1f8a4a', S: [['MAXXI ECONÔMICA', '#d8121c', B, 'b', { vt: 'prat' }]], fas: 1.6, jan: 'f' }],
  [582, 604.8, 8.2, 24, { h: 32, n: 9, ht: 5, cor: '#dcd6c8', base: '#c8c0ae', tr: '#f4f1e8', S: [['PONTO FORTE', '#d8202a', B, 'b', { vt: 'roupa' }], ['MULTICELL', '#20242c', '#ffd400', 'b', { vt: 'prat' }], ['CALÇADOS', '#f2f0ea', '#8a2a24', 'a', { vt: 'roupa' }]], jan: 's' }],
  [605.4, 618.4, 8.2, 18, { h: 9.6, n: 1, cor: '#f0efec', base: '#c8202a', S: [['ÓTICAS CAROL', '#c8202a', B, 'b', { vt: 'joia' }], ['LU HAIR', '#17181b', '#f0c8a0', 'm']], jan: 'f' }],
  [619, 662, 8.4, 30, { hbb: 1 }],
  [664, 685, 8.2, 20, { h: 12.6, n: 3, cor: '#e8e4d8', S: [['JOALHERIA E ÓTICA BRASIL', '#0f5a34', '#ffe14a', 'b', { vt: 'joia', w: 1.4 }], ['CLÍNICAS', '#f2f4f6', '#1f5f8a', 'a']], jan: 'j' }],
  [686, 698.6, 8.2, 20, { h: 8.2, n: 1, cor: '#ff9ad8', base: '#f48acb', tr: B, S: [['ÓTICA OTTO', '#1f3f7a', B, 'b', { vt: 'joia' }], ['DÉIA SORVETERIA', '#ff6ac4', B, 'm', { vt: 'mesa' }]], jan: 'j' }],
  [699, 712.6, 8.2, 22, { h: 9.4, n: 1, cor: '#f3f1ec', base: '#1f4f8a', tr: '#1f4f8a', S: [['LOJAS DULLIUS', '#1f4f8a', B, 'b', { vt: 'roupa' }]], jan: 'v', topo: ['DULLIUS', '#f3f1ec', '#1f4f8a', 'b', {}, 8, 1.4] }],
  [713.2, 729.6, 8.2, 20, { h: 10.6, n: 2, cor: '#ddd6c6', S: [['CENTRAL FM', '#1c1c1f', '#ffd400', 'b'], ['CALÇADOS', '#8a4a24', B, 'b', { vt: 'roupa' }]], jan: 'g' }]
];

// Av. Benjamin Constant, metros a partir da Alberto Torres, no sentido da Igreja Matriz. BE_L: lado do Café Barbera; BE_O: lado da Brava Forma.
// Desenho pelas fotos 360 do Mapillary (santamariense, 21/02/2024, CC BY-SA 4.0). As fotos não entram no jogo.
const pinta = (cor, tr) => ({ cor, base: cor, tr });
export const BE_L = [
  [113, 128, 10, 16, { h: 17, n: 4, cor: '#cfc6b2', base: '#8f8a80', tr: '#e8e2d2', S: [['CAFETERIA', '#a8281e', B, 's', { vt: 'mesa' }], ['ESCRITÓRIO', '#efe9dc', '#5a4a30', 'a']], jan: 's' }],
  [128.4, 137, 10, 15, { h: 10.2, n: 2, cor: '#b5b1a8', base: '#8e8a82', tr: '#d6d2c8', tex: 'con', S: [['ESTÉTICA', '#e9e6de', '#4a4a4a', 'a']], jan: 'j' }],
  [137.6, 143.6, 12, 10, { h: 4.6, cor: '#ece4d4', tr: '#f6f2e8', telha: '#c0592f', S: [null] }],
  [144.2, 161, 10.5, 12, { h: 4.3, ...pinta('#8f9290', '#c9ccca'), telha: '#77787a', texb: 'tij', base: '#a8714c', S: [['CONSTRUTORA ZAGONEL', '#a8714c', '#1f4fa8', 'b', { w: 1.2 }], null] }],
  [163, 187, 10, 14, { h: 36, n: 10, cor: '#80584f', base: '#e6dfcd', tr: '#efe8d8', S: [['CAFÉ BARBERA', '#1f1f22', '#f0593a', 's', { vt: 'mesa', w: 1.6 }], ['CAFÉS E SUCOS', '#1f1f22', '#e8e2d2', 'a', { vt: 'mesa' }]], jan: 's', gc: '#2f4468', pil: '#ece5d4', lat: '#80584f' }],
  [194, 213, 10, 20, { posto: ['IPIRANGA', '#ffd400', '#0a3a8a', '#1f4fa8'] }],
  [219, 226, 9, 16, { h: 7.4, n: 1, ...pinta('#b9bdbd', '#d6d9d8'), S: [null], jan: 'c' }],
  [226.2, 233, 9, 16, { h: 8, n: 1, cor: '#2f4f44', base: '#1f2522', tr: '#3f6a5a', S: [['SD MODAS', '#17201c', '#d6e8de', 'a', { vt: 'roupa' }]], jan: 'f' }],
  [233.2, 241, 9, 16, { h: 8.4, n: 1, cor: '#b04e34', base: '#8a3b28', tr: '#c8644a', S: [['CONSULTORIA', '#1f3f8a', B, 'b']], jan: 'j' }],
  [241.2, 248, 9, 16, { h: 7.6, n: 1, cor: '#a9aba4', base: '#2f3a36', tr: '#3f5a50', S: [['PROVALE', '#26332e', B, 'a']], jan: 'f' }],
  [248.2, 259, 9, 16, { h: 7.8, n: 1, cor: '#85857f', base: '#3a3a38', tr: '#4f9a8a', tex: 'con', S: [['KING KOIL', '#33312f', B, 'i', { vt: 'movel', w: 1.4 }], ['SONHAR', '#26262a', B, 's', { vt: 'movel' }]], jan: 'j', pil: '#4f9a8a' }],
  [272, 287, 9, 11, { h: 7.8, n: 1, cor: '#efe9d6', base: '#e6ddb8', tr: '#f6f2e4', telha: '#6e4a3a', S: [null], fechado: 1, jan: 'j' }],
  [288, 297.5, 10.5, 13, { h: 5.4, tex: 'tij', cor: '#8a5a4c', base: '#8a5a4c', tr: '#f0ece2', S: [null] }],
  [298.6, 306, 14, 14, { h: 5.6, cor: '#e2d3b4', base: '#e2d3b4', tr: '#f4ecd8', telha: '#a8502f', S: [null], fechado: 1, faz: (Q, L) => { Q.placa(['VENDE', B, VM, 'b'], 1, 2.6, 1.2, 1.9, 0, .1); } }],
  [307.4, 328, 10.8, 14, { h: 6.4, ...pinta('#33363a', '#1f2124'), tex: 'zin', S: [['DL MOTORS', '#1b1d20', B, 'i', { vt: 'moto' }]] }],
  [331, 343, 12, 9, { h: 3.8, ...pinta('#4a4c50', '#2a2c30'), S: [['VEÍCULOS', '#2a2c30', B, 'i', { vt: 'moto' }]] }],
  [452, 475, 12.2, 17, { h: 6.8, ...pinta('#2c3a46', '#22303c'), S: [['ÓTICA', '#22303c', B, 's', { vt: 'prat' }], ['CAIXA', '#1f5fb0', B, 'b', { w: 1.4 }]], topo: ['AGRO CAIXA', '#1f5fb0', '#ffd23a', 'b', {}, 9, 1.2] }],
  [478, 484.6, 10, 16, { h: 5.6, ...pinta('#8a5a38', '#5a3a24'), S: [['ORTOBOM', '#1f2f9a', B, 'b', { vt: 'movel' }]] }],
  [485, 500, 9, 24, { h: 11.4, n: 2, cor: '#3a4650', base: '#2b343c', tr: '#22292f', S: [['LOJA', '#c8282e', B, 'b', { vt: 'roupa' }], null], jan: 'v' }]
];
export const BE_O = [
  [112, 134, 14, 22, { h: 11, n: 2, cor: '#a39478', base: '#6f6656', tr: '#c4b698', tex: 'con', S: [['STAR', '#26262a', '#f07a2a', 'i', { vt: 'prat' }], ['ESCREVA O FUTURO', '#2a2a2e', '#d6d6d6', 'a', { w: 1.6 }]], jan: 'f' }],
  [135.5, 145.5, 14, 10, { h: 3.9, ...pinta('#2b2c30', '#1c1d20'), S: [['HB DENTAL DESIGN', '#17181b', B, 'a']] }],
  [160, 182, 16, 18, { h: 26, n: 7, cor: '#e0d0a8', base: '#d2c096', tr: '#b0844e', S: [null], fechado: 1, jan: 's', gc: '#b98d58' }],
  [195, 206, 12, 18, { h: 19, n: 4, cor: '#7f6a50', base: '#4f4336', tr: '#a08a6a', tex: 'tij', S: [['LOJA 10', B, VM, 'b', { vt: 'prat' }]], jan: 'j', bay: 3.6 }],
  [206.4, 214.5, 12, 16, { h: 6.6, ...pinta('#7a6448', '#5a4934'), S: [['SUPER LOJA', '#1f8a4a', '#ffe14a', 'b', { vt: 'prat' }], ['FLOR DE LIS', '#d9d6ce', '#6a6258', 's', { vt: 'roupa' }]] }],
  [215, 227, 12.3, 18, { h: 14, n: 3, cor: '#cfd6b4', base: '#b8bfa0', tr: '#e8ecd8', S: [['LANCHERIA', '#e8c83a', '#8a1a1a', 's', { vt: 'mesa' }], ['BAZAR', '#1f7a4a', B, 'b', { vt: 'prat' }]], jan: 's' }],
  [236, 246, 12.4, 18, { h: 6.8, ...pinta('#eceeec', '#1f8a4a'), S: [null] }],
  [246.4, 257, 12, 24, { h: 16, n: 3, cor: '#dfe8f0', base: '#26262a', tr: '#3a5f9a', S: [['BOM NEGÓCIO', '#1b1b1e', '#d6d2c0', 'a', { vt: 'movel' }]], jan: 'v', vid: '#8fb4e8', pil: '#3a5f9a' }],
  [274, 287, 9, 15, { h: 8.8, n: 1, cor: '#ead9a6', base: '#e2cf98', tr: '#d2b878', S: [['FRUTAS E VERDURAS', '#4a6a2a', '#ffe9a0', 'b', { vt: 'prat' }]], jan: 'j' }],
  [287.6, 298, 13, 18, { h: 26, n: 7, cor: '#5b6b88', base: '#3a4048', tr: '#3a4a68', S: [null], jan: 'v', vid: '#6f94e8', pil: '#7a8088' }],
  [299, 310, 11, 18, { h: 11, n: 2, cor: '#cdc6b6', base: '#8f8a7e', tr: '#e6e0d2', S: [['CLÍNICA', '#1f2f5a', B, 'b']], jan: 's' }],
  [311, 319.4, 9.5, 14, { h: 7.6, n: 1, cor: '#c9b48c', base: '#a88f66', tr: '#6a4c34', telha: '#4f3a30', S: [['PIZZARIA', '#efe9da', '#b0261e', 's', { vt: 'mesa' }]], jan: 'j' }],
  [320, 341, 9.3, 14, { h: 14.6, n: 3, cor: '#d6cab0', base: '#2a2a2c', tr: '#6a5c48', S: [['D MOTORS', '#1c1d20', B, 'i', { vt: 'moto' }], ['DIREITO PREVIDENCIÁRIO', '#1c1d20', B, 'a', { w: 1.5 }]], jan: 'b', al: '#77695a' }],
  [360, 390, 9, 15, { h: 12.6, n: 2, cor: '#e2dac8', base: '#d6ccb6', tr: '#f2ecdc', S: [null, ['CEAPAC', '#b02a22', B, 'b', { w: 1.2 }]], marq: ['#e8e0cc', 1.4], jan: 'j', bay: 3 }],
  [406, 440, 10, 19, { h: 11.6, n: 2, cor: '#b9b7b0', base: '#26262a', tr: '#d9d7d0', S: [['MARCHESE', '#1c1c20', B, 's', { vt: 'prat' }], ['IMÓVEIS', '#e8e6e0', '#33373c', 'a'], ['PRESENTES', '#a8281e', B, 'b', { vt: 'prat' }]], jan: 'f', vid: '#7a8894' }],
  [453, 459, 10.4, 14, { h: 7.4, ...pinta('#2a2b2f', '#1b1c1f'), S: [['BRAVA FORMA', '#1b1c1f', B, 'b', { vt: 'movel' }]] }],
  [459.2, 476, 10.8, 14, { h: 5.8, cor: '#e4e4e0', base: '#e4e4e0', tr: '#33353a', S: [['SOFÁS · TAPETES', '#33353a', B, 'a', { vt: 'movel' }], ['TECIDOS', '#33353a', B, 'a', { vt: 'movel' }]], tol: ['#26272b', null] }],
  [486, 498, 15, 18, { h: 4.8, ...pinta('#8a9296', '#1c1d20'), S: [['CONZATTI', '#17181b', B, 's']] }],
  [506, 523, 11.7, 30, { h: 10.4, ...pinta('#3a3f46', '#2a2e34'), tex: 'zin', S: [['IGREJA LAGOINHA', '#1f2226', B, 'a']], topo: ['LAGOINHA', '#1f2226', B, 'b', {}, 9, 1.6] }]
];
// Rua Marechal Deodoro, metros a partir da Benjamin, no sentido da Igreja Matriz. MD_L: lado da Praça; MD_O: lado da Brigada Militar.
// Fotos de rua: Mapillary, 21/02/2024. Placas ilegíveis ficam sem nome.
const vaos = (Q, L) => { const n = Math.max(2, Math.round(L / 3.4)), w = L / n; for (let i = 0; i < n; i++) { const c = w * (i + .5); if (i === (n > 3 ? 1 : 0)) Q.cx(c - .5, c + .5, 0, 2.2, 0, .06, '#6a4a34', 'por', 'fed'); else { Q.cx(c - .85, c + .85, .95, 2.35, 0, .05, '#e9e2d2', 'br', 'fedcb'); Q.cx(c - .7, c + .7, 1.08, 2.22, .05, .08, '#8a98a0', 'j1', 'f'); } } };
const casa = (h, cor, telha, mais = {}) => ({ h, ...pinta(cor, '#e9e2d2'), telha, S: [null], fechado: 1, faz: vaos, ...mais });
// telhado de duas águas com a empena virada para a rua
const aguas = (Q, L, dep, h, alt, col) => { const m = L / 2, k = alt / m * .4; for (const [a, b] of [[-.4, m], [m, L + .4]]) { const y = a => h + .1 + (a < 0 || a > L ? -k : 0) + (a === m ? alt : 0); for (const z of [0, .12]) { const q = [Q.P(a, y(a) + z, .4), Q.P(b, y(b) + z, .4), Q.P(b, y(b) + z, -dep - .3), Q.P(a, y(a) + z, -dep - .3)]; Q.q4(z ? q : q.reverse(), z ? col : '#8a8478', z ? 'tel' : undefined); } Q.q4([Q.P(a, y(a), .4), Q.P(b, y(b), .4), Q.P(b, y(b) + .12, .4), Q.P(a, y(a) + .12, .4)], '#8a8478'); } };
const oitao = (h, cor, telha, alt, mais = {}) => ({ h, ...pinta(cor, '#e9e2d2'), S: [null], fechado: 1, laje: telha, faz: (Q, L, dep) => { vaos(Q, L); Q.frontao(0, L, h, alt, -dep, 0, cor); aguas(Q, L, dep, h, alt, telha); }, ...mais });
export const MD_L = [
  [55, 75, 9, 15, { h: 4.6, ...pinta('#2c2a2c', '#9e241d'), pla: '#a8281f', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(-.05, L + .05, 3.6, 4.7, 0, .3, '#a8281f'); for (let i = 0; i < 6; i++) Q.cx(4 + i * 2.4, 4.3 + i * 2.4, 0, 3.6, 0, .08, i % 3 === 2 ? '#1f5a44' : '#b8402a', 'br', 'fed'); Q.cx(.6, 3.4, 0, 2.9, 0, .06, '#17181b', 'gar', 'fed'); } }],
  [90, 110, 9, 16, { h: 9.6, n: 1, ht: 4.6, cor: '#e0b93a', base: '#e0b93a', tr: '#5c6068', S: [null], fechado: 1, jan: 'j', bay: 2.8, pil: '#5c6068', fr: 1, faz: (Q, L) => { for (let i = 0; i < 6; i++) Q.cx(1.4 + i * 3, 2.6 + i * 3, i === 2 ? 0 : 1, 3.4, 0, .06, i > 3 ? '#e8e6ee' : '#5b6a74', 'j1', 'fed'); Q.cx(0, L, 0, .9, 0, .1, '#6a6e74', 'br', 'fedt'); } }]
];
export const MD_O = [
  [61, 72, 9, 10, { h: 4.4, ...pinta('#232427', '#3a3b3f'), telha: '#7a4a38', S: [['BAR DO LULA', '#1d1d20', B, 'b'], ['JUNTO COM O POVÃO', '#1d1d20', B, 'b']], fas: 1.2 }],
  [73.5, 88, 9, 16, { h: 5, cor: '#a89a88', base: '#26282a', tr: '#3a3c3e', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(0, L, 3.4, 3.7, 0, 1.2, '#2a2c2e'); Q.cx(L - 4.2, L - .8, 0, 2.9, 0, .06, '#6a5648', 'gar', 'fed'); } }],
  [89, 99.5, 9, 16, { h: 14, n: 3, cor: '#d9dbdd', base: '#c4c6c8', tr: '#8f969b', S: [null, null], fechado: 1, jan: 's', al: '#8f969b', marq: ['#a9adb0', 1.3] }],
  [100, 111, 9, 14, { h: 7.4, n: 1, cor: '#eeeeea', base: '#e2e2de', tr: '#8a8d90', S: [['RESTAURANTE', '#2a2b2e', B, 's', { vt: 'mesa' }]], jan: 'f', marq: ['#8e8f8d', 1.7] }],
  [140, 148.8, 9, 13, { h: 9.4, n: 1, ht: 4.4, cor: '#b9b4a6', base: '#8f8b80', tr: '#a39e90', tex: 'con', S: [null], fechado: 1, jan: 'g', faz: (Q, L) => { Q.cx(-.2, L + .2, 4.4, 9.4, 0, 1.5, '#bdb8aa', 'con'); for (const a of [1, L - 1.2]) Q.cil(a, 1.2, 0, 4.4, .22, .22, '#9a968a', 8); for (const a of [.8, L / 2 + .3]) Q.cx(a, a + L / 2 - 1.1, 5.8, 8.2, 1.5, 1.56, '#4f5a60', 'j1', 'fed'); } }],
  [149.5, 161, 9, 12, { h: 4, ...pinta('#8a6448', '#5a3c28'), tex: 'mad', S: [['CHURRASQUINHOS DO TIO HÉLIO', '#7a3a1c', B, 's', { vt: 'mesa' }]], fas: 1.3 }],
  [164, 186, 12, 12, { h: 7.8, n: 1, ht: 3.7, cor: '#9c9558', base: '#8a8450', tr: '#6f6a40', S: [null], fechado: 1, jan: 'c', faz: (Q, L) => { for (const [a, b] of [[0, L * .44], [L * .5, L]]) { Q.cx(a, b, 3.6, 7.8, 0, 1.6, '#a39c5e'); Q.cx(a + .7, b - .7, 5.3, 7, 1.6, 1.64, '#2f363a', 'j1', 'fed'); for (let p = a + .7; p <= b - .7; p += 1.35) Q.cx(p, p + .12, 5.2, 7.1, 1.6, 1.9, '#5e5a38', 'br', 'fed'); for (const p of [a + .3, b - .55]) Q.cx(p, p + .25, 0, 3.6, 1.2, 1.5, '#5f5b3a', 'br', 'fed'); } Q.placa(['COMANDO REGIONAL DA BRIGADA MILITAR', '#a39c5e', '#3a3a2c', 'b'], .6, L * .43, 4, 4.8, 1.62, .06); for (let p = 0; p <= L; p += .5) Q.cx(p, p + .06, 0, 1.9, 2.9, 2.95, '#e4e6e4', 'br', 'fe'); for (const y of [.35, 1.65]) Q.cx(0, L, y, y + .07, 2.88, 2.97, '#e4e6e4', 'br', 'ft'); } }],
  [191, 203.5, 9, 20, { h: 13.6, n: 3, cor: '#8fd0cd', base: '#7dbfbd', tr: '#dff0ee', S: [['TAFAREL LANCHES', '#e8c81f', '#a8201c', 's', { vt: 'mesa' }], ['LIVRARIA PLANETÁRIA', '#efe6cf', '#5a4a3a', 's', { vt: 'prat' }]], jan: 's', tol: ['#d8cfae', null] }],
  [204, 213, 9, 18, { h: 13.6, n: 3, cor: '#1d2024', base: '#141619', tr: '#2c3036', vid: '#3a4650', S: [['', '#141619', B, 's']], jan: 'f' }]
];
// Rua São Sebastião, metros a partir da Borges de Medeiros, no sentido do rio: casas, muros e muita árvore. SS_L: lado do centro.
export const SS_L = [
  [15, 32, 9, 13, casa(4, '#d9c39c', '#8a5a42')],
  [34, 46, 11, 13, casa(4, '#dccfa8', '#8d8578')],
  [56, 66, 11, 11, casa(3.9, '#4f8f86', '#9a5334', { tex: 'mad' })],
  [66.5, 74, 11, 11, casa(3.8, '#9b7a5c', '#9a5334')],
  [75, 83.5, 9, 12, oitao(3.6, '#e6e1d8', '#8c8a86', 1.6)],
  [112, 122.5, 10, 12, casa(4.2, '#d2cbc0', '#7c7a76')],
  [124, 135, 9, 14, { h: 6.4, n: 1, ht: 3.2, cor: '#f0efeb', base: '#74803f', tr: '#8a8f6a', telha: '#7a5a44', S: [null], fechado: 1, jan: 'j', faz: vaos }],
  [140, 150, 12.7, 14, casa(4.2, '#c9b98c', '#77716a')],
  [159, 172, 12.3, 12, { h: 6.6, n: 1, cor: '#8fd3b4', base: '#7cc0a2', tr: '#e8f4ee', telha: '#5a4a42', S: [null], fechado: 1, jan: 'j', faz: vaos }],
  [180, 194, 12.1, 14, casa(4.3, '#d8b45a', '#a06a3c', { tex: 'mad' })],
  [200, 211, 13, 14, casa(4.4, '#d6cdb6', '#8a6650')],
  [212.5, 222, 12.8, 13, { h: 6.6, n: 1, ...pinta('#dedcd4', '#a8a49a'), telha: '#8a6a56', S: [null], fechado: 1, jan: 'j', faz: vaos }],
  [223.4, 230, 8.6, 5, casa(3.4, '#c9c2b0', '#7c7a76')],
  [231, 246, 8, 18, { h: 5.6, ...pinta('#3f8fb0', '#b9c2c6'), pla: '#aab4b8', S: [null, null], vt: 'gar' }],
  [249, 273, 7, 20, { h: 7.8, n: 1, ht: 4, cor: '#e5907a', base: '#3f96ae', tr: '#a9b6c0', S: [null], fechado: 1, jan: 'g', fr: 1, faz: (Q, L) => { for (const a of [3, 10, 17]) Q.cx(a, a + 2.4, 0, 2.7, 0, .05, '#3a4a52', 'gar', 'fed'); } }]
];
export const SS_O = [
  [11, 21.5, 9.2, 15, { h: 6.8, n: 1, cor: '#8f8576', base: '#7a7164', tr: '#c8bfae', telha: '#6a5648', S: [null], fechado: 1, jan: 's', faz: vaos }],
  [22.5, 44, 9.3, 18, { h: 7, n: 1, cor: '#c2703f', base: '#b8683a', tr: '#e8d8c0', tex: 'tij', telha: '#8a4a34', S: [null], fechado: 1, jan: 'j', faz: vaos }],
  [47, 57, 13, 12, casa(4, '#b0a48f', '#8a5a40', { tex: 'ped' })],
  [62, 87, 11.8, 16, { h: 13.6, n: 3, ht: 3.6, cor: '#d9b49c', base: '#c9a58c', tr: '#8a5240', telha: '#7a4030', S: [null], fechado: 1, jan: 's', bay: 4, faz: vaos }],
  [107, 113, 11.6, 9, casa(3.3, '#7a6a56', '#6c665e', { tex: 'mad' })],
  [116, 124, 11.3, 14, casa(3.6, '#8a5a40', '#6c665e', { tex: 'mad' })],
  [130, 139, 14, 12, casa(5.4, '#6f9a7c', '#8a5a44')],
  [152, 167, 8.4, 20, oitao(4.4, '#eceae4', '#b5b0a4', 1.8, { faz: (Q, L, dep) => { Q.frontao(0, L, 4.4, 1.8, -dep, 0, '#eceae4'); aguas(Q, L, dep, 4.4, 1.8, '#b5b0a4'); Q.cx(0, L, 0, .9, 0, .05, '#8b8c8a', 'ped', 'fed'); for (const a of [4, 8.2]) Q.cx(a, a + 1.4, 1.5, 3.2, 0, .06, '#5e6a68', 'j1', 'fed'); Q.cx(L - 2.4, L - 1.4, 0, 2.5, 0, .06, '#b9bdb8', 'por', 'fed'); Q.placa(['CENTRO ESPÍRITA LÉON DENIS', '#eceae4', '#3a3a3a', 'b'], L * .22, L * .78, 3.7, 4.7, .05, .02); } })],
  [168, 176, 12.5, 12, casa(3.8, '#a9a498', '#5f5a54')],
  [190, 213, 10.1, 23, { h: 6, ...pinta('#f1f0ec', '#d8d4ca'), telha: '#c0704a', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(0, L * .55, 0, 2.4, .3, .6, '#a5825c', 'tij'); Q.cx(L * .55, L * .9, 0, 2.5, .3, .5, '#5c5e60', 'gar'); Q.cx(L * .9, L, 0, 2.4, .3, .6, '#a5825c', 'tij'); for (const a of [4, 7, 15]) Q.cx(a, a + 1, 3.5, 4.5, 0, .05, '#3a4248', 'j1', 'fed'); } }],
  [236, 254, 9.9, 12, { h: 6.4, n: 1, cor: '#d99a4a', base: '#cf9040', tr: '#8a5a34', telha: '#6a5446', S: [null], fechado: 1, jan: 'j', faz: vaos }]
];
// muro ou cerca viva na calçada, com folhas por cima quando hera
const muro = (h, cor, mais = {}) => ({ h, ...pinta(cor, cor), laje: cor, S: [null], fechado: 1, ...mais });
const grade = (Q, a, b, z, h = 1.5, cor = '#3a3d40', base = .4, cb = '#b9b4a8') => { Q.cx(a, b, 0, base, z - .12, z + .12, cb, 'reb'); Q.cx(a, b, h - .08, h, z - .04, z + .04, cor, 'br'); for (let p = a; p <= b; p += .45) Q.cx(p, p + .06, base, h, z - .03, z + .03, cor, 'br', 'fed'); };
const torre = (h, n, cor, tr, mais = {}) => ({ h, n, cor, base: tr, tr, S: [null], fechado: 1, jan: 's', ...mais });
// Av. ACVAT, Rua Expedicionários do Brasil e o começo da Liberato Salzano, metros a partir da Alberto Pasqualini.
// EX_L: lado norte e depois leste. EX_O: lado sul e depois oeste. Fotos de 21/02/2024.
export const EX_L = [
  [98, 196, 31, 18, { h: 6.4, cor: '#dcd8cc', base: '#c9c4b6', tr: '#a09a8c', telha: '#8d8a84', tex: 'reb', S: [null], fechado: 1, faz: (Q, L) => { for (let a = 5; a < L - 4; a += 12) { Q.cx(a, a + 2.6, 0, 3, 0, .08, '#8a2f28', 'gar', 'fed'); Q.cx(a + 5, a + 7.4, 1.8, 3, 0, .06, '#4a5256', 'j1', 'fed'); } Q.cx(0, L, 3.4, 3.7, 0, 2, '#9a948a', 'zin'); } }],
  [205, 217, 36, 16, oitao(5, '#8b9298', '#77787a', 2.2)],
  [243, 258, 25, 18, { h: 14.6, n: 3, ht: 3.4, cor: '#c9d2b0', base: '#5c604f', tr: '#eef0e6', S: [null], fechado: 1, jan: 's' }],
  [266, 274.5, 16, 13, oitao(3.6, '#2b3350', '#5d6064', 1.7, { faz: (Q, L, dep) => { Q.frontao(0, L, 3.6, 1.7, -dep, 0, '#2b3350'); aguas(Q, L, dep, 3.6, 1.7, '#5d6064'); Q.cx(L * .4, L * .72, 1.4, 2.7, 0, .06, '#dfe3e6', 'j1', 'fed'); Q.cx(L * .1, L * .28, 0, 2.4, 0, .06, '#17181b', 'por', 'fed'); Q.placa(["QUEEN'S", '#2b3350', B, 's'], L * .3, L * .95, 3, 3.6, 0, .1); } })],
  [276.5, 288, 8, 11, { h: 6.8, n: 1, ht: 3.4, cor: '#eceae4', base: '#eceae4', tr: '#b9a58a', S: [null], fechado: 1, jan: 'j', faz: (Q, L) => { for (const a of [0, L / 3, L * 2 / 3, L - .35]) Q.cx(a, a + .35, 0, 3.4, 0, .16, '#b9a58a', 'br'); Q.cx(1.2, 2.5, 0, 2.5, 0, .05, '#2c2a28', 'por', 'fed'); Q.cx(4.6, 7, 1.1, 2.6, 0, .05, '#3a3a3a', 'j1', 'fed'); Q.cx(8.2, 10.6, 0, 2.8, 0, .05, '#4a3c34', 'gar', 'fed'); } }],
  [291, 300, 10, 14, oitao(3.6, '#d0a045', '#8a5a40', 1.8, { faz: (Q, L, dep) => { vaos(Q, L); Q.frontao(0, L, 3.6, 1.8, -dep, 0, '#d0a045'); aguas(Q, L, dep, 3.6, 1.8, '#8a5a40'); grade(Q, 0, L, 2.6, .9, '#e2ddd0', .3); } })],
  [301, 317, 9.5, 20, { h: 4.4, ...pinta('#e9e7e1', '#cfcac0'), S: [null], fechado: 1, faz: (Q, L) => { Q.cx(L * .6, L * .7, 1.6, 2.9, 0, .06, '#4a5256', 'j1', 'fed'); Q.cx(0, L, 0, .8, 2, 2.3, '#a59a86', 'ped'); } }],
  [318.5, 330, 16, 14, casa(3.7, '#dfe3dc', '#77756e', { faz: (Q, L) => { vaos(Q, L); Q.cx(0, L, 0, 1.7, 7, 8.2, '#4f7a3a', 'reb'); } })],
  [346, 366, 13.9, 11, oitao(6.6, '#a9cfb6', '#5f6268', 2, { faz: (Q, L, dep) => { Q.frontao(0, L, 6.6, 2, -dep, 0, '#a9cfb6'); aguas(Q, L, dep, 6.6, 2, '#5f6268'); for (const a of [4, 9, 15]) { Q.cx(a, a + 1.4, 4, 5.4, 0, .06, '#f0f0ec', 'j1', 'fed'); Q.cx(a, a + 1.4, 1, 2.4, 0, .06, '#f0f0ec', 'j1', 'fed'); } Q.cx(0, L, 0, 2, 5.6, 5.9, '#4d4f50', 'ped'); } })],
  [368.5, 376, 9, 11, casa(3.6, '#cfe0d0', '#c8683a', { faz: (Q, L) => { Q.cx(1, L - 1, 0, 2.6, 0, .08, '#cfc6b2', 'gar', 'fed'); } })],
  [376.4, 390, 7.6, 10, { h: 3.8, ...pinta('#eceae4', '#d8d4ca'), telha: '#c8683a', S: [null], fechado: 1, faz: (Q, L) => { Q.placa(['ESTÚDIO', '#2c2220', '#f0c89a', 'i'], 1, L * .5, .4, 3.1, 0, .06); Q.placa(['MÚSICA', '#4a2a22', '#f0d8b8', 'i'], L * .62, L - 1, .4, 3.1, 0, .06); } }],
  [391, 406, 9, 14, casa(3.4, '#7a4a38', '#a85f40', { tex: 'tij', faz: (Q, L) => { Q.cx(1.2, 3.4, 0, 2.5, 0, .06, '#d8d0c0', 'por', 'fed'); for (const a of [6, 11]) Q.cx(a, a + 1.6, 1, 2.3, 0, .06, '#f0ece0', 'j2', 'fed'); for (const a of [.4, L - 1.6]) Q.cx(a, a + 1.2, 3.4, 5.6, -4, -3, '#6a4030', 'tij'); for (let p = .2; p < L * .5; p += .5) Q.cx(p, p + .2, 0, .9, 1.4, 1.6, '#f0ece2', 'br'); Q.cx(0, L * .5, .9, 1.02, 1.35, 1.65, '#f0ece2', 'br'); } })],
  [424, 436, 11.5, 13, casa(3.6, '#8a5a44', '#b0583a', { faz: (Q, L) => { vaos(Q, L); grade(Q, 0, L, 3.4, 1.3); } })],
  [436.6, 451, 12, 13, oitao(3.1, '#4a3428', '#3e3834', 1.7, { tex: 'mad', faz: (Q, L, dep) => { Q.frontao(0, L, 3.1, 1.7, -dep, 0, '#4a3428'); aguas(Q, L, dep, 3.1, 1.7, '#3e3834'); Q.cx(L * .55, L - 1, .8, 2.6, 0, .05, '#c9c4b8', 'j1', 'fed'); Q.cx(L * .3, L * .4, 0, 2.3, 0, .06, '#5a3a28', 'por', 'fed'); Q.cx(L * .38, L, 0, .9, 3.6, 4.6, '#6f8f35', 'reb'); } })],
  [454, 488, 9, .5, muro(2, '#cdbf9c', { faz: (Q, L) => { for (let a = 0; a < L; a += 5.6) Q.cx(a, a + .7, 0, 2.3, 0, .16, '#8a4a34', 'tij'); } })],
  [461, 482, 17, 12, casa(4, '#e2d8c2', '#8a5a44')],
  [490, 503.5, 10, 14, { h: 6.6, n: 1, ht: 3.4, cor: '#d38a35', base: '#d38a35', tr: '#8a5a34', telha: '#a8683f', S: [null], fechado: 1, faz: (Q, L) => { for (const a of [2, 4, L - 4.4]) { Q.cx(a, a + 1.2, 4.2, 5.6, 0, .06, '#4a3a30', 'j3', 'fed'); Q.cx(a, a + 1.3, .6, 2.6, 0, .06, '#4a3a30', 'j3', 'fed'); } Q.cx(-.3, L + .3, 3.2, 3.5, 0, 1.6, '#a8683f', 'tel'); grade(Q, 0, L, 2.2, 1.2, '#26282a'); } }],
  [503.9, 512.5, 10.4, 11, casa(3.2, '#d38a35', '#a8683f', { faz: (Q, L) => { Q.cx(1, L - 2, 0, 2.6, 0, .08, '#2f3a5a', 'gar', 'fed'); } })],
  [514, 547, 8.2, 16, { h: 10.2, n: 2, ht: 3.3, cor: '#8d8a80', base: '#8d8a80', tr: '#a5a297', tex: 'con', S: [null], fechado: 1, bay: 3.4, jan: 'j', faz: (Q, L) => { for (let a = 2; a < L - 3; a += 5) if (Math.abs(a - 17) > 2.5) Q.cx(a, a + 2, 1, 2.3, 0, .06, '#ecebe6', 'j1', 'fed'); Q.cx(L * .5, L * .5 + 2.6, 0, 2.7, 0, .1, '#dfe3e4', 'por', 'fed'); Q.cx(L * .5 - 4, L * .5 + 2.8, 3.6, 9.8, 0, .06, '#24282c', 'j1', 'fed'); Q.cx(L - 5, L - .2, 3.4, 9.9, 0, .9, '#2a2e33', 'j1', 'fed'); for (const h of [3.3, 6.6]) Q.cx(L - 5.4, L + .1, h, h + .5, 0, 1.2, '#a5a297', 'con'); } }]
];
export const EX_O = [
  [41, 62, 7.6, 17, { h: 31, n: 9, ht: 3.8, cor: '#d8d4ca', base: '#6a5a4c', tr: '#7a6858', S: [['IMOBILIÁRIA', '#e9e9e6', '#2a3a5a', 'a'], ['25', '#3a3230', B, 'a']], jan: 's', marq: ['#6a5a4c', 1.4] }],
  [75, 92, 10, 12, { h: 7.2, n: 1, ht: 3.4, cor: '#26272a', base: '#1c1d1f', tr: '#9a9c9e', S: [['MARRETA', '#17181b', '#f2c21c', 'b', { vt: 'mesa' }]], jan: 'f', vid: '#4a4238', marq: ['#a8aaac', 1.2] }],
  [98, 125, 10.5, 18, { h: 7, cor: '#1c1d1f', base: '#232427', tr: '#3a3c3f', tex: 'zin', S: [null], fechado: 1, faz: (Q, L) => { Q.placa(['RENNER AUTOMÓVEIS', '#131416', '#e6cf9a', 'b'], .2, L * .66, 3.6, 6.8, 0, .3); Q.cx(L * .66, L, 3.8, 6.6, 0, .3, '#c9cbcc', 'zin'); for (let a = 1; a < L * .6; a += 3) Q.cx(a, a + 2.6, .3, 3.2, 0, .06, '#4a565e', 'j1', 'fed'); } }],
  [126, 135, 13, 8, { h: 3.4, cor: '#b06a34', base: '#8a5028', tr: '#6a3c1e', tex: 'mad', S: [null], fechado: 1 }],
  [149, 185, 12.5, 22, { h: 6.4, ht: 4, cor: '#d98a3c', base: '#ecebe6', tr: '#c87a30', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(0, L, 3.9, 6.5, 0, 3, '#d98a3c', 'zin'); Q.cx(0, L, 0, 1.1, 0, .05, '#24509a', 'br', 'fed'); for (let i = 0; i < 9; i++) { const a = .3 + i * (L - .6) / 8; Q.cil(a, 2.8, 0, 3.9, .14, .14, '#e9ebec', 8); if (i < 8) Q.cx(a + .9, a + 3.5, 0, 3, 0, .1, '#1f3f7a', 'gar', 'fed'); } Q.placa(['BEUREN FERRAMENTAS', '#d98a3c', '#1f2f86', 'b'], L * .7, L * .98, 4.3, 6.2, 3, .1); Q.placa(['MAKITA', '#d8202c', B, 'i'], L * .53, L * .65, 4.5, 6, 3, .1); Q.placa(['TRAMONTINA', '#1f3f7a', B, 'b'], L * .37, L * .48, 4.5, 6, 3, .1); Q.placa(['SCHULZ', '#eceef0', '#1f4fa8', 'b'], L * .21, L * .32, 4.5, 6, 3, .1); Q.placa(['STIHL', '#f0641e', B, 'i'], L * .03, L * .16, 4.5, 6, 3, .1); } }],
  [213, 234, 9, 18, { h: 32, n: 9, ht: 4, cor: '#eceae4', base: '#3a3c40', tr: '#5a5c60', S: [['BANCO', '#1f4f9a', B, 'b', { w: 1.6 }], ['ÓTICA', '#1c1d1f', OU, 's']], jan: 's', gc: '#4a4c50', marq: ['#4a4c50', 1.2], faz: (Q, L) => { Q.cil(L * .5, .7, 4, 32.5, 1.1, 1.1, '#6a6c70', 12); } }],
  [235, 249, 9, 16, { h: 7.4, n: 1, ht: 3.6, cor: '#8d8f90', base: '#4a4642', tr: '#6a6c6e', S: [['LANCHERIA', '#3a2f2a', '#f0ead8', 's', { vt: 'mesa' }], ['BELEZA', '#2a2d33', B, 'a']], jan: 'j' }],
  [250, 274, 9, 14, { h: 7.6, n: 1, ht: 4.4, cor: '#e9c21c', base: '#26282c', tr: '#2a2c33', S: [['OBRA', '#22252e', '#e9c95a', 'b', { vt: 'prat' }], ['MATERIAIS DE CONSTRUÇÃO', '#22252e', '#e9c95a', 'a', { vt: 'prat' }]], jan: 'f' }],
  [287, 315.5, 7.6, 16, { h: 7, cor: '#f0efeb', base: '#f0efeb', tr: '#2c3a5a', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(0, L, 0, 1.1, 0, .05, '#2c3a5a', 'br', 'fed'); Q.cx(0, L, 5, 5.15, 0, .05, '#2c3a5a', 'br', 'fed'); Q.placa(['OBRA', '#f0efeb', '#26345a', 'b'], L * .5, L * .72, 2.7, 4.5, 0, .05); for (const a of [L * .34, L * .4]) Q.cx(a, a + 1.1, 3, 3.9, 0, .1, '#c9d4da', 'j1', 'fed'); for (const a of [L * .68, L * .78, L * .88]) Q.cx(a, a + 2.4, 5.3, 6.6, 0, .05, '#2a2e33', 'j1', 'fed'); Q.cx(3, 5.2, 1.1, 4.4, 0, .06, '#2c3a5a', 'por', 'fed'); } }],
  [317, 326.5, 9, 12, casa(3.6, '#6a4a36', '#6c5a4c', { tex: 'mad' })],
  [328, 337, 9, 13, oitao(6.2, '#e0bd6a', '#8a5a40', 1.8, { faz: (Q, L, dep) => { Q.frontao(0, L, 6.2, 1.8, -dep, 0, '#e0bd6a'); aguas(Q, L, dep, 6.2, 1.8, '#8a5a40'); Q.cx(1, L * .5, 3, 3.2, 0, 1.2, '#e8d8a8', 'br'); for (const [a, h] of [[1.2, 3.6], [5.6, 3.8], [5.6, .9]]) Q.cx(a, a + 1.6, h, h + 1.5, 0, .06, '#9aa0a4', 'j2', 'fed'); Q.cx(1.4, 2.6, 0, 2.3, 0, .06, '#6a4a34', 'por', 'fed'); grade(Q, 0, L, 1.3, 1.4, '#6a6c6e'); } })],
  [340, 352, 11, 14, casa(3.7, '#e6d2ba', '#8a5240', { faz: (Q, L) => { vaos(Q, L); grade(Q, 0, L, 3, 1.5, '#4a3a34', .6, '#e6dccb'); } })],
  [355, 379, 9, 18, { h: 35, n: 10, ht: 4.2, cor: '#cdbb98', base: '#9a8a70', tr: '#b0a080', S: [['FILTROS', '#2f4a86', B, 'b', { w: 1.2 }], ['ESTÉTICA', '#efe6d6', '#6a4a34', 's'], null], jan: 's', marq: ['#d8c8a8', 1.5] }],
  [386, 413, 9, 20, { h: 30, n: 8, ht: 6, cor: '#e6e4de', base: '#e6e4de', tr: '#2f3a66', S: [null], fechado: 1, jan: 's', gc: '#2f3a66', faz: (Q, L) => { for (const a of [3, 9, 20]) Q.cx(a, a + 4, 4, 5, 0, .06, '#3f6ab0', 'j1', 'fed'); for (let a = 0; a < L - 1; a += 5.4) { Q.cx(a, a + .6, 0, 2.6, 1.2, 1.7, '#cfc9ba', 'br'); if (a + 5 < L) Q.cx(a + .6, a + 5.4, 0, 2.3, 1.4, 1.5, '#f0f1f1', 'gar', 'fedct'); } Q.placa(['RESIDENCIAL', '#e6e4de', '#5a5a5a', 'a'], L * .04, L * .24, 3, 3.7, 0, .04); } }],
  [445, 463, 12, 18, { h: 34, n: 10, ht: 5, cor: '#d9d8d4', base: '#4a4c50', tr: '#7a7c80', S: [null], fechado: 1, jan: 's', gc: '#9fc0c8', faz: (Q, L) => { Q.cx(L * .4, L * .8, 0, 3, 0, .08, '#3a2f2a', 'gar', 'fed'); Q.cx(L * .06, L * .26, 0, 3, 0, .08, '#3a2f2a', 'gar', 'fed'); Q.cx(0, L * .16, 5, 34, 0, .3, '#5a5c60', 'con'); } }],
  [474, 483.5, 9, .5, muro(2.6, '#eceae4')],
  [485, 499, 9, 18, { h: 32, n: 9, ht: 4.4, cor: '#eceae4', base: '#e6e6e2', tr: '#6e5a48', S: [null], fechado: 1, jan: 's', gc: '#a8bcc0', faz: (Q, L) => { Q.cx(1, L - 4, .5, 3.6, 0, .06, '#c9d4d6', 'j1', 'fed'); Q.placa(['84', '#e6e6e2', '#5a5a5a', 's'], L * .75, L * .9, 2.6, 3.6, 0, .05); Q.cx(0, L * .7, 0, .9, 1.6, 2.6, '#5f8f35', 'reb'); } }],
  [511, 538, 9, 18, { h: 28, n: 8, ht: 5.4, cor: '#4f5054', base: '#54555a', tr: '#e2e2de', S: [null], fechado: 1, jan: 's', gc: '#9fb6c0', faz: (Q, L) => { for (const a of [3, 13]) Q.cx(a, a + 5, 3, 4.6, 0, .06, '#22262a', 'j1', 'fed'); Q.cx(0, L * .45, 0, 2.6, 0, .5, '#c4c2bc', 'reb'); for (let a = L * .5; a < L - 2; a += 3) { Q.cx(a, a + 2.8, .3, 1.7, 1.6, 1.66, '#a8c4bc', 'j1', 'fb'); Q.cx(a, a + .14, 0, 1.9, 1.5, 1.7, '#e4e6e6', 'br'); } } }],
  [540.5, 556, 20, 18, { h: 6.4, n: 1, ht: 3.2, cor: '#4c4a48', base: '#3e3c3a', tr: '#e2e0da', S: [null], fechado: 1, jan: 'f' }],
  [557, 569, 12, 12, { h: 6.8, n: 1, ht: 3.4, cor: '#efeee9', base: '#efeee9', tr: '#5a4638', telha: '#7a5a48', S: [null], fechado: 1, faz: (Q, L) => { vaos(Q, L); Q.cx(L * .5, L - .6, 3.2, 3.4, 0, 1.3, '#efeee9', 'br'); Q.cx(L * .5, L - .6, 3.4, 4.3, 1.2, 1.3, '#4a3428', 'mad'); Q.cx(L * .58, L * .72, 3.4, 5.7, 0, .06, '#4a3428', 'por', 'fed'); Q.cx(L * .1, L * .32, 4.2, 5.6, 0, .06, '#4a3428', 'j2', 'fed'); grade(Q, 0, L, 4, 1.7, '#26282a'); } }],
  [600, 645, 20.7, 22, { h: 29, n: 9, cor: '#c2b8a6', base: '#b0a694', tr: '#8f8676', S: [null], fechado: 1, jan: 'j', bay: 4.5 }],
  [658, 683, 12.6, 20, { h: 27, n: 8, ht: 4, cor: '#b3a48e', base: '#6a5c4c', tr: '#2f3136', S: [null], fechado: 1, jan: 's', gc: '#2f3136', faz: (Q, L) => { Q.cx(L * .62, L * .74, 4, 27, 0, .3, '#2f3136', 'br'); Q.cx(0, L, 0, 1, 4, 4.3, '#3a3c3e', 'reb'); grade(Q, 0, L, 4.2, 2.2, '#26282a', 1); } }]
];
// Rua Santos Filho, metros a partir da Júlio de Castilhos: Câmara de um lado, estacionamento coberto do outro.
export const SF_L = [
  [-2, 35, 8, 22, { h: 12.6, n: 2, ht: 4.6, cor: '#d9c99a', base: '#c9b888', tr: '#b0a074', S: [null], fechado: 1, jan: 'f', faz: (Q, L) => { Q.cx(0, L * .8, 1.2, 3.6, 0, .06, '#23272b', 'j1', 'fed'); Q.placa(['CÂMARA DE VEREADORES', '#d9c99a', '#5a5a58', 'a'], L * .5, L * .98, 9.6, 11.6, 0, .06); Q.cx(-.4, L + .4, 12.6, 13.2, -4, 1.3, '#c9aa70', 'mad'); } }],
  [47, 104, 8, 1.1, muro(1.9, '#4f7a35')],
  [44, 74, 42, 12, { h: 8, n: 1, ht: 4, cor: '#ecebe6', base: '#5a4a40', tr: '#c9c8c2', S: [null], fechado: 1, jan: 'f' }]
];
export const SF_O = [
  [45, 106, 10.3, 9, { h: 3.5, cor: '#4a4a46', base: '#3a3a38', tr: '#a8aaa8', laje: '#b9bbb8', tex: 'reb', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(-.3, L + .3, 3.2, 3.5, -9, 1.6, '#b4b6b4', 'zin'); for (let a = .2; a < L; a += 5) { Q.cx(a, a + .18, 0, 3.2, 1, 1.18, '#8a8c8a', 'br'); Q.cx(a, Math.min(L, a + 5), .8, .95, 1, 1.1, '#c9cbc8', 'br'); Q.cx(a, Math.min(L, a + 5), 0, .5, .9, 1.2, '#7a4a38', 'tij'); } } }]
];
const gradil = (h, cor, cb, tex, mais = {}) => muro(.9, cb, { tex, faz: (Q, L) => { for (let p = 0; p <= L; p += .4) Q.cx(p, p + .06, .9, h, -.3, -.24, cor, 'br', 'fed'); Q.cx(0, L, h - .12, h - .04, -.32, -.22, cor, 'br'); for (let p = 0; p < L; p += 5) Q.cx(p, p + .35, 0, h + .1, -.45, .04, cb, tex); }, ...mais });
// Rua João Abott, metros a partir da Santos Filho. JA_L: leste. JA_O: oeste, onde fica o parque. Fotos de 21/02/2024.
export const JA_L = [
  [88, 104, 7, 1.1, muro(3.8, '#a89f8c', { faz: (Q, L) => { Q.cx(0, L, 2.2, 4, -.2, .22, '#3f6a2c', 'br'); for (let a = .4; a < L - 1; a += 1.9) Q.cx(a, a + 1.1, 1.3 + (a * 7 % 5) * .16, 2.4, 0, .2, '#4c7a34', 'br', 'fedb'); Q.cx(L * .25, L * .6, .5, 1.5, 0, .05, '#7f9aa8', 'br', 'fed'); } })],
  [109, 121, 7, 1.1, muro(3.1, '#3f6a4a', { faz: (Q, L) => { Q.cx(L * .45, L * .57, 0, 2.2, 0, .06, '#e6e8e4', 'por', 'fed'); Q.cx(L * .6, L * .82, .9, 2.2, 0, .06, '#dfe3e0', 'j1', 'fed'); } })],
  [122, 133.5, 7.1, 1.1, muro(3.3, '#7a6152')],
  [134, 137.6, 8, 5, casa(2.8, '#d9d6cc', '#a2523a', { faz: (Q, L) => Q.cx(.4, L - .4, 0, 2.3, 0, .06, '#8d8f90', 'gar', 'fed') })],
  [138.2, 150, 6.9, 10, { h: 6.4, cor: '#cfc6b2', base: '#7d7468', tr: '#b5ab96', telha: '#a2523a', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(L * .62, L * .72, 0, 2.3, 0, .06, '#2f2a28', 'por', 'fed'); Q.cx(L * .1, L * .3, 3.9, 5.5, 0, .06, '#2f3032', 'j1', 'fed'); Q.cx(L * .42, L * .5, 4.6, 5.3, 0, .06, '#2f3032', 'j1', 'fed'); Q.cx(L * .72, L * .9, 3.9, 5.5, 0, .06, '#2f3032', 'j1', 'fed'); } }],
  [170, 238, 7.4, 1.1, muro(2.5, '#b8b2a4', { faz: (Q, L) => { const T = ['#4a6fa0', '#b04a52', '#3f7a5a', '#c89a3a', '#5a5a62', '#7a4a86']; for (let a = 1, i = 0; a < L - 4; a += 3.1, i++) Q.cx(a, a + 1.5 + (i * 5 % 4) * .4, .5 + (i % 3) * .2, 1.5 + (i * 3 % 4) * .2, 0, .04, T[i % 6], 'br', 'fed'); } })],
  [179, 209, 13.3, 30, { h: 12, n: 2, ht: 3.8, cor: '#dcdcd6', base: '#c9c9c4', tr: '#b4b6b4', S: [null], fechado: 1, jan: 's' }]
];
export const JA_O = [
  [74, 85, 13.3, 4.4, { h: 2.9, cor: '#d5d8d6', base: '#c4c8c6', tr: '#2c4f86', laje: '#2c4f86', tex: 'zin', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(-.4, L + .4, 2.8, 3.15, -4.6, .5, '#2c4f86', 'zin'); for (let a = 1; a < L - 1.5; a += 2.6) Q.cx(a, a + 1.5, 1, 2.2, 0, .06, '#2f3c50', 'j1', 'fed'); } }],
  [172, 206, 7.5, 1.1, gradil(2.3, '#eceae4', '#9a3f30', 'tij')],
  [207, 218, 7.5, 1.1, gradil(2.3, '#eceae4', '#9a3f30', 'tij')],
  [206.5, 218, 21.1, 13, oitao(4.6, '#d9b04a', '#8f8a80', 2, { faz: (Q, L, dep) => { Q.cx(L * .1, L * .9, 2.2, 3.4, 0, .06, '#3b4246', 'j1', 'fed'); Q.frontao(0, L, 4.6, 2, -dep, 0, '#d9b04a'); aguas(Q, L, dep, 4.6, 2, '#8f8a80'); } })],
  [221, 227.5, 7.1, 15, { h: 3.3, cor: '#d9b04a', base: '#d9b04a', tr: '#a2523a', telha: '#a2523a', S: [null], fechado: 1, faz: (Q, L) => Q.cx(.5, L - .5, 0, 2.6, 0, .07, '#6f5a48', 'gar', 'fed') }],
  [229.5, 240, 7.1, 19.8, { h: 16.2, n: 3, ht: 3.6, cor: '#a3a29c', base: '#8f8e88', tr: '#c07a62', S: [null], fechado: 1, faz: (Q, L) => { for (let k = 0; k < 4; k++) { const y = 3.6 + k * 3.15; Q.cx(-.15, L + .15, y, y + .5, 0, .3, '#c07a62', 'reb'); for (let a = 1; a < L - 1; a += 3.1) Q.cx(a, a + 1.3, y + 1.3, y + 2.5, 0, .06, '#2b2f33', 'j1', 'fed'); } for (let a = .8; a < L - 3; a += 4.4) Q.cx(a, a + 3.2, 0, 2.7, 0, .06, '#5e5a54', 'gar', 'fed'); } }]
];
// Rua Lothar Felipe Christ, metros a partir da Saldanha Marinho. LO_N: lado do Clube Tiro e Caça. LO_S: lado sul. Fotos de 04/06/2023.
export const LO_N = [
  [46, 206, 7.6, 1.1, muro(2.6, '#3f6a2c', { faz: (Q, L) => { for (let p = 2; p < L; p += 9) Q.cx(p, p + .16, 2.6, 9, -.8, -.64, '#8d9294', 'br', 'fedb'); } })],
  [300.5, 313, 8.6, 14, oitao(3.6, '#d8cdb4', '#77756f', 1.7, { faz: (Q, L, dep) => { vaos(Q, L); Q.frontao(0, L, 3.6, 1.7, -dep, 0, '#d8cdb4'); aguas(Q, L, dep, 3.6, 1.7, '#77756f'); Q.cx(0, L, 0, 1, 1.4, 1.6, '#e4e6e6', 'reb'); } })],
  [314.5, 325, 8.5, 16, casa(4.4, '#dccaa2', '#77756f')],
  [334, 345, 7.6, 16, { h: 7.2, n: 1, ht: 3.5, cor: '#eceae6', base: '#dedcd6', tr: '#8f9496', S: [null], fechado: 1, jan: 'f' }]
];
export const LO_S = [
  [0, 20.5, 11.2, 15, casa(4.6, '#e6e2d8', '#a0452f', { faz: (Q, L) => { vaos(Q, L); grade(Q, 0, L, 3.4, 2.5, '#a9b2b0', .1, '#8f8a80'); } })],
  [22, 50, 8, 1.1, gradil(2.6, '#7d8680', '#8f4636', 'tij')],
  [27, 48, 11.6, 11.9, { h: 16.2, n: 4, ht: 3.3, cor: '#ebe9e4', base: '#55585a', tr: '#6b6e70', S: [null], fechado: 1, jan: 'f', faz: (Q, L) => { const C = ['#5a4030', '#e2d8c2', '#96765a']; for (const a of [L * .3, L * .52, L * .74]) for (let y = 0, i = 0; y < 15.9; y += .8, i++) for (let j = 0; j < 2; j++) Q.cx(a + j * .55, a + j * .55 + .55, y, y + .8, 0, .85, C[(i + j) % 3], 'br', 'fedb'); for (let k = 0; k < 4; k++) { const y = 3.2 + k * 3.2; Q.cx(L * .02, L * .28, y, y + 1.1, 0, 1.3, '#66696b', 'reb'); Q.cx(L * .58, L * .73, y, y + 1.1, 0, 1.1, '#66696b', 'reb'); } } }],
  [52, 72, 8, 1.1, gradil(2.2, '#eef0ee', '#7a6e62', 'tij')],
  [88, 104, 9.6, 8, { h: 3.4, cor: '#33383d', base: '#2c3034', tr: '#23272b', telha: '#4a4e52', S: [['ARTTE ESCOLA DE DANÇA', '#1c1d20', '#d9b04a', 'b']], jan: 'f' }],
  [260, 285, 12, 21, { h: 13.2, n: 3, ht: 3.3, cor: '#dfe0dc', base: '#8f9598', tr: '#8a6a58', telha: '#5a3a34', S: [null], fechado: 1, jan: 's', faz: (Q, L) => { Q.cx(L * .32, L * .4, 0, 13.6, 0, .5, '#9a7868', 'reb'); Q.cx(L * .8, L, 0, 13.4, 0, .4, '#8f9598', 'reb'); } }],
  [258, 283, 8, 1.1, gradil(2.2, '#3a3d40', '#8f4636', 'tij')],
  [285.5, 308, 7.8, 1.1, muro(3.2, '#24272b', { faz: (Q, L) => { Q.placa(['AUGE RESIDENCE', '#1b1d20', '#d8dadc', 'a'], L * .55, L * .9, 1.2, 3.6, 0, .12); Q.placa(['BREVE LANÇAMENTO', '#3f5a70', B, 'a'], L * .15, L * .4, 1.1, 2.9, 0, .12); } })],
  [317, 331, 10.7, 16, oitao(3.6, '#c9785a', '#8d8a84', 1.6, { faz: (Q, L, dep) => { vaos(Q, L); Q.frontao(0, L, 3.6, 1.6, -dep, 0, '#c9785a'); aguas(Q, L, dep, 3.6, 1.6, '#8d8a84'); grade(Q, 0, L, 2.6, 2.4, '#35393c', .8, '#6b7378'); } })],
  [332.5, 370, 9.6, 26, { h: 21, n: 5, ht: 3.6, cor: '#d9c4a2', base: '#a8866a', tr: '#c98660', S: [null], fechado: 1, jan: 's', faz: (Q, L) => { for (let k = 0; k < 5; k++) for (const a of [L * .06, L * .42, L * .74]) { const y = 3.7 + k * 3.4; Q.cx(a, a + 5.6, y, y + 1, 0, 1.3, '#c98660', 'tij'); Q.cx(a + .1, a + 5.5, y + 1, y + 2.9, 0, 1.1, '#26323c', 'j1', 'fed'); } } }],
  [372, 393, 7.6, 1.1, gradil(2.8, '#5c3a34', '#7a544a', 'reb')],
  [395, 424, 7.8, 24, { h: 6.4, cor: '#e8e8e2', base: '#4f7a68', tr: '#c9cbc6', S: [null], fechado: 1, tex: 'reb' }]
];
// soma detalhes ao desenho de um lote sem perder os dele
const com = (o, f) => ({ ...o, faz: (Q, L, dep) => { if (o.faz) o.faz(Q, L, dep); f(Q, L, dep); } });
const cerca = (h, cor, base = .5, cb = '#b9b4a8', z = 2.4) => (Q, L) => grade(Q, 0, L, z, h, cor, base, cb);
const varanda = (y, cor, z = 1.2) => (Q, L) => { Q.cx(0, L, y - .16, y, 0, z, '#8f8b84', 'reb'); Q.cx(0, L, y + .86, y + .94, z - .1, z, cor, 'br'); for (let p = 0; p <= L; p += .5) Q.cx(p, p + .07, y, y + .9, z - .08, z - .02, cor, 'br', 'fed'); for (let p = 0; p <= L - .2; p += Math.max(2.5, (L - .2) / 3)) Q.cx(p, p + .2, 0, y + 2.5, z - .2, z, cor, 'reb'); };
const varios = (...F) => (Q, L, dep) => { for (const f of F) f(Q, L, dep); };
// Rua Saldanha Marinho, da Cap. Heineck até a Lothar Felipe Christ. SM_N: lado norte. SM_S: lado sul. Fotos de 04/06/2023.
export const SM_N = [
  [128, 140, 8, 8, { h: 9.8, n: 3, cor: '#cfc6b4', base: '#a9a294', tr: '#f0ece2', telha: '#a0523a', S: [null], fechado: 1, jan: 's' }],
  [141, 156, 7.6, 1.1, gradil(2.2, '#5a5d60', '#b8b2a6', 'reb')],
  [157, 177, 9.6, 13, com(casa(3.8, '#d8d0bc', '#9a4c34'), cerca(1.9, '#6f7476'))],
  [178, 188.5, 8, 5.5, com(casa(3.2, '#c9c0aa', '#9a4c34'), (Q, L) => Q.cx(0, L, 0, 1.5, .5, .7, '#3f6a2c', 'br'))],
  [189, 202, 9.6, 10, com(oitao(3.8, '#e4dccb', '#a8452f', 1.8), cerca(1.9, '#e6e8e6'))],
  [213, 236, 8.1, 20, { h: 16.5, n: 5, cor: '#8f9ca6', base: '#6d767e', tr: '#e6dfc9', S: [null], fechado: 1, jan: 's' }]
];
export const SM_S = [
  [127, 141, 14, 11, { h: 3.6, cor: '#eceae4', base: '#d2cec4', tr: '#ffffff', laje: '#c9c6be', S: [null], fechado: 1, faz: (Q, L) => { vaos(Q, L); Q.cx(-.4, L + .4, 3.3, 3.6, 0, 1.3, '#f4f3ee', 'reb'); } }],
  [127, 141.5, 8, .6, gradil(2, '#e8eaea', '#c9c5ba', 'reb')],
  [142.5, 159, 15.8, 15, casa(4, '#a8644a', '#9a4c34', { tex: 'tij' })],
  [142.5, 160.5, 8, .6, gradil(2, '#e8eaea', '#c9c5ba', 'reb')],
  [162, 172.5, 10.5, 16, com(casa(3.6, '#e2d8c2', '#a0523a'), (Q, L) => { grade(Q, 0, L, 2.6, 2.3, '#1f2022', .9, '#e2d8c2'); Q.placa(['ESCOLA INFANTIL', '#6a3f8c', B, 's'], 1, Math.min(L - 1, 6.5), 2.5, 3.2, 2.7, .1); })],
  [173.5, 183.5, 10.5, 14, com(oitao(3.8, '#e8dcbc', '#a0523a', 1.9), (Q, L) => grade(Q, 0, L, 2.6, 1.9, '#3a3d40', .6, '#d8cdb4'))],
  [184, 192, 9.2, 16, com(oitao(3.9, '#dba69a', '#a0523a', 1.8), (Q, L) => { grade(Q, 0, L, 1.5, 1.7, '#eceeee', .7, '#6a4636'); })],
  [193, 206, 7.6, 20, { h: 19, n: 6, cor: '#eceae4', base: '#d6d2c8', tr: '#8f9396', S: [null], fechado: 1, jan: 's', faz: (Q, L) => { Q.cx(L * .43, L * .57, 3.2, 19.3, 0, .16, '#26365e', 'reb', 'fed'); } }],
  [207, 214, 7.6, 18, { h: 13, n: 4, cor: '#e2c062', base: '#b89a4c', tr: '#f2e6c0', S: [null], fechado: 1, jan: 's' }],
  [215, 234, 7.6, 24, { h: 44, n: 13, cor: '#e4e4e1', base: '#6e5344', tr: '#a9adb0', S: [null], fechado: 1, jan: 's' }],
  // Diamond Club House
  [262, 281, 8.2, 1.1, muro(3.4, '#8d8c89', { tex: 'ped', faz: (Q, L) => { Q.placa(['DIAMOND', '#77767a', B, 's'], L * .3, L * .7, 1.7, 2.5, 0, .1); Q.placa(['CLUB HOUSE', '#77767a', B, 's'], L * .36, L * .64, 1.15, 1.6, 0, .1); } })],
  [282, 296, 11, 12, { h: 8.6, cor: '#7a4334', base: '#5c5a58', tr: '#f0efec', laje: '#c9c7c2', S: [null], fechado: 1, faz: (Q, L) => { for (let p = .5; p < L - .5; p += .55) Q.cx(p, p + .22, 1.2, 8, 0, .3, p * 7 % 3 < 1.5 ? '#8a4c38' : '#6c3a2c', 'mad', 'fed'); Q.cx(0, .45, 0, 8.6, 0, .6, '#f0efec', 'reb'); Q.cx(L - .45, L, 0, 8.6, 0, .6, '#f0efec', 'reb'); Q.cx(0, L, 8.1, 8.6, 0, .6, '#f0efec', 'reb'); } }],
  [311, 322, 8.4, 1.1, muro(3, '#9a9996')],
  [322.5, 336, 8.4, 1.1, muro(2.6, '#3f6a2c', { faz: (Q, L) => { for (let a = .3; a < L - 1; a += 1.5) Q.cx(a, a + 1.1, .6 + (a * 7 % 5) * .25, 2 + (a * 3 % 4) * .2, 0, .16, '#4c7a34', 'br', 'fedb'); } })]
];
// Av. Beira Rio, metros a partir do começo da avenida na pista 12, no sentido de Conservas. BR_R: lado do rio. BR_T: lado da terra.
// Fotos de 21/02/2024. Entre 660 e 868 a avenida só tem mata e rio.
const FI = '#8b8a86', BA = '#a0523a';
export const BR_R = [
  [312, 323, 7.8, 9, com(casa(3.2, '#6d6f9e', FI), cerca(.9, '#8f4636', .9, '#8f4636', 1.2))],
  [341, 346.5, 8.1, 7, casa(3.2, '#6d6f9e', FI)],
  [356, 367, 10.5, 13, com(oitao(4.2, '#e2dac6', FI, 1.6), cerca(1.1, '#8f4636', 1.1, '#8f4636', 2.2))],
  [374, 383, 14.9, 10, oitao(5, '#e2dac6', FI, 1.6)],
  [374, 394, 8.4, .6, muro(1.2, '#8f4636', { tex: 'tij' })],
  [395, 406, 8.4, .6, muro(2.2, '#e8e6e0', { tex: 'tij' })],
  [396, 406, 17.8, 10, casa(3.6, '#d8ccb0', FI)],
  [427, 437.5, 8.7, 13, { h: 7.4, n: 2, cor: '#26272a', base: '#1a1b1d', tr: '#3a3c40', S: [null], fechado: 1, faz: (Q, L) => { vaos(Q, L); Q.cx(0, L, 2.7, 3, 0, 1.8, '#2f5f9a', 'zin'); Q.cx(.5, L - .5, 3.4, 4.4, 0, .12, '#b02a28', 'br'); for (let a = 1; a < L - 1.4; a += 2.9) Q.cx(a, a + 1.5, 4.9, 6.2, 0, .06, '#7d8b94', 'j1', 'fed'); } }],
  [438, 449, 8.7, 11, { h: 7.4, n: 2, cor: '#303236', base: '#1f2022', tr: '#44474b', S: [null], fechado: 1, faz: (Q, L) => { vaos(Q, L); Q.cx(L * .2, L * .8, 3.2, 4.2, 0, .12, '#b02a28', 'br'); for (let a = 1; a < L - 1.4; a += 2.9) Q.cx(a, a + 1.5, 4.9, 6.2, 0, .06, '#7d8b94', 'j1', 'fed'); } }],
  // Conservas
  [868, 878, 8.8, 10, com(casa(3.2, '#eceae4', FI), cerca(1.8, '#4a4d50', .4, '#c9c5ba', 1.6))],
  [880, 894, 13.3, 9, casa(3, '#cfc6b2', FI)],
  [879.5, 893, 23.5, 12, casa(3.4, '#c9c0aa', FI)],
  [880, 895, 8.2, .6, muro(1.5, '#8a6a4c', { tex: 'mad' })],
  [909, 918.5, 9.2, 14, com(oitao(6, '#3f4a5e', '#33363b', 1.8), varanda(3, '#eceeee'))],
  [919, 928, 8.6, 11, com(casa(3, '#d8ccb0', FI), (Q, L) => Q.cx(L * .5, L * .9, 0, 2.3, 0, .08, '#8a6a4c', 'mad', 'fed'))],
  [930, 937, 9.5, 8, casa(2.9, '#ddd2ba', FI)],
  [938, 968, 8, 1.1, muro(2, '#c9bfa8')],
  [970, 983, 9.6, 10, com(oitao(3.4, '#e6b98a', BA, 1.7), cerca(1.7, '#eceeee', .3, '#d9d6cc', 2))],
  [995, 1008, 15.6, 10, casa(3.1, '#e4ddcc', FI)],
  [995, 1008, 8.4, .6, muro(1.1, '#3f6a2c')],
  [1013, 1025, 11.2, 14, com(casa(3.2, '#8f3a30', FI), cerca(1.5, '#8a6a4c', .1, '#8a6a4c', 2.6))],
  [1026, 1036, 11, 14, com(casa(3.2, '#dcd6c4', FI), cerca(1.6, '#a9adb0', .7, '#d8cdb4', 2.6))],
  [1049, 1057, 9.6, 11, com(oitao(3.2, '#d9b23e', FI, 1.5), cerca(1.7, '#26282a', .7, '#e2dac6', 2))],
  [1062, 1071, 9.6, 11, com(casa(3.2, '#8fb58a', FI), cerca(1.7, '#26282a', .7, '#e2dac6', 2))],
  [1074, 1085, 12.4, 6, casa(3, '#cfc6b2', FI)],
  [1093, 1108, 12.3, 12, casa(3, '#c9c0aa', FI)],
  [1113, 1131, 22.6, 12, casa(3.2, '#cfc6b2', FI)],
  [1073, 1120, 8.4, .8, muro(2, '#3f6a2c', { faz: (Q, L) => { for (let a = .3; a < L - 1.5; a += 1.7) Q.cx(a, a + 1.4, 1.4, 2.2 + (a * 7 % 5) * .2, -.6, .15, '#4c7a34', 'br', 'fedcb'); } })],
  [1133, 1148, 11.3, 12, com(casa(3.4, '#e4ddcc', FI), cerca(1.7, '#eef0f0', .6, '#eceae4', 3))],
  [1159, 1170, 9.9, 4, casa(2.6, '#d8c48e', FI, { tex: 'mad' })],
  [1212, 1222, 13, 9, com(casa(3.1, '#9db3a0', FI), cerca(1.6, '#eef0f0', .2, '#c9c5ba', 4))],
  [1223, 1234, 15.7, 10, com(casa(3.4, '#efe4cc', '#a8372c'), cerca(1.9, '#eef0f0', .6, '#c9c5ba', 7))],
  [1235, 1250, 10.7, 11, casa(3.3, '#c9b48e', BA, { faz: (Q, L) => { vaos(Q, L); Q.cx(-.3, L + .3, 3, 3.25, 0, 2.4, BA, 'tel'); for (let p = 0; p <= L; p += L / 5) Q.cx(p, p + .3, 0, 3, 2, 2.3, '#e2d6ba', 'reb'); } })],
  [1251, 1266, 8.4, .6, gradil(1.8, '#6a4636', '#b8a68a', 'reb')],
  [1266.5, 1275.5, 13.5, 12, casa(3, '#c9b9a0', BA)],
  [1276, 1289, 10.5, 12, com(oitao(3, '#ddd2b4', BA, 1.4), cerca(1.8, '#8a4636', .5, '#a8644a', 2.2))],
  [1293, 1294.2, 8.2, 1.2, muro(3.2, '#eceae4')],
  [1298, 1299.2, 8.2, 1.2, muro(3.2, '#eceae4')],
  [1300.5, 1317, 13.4, 12, casa(3, '#2f8f8a', FI)],
  [1352, 1368, 15.7, 12, casa(2.8, '#c9c5ba', '#a9a7a2')],
  [1380, 1405, 8.4, 1.1, muro(1.9, '#cfc8b8')]
];
export const BR_T = [
  [310, 335, 8, 1.1, gradil(2.1, '#8f9496', '#c2c0ba', 'reb')],
  [339, 354, 9, 14, com({ h: 3.6, cor: '#2f2c2b', base: '#8f4636', tr: '#4a4644', laje: '#e4e6e6', S: [null], fechado: 1 }, (Q, L) => { vaos(Q, L); Q.cx(-.3, L + .3, 3.2, 3.45, 0, 2, '#e8eaea', 'zin'); Q.cx(L * .6, L, 0, 3.2, 0, .1, '#8f4636', 'tij', 'fed'); })],
  [369, 378, 11.2, 12, com({ h: 3.5, cor: '#3a3d42', base: '#2a2c30', tr: '#4a4d52', laje: '#eceeee', S: [null], fechado: 1 }, (Q, L) => { vaos(Q, L); Q.cx(0, L * .7, 0, 1.2, 2.6, 2.8, '#2f3236', 'reb'); Q.cx(0, L * .7, 1.8, 1.88, 2.66, 2.74, '#17181b', 'br'); Q.cx(L * .72, L * .8, 0, 3.4, 2.4, 2.9, '#2f3236', 'reb'); })],
  [382, 389.5, 12.4, 12, casa(3.2, '#eceae4', '#c9b08e')],
  [390, 398.5, 10.2, 13, { h: 7.6, n: 2, cor: '#a5a6a5', base: '#85868a', tr: '#c2c2c0', laje: '#8f9092', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(0, L, 4.8, 6.8, 0, .08, '#26323c', 'j1', 'fed'); vaos(Q, L); Q.cx(0, L, 3, 3.4, 0, 1.6, '#a5a6a5', 'con'); } }],
  [399, 416, 8.9, 12, { h: 7.6, n: 2, cor: '#a5a6a5', base: '#85868a', tr: '#c2c2c0', laje: '#8f9092', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(.4, L - .4, 4.8, 6.8, 0, .08, '#26323c', 'j1', 'fed'); for (let p = .4; p < L; p += (L - .8) / 6) Q.cx(p - .05, p + .05, 4.8, 6.8, .08, .14, '#c2c2c0', 'br'); vaos(Q, L); Q.cx(0, L, 3, 3.5, 0, 1.6, '#a5a6a5', 'con'); for (let p = 0; p <= L; p += L / 4) Q.cx(Math.min(p, L - .4), Math.min(p, L - .4) + .4, 0, 3, 1.1, 1.5, '#8f9092', 'con'); Q.cx(L * .1, L * .75, 0, .7, 1.7, 2.2, '#6a4636', 'reb'); } }],
  [445, 455, 10, 7, com(oitao(2.8, '#7a5a40', '#a8372c', 1.2), (Q, L) => Q.cx(0, L, .1, .4, 0, .3, '#5c4432', 'mad'))],
  [491, 500, 11, 7, casa(2.9, '#c98f94', FI)],
  [503, 514, 9.6, 9, com(casa(3.2, '#7fa3bd', FI), cerca(1.6, '#dcdad2', 1.6, '#dcdad2', 1.6))],
  [515, 524.5, 8.4, .6, muro(2, '#d8d4c8')],
  [525, 536.5, 9.7, 15, com(casa(6.3, '#d8c9a8', BA), varios(varanda(3.1, '#eceeee'), (Q, L) => Q.cx(L * .35, L * .75, 0, 2.4, 1.3, 1.4, '#1f2022', 'gar')))],
  [537, 559, 9.7, 16, com(casa(6.4, '#4a4644', FI), varios(varanda(3.1, '#c9c7c2'), (Q, L) => Q.cx(L * .5, L * .8, 0, 2.4, 1.3, 1.4, '#26282a', 'gar')))],
  [576, 593, 16.6, 13, { h: 6.4, n: 2, cor: '#5c4032', base: '#8b9aa3', tr: '#7a5a44', telha: '#77756f', tex: 'mad', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(0, L, 0, 3.1, 0, .1, '#8b9aa3', 'reb', 'fed'); Q.cx(L * .1, L * .35, 0, 2.4, .1, .16, '#4a4d50', 'gar', 'fed'); Q.cx(L * .5, L * .62, 1, 2.2, .1, .16, '#dfe3e6', 'j1', 'fed'); for (let a = 1.2; a < L - 1.6; a += 3.4) Q.cx(a, a + 1.6, 4, 5.4, 0, .06, '#dfe3e6', 'j1', 'fed'); } }],
  [574, 594, 8.6, .6, muro(1.8, '#a9a49a', { tex: 'tij' })],
  [595, 610, 9.1, 15, casa(6, '#5f4a3c', '#77756f', { n: 2, tex: 'mad', faz: (Q, L) => { Q.cx(0, L, 0, 3, 0, .1, '#8b9aa3', 'reb', 'fed'); Q.cx(L * .15, L * .4, 0, 2.4, .1, .16, '#4a4d50', 'gar', 'fed'); for (let a = 1.2; a < L - 1.6; a += 3.2) Q.cx(a, a + 1.6, 3.8, 5.1, 0, .06, '#dfe3e6', 'j1', 'fed'); } })],
  [622, 658, 8.6, .8, muro(1.4, '#8d8778', { tex: 'ped' })],
  // Conservas
  [965, 992, 8.8, 15, { h: 3.7, cor: '#e2e0d8', base: '#6a4a3c', tr: '#5c3f34', laje: '#8b8a86', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(0, L * .3, 0, 3.7, 0, .08, '#6a4a3c', 'reb', 'fed'); Q.cx(L * .4, L * .46, 0, 2.2, 0, .08, '#4a3428', 'por', 'fed'); Q.cx(L * .55, L * .9, 0, 2, .7, .76, '#b9b6ae', 'br', 'fed'); for (let p = 0; p <= L * .5; p += L * .1) Q.cx(p, p + .12, 3.7, 6, -1, -.88, '#5c5a58', 'br', 'fedb'); Q.cx(0, L * .5, 6, 6.2, -7, .4, '#8f8a80', 'zin'); } }],
  [1002, 1036, 8.4, .6, gradil(2.1, '#5c4438', '#6a4a3c', 'reb')],
  // mercado: parede branca, empena de madeira e base de pedra
  [1038, 1048.5, 9.2, 14, com(oitao(3.8, '#eceae2', FI, 1.6), (Q, L, dep) => { Q.cx(0, L, 0, .8, 0, .1, '#8d8a84', 'ped', 'fed'); Q.cx(L * .2, L * .8, 3, 3.7, 0, .1, '#6a4a3c', 'mad', 'fed'); })],
  [1049, 1062, 9.7, 11, com(casa(6.2, '#a9a59c', FI), varios(varanda(3.1, '#2f3032'), (Q, L) => { Q.cx(L * .55, L, 0, 2.6, 1.2, 1.4, '#5c4234', 'mad'); Q.placa(['MINI-MERCADO', '#c4553a', B, 's'], .4, 4.2, 2.2, 3, 1.3, .1); }))],
  [1063, 1074.5, 8.8, 12, com(casa(6, '#a58a78', BA, { tex: 'tij' }), (Q, L) => Q.cx(L * .15, L * .6, 0, 2.3, .1, .2, '#dfe3e3', 'gar', 'fed'))],
  [1076, 1096, 8.3, 1.1, muro(2.7, '#b8ab94')],
  [1097, 1116, 8.4, .6, gradil(2, '#1f2022', '#c9c0ae', 'reb')],
  [1118, 1129, 11.4, 11, { h: 3.7, cor: '#6fa8d2', base: '#4a6f92', tr: '#2a3a5a', laje: '#5c5a58', S: [null], fechado: 1, faz: (Q, L) => { vaos(Q, L); Q.cx(-.2, L, 2.9, 3.15, 0, 2.9, '#e2dcca', 'zin'); for (let p = 0; p <= L; p += L / 5) Q.cx(Math.min(p, L - .1), Math.min(p, L - .1) + .1, 0, 2.9, 2.6, 2.7, '#26324e', 'br'); } }],
  [1129.5, 1138, 10, 11, { h: 4.2, cor: '#2f3034', base: '#1f2022', tr: '#26324e', laje: '#5c5a58', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(L * .1, L * .5, 0, 2.6, 0, .08, '#b9bcbe', 'gar', 'fed'); Q.placa(['BAR', '#2f3034', '#e88a9a', 's'], L * .56, L * .94, 1.6, 2.6, 0, .1); } }],
  [1155, 1166.5, 11.5, 11, com(casa(3.4, '#d9cfb8', FI), cerca(1.6, '#9a7a5c', .5, '#6a4a3c', 3))],
  [1168, 1178, 13.1, 14, com(oitao(5.4, '#a5664c', '#77756f', 1.9, { tex: 'tij' }), cerca(1.7, '#9a7a5c', .5, '#6a4a3c', 4.6))],
  [1179, 1187, 10.5, 10, com(casa(3.6, '#8d8a86', FI, { tex: 'tij' }), cerca(1.8, '#eef0f0', .1, '#c9c5ba', 2))],
  [1188, 1194.5, 9.4, 10, com(casa(4, '#8f9294', FI, { tex: 'tij' }), cerca(2.2, '#4a3a30', 1, '#5c4438', .6))],
  // mercado Beira Rio
  [1195, 1204, 8.8, 12, { h: 4.4, cor: '#3a3c40', base: '#3f8f8f', tr: '#26282c', laje: '#6a6864', S: [null], fechado: 1, faz: (Q, L) => { Q.cx(0, L, 0, .9, 0, .12, '#4a9a98', 'reb', 'fed'); for (let p = .1; p < L; p += .32) Q.cx(p, p + .06, .9, 3.1, .02, .08, '#17181b', 'br', 'fed'); Q.placa(['BEIRA RIO', '#1c2a44', '#8fb4dc', 's'], .2, L - .2, 3.2, 4.4, 0, .35); } }],
  [1254, 1273, 12.5, 10, com(casa(3.1, '#b9cbd6', FI), cerca(1.7, '#9fb6c4', .3, '#b9b4a8', 4))],
  [1324, 1347, 10.9, 9, casa(3, '#7a7268', FI, { tex: 'mad' })],
  [1360, 1373, 12, 9, casa(3, '#8a8478', FI, { tex: 'mad' })],
  [1389, 1402, 12.2, 10, casa(3.3, '#c2b8a4', BA)],
  [1378, 1410, 8.2, 1.1, muro(2.4, '#3f6a2c')]
];
