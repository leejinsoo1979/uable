(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},io=v=>v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ── 솔루션 목록과 영상 ── */
const its=$$('#use .it');let seen=false;
const play=()=>its.forEach(e=>{const v=e.querySelector('video');if(e.classList.contains('on')&&seen){if(!v.src)v.src='vid/'+v.dataset.v+'.mp4';if(!still)v.play().catch(()=>{});else v.controls=true}else v.pause()});
its.forEach(e=>e.querySelector('h3 button').onclick=()=>{const y=e.getBoundingClientRect().top;its.forEach(o=>{const on=o===e;o.classList.toggle('on',on);o.querySelector('h3 button').setAttribute('aria-expanded',on)});const d=e.getBoundingClientRect().top-y;if(d)scrollBy({top:d,behavior:'instant'});play()});
new IntersectionObserver(r=>{seen=r[0].isIntersecting;play()},{rootMargin:'120px'}).observe($('#use'));

/* ── 가상과 완공 비교 ── */
{const c=$('#cmp'),i=c.querySelector('input'),set=v=>{i.value=v;c.style.setProperty('--x',v+'%')};i.oninput=()=>set(i.value);
c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons){const r=c.getBoundingClientRect();set(clamp((e.clientX-r.left)/r.width)*100)}})}

/* ── 3D 무대 ── */
const cv=$('#gl');let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(_){document.documentElement.classList.add('nogl');return}
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.background=new THREE.Color(0x030405);
const cam=new THREE.PerspectiveCamera(30,1,.05,80);
/* 반사에 쓰는 조명 상자 */
{const e=new THREE.Scene(),P=(w,h,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c,c*1.02,c*1.06),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
P(4,6,-6,3,2,5);P(3,7,6,2,-3,2.2);P(8,2.4,0,7,1,3.4);P(30,30,0,-9,0,.03);e.background=new THREE.Color(.035,.038,.045);
const g=new THREE.PMREMGenerator(R);S.environment=g.fromScene(e,.04).texture;g.dispose()}
const C=c=>new THREE.Color(c).convertSRGBToLinear();
const TL=new THREE.TextureLoader(),tex=(u,r)=>{const t=TL.load(u,()=>dirty=9);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(r)t.repeat.set(r,r);return t};
let dirty=9;

