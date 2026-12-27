const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),out=x=>1-Math.pow(1-cl(x),3),io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},back=x=>{x=cl(x);const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const secs=$$('section').map(e=>({e,s:+e.dataset.s,x:+e.dataset.e,d:+e.dataset.d,
 an:[...e.querySelectorAll('[data-in]')].map(n=>({n,t:+n.dataset.in,k:n.dataset.k})),
 hl:[...e.querySelectorAll('[data-hl]')].map(n=>({n,r:n.dataset.hl.split(',').map(Number),d:n.dataset.dim&&n.dataset.dim.split(',').map(Number)})),
 gr:[...e.querySelectorAll('[data-grow]')].map(n=>({n,r:n.dataset.grow.split(',').map(Number)}))}));
const pos=[...Array(N)].map((_,i)=>{const a=(-90+36*i+18)*Math.PI/180;return[960+650*Math.cos(a),540+400*Math.sin(a)]});
const net=$('#net');net.innerHTML=pos.map(()=>'<line stroke="#24f0c8" stroke-width="4"/><circle r="9" fill="#ed383f"/>').join('');
const nodes=$$('.node'),ln=[...net.querySelectorAll('line')],cs=[...net.querySelectorAll('circle')],ep=$('#ecgp'),L=ep.getTotalLength();
function render(t){
 let dark=1;
 for(const s of secs){const on=t>=s.s&&t<s.x;s.e.style.display=on?'':'none';if(!on)continue;
  const last=s.x>DUR,hard=s.e.id=='s1'||s.e.id=='s0';
  s.e.style.opacity=last||hard?1:cl((s.x-t)/.3);
  for(const {n,t:a,k} of s.an){const p=(t-a)/.65,o=out(p);n.style.opacity=cl(p*1.6);
   n.style.transform=k=='up'?`translateY(${(1-o)*44}px)`:k=='pop'?`scale(${.8+.2*back(p)})`:k=='left'?`translateX(${(o-1)*70}px)`:k=='right'?`translateX(${(1-o)*70}px)`:''}
  for(const {n,r,d} of s.hl){const h=io((t-r[0])/.3)*(1-io((t-r[1])/.3));n.style.setProperty('--h',h.toFixed(3));
   if(d){const m=io((t-d[0])/.3)*(1-io((t-d[1])/.3)),base=cl((t-+n.dataset.in)/.4);n.style.opacity=base*(1-.55*m*(1-h))}}
  for(const {n,r} of s.gr)n.style.width=1200*io((t-r[0])/(r[1]-r[0]))+'px';
 }
 // background
 let lt=0;for(const s of secs)if(!s.d){lt=Math.max(lt,io((t-s.s+.0)/.5)*(1-io((t-s.x)/.5)))}
 for(const c of $$('.clip')){const k=t-c.dataset.t0;if(k<0||c.closest('section').style.display=='none')continue;const f=Math.min(216,Math.max(1,Math.floor((k+ +c.dataset.c0)*30+.01)+1)),u='i/'+String(f).padStart(3,'0')+'.jpg';if(c.getAttribute('src')!=u)c.src=u;c.style.opacity=cl(k/.4)}
 // merge consecutive light scenes
 const Ls=secs.filter(s=>!s.d);lt=io((t-Ls[0].s)/.5)*(1-io((t-Ls[Ls.length-1].x)/.5));
 $('#bgl').style.opacity=lt;$('#bar').style.width=1920*t/128.52+'px';$('#bar').style.opacity=lt;
 // ecg
 const q=io(t/2.1);ep.style.strokeDasharray=`${q*1000} 1000`;const pt=ep.getPointAtLength(L*q);const d=$('#ecgd');d.setAttribute('cx',pt.x);d.setAttribute('cy',pt.y);d.style.opacity=t<2.1?1:0;ep.style.opacity=1-out((t-1.5)/.7);
 // s0 exit: text fades, lungs shared with hub
 $('#s0 .wm').style.opacity*=cl((IMP-t)/.35);$('#s0 .tag').style.opacity*=cl((IMP-t)/.35);
 // network
 const u=t-IMP,sh=io(u/.9),e2=REV,col=io((t-(e2-.75))/.75);
 const w=540-(540-230)*sh,cy=140+ (540*1010/1120)/2,y=cy+(540-cy)*sh;
 const hub=$('#hub');hub.style.width=w+'px';hub.style.transform=`translate(-50%,-50%) scale(${1+.35*col})`;hub.style.top=y+'px';hub.style.opacity=1-cl((col-.75)*4);
 nodes.forEach((n,i)=>{const a=.7+i*.17,p=out((u-a)/.6),k=p*(1-col),x=960+(pos[i][0]-960)*k,yy=540+(pos[i][1]-540)*k;
  n.style.left=x+'px';n.style.top=yy+'px';n.style.transform=`translate(-50%,-50%) scale(${.5+.5*p*(1-col*.6)})`;n.style.opacity=cl(p*1.5)*(1-cl(col*1.5-.4));
  const l=ln[i];l.setAttribute('x1',960);l.setAttribute('y1',540);l.setAttribute('x2',x);l.setAttribute('y2',yy);l.style.opacity=.5*p*(1-col);
  const f=((u*.6+i*.13)%1);cs[i].setAttribute('cx',960+(x-960)*f);cs[i].setAttribute('cy',540+(yy-540)*f);cs[i].style.opacity=p>.95?(1-col)*Math.sin(f*Math.PI):0});
 // heartbeat + ring
 const bt=t%1.6,pu=Math.exp(-Math.pow((bt-.2)/.09,2));$$('.beat').forEach(b=>b.setAttribute('stroke-width',32+9*pu));
 $$('.ring').forEach(r=>r.style.transform=`rotate(${t*5}deg)`);
 // wire packets, ticker
 const P=$$('.pk');P[0].style.left=(t*.55%1)*354+'px';P[1].style.left=(1-(t*.55+.5)%1)*354+'px';
 $('#tk').style.left=700-(t-V[10])*170+'px';
}
window.render=render;render(0);
