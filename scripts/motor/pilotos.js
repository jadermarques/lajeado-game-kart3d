// Só no Kart 3D (pedidos de Jader, 27 dez 2026): oito pilotos novos e corrida sem caixas, objetos nem arremesso.
// O Kart 2D (base/game.js) continua como era. As malhas dos karts e pilotos ficam em karts.js, na mesma ordem.
const NOVOS = [
  { n: 'DOM CAPIVARA', d: 'Dono de meia beira do rio', kart: '#2a8a55', shirt: '#23252d', head: 'capi' },
  { n: 'ASTOR COSTELÃO', d: 'Doze horas de fogo de chão', kart: '#d8302a', shirt: '#efe9dc', head: 'astor' },
  { n: 'DONA CUCA', d: 'Nunca chega de mãos vazias', kart: '#f0c419', shirt: '#c2453a', head: 'cuca' },
  { n: 'NINA NEBLINA', d: 'Surge quando a cerração abre', kart: '#2c78d8', shirt: '#7a4a2a', head: 'nina' },
  { n: 'LADY GARÇA', d: 'Elegante até na curva fechada', kart: '#17b3ab', shirt: '#e86f86', head: 'garca' },
  { n: 'TITO CHIMARRÃO', d: 'Só larga depois do último mate', kart: '#e6eaea', shirt: '#2f6b3a', head: 'tito' },
  { n: 'MAX VINIL', d: 'Corre no ritmo dos anos 70', kart: '#9450d8', shirt: '#f08a1e', head: 'vinil' },
  { n: 'WILSON WI-FI', d: 'Cai sempre na curva', kart: '#8a93a3', shirt: '#2f6fd0', head: 'wilson' }];
// cabeças em blocos para quando não há WebGL (o jogo cai no 2D)
const CABECAS = `case'astor':sph(hx,0,hz,.28,skin);sph(hx,0,hz+.2,.36,'#17171a',1,1,.3);box(hx+.25,hx+.32,-.18,.18,hz-.1,hz-.04,'#5a4638');break;
   case'cuca':sph(hx,0,hz,.28,skin);sph(hx-.04,0,hz+.08,.29,'#a34a22',1,1,.85);sph(hx-.05,0,hz+.4,.13,'#a34a22');break;
   case'nina':sph(hx,0,hz,.28,'#9a6240');sph(hx-.02,0,hz+.1,.3,'#6b3f22',1,1,.8);box(hx+.2,hx+.3,-.2,.2,hz+.14,hz+.26,'#8fd6ee');box(hx-.2,hx+.2,-.24,.24,hz-.34,hz-.22,'#f2f2ee');break;
   case'garca':box(hx-.09,hx+.09,-.09,.09,hz-.3,hz+.2,'#f4f4f1');sph(hx,0,hz+.28,.17,'#f4f4f1');box(hx+.12,hx+.6,-.04,.04,hz+.22,hz+.28,'#eeb021');sph(hx,0,hz+.44,.26,'#e86f86',1,1,.3);break;
   case'tito':sph(hx,0,hz,.28,skin);sph(hx+.04,0,hz-.12,.24,'#7a5230',1,1,.7);sph(hx,0,hz+.1,.31,'#b5342c',1,1,.85);sph(hx,0,hz+.38,.08,'#f0e9da');break;
   case'vinil':sph(hx-.06,0,hz+.12,.42,'#1a100b');sph(hx+.06,0,hz,.28,'#7a4a2e');box(hx+.3,hx+.36,-.2,.2,hz,hz+.1,'#d8432b');break;
   case'wilson':sph(hx,0,hz,.28,'#6d4329');sph(hx+.04,0,hz-.12,.24,'#17100c',1,1,.7);sph(hx,0,hz+.1,.3,'#2fae5e',1,1,.8);break;`;
module.exports = (s, troca) => {
  const i = s.indexOf('const CHARS=['), j = s.indexOf('];', i); if (i < 0 || j < 0) throw new Error('CHARS mudou no game.js');
  s = s.slice(0, i) + 'const CHARS=' + JSON.stringify(NOVOS).replace(/\},/g, '},\n ').slice(0, -1) + s.slice(j);
  s = troca(s, "switch(ch.head){\n", `switch(ch.head){\n   ${CABECAS}\n`);
  // menu: retrato do modelo 3D; nome comprido em letra menor
  s = troca(s, 'ctx.imageSmoothingEnabled=false;ctx.drawImage(PORT[i],x+8,y+8,96,80);txt(CHARS[i].n,x+56,y+94,8,', "const rt=window.R3D&&R3D.on&&R3D.retrato(i);ctx.imageSmoothingEnabled=!!rt;if(rt)ctx.drawImage(rt,x+4,y+4,104,87);else ctx.drawImage(PORT[i],x+8,y+8,96,80);txt(CHARS[i].n,x+56,y+94,CHARS[i].n.length>12?7:8,");
  // sem caixas na pista: ninguém recebe objeto; também não se usa nem se recebe pela rede
  s = troca(s, 'BOXES=[];if(!O.q)for(const off of BOXS)', 'BOXES=[];if(false)for(const off of BOXS)');
  s = troca(s, 'function useItem(k){', 'function useItem(k){return;');
  s = troca(s, "function netOnEv(m){if(m.e==='peel')", "function netOnEv(m){return;if(m.e==='peel')");
  s = troca(s, "['USAR ITEM','item']", "['TURBO','item']"); s = troca(s, 'X ITEM · P PAUSA', 'X TURBO · P PAUSA');
  s = troca(s, "txt('SEM ITENS. ELA SÓ EXISTE NESTA 1ª ETAPA.'", "txt('SEM TURBO. ELA SÓ EXISTE NESTA 1ª ETAPA.'");
  s = troca(s, "  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(HR+420,10,72,72);ctx.strokeStyle='#ffd23f';ctx.lineWidth=4;ctx.strokeRect(HR+422,12,68,68);\n", '');
  s = troca(s, '  if(PL.item){const ic=', '  if(false){const ic=');
  return s;
};
