// Só no Kart 3D (pedido de Jader, 27 dez 2026): água que sai das poças. O desenho da pista molhada está em agua.js.
// Poças também no circuito 3 (antes só o 4 tinha). A aquaplanagem (regras do Kart) não muda.
module.exports = (s, troca) => {
  s = troca(s, 'rain:.85', 'rain:.85,pud:26');
  const a = s.indexOf('function splash(k,sd){'), b = s.indexOf('t:.9})}}', a); if (a < 0 || b < 0) throw Error('splash');
  s = s.slice(0, a) + `function splash(k,sd,f){// f = 1 na entrada da poça; menor enquanto o kart ainda está dentro dela
  const cx=k.x-cam.x,cy=k.y-cam.y;if(k!==PL&&cx*cx+cy*cy>60*60)return;f=f||1;const c=Math.cos(k.a),n=Math.sin(k.a),vx=Math.cos(k.m)*k.v,vy=Math.sin(k.m)*k.v,q=Math.min(1.3,.45+k.v/28);
  if(f===1)for(const l of [-1,1])for(let i=0;i<4;i++){const u=.9-i*.5,z=.55+i*.09,cl=Math.cos(k.a-cam.a)<0?-l:l;SPL.push({lq:cl,w:(1.9+Math.random()*.7)*Math.min(1.15,.5+k.v/32),t:z,t0:z,x:k.x-n*l*.6+c*u,y:k.y+c*l*.6+n*u,z:9,vx:vx*.8-n*l*1.5,vy:vy*.8+c*l*1.5,vz:0})}
  for(const l of [-1,1]){const ox=-n*l,oy=c*l;for(let i=0;i<34*f;i++){const o=2+Math.random()*6.5,r=Math.random()*1.6-.6;SPL.push({ag:.07+Math.random()*.12,x:k.x+ox*.65+c*r,y:k.y+oy*.65+n*r,z:.1,vx:ox*o*q+vx*(.55+Math.random()*.4),vy:oy*o*q+vy*(.55+Math.random()*.4),vz:(1.6+Math.random()*4.6)*q,t:.75+Math.random()*.5})}
    for(let i=0;i<7*f;i++){const o=2.5+Math.random()*4;SPL.push({nv:.55+Math.random()*.6,x:k.x+ox*.8+c*(Math.random()*1.4-.6),y:k.y+oy*.8+n*(Math.random()*1.4-.6),z:.15,vx:ox*o*q+vx*.75,vy:oy*o*q+vy*.75,vz:(1.4+Math.random()*2.2)*q,t:.7+Math.random()*.35})}}}` + s.slice(b + 't:.9})}}'.length);
  s = troca(s, '(p.du?1.6:14)', '(p.du?1.6:p.nv?6:14)');
  s = troca(s, "msg='POÇA! AQUAPLANAGEM';msgT=1.2;sfx('bump')}}k.inP=!!hit}", "msg='POÇA! AQUAPLANAGEM';msgT=1.2;sfx('agua')}}else if(hit&&k.v>6)splash(k,1,.12);k.inP=!!hit}");
  s = troca(s, "function sfx(k){if(!AC)return;const t=AC.currentTime;", "function sfx(k){if(!AC)return;const t=AC.currentTime;\n  if(k==='agua'){const b=AC.createBuffer(1,AC.sampleRate*.9|0,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++){const u=i/a.length;a[i]=(Math.random()*2-1)*Math.min(1,u*14)*Math.pow(1-u,2.2)}const o=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(500,t+.8);g.gain.value=.3;o.buffer=b;o.connect(f);f.connect(g);g.connect(AC.destination);o.start();return}");
  s = troca(s, "if(WIN&&state!=='title'){const rn=rainK>.3;ctx.fillStyle=rn?'#1f4fb8':'#5a6a78';ctx.fillRect(236,33,120,13)", "if((WIN||CIR.wx&&rainK>.3)&&state!=='title'){const rn=rainK>.3;ctx.fillStyle=rn?'#1f4fb8':'#5a6a78';ctx.fillRect(rn?218:236,33,rn?156:120,13)");
  return s;
};
