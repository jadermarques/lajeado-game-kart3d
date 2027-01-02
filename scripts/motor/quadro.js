// Um quadro do jogo: conta o tempo e chama o passo e o desenho.
// ---------------------------------------------------------------- laço principal
let last=0,accT=0,demoA=0;
function frame(ts){ctx.setTransform(CS,0,0,CS,OX*CS,0);if(DEAD){sleepScreen();return}requestAnimationFrame(frame);gpPoll();const dt=Math.min(NET?.3:.1,(ts-last)/1000||0);last=ts;SEMP=false;step(dt);for(const k in pressed)if(!SEMP||!TPASSO.includes(k))pressed[k]=0}
