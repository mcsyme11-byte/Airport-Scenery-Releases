// Airport Scenery · the approach at the top of the home page · © 2026 Malcolm Syme · mcsyme11@gmail.com
// A drawing, in real perspective: a camera on a 3 degree glide path to a 1,043 x 30 m runway (Springbank's 08/26 in size)
// with the mountains beyond. Everything is in metres; X is across, Z is along the runway from its threshold.
(()=>{
const cv=document.querySelector('.hero canvas'); if(!cv) return;
const g=cv.getContext('2d'), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W,H,f,vx,hy,back,seen=true,mx=0,cur=0;
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const LEN=1043,HALF=15,AIM=230,START=1500,END=290,SECS=46;
const lights=[]; const L=(x,z,c,r,y=0)=>lights.push({x,y,z,c,r});
for(let z=0;z<=LEN;z+=61){L(-HALF-1.5,z,z>LEN-600?'255,214,140':'255,244,220',1);L(HALF+1.5,z,z>LEN-600?'255,214,140':'255,244,220',1)}
for(let i=-5;i<=5;i++){L(i*3,-2,'120,230,150',1);L(i*3,LEN+2,'240,90,70',.9)}
[0,1,2,3].forEach(i=>L(-HALF-18-i*6,AIM+20,i<2?'255,250,240':'255,80,64',1.5));
for(let z=20;z<LEN;z+=45){L(-57,z,'96,150,255',.8);L(-73,z,'96,150,255',.8)}
for(let x=-55;x<-18;x+=12)[180,196,560,576,960,976].forEach(z=>L(x,z,'96,150,255',.6));
for(let i=0;i<46;i++)L(-120-rnd()*330,240+rnd()*620,rnd()<.7?'255,205,130':'235,240,255',.8,3+rnd()*6);
for(let i=0;i<230;i++){const s=rnd()<.5?-1:1;L(s*(260+Math.pow(rnd(),1.6)*5200),900+rnd()*8200,rnd()<.75?'255,196,120':'225,235,255',.55+rnd()*.5)}
const stars=[...Array(150)].map(()=>({x:rnd(),y:Math.pow(rnd(),1.3),r:.4+rnd()*.9,p:rnd()*6.3}));
const ridge=(n,base,amp,rough)=>{let a=[0,0];for(let k=0;k<n;k++){const b=[];for(let i=0;i<a.length-1;i++)b.push(a[i],(a[i]+a[i+1])/2+(rnd()-.5)*Math.pow(rough,k));b.push(a[a.length-1]);a=b}
  const lo=Math.min(...a),hi=Math.max(...a);return a.map(v=>base+amp*(v-lo)/(hi-lo))};
const far=ridge(9,.022,.082,.6),near=ridge(8,.006,.042,.56);
function size(){
  const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
  const small=W<700;f=small?H*2.1:Math.max(H*2.8,W*1.4);vx=small?W*.56:W*.7;hy=H*(small?.8:.5);
  back=document.createElement('canvas');back.width=cv.width;back.height=cv.height;const b=back.getContext('2d');b.setTransform(d,0,0,d,0,0);
  const s=b.createLinearGradient(0,0,0,hy);s.addColorStop(0,'#0A111E');s.addColorStop(.45,'#142036');s.addColorStop(.72,'#2E3B57');s.addColorStop(.88,'#6B5661');s.addColorStop(.96,'#B07A5C');s.addColorStop(1,'#DDA265');b.fillStyle=s;b.fillRect(0,0,W,hy+1);
  const r=b.createRadialGradient(vx+W*.06,hy,0,vx+W*.06,hy,W*.36);r.addColorStop(0,'rgba(255,184,104,.34)');r.addColorStop(1,'rgba(255,170,90,0)');b.fillStyle=r;b.fillRect(0,0,W,hy);
  const mount=(a,c1,c2)=>{const w=Math.max(W,900),x0=(W-w)/2;b.beginPath();b.moveTo(x0,hy+1);a.forEach((v,i)=>b.lineTo(x0+w*i/(a.length-1),hy-v*H*1.35));b.lineTo(x0+w,hy+1);const m=b.createLinearGradient(0,hy-H*.14,0,hy);m.addColorStop(0,c1);m.addColorStop(1,c2);b.fillStyle=m;b.fill()};
  mount(far,'#26324A','#4A4654');mount(near,'#141D2D','#1B2331');
  const e=b.createLinearGradient(0,hy,0,H);e.addColorStop(0,'#182130');e.addColorStop(.25,'#101824');e.addColorStop(1,'#0A0F18');b.fillStyle=e;b.fillRect(0,hy,W,H-hy);
}
function draw(t){
  cur+=(mx-cur)*.04;
  const k=still?.5:(t/1000/SECS)%1, d=START+(END-START)*(1-Math.pow(1-k,1.18)), cz=AIM-d, cy=d*Math.tan(3*Math.PI/180);
  const P=(x,z,y=0)=>{const q=z-cz;return q<8?null:[vx+cur*14+f*x/q,hy+f*(cy-y)/q,q]};
  g.globalAlpha=1;g.drawImage(back,0,0,W,H);
  for(const s of stars){g.globalAlpha=(1-s.y)*(.45+.4*Math.sin(t/900+s.p));g.fillStyle='#F3EAD4';g.beginPath();g.arc(s.x*W,s.y*hy*.8,s.r,0,7);g.fill()}
  g.globalAlpha=1;
  const quad=(x1,x2,z1,z2,c)=>{const a=P(x1,Math.max(z1,cz+9)),b=P(x2,Math.max(z1,cz+9)),e=P(x2,z2),h=P(x1,z2);if(!a||!e||z2<cz+9)return;g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(e[0],e[1]);g.lineTo(h[0],h[1]);g.fill()};
  quad(-HALF,HALF,0,LEN,'#2B3443');quad(-72,-58,0,LEN,'#212A38');for(const z of[180,560,960])quad(-58,-HALF,z,z+16,'#212A38');quad(-300,-72,330,640,'#1D2634');
  for(let i=0;i<8;i++)quad(-12.4+i*3.2+(i>3?.6:0),-10.6+i*3.2+(i>3?.6:0),6,40,'rgba(226,226,220,.62)');
  for(let z=80;z<LEN-60;z+=50)quad(-.5,.5,z,z+30,'rgba(226,226,220,.55)');
  [-1,1].forEach(s=>quad(s*7-1.6,s*7+1.6,AIM-10,AIM+32,'rgba(226,226,220,.6)'));
  g.globalCompositeOperation='lighter';
  for(const l of lights){const p=P(l.x,l.z,l.y);if(!p||p[0]<-20||p[0]>W+20||p[1]>H+20)continue;
    const s=Math.min(5.2,Math.max(.75,l.r*f*.4/p[2]+.7*l.r)),a=Math.min(1,.4+900/p[2]);
    g.fillStyle=`rgba(${l.c},${a*.16})`;g.beginPath();g.arc(p[0],p[1],s*3.4,0,7);g.fill();g.fillStyle=`rgba(${l.c},${a})`;g.beginPath();g.arc(p[0],p[1],s,0,7);g.fill()}
  const b=P(-190,520,26),sw=(t/5000)%1; if(b){const a=Math.pow(Math.max(0,Math.sin(sw*Math.PI*2)),18),w=sw<.5;g.fillStyle=`rgba(${w?'255,255,245':'130,235,160'},${.25+a*.75})`;g.beginPath();g.arc(b[0],b[1],1.6+a*3.5,0,7);g.fill()}
  g.globalCompositeOperation='source-over';
  if(!still){const e=Math.max(k>.955?(k-.955)/.045:0,k<.03?1-k/.03:0);if(e){g.fillStyle=`rgba(11,17,27,${e})`;g.fillRect(0,0,W,H)}}
}
let t0=null,acc=0;
function loop(now){if(!seen){t0=null;return}if(t0!==null)acc+=Math.min(now-t0,60);t0=now;draw(acc+SECS*1000*.12);requestAnimationFrame(loop)}
size();addEventListener('resize',()=>{size();if(still)draw(0)});
if(still)return draw(0);
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1},{passive:true});
new IntersectionObserver(e=>{const on=e[0].isIntersecting;if(on&&!seen){seen=true;requestAnimationFrame(loop)}else seen=on}).observe(cv);
requestAnimationFrame(loop);
})();
