// Robot de prueba: sabe resolver cada tramo del mapa con los dos personajes.
// En línea corre en los dos navegadores y cada uno mueve solo al suyo.
(()=>{const jt=[0,0],aim=[null,null];
 const go=(p,tx,tol=4)=>{const d=tx-p.x;press(p.i+'r',d>tol);press(p.i+'l',d<-tol)};
 const jump=p=>{if(jt[p.i]<=0&&p.on){press(p.i+'j',false);press(p.i+'j',true);jt[p.i]=.36}};
 function walk(p,tx){const L=G.L,list=solids();
  if(aim[p.i]!=null){if(p.on&&jt[p.i]<.25){aim[p.i]=null}else return go(p,aim[p.i])}
  const dir=Math.sign(tx-p.x)||1;if(!p.on||Math.abs(tx-p.x)<4)return go(p,tx);
  const ax=p.x+dir*13,under=list.some(s=>ax>s.x-6&&ax<s.x+s.w+6&&s.y>=p.y-3&&s.y<p.y+60),sp=p.y>GY-5&&L.spikes.some(s=>ax+dir*6>s.x-6&&ax+dir*6<s.x+s.w+6)||(p.y<GY-20&&L.spikes.some(s=>p.x>s.x-10&&p.x<s.x+s.w)&&!list.some(s=>s.one&&ax>s.x&&ax<s.x+s.w&&Math.abs(s.y-p.y)<4));
  const wl=list.some(s=>!s.one&&ax+dir*8>s.x&&ax+dir*8<s.x+s.w&&s.y<p.y-4&&s.y+s.h>p.y-30);
  if(!under||sp){const nx=list.filter(s=>dir>0?s.x>p.x:s.x+s.w<p.x).filter(s=>s.y>=p.y-92).filter(s=>s!==p.on).map(s=>dir>0?s.x+Math.min(20,s.w/2):s.x+s.w-Math.min(20,s.w/2));for(const s of L.spikes)if(p.y<GY-20&&p.x>s.x&&dir>0&&p.x+110>s.x+s.w)nx.push(s.x+s.w+22);nx.sort((a,c)=>Math.abs(a-p.x)-Math.abs(c-p.x));if(nx[0]==null||Math.abs(nx[0]-p.x)>170)return go(p,tx);aim[p.i]=nx[0];jump(p);return go(p,aim[p.i])}
  if(wl)jump(p);
  if(L.foes.some(f=>f.dead<=0&&Math.abs(f.y-p.y)<20&&(f.x-p.x)*dir>0&&(f.x-p.x)*dir<60))jump(p);
  go(p,tx)}
 const need=(id)=>{let q=G.P.find(p=>p.pet===id);if(!q){for(let k=0;k<12&&G.P[0].pet!==id;k++)swapPet(0);q=G.P[0]}return q};
 
let t=0,log=[],lastc=null,ct=0,stuck=0,lvl=-1;
window.robot=dt=>{if(mode!=='play'||!G)return;if(G.lv!==lvl){lvl=G.lv;t=ct=stuck=0;log=[];lastc=null;aim[0]=aim[1]=null}
t+=dt;jt[0]-=dt;jt[1]-=dt;for(const p of G.P)if(jt[p.i]<=0)press(p.i+'j',false);if(G.win||G.fade)return;const [A,B]=G.P;
const L=G.L,mn=window.LIDER!=null?G.P[window.LIDER].x:Math.min(A.x,B.x),c=L.chunks.find((c,i)=>mn<c.x1-(c.t==='boss'?-900:L.chunks[i+1]&&L.chunks[i+1].t==='lift'?48:0))||L.chunks[L.chunks.length-1],a=c.x0;
    if(c!==lastc){log.push(c.t+':'+(t|0));lastc=c;ct=0}ct+=1/60;if(ct>100&&!stuck){stuck=1;log.push('STUCK '+c.t+' A'+(A.x-a|0)+','+(A.y|0)+' B'+(B.x-a|0)+','+(B.y|0)+' vA'+A.vx+','+A.vy+' aim'+aim+' on'+(A.on&&A.on.k)+' '+JSON.stringify(keys))}
    if(L.guia&&!G.done){if(c.t==='guia'&&L.items.some(q=>!q.got))window.vuelve=L;if(window.vuelve===L){const q=L.items.find(q=>!q.got);if(q){for(const p of G.P)walk(p,q.x);return}window.vuelve=0}}const dn=G.P.find(p=>p.down);if(dn){const o=G.P[1-dn.i];if(!o.down){walk(o,dn.x);if(near(70)&&mine(o))give(o)}return}
    const nl=L.chunks[L.chunks.indexOf(c)+1],f=c.x1+(c.t==='stack'&&nl&&nl.t==='lift'?-14:14),D=k=>L.dyn.find(d=>d.k===k&&d.x>=a&&d.x<=c.x1);
    if(c.t==='stack'){const d=D('step');if(!d.on){go(A,a+156,3);if(B.on==='head'&&Math.abs(A.x-a-156)<6){jump(B);aim[1]=a+205}else if(aim[1]!=null&&(!B.on||B.y<GY-100))go(B,a+205);else{aim[1]=null;if(!B.on)go(B,A.x);else if(Math.abs(B.x-a-112)<6&&Math.abs(A.x-a-156)<5){jump(B);go(B,A.x)}else go(B,a+112)}}
      else{aim[1]=null;go(B,f>B.x+0?Math.min(f,a+310):f);if(A.y<GY-100)go(A,f);else if(A.on===d){jump(A);go(A,a+200)}else if(!A.on)go(A,A.x<a+126&&A.y>GY-110&&A.vy>-700&&!(A.y<GY-70&&A.x>a+110)?a+126:a+200);else if(Math.abs(A.x-a-84)<5){jump(A);go(A,a+126)}else go(A,a+84);if(A.x>a+230&&A.on)A.y<GY-60?go(A,a+300):(walk(A,f),walk(B,f))}}
    else if(c.t==='gate'){if(B.x<a+290&&A.x<a+200){walk(B,a+310);walk(A,a+90)}else{walk(A,f);walk(B,A.x>a+225?f:a+310)}}
    else if(c.t==='duo'){const d=D('duo');if(d.y>d.y1+1&&A.x<d.x+d.w&&B.x<d.x+d.w){for(const [p,o] of [[A,68],[B,30]]){if(p.x>d.x)go(p,d.x+o);else walk(p,d.x+o)}}else{walk(A,f);walk(B,f)}}
    else if(c.t==='lift'){const d=D('lift');for(const [p,o] of [[A,56],[B,24]]){if(p.x>a+244)walk(p,f);else if(p.on===d||(p.x>a&&!p.on)){if(d.x>d.x1-8&&p.on===d){jump(p);go(p,a+272)}else if(!p.on&&p.x>a+170)go(p,a+272);else go(p,d.x+o)}else if(d.x<d.x0+16&&d.dx<=0.2&&p.x>a-34){go(p,d.x+o)}else if(p.x<a)go(p,a-13-(p.i*14))}}
    else if(c.t==='cage'){const k=L.cages.find(k=>k.x>a&&k.x<c.x1);if(!k.free){walk(A,k.x+12);walk(B,k.x-12)}else{walk(A,f);walk(B,f)}}
    else if(c.t==='rock'&&D('rock').hp){const q=need(9),o=G.P[1-q.i];walk(o,a+60);if(Math.abs(q.x-a-100)<8){q.face=1;if(mine(q))power(q)}walk(q,a+100)}
    else if(c.t==='bounce'){for(const p of G.P){if(p.y<GY-160&&p.x>a+90)go(p,a+290);else if(p.boost&&p.vy<0)go(p,p.y<GY-168?a+180:a+116);else if(p.x>a+250)walk(p,f);else if(p.on&&p.x<a+70)walk(p,a+92);else go(p,p.x>a+140?f:a+92)}}
    else if(c.t==='beams'){for(const p of G.P){const n=L.beams.find(m=>m.x>p.x-12&&m.x<p.x+40),q=n&&(G.t+n.p)%3;if(n&&(q<1.25||q>2.4)&&p.x<n.x-14)go(p,Math.min(p.x,n.x-30));else walk(p,f)}}
    else if(c.t==='boss'&&!G.boss.dead){const b=G.boss,t=G.P[b.tg],o=G.P[1-b.tg];if(!b.on){walk(A,a+80);walk(B,a+60)}else{const m=(L.boss.x0+L.boss.x1)/2;go(t,b.x<m?L.boss.x1-40:L.boss.x0+40);if(Math.abs(t.x-b.x)<80||G.shots.some(s=>Math.abs(s.x-t.x)<60))jump(t);if(!o.on)go(o,b.x);else if(b.inv>0||Math.abs(o.x-b.x)<62)go(o,o.x<b.x?b.x-90:b.x+90);else if(Math.abs(o.x-b.x)<100){if(b.y===GY&&b.st!=='tell')jump(o);go(o,b.x)}else go(o,b.x)}}
    else if(c.t==='portal'||(c.t==='boss')){const P0=L.portal-250,gx=L.portal+98,fin=G.e===2&&!G.reto;const full=!fin||G.bar>0||(G.meters.every(m=>m>=6)&&A.n===G.hp&&B.n===G.hp);for(const p of G.P)if(fin&&full){if(p.n<=1&&G.bar<6)walk(p,P0+100);else{walk(p,gx+(p.i?14:-22));if(Math.abs(p.x-gx)<40&&(window.__luz=(window.__luz||0)-1/60)<0){window.__luz=.4;press(p.i+'d',false);press(p.i+'d',true);press(p.i+'d',false)}}}else walk(p,full?L.portal+(p.i?12:-12):P0+40+((t*.5+p.i*.5)%1<.5?(p.i?0:60):(p.i?80:140)))}
    else if(c.t==='viento'){for(const p of G.P){if(p.y<GY-178&&p.x>a+60)go(p,a+290);else if(p.x>a+132&&p.y<GY-150)go(p,a+290);else if(p.x>a+262)walk(p,Math.max(f,p.x));else walk(p,a+92)}}
    else if(c.t==='guia'&&!G.done){for(const p of G.P)walk(p,L.guia+(p.i?12:-12))}
    else{walk(A,f+(A.x<B.x?0:0));walk(B,f-24>B.x?f-0:f)}
};
window.robotLog=()=>log.join(' ')})();
