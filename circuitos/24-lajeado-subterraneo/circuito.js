// Pista 24, "Lajeado Subterrâneo": volta pelo centro que desce duas vezes num buraco de obra, até a tubulação que está em reforma.
// Av. Benjamin Constant (largada), buraco 1 e a tubulação de concreto por baixo da esquina da Pinheiro Machado, Rua Bento Gonçalves,
// buraco 2 e a adutora de aço por baixo da Bento, Rua Cel. Francisco Oscar Karnal (na superfície) e a esquina de volta à Benjamin.
// Traçado, prédios, relevo e profundidade em data24.json e circuito.json (circuito.py, nesta pasta).
// `tubo` liga a base de pista abaixo do chão (tubo.js na raiz e scripts/motor/tubo.js); o cenário próprio desta pista é galeria.js.
// INVENTADOS: as tubulações, os buracos, as rampas e a obra. As ruas, os prédios e o relevo de cima são os do mapa.
const fs = require('fs'), path = require('path'), encaixe = require('../../scripts/encaixes');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const f = path.join(__dirname, 'musica.js'), mus = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  const [t1, t2] = M.cob;
  // cada descida: buraco aberto, `caixa` (o buraco coberto com chapas de aço, paredes de terra escorada), tubo, `janela` (a rua aberta por cima) e tubo.
  // casca: 0 e testa: 0 = quem desenha é galeria.js
  const caixa = { casca: 0, testa: 0, r: 7.4, h: 5.3, lamp: 0, caixa: 1 }, janela = { aberto: 1, casca: 0, r: 7.8, janela: 1 }, buraco = { aberto: 1, casca: 0, folga: .5 }, tubo = mat => ({ r: 7.2, h: 5.6, mat, lamp: 0, testa: 0 });
  const J1 = [204, 216], J2 = [742, 754];
  const tr = [
    ...M.vala.map(([a, b]) => [a, b, buraco]),
    [t1[0], t1[0] + 22, caixa], [t1[0] + 22, J1[0], tubo('concreto')], [...J1, janela], [J1[1], t1[1], tubo('concreto')],
    [t2[0], t2[0] + 20, caixa], [t2[0] + 20, J2[0], tubo('aco')], [...J2, janela], [J2[1], t2[1], tubo('aco')]];
  // poças: [s, d, raio, cilindrada a partir da qual aparece (0 = 50cc)]. Cada uma toma um lado e deixa mais de 5 m livres do outro
  const pocas = [[188, 2.6, 1.8, 1], [237, -2.6, 1.8, 0], [692, 2.6, 1.8, 2], [724, -2.6, 1.8, 0], [784, 2.6, 1.8, 0], [817, -2.6, 1.8, 1]];
  s = encaixe.codigo(s, `// ---------------------------------------------------------------- circuito 24: Lajeado Subterrâneo
const C24=${JSON.stringify(M)};
const CIRC24={n:'LAJEADO SUBTERRÂNEO',sub:'Benjamin · obra na rua · Pinheiro Machado · Bento Gonçalves · Karnal',file:'data24.json',id:24,hz:24,casas:1,cruz:1,tubo:{alt:C24.alt,tr:${JSON.stringify(tr)},cima:C24.cima,junta:1},pocas:${JSON.stringify(pocas)},galeria:C24,salto:C24.saltos,hump:[[-9e5,-9e5+1,9e6,9e6+1,0]],nomes:[[0,C24.kos+8,'AV. BENJAMIN CONSTANT'],[C24.kos+8,C24.cob[0][0],'BURACO DA BENJAMIN'],[C24.cob[0][0],C24.cob[0][1],'TUBULAÇÃO EM REFORMA'],[C24.cob[0][1],C24.bento,'RUA PINHEIRO MACHADO'],[C24.bento,C24.mer[1][0],'RUA BENTO GONÇALVES'],[C24.mer[1][0],C24.cob[1][0],'BURACO DA BENTO'],[C24.cob[1][0],C24.cob[1][1],'ADUTORA EM REFORMA'],[C24.cob[1][1],C24.karnal,'RUA BENTO GONÇALVES'],[C24.karnal,C24.benj,'RUA CEL. FRANCISCO OSCAR KARNAL'],[C24.benj,C24.L+2,'AV. BENJAMIN CONSTANT']],km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km por volta · 4 voltas · duas descidas na obra',laps:4,vmul:[1.7,1.65,1.65],sk:2,dmax:1.22,draft:1,svd:45,party:1,
 cobble:[],gravel:[],vary:[[0,1e9,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C24.L-70,C24.L],[0,60],[C24.julio+6,C24.bento-20]],stu:[],sz:60,boxs:[500,1010],res:2,tex:140,hill:0,fans:.2,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AV. BENJAMIN CONSTANT',20,1],['RUA BENTO GONÇALVES',C24.bento+40,1]],PROPS:[]};
`);
  s = encaixe.lista(s, 'CIRC24');
  s = encaixe.relevo(s, 'V24', rel);
  if (mus) s = encaixe.musica(s, mus);
  return s;
};
