// Só no Kart 3D (pedido de Jader, 27 dez 2026): no campeonato e no online o jogador corre com o próprio perfil
// (nome de usuário, avatar e kart). A tela, os dados e a conferência do nome ficam em ../perfil.js (window.LBKP).
// O avatar assume o kart escolhido e o piloto daquele kart fica de fora. Na corrida avulsa nada muda.
const pf=()=>window.LBKP?LBKP.atual():null;
function nomeDe(ci){return AVS[ci]?AVS[ci].u:CHARS[ci].n}
function avSet(m){for(let i=0;i<8;i++){const a=m&&m[i];if(a)AVS[i]=a;else delete AVS[i];if(window.R3D&&R3D.on)R3D.avatar(i,a?a.av:null,a?a.u:'')}}
function avMeu(){const p=pf();return p?{u:p.u.toUpperCase(),av:p.av}:null}
function avNet(P){const m={};for(const p of P)if(p.av)m[p.ci]={u:p.name,av:p.av};avSet(m)}
// abre a tela do perfil; vai(p) quando confirma, sai() quando desiste
function pfAbre(o,vai,sai){const de=state;state='perfil';LBKP.abre(Object.assign({cores:CHARS.map(c=>c.kart),nomes:KCOR},o),p=>{state=de;for(const k in pressed)pressed[k]=0;cv.focus();if(p){sfx('item');netName=p.u.toUpperCase();sel=o.fixo!=null?o.fixo:p.kart;vai(p)}else if(sai)sai()})}
function perfilStep(){chBg();for(const k of['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape'])if(hit(k))LBKP.nav(k)}
const campKey=()=>{const p=pf();return p?'lbk3-camp-'+p.u:'lbk3-camp'};