/* 바닥 */
const ground=new THREE.Mesh(new THREE.CircleGeometry(30,64),new THREE.MeshStandardMaterial({color:C(0x14161a),roughness:.6,metalness:0,envMapIntensity:.35}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;S.add(ground);
S.fog=new THREE.Fog(0x030405,9,24);
const key=new THREE.SpotLight(0xfff1e0,0,22,.5,.85,1.6);key.position.set(-3.4,5.4,4.4);key.target.position.set(0,.6,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0002;key.shadow.normalBias=.012;key.shadow.radius=5;key.shadow.camera.near=2;key.shadow.camera.far=14;S.add(key,key.target);
const rim=new THREE.DirectionalLight(0x9fc0ff,0);rim.position.set(4,3,-5);S.add(rim);
const hemi=new THREE.HemisphereLight(0xdfe9f7,0x6b5a48,0);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=3;Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:26});S.add(sun,sun.target);

/* ── 수납장 ── */
const D=.296,T=.018,LEG=.12;
const COL=[['붉은색','#8f2517'],['아이보리','#d9d2c2'],['짙은 초록','#1d3a2e'],['검은색','#17181a'],['오크','oak']];
const cfg={w:2,h:1.45,c:0,d:1},cur={w:2,h:1.45};
const oak=tex('img/so-oak.jpg'),mat=new THREE.MeshPhysicalMaterial({color:C(COL[0][1]),roughness:.5,clearcoat:.06,clearcoatRoughness:.4,envMapIntensity:.42,fog:false});
const U={uA:{value:1},uI:{value:new THREE.Matrix4()},uH:{value:new THREE.Vector3(1.6,1.5,D)}};
/* 칸 안쪽으로 갈수록 어두워지게 한다 */
mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
s.vertexShader='varying vec3 vC;uniform mat4 uI;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvC=(uI*modelMatrix*vec4(transformed,1.)).xyz;');
s.fragmentShader='varying vec3 vC;uniform float uA;uniform vec3 uH;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
float inn=smoothstep(uH.x*.5,uH.x*.5-.02,abs(vC.x))*smoothstep(uH.y+.1,uH.y+.08,vC.y);float dp=clamp((uH.z*.5-vC.z)/uH.z,0.,1.);
float ao=mix(1.,mix(1.,.42,dp),inn*uA);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(1.,ao,.3);`)};
const cab=new THREE.Group();S.add(cab);
const eMat=new THREE.LineBasicMaterial({color:C(0xffffff),transparent:true,opacity:0});
const legM=new THREE.MeshStandardMaterial({color:C(0x0c0d0f),roughness:.4,metalness:.8,envMapIntensity:1.2}),legs=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.011,.009,LEG,20),legM);m.castShadow=true;cab.add(m);return m});
const X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1),Qi=new THREE.Quaternion();
const qx=new THREE.Quaternion().setFromAxisAngle(Z,Math.PI/2),qz=new THREE.Quaternion().setFromAxisAngle(X,-Math.PI/2),q90=new THREE.Quaternion().setFromAxisAngle(Y,Math.PI/2);
let P=[],pool=[],sheets=[],sig='';
/* 크기에서 부품 목록을 만든다 */
const parts=(w,h,doors)=>{const L=[],n=Math.max(2,Math.round(w/.42)),m=Math.max(2,Math.round(h/.37)),cw=(w-T)/n,ch=(h-T)/m,add=(x,y,z,sx,sy,sz)=>L.push({p:[x,y+LEG,z],s:[sx,sy,sz]});
add(-w/2+T/2,h/2,0,T,h,D);add(w/2-T/2,h/2,0,T,h,D);add(0,h-T/2,0,w-2*T,T,D);add(0,T/2,0,w-2*T,T,D);
for(let i=1;i<n;i++)add(-w/2+T/2+i*cw,h/2,-.004,T,h-2*T,D-.008);
for(let i=0;i<n;i++){const x=-w/2+T/2+(i+.5)*cw;
for(let j=1;j<m;j++){if(m>3&&j===2+(i*2)%(m-2)&&j<m)continue;add(x,T/2+j*ch,-.004,cw-T,T,D-.012)}
if(doors&&(m<4||i%3!==1)){add(x,T/2+ch*.5,D/2-T/2-.001,cw-T-.005,ch-T-.005,T)}}
return L};
const SW=1.22,SH=2.44,K=.006;
/* 부품을 1220 × 2440 판재에 놓는다 */
const nest=L=>{L.forEach(p=>{const[a,b,c]=p.s,t=Math.min(a,b,c);p.ax=a===t?0:b===t?1:2;p.ex=p.ax===0?b:a;p.ez=p.ax===2?b:c;p.t=t;p.A=p.ex*p.ez});
const run=ord=>{const bins=[],out=new Map;for(const p of ord){let B=null;for(let k=0;k<bins.length;k++){const b=bins[k];if(b.t!==p.t)continue;for(const f of b.f)for(const r of[0,1]){const w=(r?p.ez:p.ex)+K,h=(r?p.ex:p.ez)+K;if(w<=f.w+1e-6&&h<=f.h+1e-6){const s=Math.min(f.w-w,f.h-h)+k*10;if(!B||s<B.s)B={s,k,r,w,h,x:f.x,y:f.y}}}}
if(!B){bins.push({t:p.t,f:[{x:0,y:0,w:SW+K,h:SH+K}]});const r=p.ex>p.ez?1:0;B={k:bins.length-1,r,w:(r?p.ez:p.ex)+K,h:(r?p.ex:p.ez)+K,x:0,y:0}}
const N=[];for(const f of bins[B.k].f){if(B.x>=f.x+f.w-1e-6||B.x+B.w<=f.x+1e-6||B.y>=f.y+f.h-1e-6||B.y+B.h<=f.y+1e-6){N.push(f);continue}
if(B.x>f.x+1e-6)N.push({...f,w:B.x-f.x});if(B.x+B.w<f.x+f.w-1e-6)N.push({...f,x:B.x+B.w,w:f.x+f.w-B.x-B.w});if(B.y>f.y+1e-6)N.push({...f,h:B.y-f.y});if(B.y+B.h<f.y+f.h-1e-6)N.push({...f,y:B.y+B.h,h:f.y+f.h-B.y-B.h})}
bins[B.k].f=N.filter((a,i)=>!N.some((b,j)=>j!==i&&a.x>=b.x-1e-6&&a.y>=b.y-1e-6&&a.x+a.w<=b.x+b.w+1e-6&&a.y+a.h<=b.y+b.h+1e-6&&(j<i||a.w*a.h<b.w*b.h-1e-9)));out.set(p,B)}
return{n:bins.length,out}};
let best=null;for(const f of[(a,b)=>b.A-a.A,(a,b)=>Math.max(b.ex,b.ez)-Math.max(a.ex,a.ez)||b.A-a.A,(a,b)=>Math.min(b.ex,b.ez)-Math.min(a.ex,a.ez)||b.A-a.A]){const r=run([...L].sort((a,b)=>b.t-a.t||f(a,b)));if(!best||r.n<best.n)best=r}
for(const[p,B]of best.out){p.r=B.r;p.k=B.k;p.dx=B.w-K;p.dz=B.h-K;p.sx=B.x+p.dx/2;p.sz=B.y+p.dz/2;p.q=(p.ax===0?qx:p.ax===2?qz:Qi).clone();if(p.r)p.q.premultiply(q90)}
return best.n};
const grid={n:1,c:1,r:1,w:1,h:1},GAP=.13;
const shM=new THREE.MeshStandardMaterial({color:C(0x1a1e24),roughness:.9,transparent:true,opacity:0,envMapIntensity:.4}),shE=new THREE.LineBasicMaterial({color:C(0x8f99a6),transparent:true,opacity:0});
const label=(k)=>{let s=sheets[k];if(!s){const c=document.createElement('canvas');c.width=512;c.height=1024;const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;
const g=new THREE.Group(),b=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),shM);b.rotation.x=-Math.PI/2;b.position.y=.004;b.receiveShadow=true;
const l=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(SW+.03,SH+.03)),shE);l.rotation.x=-Math.PI/2;l.position.y=.005;
const o=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));o.rotation.x=-Math.PI/2;o.position.y=.034;g.add(b,l,o);S.add(g);s=sheets[k]={c,t,g,o}}return s};
const inkOf=()=>cfg.c===1||cfg.c===4?'#15120e':'#fff';
const draw=()=>{for(let k=0;k<grid.n;k++){const s=label(k),x=s.c.getContext('2d'),q=512/SW;x.clearRect(0,0,512,1024);x.fillStyle=inkOf();x.textAlign='center';x.textBaseline='middle';
for(const p of P)if(p.k===k){const lo=Math.round(Math.max(p.dx,p.dz)*1000),sh=Math.round(Math.min(p.dx,p.dz)*1000),px=p.sx*q,py=p.sz*q,a=p.dx*q,b=p.dz*q;const f=Math.min(25,Math.min(a,b)*.42);if(f<9)continue;x.font=`400 ${f}px Poppins,sans-serif`;
const tx=lo+' × '+sh,tw=x.measureText(tx).width;x.save();x.translate(px,py);if(tw>a-12){if(tw>b-12){x.restore();continue}x.rotate(-Math.PI/2)}x.fillText(tx,0,1);x.restore()}s.t.needsUpdate=true}};
const uvBox=(sx,sy,sz)=>{const g=new THREE.BoxGeometry(sx,sy,sz),u=g.attributes.uv,d=[[sz,sy],[sz,sy],[sx,sz],[sx,sz],[sx,sy],[sx,sy]],o=(sx*7.3+sy*3.1)%1;
for(let f=0;f<6;f++){const[a,b]=d[f],tall=b>a;for(let i=0;i<4;i++){const k=f*4+i,x=u.getX(k)*a,y=u.getY(k)*b;u.setXY(k,(tall?y:x)/1.1+o,(tall?x:y)/1.1+o*2)}}return g};
const build=()=>{const L=parts(cur.w,cur.h,cfg.d),s=L.length;P=L;while(pool.length<s){const m=new THREE.Mesh(new THREE.BufferGeometry(),mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=true;const e=new THREE.LineSegments(new THREE.BufferGeometry(),eMat);m.add(e);S.add(m);pool.push(m);m.userData.e=e}
pool.forEach((m,i)=>{m.visible=i<s;if(i<s){m.geometry.dispose();m.geometry=uvBox(...L[i].s);m.userData.e.geometry.dispose();m.userData.e.geometry=new THREE.EdgesGeometry(m.geometry)}});
grid.n=nest(L);const area=L.reduce((a,p)=>a+p.A,0);$('#d0').textContent=s+'개';$('#d1').textContent=grid.n+'장';$('#d2').textContent=Math.round(area/(grid.n*SW*SH)*100)+'%';
lay();drawn=false;
legs.forEach((l,i)=>l.position.set((i&1?1:-1)*(cur.w/2-.07),LEG/2,(i&2?1:-1)*(D/2-.05)));U.uH.value.set(cur.w,cur.h+LEG-.1,D)};
let drawn=false,asp=1,mob=false;
const lay=()=>{grid.c=mob?Math.min(grid.n,grid.n>4?3:2):Math.min(grid.n,grid.n>5?4:grid.n);grid.r=Math.ceil(grid.n/grid.c);grid.w=grid.c*(SW+GAP)-GAP;grid.h=grid.r*(SH+GAP)-GAP;
sheets.forEach((s,k)=>s.g.visible=k<grid.n);for(let k=0;k<grid.n;k++){const s=label(k),[x,z]=cell(k);s.g.position.set(x,0,z);s.g.visible=true}};
const cell=k=>[-grid.w/2+SW/2+(k%grid.c)*(SW+GAP),-grid.h/2+SH/2+(k/grid.c|0)*(SH+GAP)];

/* ── 방 ── */
const room=new THREE.Group();S.add(room);
const wallM=new THREE.MeshStandardMaterial({color:C(0xc9c3b8),roughness:.95,envMapIntensity:.25}),planM=new THREE.MeshBasicMaterial({color:C(0xffffff),transparent:true,opacity:0,toneMapped:false,fog:false});
const HT=2.55,WT=.12,walls=[],plan=[],z0=-D/2-.012;
const wall=(x1,z1,x2,z2,y0=0,y1=HT,noPlan)=>{const l=Math.hypot(x2-x1,z2-z1),a=Math.abs(x2-x1)>Math.abs(z2-z1),g=new THREE.BoxGeometry(a?l:WT,1,a?WT:l);g.translate(0,.5,0);const m=new THREE.Mesh(g,wallM);m.position.set((x1+x2)/2,0,(z1+z2)/2);m.castShadow=m.receiveShadow=true;m.userData={y0,y1,o:walls.length};room.add(m);walls.push(m);
if(!noPlan)for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1),planM);p.rotation.x=-Math.PI/2;p.userData={a,l,x:(x1+x2)/2,z:(z1+z2)/2,s,o:plan.length};room.add(p);plan.push(p)}};
const bz=z0-WT/2,LX=-2.7,RX=2.7,FX=4.1,FZ=FX;
wall(LX-WT/2,bz,RX+2.6,bz);
wall(LX,z0,LX,.55);wall(LX,3.25,LX,FZ);wall(LX,.55,LX,3.25,0,.32);wall(LX,.55,LX,3.25,2.28,HT,1);
wall(RX,z0,RX,2.35);wall(RX,3.35,RX,FZ);wall(RX,2.35,RX,3.35,2.12,HT,1);
wall(LX-WT/2,FZ,-.15,FZ);wall(.95,FZ,RX+2.6,FZ);wall(-.15,FZ,.95,FZ,2.12,HT,1);
wall(RX+2.6,z0,RX+2.6,FZ);wall(RX,1.7,RX+2.6,1.7);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+2.6,FZ-z0),new THREE.MeshStandardMaterial({map:tex('img/so-floor.jpg'),roughness:.5,envMapIntensity:.35,transparent:true,opacity:0}));{const u=floor.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getY(i)*(FZ-z0)/1.3,u.getX(i)*8/1.3);floor.rotation.x=-Math.PI/2;floor.position.set(1.3,.003,(FZ+z0)/2);floor.receiveShadow=true;room.add(floor)}
const ceil=new THREE.Mesh(new THREE.BoxGeometry(RX*2+2.6+WT,.08,FZ-z0+WT*2),wallM);ceil.castShadow=ceil.receiveShadow=true;room.add(ceil);
const frM=new THREE.MeshStandardMaterial({color:C(0x15171a),roughness:.5,metalness:.4}),fr=[];
const bar=(z,y,sz,sy)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.05,sy,sz),frM);m.position.set(LX,y,z);m.castShadow=true;room.add(m);fr.push(m)};
bar(1.9,.345,2.7,.05);bar(1.9,2.255,2.7,.05);bar(.575,1.3,.05,1.9);bar(3.225,1.3,.05,1.9);bar(1.45,1.3,.04,1.9);bar(2.35,1.3,.04,1.9);
const sky=new THREE.Mesh(new THREE.PlaneGeometry(16,9),new THREE.MeshBasicMaterial({color:0,fog:false,toneMapped:false}));sky.rotation.y=Math.PI/2;sky.position.set(LX-3,2,1.9);room.add(sky);
/* 낮은 탁자, 러그, 등 */
const fur=new THREE.Group();room.add(fur);
{const rug=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,.014,96),new THREE.MeshStandardMaterial({color:C(0x8d8578),roughness:1,envMapIntensity:.2}));rug.position.set(-.3,.011,1.95);rug.receiveShadow=true;
const wd=new THREE.MeshStandardMaterial({map:oak,color:C(0x8a5f42),roughness:.45,envMapIntensity:.6}),tp=new THREE.Mesh(new THREE.CylinderGeometry(.46,.445,.035,96),wd),lg=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,.31,64),wd);tp.position.set(-.3,.345,1.95);lg.position.set(-.3,.172,1.95);[tp,lg].forEach(m=>m.castShadow=m.receiveShadow=true);
fur.add(rug,tp,lg)}
const lampM=new THREE.MeshBasicMaterial({color:C(0xfff0d8),toneMapped:false,fog:false}),lamp=new THREE.Mesh(new THREE.SphereGeometry(.19,48,32),lampM),cord=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.8,8),frM);lamp.position.set(.1,1.78,1.55);cord.position.set(.1,2.36,1.55);room.add(lamp,cord);
const lp=new THREE.PointLight(0xffc98f,0,9,1.7);lp.position.copy(lamp.position);lp.castShadow=true;{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,160,.75)');g.addColorStop(.35,'rgba(255,190,120,.2)');g.addColorStop(1,'rgba(255,180,110,0)');x.fillStyle=g;x.fillRect(0,0,128,128);var halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));halo.scale.set(1.5,1.5,1);halo.position.copy(lamp.position);room.add(halo)}
lp.shadow.mapSize.set(1024,1024);lp.shadow.bias=-.002;lp.shadow.normalBias=.03;lp.shadow.radius=6;S.add(lp);
const bounce=new THREE.PointLight(0xffe2bd,0,7,1.6);bounce.position.set(-.9,.5,1.9);S.add(bounce);

/* ── 조작 ── */
const pv=i=>i.style.setProperty('--v',(i.value-i.min)/(i.max-i.min)*100+'%');
const I={w:$('#w'),h:$('#h'),t:$('#t')};let hour=15.6,hTouch=false,used=false;
for(const k of['w','h'])I[k].oninput=()=>{cfg[k]=I[k].value/100;I[k].nextElementSibling.textContent=I[k].value+' cm';pv(I[k]);dirty=9};
I.w.oninput();I.h.oninput();
const showT=()=>{const m=Math.round(hour*60/5)*5;I.t.nextElementSibling.textContent=String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');I.t.value=hour;pv(I.t)};
I.t.oninput=()=>{hour=+I.t.value;hTouch=true;showT();dirty=9};showT();
COL.forEach(([n,c],i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',n);b.title=n;b.setAttribute('aria-pressed',i===0);b.innerHTML=`<i style="--c:${c==='oak'?'#b48a63':c}"></i>`;b.onclick=()=>{cfg.c=i;[...b.parentNode.children].forEach((o,j)=>o.setAttribute('aria-pressed',j===i));const w=c==='oak';if(!!mat.map!==w){mat.map=w?oak:null;mat.needsUpdate=true}mat.color.copy(C(w?'#dcc1a2':c));mat.roughness=w?.58:.5;mat.clearcoat=w?.02:.06;eMat.color.copy(C(inkOf()==='#fff'?0xffffff:0x2b241c));drawn=false;dirty=9};$('#sw').append(b)});
[...$('#dr').children].forEach((b,i,a)=>b.onclick=()=>{cfg.d=i?0:1;a.forEach(o=>o.setAttribute('aria-pressed',o===b));build();dirty=9});
let yaw=-.5,tyaw=-.5,dn=null;
cv.addEventListener('pointerdown',e=>{dn=[e.clientX,tyaw];cv.classList.add('hold');cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(dn&&p<.95){tyaw=dn[1]+(e.clientX-dn[0])*.007;used=true;dirty=9}});
for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>{dn=null;cv.classList.remove('hold')});

/* ── 장면 ── */
let p=0,tp=0,W=1,H=1;
const size=()=>{W=cv.clientWidth;H=cv.clientHeight;asp=W/H;mob=W<761;R.setPixelRatio(Math.min(devicePixelRatio||1,mob?2:1.75));R.setSize(W,H,false);lay();drawn=false;dirty=9};
const pos=()=>{const r=$('#stage').getBoundingClientRect();return clamp(-r.top/innerHeight,0,5.4)};
const secs=[0,1,2].map(i=>$('#s'+i)),rng=[[-1,.62,.85],[1.45,2.35,2.62],[3.3,9,9.1]];
const ca={p:new THREE.Vector3,t:new THREE.Vector3},V=(x,y,z)=>new THREE.Vector3(x,y,z),q=new THREE.Quaternion,qa=new THREE.Quaternion,v1=new THREE.Vector3,v2=new THREE.Vector3;
const fit=()=>Math.tan(15*Math.PI/180);
const c1=new THREE.Color,sunC=(h)=>{const e=Math.sin(clamp((h-6)/13)*Math.PI);return{e,k:Math.pow(Math.max(e,0),.5)}};
const frame=()=>{
cur.w=mix(cur.w,cfg.w,.22);cur.h=mix(cur.h,cfg.h,.22);if(Math.abs(cur.w-cfg.w)<.0006)cur.w=cfg.w;if(Math.abs(cur.h-cfg.h)<.0006)cur.h=cfg.h;const s=cur.w.toFixed(4)+cur.h.toFixed(4);if(s!==sig){sig=s;build();dirty=Math.max(dirty,3)}
yaw=mix(yaw,tyaw,.16);if(Math.abs(yaw-tyaw)>.0005)dirty=Math.max(dirty,2);
/* u: 0 조립된 가구, 1 판재 위의 부품 */
const a=ss(.7,1.6,p),b=ss(2.4,3.25,p),u=a*(1-b),back=b,yw=yaw*(1-ss(.7,1.25,p));
q.setFromAxisAngle(Y,yw);const N=P.length;
for(let i=0;i<N;i++){const o=P[i],m=pool[i],d=.45*(i/N),t=clamp((u*1.45-(back>0?.45-d:d)));const e=io(clamp(t));
const[gx,gz]=cell(o.k);v1.set(...o.p).applyQuaternion(q);v2.set(gx-SW/2+o.sx,.006+o.t/2,gz-SH/2+o.sz);
const out=Math.sin(Math.PI*e);m.position.lerpVectors(v1,v2,e);m.position.y+=out*.75;qa.copy(q).slerp(o.q,e);m.quaternion.copy(qa)}
cab.quaternion.copy(q);const lg=1-ss(0,.12,u);legs.forEach(l=>{l.scale.y=Math.max(lg,.001);l.position.y=LEG/2*lg;l.visible=lg>.01});
U.uA.value=1-ss(0,.25,u);U.uI.value.makeRotationY(-yw);
const flat=ss(.8,1,u);eMat.opacity=ss(.3,1,u)*.5;pool.forEach((m,i)=>m.userData.e.visible=eMat.opacity>.01);
shM.opacity=ss(.35,.9,u);shE.opacity=shM.opacity*.9;sheets.forEach((s,k)=>{s.g.visible=k<grid.n&&shM.opacity>.01;s.o.material.opacity=flat});
if(flat>0&&!drawn){draw();drawn=true}
/* 방이 세워진다 */
const pl=ss(2.55,3.15,p),up=ss(3.05,3.85,p),inn=ss(3.95,5,p),cl=ss(4.15,4.45,p);room.visible=pl>0;
planM.opacity=pl*(1-ss(3.5,3.9,p));plan.forEach((m,i)=>{const o=m.userData,k=clamp(pl*1.8-.8*i/plan.length),l=(o.l+WT)*k+.0001;m.visible=planM.opacity>.01;m.scale.set(o.a?l:.018,o.a?.018:l,1);m.position.set(o.x+(o.a?-(o.l+WT)/2*(1-k):o.s*WT/2),.012,o.z+(o.a?o.s*WT/2:-(o.l+WT)/2*(1-k)))});
walls.forEach(m=>{const o=m.userData,k=clamp(up*1.7-.7*o.o/walls.length),e=1-Math.pow(1-k,3);m.scale.y=Math.max((o.y1-o.y0)*(o.y0>1?1:e),.001);m.position.y=o.y0>1?mix(o.y0+2.4,o.y0,e):o.y0;m.visible=k>.001;});
const fu=ss(3.55,3.95,p);fr.forEach(m=>m.visible=fu>.5);floor.material.opacity=ss(3,3.5,p);fur.visible=lamp.visible=cord.visible=fu>.02;fur.scale.setScalar(Math.max(fu,.01));fur.position.set(-.3*(1-fu),0,1.95*(1-fu));{const x=mix(.1,cur.w/2+.55,ss(1.5,1.75,cur.h));lamp.position.x=cord.position.x=lp.position.x=halo.position.x=x}lamp.scale.setScalar(Math.max(fu,.01));halo.visible=fu>.02;
ceil.position.set(1.3,HT+.04,(FZ+z0)/2);
/* 빛 */
const rm=ss(3,3.8,p);if(!hTouch&&p>3&&!still){const nh=mix(15.6,20.4,ss(3.5,5.3,p));if(Math.abs(nh-hour)>.004){hour=nh;showT()}}
const{e:se,k:sk}=sunC(hour),n1=1-ss(.02,.3,se),lo=1-ss(.1,.75,se);
key.intensity=mix(2.1,1.9,u)*(1-rm);key.position.set(-3.4,mix(5.4,8.5,u),4.4);key.angle=mix(.5,.62,u);key.distance=mix(22,30,u);key.shadow.autoUpdate=rm<.98;sun.shadow.autoUpdate=rm>.02;rim.intensity=.55*(1-rm)*(1-u*.7);
const ry=clamp((hour-6)/13);sun.position.set(-9*Math.cos(se*.95),Math.max(1.2,9.5*Math.sin(se*.95)),mix(6.4,-3,ry)+1.9);sun.target.position.set(0,.4,1.9);sun.color.setRGB(1,mix(.95,.6,lo),mix(.88,.3,lo));sun.intensity=rm*2.3*ss(0,.16,se);
hemi.intensity=rm*mix(.5,.06,n1)*mix(1,.7,cl);hemi.color.setRGB(mix(.92,.45,n1),mix(.95,.55,n1),mix(1,.9,n1));bounce.intensity=rm*cl*sk*(1-n1)*.7;
lp.intensity=rm*fu*n1*1.55;lp.shadow.autoUpdate=lp.intensity>.01;halo.material.opacity=n1*fu*.8;lampM.color.setRGB(mix(.62,1,n1),mix(.6,.86,n1),mix(.56,.62,n1));
wallM.envMapIntensity=mix(.25,.04,n1);floor.material.envMapIntensity=mix(.35,.08,n1);mat.envMapIntensity=mix(.42,mix(.36,.1,n1),rm);ground.material.envMapIntensity=.35*(1-rm*.8);
sky.visible=cl>.02;sky.material.color.setRGB(mix(.012,mix(.62,.98,lo),1-n1),mix(.02,mix(.76,.66,lo),1-n1),mix(.05,mix(.92,.42,lo),1-n1)).multiplyScalar(cl);
R.toneMappingExposure=mix(1,1.02,rm);
/* 카메라 */
const f=fit(),L=mob?1:.66,av=asp*L,vy=mob?.52:.74;
const hh=cur.h+LEG,d0=Math.max(hh/(2*f*vy),(cur.w*.95+.35)/(2*f*av*.86))+.3;ca.p.set(0,hh*.62+.42,d0);ca.t.set(0,hh*.5,0);
const d1=Math.max((grid.h*.95)/(2*f*(mob?.56:.8)),grid.w/(2*f*av*.83))+.2;v1.set(0,d1*.965,d1*.26);v2.set(0,0,0);
const k1=ss(.72,1.65,p);ca.p.lerp(v1,k1);ca.t.lerp(v2,k1);
const d2=mob?15.5:9.6;v1.set(d2*.36,d2*.74,d2*.66+1.2);v2.set(.6,.2,mob?.9:1.7);const k2=ss(2.4,3.3,p);ca.p.lerp(v1,k2);ca.t.lerp(v2,k2);
/* 문을 지나 들어간다 */
if(inn>0||p>3.75){const k=ss(3.75,4.45,p),g=ss(4.4,5.25,p);v1.set(.4,mix(5.4,1.42,k*k),mix(8.2,mob?6.9:6.1,k));v1.z=mix(v1.z,mob?3.95:3.72,g);v1.x=mix(.4,mob?.35:.85,g);v2.set(mix(.4,mob?-.05:-.25,g),mix(mix(.3,1.1,k),mob?1.08:1.06,g),0);{const kk=ss(3.75,4.1,p);ca.p.lerp(v1,kk);ca.t.lerp(v2,kk)}cam.fov=mix(30,mob?73:52,g)}else cam.fov=30;
cam.position.copy(ca.p);ceil.visible=p>3.8&&ca.p.y<HT-.05;cam.lookAt(ca.t);const sh=1-ss(4.3,5,p)*.55;cam.aspect=asp;
if(mob)cam.setViewOffset(W,H,0,H*mix(.17,.1,ss(3.6,4.6,p)),W,H);else cam.setViewOffset(W,H,-W*.17*sh,0,W,H);
{const d=ca.p.distanceTo(ca.t),m=Math.max(u,rm);S.fog.near=d+mix(.4,4,m);S.fog.far=d+mix(6.5,26,m)}
R.render(S,cam);
secs.forEach((e,i)=>{const[r0,r1,r2]=rng[i],o=ss(r0-.25,r0,p)*(1-ss(r1,r2,p));e.style.opacity=o;e.style.visibility=o>.02?'visible':'hidden'});$('#hint').style.opacity=used||p>.4?0:1;cv.style.cursor=p<.9?'':'default';
};
let vis=true;new IntersectionObserver(r=>{vis=r[0].isIntersecting;dirty=9}).observe($('#stage'));
const tick=()=>{requestAnimationFrame(tick);if(!vis||document.hidden)return;tp=pos();const o=p;p=still?tp:mix(p,tp,.13);if(Math.abs(p-tp)<.0004)p=tp;if(p!==o)dirty=Math.max(dirty,3);if(sig===''||Math.abs(cur.w-cfg.w)+Math.abs(cur.h-cfg.h)>0)dirty=Math.max(dirty,2);if(dirty>0){dirty--;frame()}};
addEventListener('resize',size);if(document.fonts)document.fonts.ready.then(()=>{drawn=false;dirty=9});
size();
/* 장면마다 쓰는 셰이더를 처음에 한 번 준비해 둔다 */
sun.shadow.needsUpdate=lp.shadow.needsUpdate=true;{const h=hour;hTouch=true;for(const[v,t]of[[2,9],[3.4,15],[4.5,18.5],[5.3,20.5]]){p=v;hour=t;frame()}hour=h;hTouch=false;showT()}
p=pos();window.__so={set:v=>{p=v;frame();frame()},cfg,hour:h=>{hour=h;hTouch=true;showT()},frame};tick();
})();
