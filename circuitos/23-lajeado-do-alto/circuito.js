// Pista 23, "Lajeado do Alto": uma volta só, toda em pista aérea, de 17 a 86 m acima da cidade.
// Sai de cima da Praça da Matriz, passa sobre o Rio Taquari e o Parque dos Dick, sobe a Av. Senador Alberto Pasqualini,
// cruza o trevo da BR-386, contorna o Edifício Lyall e volta pelo Parque do Engenho e pelos prédios altos do centro.
// Em CIR.vao a pista não tem continuidade: o kart é lançado, voa e cai na continuação (scripts/motor/ladeira.js).
// Traçado, altura e a cidade de baixo em data23.json (circuitos/23-lajeado-do-alto/circuito.py). A pista é inventada; a cidade embaixo é a do mapa.
// `placas`: letreiro no telhado das lojas cujo nome Jader aprovou para esta pista (nome no mapa, duas linhas, largura, altura, ponto da pista para onde olha, cores, quanto sobe quando o telhado desenhado é mais alto que o do mapa).
// `aereo` liga o cenário (aereo.js, na raiz): guarda-corpo de vidro, mastros, cidade vista de cima, balões e pássaros.
const fs = require('fs'), path = require('path');
const encaixe = require('../../scripts/encaixes');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const f = path.join(__dirname, 'musica.js'), mus = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  s = encaixe.codigo(s, `// ---------------------------------------------------------------- circuito 23: Lajeado do Alto
const C23=${JSON.stringify(M)};
const CIRC23={n:'LAJEADO DO ALTO',sub:'Pista aérea · Matriz · Rio Taquari · Parque dos Dick · duas torres · centro',file:'data23.json',id:23,hz:23,casas:1,aereo:C23,semFixo:[[-508,492,28]],salto:C23.saltos,vao:{a:C23.vao[0],b:C23.vao[1]},vidro:[[120,C23.L-60]],placas:[['Lojas GZK','LOJAS','GZK',22,6.4,6450,'#c9252d','#ffffff','#ffd84a'],['Posto Fascínio','POSTO','FASCÍNIO',15,4.6,4490,'#0f5f4a','#ffffff','#ffd84a'],['Saborido Restaurante','SABORIDO','RESTAURANTE',11,4.4,4520,'#fff3dc','#8a2f12','#c4571f',3.2]],hump:[[-9e5,-9e5+1,9e6,9e6+1,30]],nomes:[[0,C23.rio,'SOBRE A PRAÇA DA MATRIZ'],[C23.rio,C23.rioF,'SOBRE O RIO TAQUARI'],[C23.rioF,C23.dick,'RUMO AO PARQUE DOS DICK'],[C23.dick,C23.dickF,'SOBRE O PARQUE DOS DICK'],[C23.dickF,C23.pasq,'RUMO À AV. ALBERTO PASQUALINI'],[C23.pasq,C23.trevo,'SOBRE A AV. ALBERTO PASQUALINI'],[C23.trevo,C23.trevoF,'SOBRE O TREVO DA BR-386'],[C23.trevoF,C23.lyallF,'ENTRE AS DUAS TORRES'],[C23.lyallF,C23.vao[1]+70,'SALTO NO VÃO'],[C23.vao[1]+70,C23.eng,'SOBRE A BR-386'],[C23.eng,C23.engF,'SOBRE O PARQUE DO ENGENHO'],[C23.engF,C23.L-330,'ENTRE OS PRÉDIOS DO CENTRO'],[C23.L-330,C23.L+2,'CHEGADA SOBRE A PRAÇA DA MATRIZ']],km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km · 1 volta · pista aérea, de 17 a 86 m acima da cidade',laps:1,vmul:[1.7,1.65,1.65],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[],gravel:[],vary:[[0,C23.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[],stu:[],sz:40,boxs:[600,1300,2000,2700,3400,4100,4800,5500,6200],res:2,tex:140,hill:0,fans:0,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[],PROPS:[]};
`);
  s = encaixe.lista(s, 'CIRC23');
  s = encaixe.relevo(s, 'V23', rel);
  if (mus) s = encaixe.musica(s, mus);
  // altura da pista sobre o chão: vem medida a cada 4 m (C23.alt, em decímetros), e não de lombadas
  s = troca(s, 'humpAt=s=>{let e=0;', 'humpAt=s=>{if(CIR.aereo){const A=CIR.aereo.alt,n=A.length,q=(((s%L)+L)%L)/4,i=Math.floor(q)%n,f=q-Math.floor(q);return(A[i]*(1-f)+A[(i+1)%n]*f)/10}let e=0;');
  // pista aérea: tabuleiro justo, sem a mureta e os pilares de concreto dos viadutos (o guarda-corpo de vidro e os mastros são de aereo.js)
  s = troca(s, 'DKL[i]=P2P||CIR.parque?WLA[i]+.7', 'DKL[i]=P2P||CIR.parque||CIR.aereo?WLA[i]+.7');
  s = troca(s, 'if(eh<.4||CIR.parque)continue;const IR=', 'if(eh<.4||CIR.parque||CIR.aereo)continue;const IR=');
  return s;
};
