// 3D view. Needs THREE r149, HOUSE, buildGeo and AO (baked skylight).
{
const H=HOUSE,D=Math.PI/180,$=i=>document.getElementById(i),box=$('view'),cap=$('cap');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=Math.min(innerWidth,innerHeight)<700;
const ST=H.STOPS,sm=H.sm;
let R,cam,sc,sun,hemi,sky,pm,envRT,meterC,meterN=0,season=0,dirty=true,mode='walk',cur=0,mv=null,play=false,hold=0,ox=0,oy=0,yaw=0,pit=0,pos=[0,0,0],lift=0,liftTo=0,started=false,expo=1,night=0,evNow=1;
// glass roof (g) and lock-up (l): where they are and where they are going, 0 open to 1 shut; u: set by the buttons, f: set by the stop
const sh={g:0,l:0,gt:0,lt:0,ug:0,ul:0,f:1},moving=[];
const orb={az:212,el:24,dist:150},ORT=[0,24,5];
const U={uOpen:{value:0}},Gr={},mats={},lamps=[],bounce=[],ridges=[];
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const aim=s=>{const d=[s.t[0]-s.p[0],s.t[1]-s.p[1],s.t[2]-s.p[2]];return[Math.atan2(d[0],d[1]),Math.atan2(d[2],Math.hypot(d[0],d[1]))]};
for(const s of ST){if(s.p[2]==null)s.p[2]=H.T(s.p[0],s.p[1])+5.4;(s.v||[]).forEach(q=>{if(q[2]==null)q[2]=H.T(q[0],q[1])+5.4})}

// ---------- controls
$('stops').innerHTML=ST.map((s,i)=>`<button data-i="${i}" aria-pressed="${!i}">${s.n}</button>`).join('');
$('seas').innerHTML=['21 December','Equinox','21 June'].map((s,i)=>`<button data-s="${i}" aria-pressed="${!i}">${s}</button>`).join('');
const shutTo=()=>{const s=mode=='walk'?ST[cur]:{};sh.lt=sh.ul||(s.lock&&sh.f)?1:0;sh.gt=sh.ug||sh.lt||(s.glass&&sh.f)?1:0;
 $('glassb').setAttribute('aria-pressed',!!sh.gt);$('glassb').textContent=sh.gt?'Open the glass roof':'Close the glass roof';$('lockb').setAttribute('aria-pressed',!!sh.lt);$('lockb').textContent=sh.lt?'Open up':'Lock up';dirty=true};
$('glassb').onclick=()=>{const v=!sh.gt;sh.f=sh.lt&&!v?0:sh.f&&v;sh.ug=v?1:0;if(!v)sh.ul=0;begin();shutTo()};
$('lockb').onclick=()=>{const v=!sh.lt;sh.f=0;sh.ul=v?1:0;if(!v)sh.ug=0;begin();shutTo()};
const label=()=>{if(!ST[cur].out)sh.ul=0;sh.f=1;shutTo();cap.innerHTML=`<b>${ST[cur].n}</b>${ST[cur].c}`;window.HOUSE_FIG&&window.HOUSE_FIG(cap);document.querySelectorAll('#stops [data-i]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i==cur))};
const begin=()=>{if(started)return;started=true;box.classList.add('on')};
const setPlay=v=>{play=v;hold=0;$('play').textContent=v?'Pause':'Play the walk';$('play').setAttribute('aria-pressed',v)};
const setMode=m=>{mode=m;document.querySelectorAll('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==m));$('walkrow').hidden=m!='walk';$('modelrow').hidden=m!='model';box.classList.toggle('model',m=='model');meterN=8;if(m=='walk'){liftTo=0;$('roofb').setAttribute('aria-pressed',false)}setPlay(false);shutTo()};
const jump=i=>{const f=$('fade');f.style.opacity=1;setTimeout(()=>{cur=i;mv=null;ox=oy=0;pos=ST[i].p.slice();[yaw,pit]=aim(ST[i]);label();dirty=true;meterN=8;f.style.opacity=0},still?0:240)};
const go=i=>{const s=ST[i];if(s.cut||ST[cur].cut||still||i!==cur+1){jump(i);return}
 const pts=[ST[cur].p,...(s.v||[]),s.p].map(p=>new THREE.Vector3(...p)),cv=new THREE.CatmullRomCurve3(pts,false,'centripetal');
 yaw+=ox;pit+=oy;ox=oy=0;mv={cv,T:Math.min(11,Math.max(3.2,cv.getLength()/4.6)),k:0,y0:yaw,p0:pit,i,n:s.v?s.v.length:0,e0:ST[cur].ev||1,e1:s.ev||1};cur=i;label()};
$('stops').onclick=e=>{const b=e.target.closest('button');if(!b)return;begin();setPlay(false);jump(+b.dataset.i)};
$('play').onclick=()=>{begin();if(mode!='walk')setMode('walk');if(play)setPlay(false);else{setPlay(true);if(cur==ST.length-1)jump(0);else if(!mv)go(cur+1)}};
$('modes').onclick=e=>{const b=e.target.closest('button');if(!b)return;begin();setMode(b.dataset.m)};
$('roofb').onclick=()=>{liftTo=liftTo?0:1;$('roofb').setAttribute('aria-pressed',!!liftTo);dirty=true};
$('views').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v.split(',').map(Number);orb.az=v[0];orb.el=v[1];orb.dist=v[2];dirty=true;meterN=8};
$('big').onclick=()=>{const on=document.body.classList.toggle('full');$('big').textContent=on?'Close':'Full screen';dirty=true};
window.HOUSE_GO=i=>{begin();setMode('walk');setPlay(false);jump(i);box.scrollIntoView({behavior:still?'auto':'smooth',block:'center'})};
let dg=null;box.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;begin();dg=[e.clientX,e.clientY];box.setPointerCapture(e.pointerId)});
box.addEventListener('pointermove',e=>{if(!dg)return;const dx=e.clientX-dg[0],dy=e.clientY-dg[1];dg=[e.clientX,e.clientY];
 if(mode=='model'){orb.az-=dx*.35;orb.el=Math.max(3,Math.min(89,orb.el+dy*.3))}else{ox-=dx*.004;oy=Math.max(-1,Math.min(1,oy+dy*.003))}hold=0;dirty=true;meterN=Math.max(meterN,3)});
for(const n of['pointerup','pointercancel'])box.addEventListener(n,()=>{dg=null});
box.addEventListener('wheel',e=>{if(mode!='model'||!(e.ctrlKey||document.body.classList.contains('full')))return;e.preventDefault();orb.dist=Math.max(50,Math.min(420,orb.dist*(1+e.deltaY*.0015)));dirty=true},{passive:false});
$('zin').onclick=()=>{orb.dist=Math.max(50,orb.dist*.82);dirty=true};$('zout').onclick=()=>{orb.dist=Math.min(420,orb.dist*1.2);dirty=true};

// ---------- sun, sky, seasons
const sunAt=()=>{const h=+$('hour').value,dec=[-23.44,0,23.44][season]*D,la=41*D,HA=(h-12)*15*D,sa=Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(HA);
 return{h,al:Math.asin(sa),sa,e:-Math.cos(dec)*Math.sin(HA),n:Math.cos(la)*Math.sin(dec)-Math.sin(la)*Math.cos(dec)*Math.cos(HA)}};
let envT=0,cA,cB;
const SEA={meadow:[0x937e5c,0x7c7d49,0x4c6535],tuft:[0xdcbc8e,0xa39d5c,0x6b8a44],field:[0xb3a182,0xa9b074,0x8fb466],ridge:[0x4f4a52,0x44583f,0x30523a],floor:[0x77664f,0x6f6d42,0x55703c],leaf:[0x777060,0x8f8c3e,0x436b2e],cleaf:[0,0xc0652a,0x5b8c3e],flower:[0,0xd7b23a,0xb99ad6],gnd:[0x8a7b5e,0x76804c,0x56753a]};
const lightUp=()=>{const{h,al,sa,e,n}=sunAt(),m=Math.round((h%1)*60),deg=al/D,hh=Math.floor(h);
 $('hl').textContent=(h==12?'Noon':`${hh>12?hh-12:hh}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}`)+(deg>0?`, sun at ${Math.round(deg)}°`:', after sunset');
 if(!R)return;const dir=new THREE.Vector3(e,sa,-n).normalize();sun.position.copy(dir).multiplyScalar(190).add(sun.target.position);
 const lo=sm(1-deg/26),day=sm((deg+1.5)/9);night=sm((9-deg)/13);
 sun.color.set(0xfff4e4).lerp(cA.set(0xffae72),lo*.7);sun.intensity=2.35*day*(.55+.45*sm(deg/28));sun.castShadow=day>.02;
 const su=sky.material.uniforms;su.uSun.value.copy(dir);su.uSunCol.value.copy(sun.color).multiplyScalar(day);
 su.uZen.value.set([0x3d74b8,0x3a78c6,0x2f72cf][season]).lerp(cA.set(0x4f6ea0),lo*.5).lerp(cA.set(0x0d1730),night*.86);
 su.uHor.value.set([0xcbdbe4,0xc6daea,0xbcd8ee][season]).lerp(cA.set(0xf2c79a),lo*.8).lerp(cA.set(0x3a3f5c),night*.8);
 su.uGnd.value.set(SEA.gnd[season]).multiplyScalar(1-night*.8);su.uNight.value=night;
 sc.fog.color.copy(su.uHor.value).multiplyScalar(.97);hemi.color.copy(su.uZen.value).lerp(cA.set(0xffffff),.5);hemi.groundColor.set(SEA.gnd[season]).multiplyScalar(.9);
 hemi.intensity=(.42+.26*sm(deg/35))*(1-night*.5);
 const wn=sm((58-deg)/28)*day;bounce.forEach(b=>{b.l.intensity=b.i*wn});
 lamps.forEach(l=>{l.l.intensity=l.i*(l.fire?(season==0?.45+.8*night:0):.04+1.1*night)});
 mats.lamp.emissiveIntensity=.45+2.4*night;mats.fire.visible=season==0;mats.glow.opacity=.35+.6*night;
 mats.meadow.color.set(SEA.meadow[season]);mats.tuft.color.set(SEA.tuft[season]);mats.field.color.set(SEA.field[season]);ridges.forEach(m=>{m.uniforms.uA.value.set(SEA.ridge[season]).multiplyScalar(1-night*.7).lerp(su.uHor.value,m.userData.f);m.uniforms.uB.value.copy(m.uniforms.uA.value).lerp(su.uHor.value,.55)});
 mats.leaf.color.set(SEA.leaf[season]);mats.leaf.visible=season>0;mats.cleaf.visible=season>0;mats.cleaf.color.set(SEA.cleaf[season]);mats.flower.visible=season>0;mats.flower.color.set(SEA.flower[season]);
 Gr.site.traverse(o=>{if(o.userData.crown)o.castShadow=season>0});
 R.shadowMap.needsUpdate=true;dirty=true;meterN=8;clearTimeout(envT);envT=setTimeout(mkEnv,90)};
const mkEnv=()=>{if(!pm)return;const s2=new THREE.Scene(),m=sky.clone();m.position.set(0,0,0);s2.add(m);const rt=pm.fromScene(s2,0,1,50000);sc.environment=rt.texture;if(envRT)envRT.dispose();envRT=rt;dirty=true};
const setSeason=s=>{season=s;document.querySelectorAll('#seas button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s==s));const hr=$('hour');hr.max=[17.25,18.5,20][s];if(+hr.value>+hr.max)hr.value=hr.max;lightUp();if(Gr.site)Gr.site.userData.tint()};
$('hour').oninput=lightUp;$('seas').onclick=e=>{const b=e.target.closest('button');if(b)setSeason(+b.dataset.s)};

const build=()=>{
 THREE.ColorManagement.legacyMode=false;
 R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;
 R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));
 sc=new THREE.Scene();sc.fog=new THREE.FogExp2(0xcfdfe8,.00011);cam=new THREE.PerspectiveCamera(56,1,.25,60000);cam.rotation.order='YXZ';
 pm=new THREE.PMREMGenerator(R);
 hemi=new THREE.HemisphereLight(0xffffff,0x998866,.4);sc.add(hemi);
 sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(small?2048:4096,small?2048:4096);
 const s=sun.shadow.camera;s.left=-70;s.right=70;s.top=70;s.bottom=-70;s.near=40;s.far=400;sun.shadow.bias=-.00035;sun.shadow.normalBias=.06;sun.target.position.set(0,4,-22);sc.add(sun,sun.target);
 for(const k of['site','shell','court','int','ext','roof']){Gr[k]=new THREE.Group();sc.add(Gr[k])}

 // ----- textures (uv in feet)
 let ts=5;const tr=()=>(ts=(ts*16807)%2147483647)/2147483647;
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const TX=(c,ft,lin)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(!lin)t.encoding=THREE.sRGBEncoding;t.repeat.set(1/ft[0],1/ft[1]);t.anisotropy=small?4:8;return t};
 const speck=(g,w,h,n,a,s)=>{for(let i=0;i<n;i++){const v=tr()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${tr()*a})`;const r=1+tr()*s;g.fillRect(tr()*w,tr()*h,r,r)}};
 const tex=(w,h,ft,fn)=>{const c=mk(w,h);fn(c.getContext('2d'),w,h);return TX(c,ft)};
 const stone=()=>{const w=1024,c=mk(w,w),bc=mk(w,w),g=c.getContext('2d'),gb=bc.getContext('2d');g.fillStyle='#5d5346';g.fillRect(0,0,w,w);gb.fillStyle='#000';gb.fillRect(0,0,w,w);
  let y=0;while(y<w){let hh=[14,17,21,26,32,42,58][Math.floor(tr()*7)];if(w-y-hh<14)hh=w-y;let x=-tr()*160;while(x<w){const lw=44+tr()*tr()*190,k=tr(),hue=(k<.06?28:k<.28?46:37)+tr()*5-2.5,sat=k<.06?17:k<.28?6:11,pr=tr()<.2,li=46+tr()*14+(pr?3:0),v=pr?255:120+tr()*100,j=.6+tr()*.9,blo=[],str=[];
    for(let q=0;q<5;q++)blo.push([tr(),tr(),20+tr()*60,tr()<.5?'0,0,0':'255,240,215',.05+tr()*.07]);for(let q=0;q<hh/7;q++)str.push([tr(),tr()<.5?'0,0,0':'255,244,224',.03+tr()*.06]);
    for(const o of[0,w]){if(x+o>w)continue;const X=x+o+j,Y=y+j,W=lw-2*j,Hh=hh-2*j;g.save();g.beginPath();g.rect(X,Y,W,Hh);g.clip();g.fillStyle=`hsl(${hue},${sat}%,${li}%)`;g.fillRect(X,Y,W,Hh);
     blo.forEach(([bx,by,r,cl,al])=>{const gr=g.createRadialGradient(X+bx*W,Y+by*Hh,0,X+bx*W,Y+by*Hh,r);gr.addColorStop(0,`rgba(${cl},${al})`);gr.addColorStop(1,`rgba(${cl},0)`);g.fillStyle=gr;g.fillRect(X,Y,W,Hh)});
     str.forEach(([sy,cl,al])=>{g.fillStyle=`rgba(${cl},${al})`;g.fillRect(X,Y+sy*Hh,W,1.2)});
     g.fillStyle='rgba(255,244,224,.2)';g.fillRect(X,Y,W,1.4);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(X,Y+Hh-1.8,W,1.8);g.restore();
     gb.fillStyle=`rgb(${v},${v},${v})`;gb.fillRect(X+1,Y+1,W-2,Hh-2)}x+=lw}y+=hh}
  speck(g,w,w,22000,.08,2.5);return{map:TX(c,[8,8]),bump:TX(bc,[8,8],1)}};
 const flag=()=>{const w=1024,c=mk(w,w),bc=mk(w,w),g=c.getContext('2d'),gb=bc.getContext('2d');g.fillStyle='#39332b';g.fillRect(0,0,w,w);gb.fillStyle='#000';gb.fillRect(0,0,w,w);
  const sp=(x,y,ww,hh)=>{if((ww>300||hh>300)||(ww>150&&hh>150&&tr()<.45)){if(ww>hh){const k=ww*(.35+tr()*.3);sp(x,y,k,hh);sp(x+k,y,ww-k,hh)}else{const k=hh*(.35+tr()*.3);sp(x,y,ww,k);sp(x,y+k,ww,hh-k)}return}
   g.fillStyle=`hsl(${30+tr()*12},${9+tr()*10}%,${45+tr()*13}%)`;g.fillRect(x+1.5,y+1.5,ww-3,hh-3);gb.fillStyle='#fff';gb.fillRect(x+3,y+3,ww-6,hh-6)};sp(0,0,w,w);speck(g,w,w,9000,.07,3);return{map:TX(c,[12,12]),bump:TX(bc,[12,12],1)}};
 const boards=(horiz,base,n)=>{const w=512,c=mk(w,w),bc=mk(w,w),g=c.getContext('2d'),gb=bc.getContext('2d'),bw=w/n;if(horiz){g.translate(w,0);g.rotate(Math.PI/2);gb.translate(w,0);gb.rotate(Math.PI/2)}
  for(let i=0;i<n;i++){g.fillStyle=`hsl(${base[0]+tr()*4-2},${base[1]}%,${base[2]+tr()*7-3.5}%)`;g.fillRect(i*bw,0,bw,w);for(let j=0;j<16;j++){g.fillStyle=`rgba(${tr()<.5?'50,26,8':'240,190,130'},${tr()*.13})`;g.fillRect(i*bw+tr()*bw,0,1+tr()*2.5,w)}
   g.fillStyle='rgba(20,10,4,.75)';g.fillRect(i*bw,0,2.2,w);gb.fillStyle='#fff';gb.fillRect(i*bw+3,0,bw-4,w)}return{map:TX(c,[4,4]),bump:TX(bc,[4,4],1)}};
 const tStone=stone(),tFlag=flag(),tOakw=boards(0,[29,30,42],8),tBoards=boards(1,[31,32,47],8);
 const tSand=tex(512,256,[8,4],(g,w,h)=>{g.fillStyle='#9c8d74';g.fillRect(0,0,w,h);for(let i=0;i<2;i++){g.fillStyle=`hsl(37,${15+tr()*5}%,${52+tr()*4}%)`;g.fillRect(i*256+1.5,0,253,h)}speck(g,w,h,5000,.07,3)});
 const tRed=tex(512,512,[4,4],(g,w,h)=>{g.fillStyle='#7c3626';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const x=tr()*w,y=tr()*h,r=40+tr()*110,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,tr()<.5?'rgba(40,10,5,.09)':'rgba(255,170,130,.06)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
  speck(g,w,h,2500,.05,2);g.fillStyle='rgba(38,14,9,.7)';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h)});
 const tOak=tex(256,512,[1,4],(g,w,h)=>{g.fillStyle='#94714f';g.fillRect(0,0,w,h);for(let i=0;i<110;i++){g.fillStyle=`rgba(${tr()<.5?'52,26,8':'236,180,120'},${tr()*.13})`;g.fillRect(tr()*w,0,1+tr()*3,h)}});
 const tCopper=tex(256,256,[3,3],(g,w,h)=>{g.fillStyle='#74503c';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(${tr()<.5?'30,18,12':'190,130,95'},${tr()*.12})`;g.fillRect(tr()*w,0,2+tr()*8,h)}speck(g,w,h,1500,.06,2)});
 const tCane=tex(64,64,[.3,.3],(g,w,h)=>{g.fillStyle='#d6c198';g.fillRect(0,0,w,h);g.strokeStyle='rgba(110,82,44,.5)';g.lineWidth=2;for(let i=0;i<=64;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,64);g.moveTo(0,i);g.lineTo(64,i);g.stroke()}g.strokeStyle='rgba(110,82,44,.28)';for(let i=-64;i<128;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.moveTo(i+64,0);g.lineTo(i,64);g.stroke()}});
 const weave=(col)=>tex(128,128,[.5,.5],(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);for(let i=0;i<128;i+=4){g.fillStyle=`rgba(0,0,0,${.03+tr()*.05})`;g.fillRect(i,0,1.5,h);g.fillStyle=`rgba(255,255,255,${.03+tr()*.05})`;g.fillRect(0,i,w,1.5)}});
 const tBooks=tex(512,512,[6,6.4],(g,w,h)=>{g.fillStyle='#3d2817';g.fillRect(0,0,w,h);const pal=['#7a2e22','#22405c','#b9974a','#e2dac4','#2f4a3a','#8a8172','#a8523a','#3b3b3b','#d2c9ae','#516b7a','#6b5a44'];for(let r=0;r<5;r++){const y0=r*102.4;let x=4;while(x<w-6){const bw=7+tr()*11,bh=60+tr()*32;if(tr()<.06){x+=18+tr()*26;continue}g.fillStyle=pal[Math.floor(tr()*pal.length)];g.fillRect(x,y0+96-bh,bw-1,bh);x+=bw}g.fillStyle='#9f744a';g.fillRect(0,y0+96,w,6.4)}});
 const tLogs=tex(256,256,[2,2],(g,w,h)=>{g.fillStyle='#231910';g.fillRect(0,0,w,h);for(let r=0;r<6;r++)for(let c=0;c<6;c++){const x=c*43+21+(r%2)*20,y=r*43+21,q=16+tr()*5;g.fillStyle=`hsl(${28+tr()*8},${34+tr()*10}%,${50+tr()*12}%)`;g.beginPath();g.arc(x,y,q,0,7);g.fill();g.strokeStyle='rgba(90,60,30,.5)';g.beginPath();g.arc(x,y,q*.55,0,7);g.stroke()}});
 const tRug=tex(64,512,[2,9.6],(g,w,h)=>{g.fillStyle='#cfc6b0';g.fillRect(0,0,w,h);g.fillStyle='#394862';g.fillRect(0,10,w,9);g.fillRect(0,h-19,w,9);g.fillStyle='#9a5238';g.fillRect(0,26,w,4);g.fillRect(0,h-30,w,4);speck(g,w,h,900,.06,2)});
 const tRug2=tex(64,256,[2,3.6],(g,w,h)=>{g.fillStyle='#cfc5ad';g.fillRect(0,0,w,h);g.fillStyle='#33415c';g.fillRect(0,14,w,10);g.fillRect(0,h-24,w,10);speck(g,w,h,500,.06,2)});
 const tMeadow=tex(512,512,[13,13],(g,w,h)=>{g.fillStyle='#d8d6c8';g.fillRect(0,0,w,h);speck(g,w,h,14000,.24,5);for(let i=0;i<500;i++){g.strokeStyle=`rgba(${tr()<.5?'60,50,20':'255,250,230'},${tr()*.14})`;g.beginPath();const x=tr()*w,y=tr()*h;g.moveTo(x,y);g.lineTo(x+tr()*8-4,y-6-tr()*14);g.stroke()}});
 const tGravel=tex(256,256,[3,3],(g,w,h)=>{g.fillStyle='#8f8473';g.fillRect(0,0,w,h);speck(g,w,h,7000,.22,3)});
 const tField=tex(1024,1024,[7000,7000],(g,w,h)=>{g.fillStyle='#bdbd96';g.fillRect(0,0,w,h);const pal=['#a4ad74','#cdbf8a','#8ea268','#d4c79a','#959a60','#ab9a70','#7f9862','#b9a476'];for(let i=0;i<170;i++){const x=tr()*w,y=tr()*h,ww=50+tr()*160,hh=36+tr()*110;g.fillStyle=pal[Math.floor(tr()*pal.length)];g.fillRect(x,y,ww,hh);if(tr()<.5){g.strokeStyle='rgba(60,70,30,.13)';for(let k=0;k<hh;k+=6){g.beginPath();g.moveTo(x,y+k);g.lineTo(x+ww,y+k);g.stroke()}}}
  for(let i=0;i<46;i++){g.fillStyle='rgba(58,78,50,.7)';g.beginPath();g.ellipse(tr()*w,tr()*h,10+tr()*40,6+tr()*18,tr()*3,0,7);g.fill()}});

 // ----- materials. Baked surfaces carry skylight in the ao attribute
 const patch=sh=>{sh.uniforms.uOpen=U.uOpen;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;attribute float ao2;uniform float uOpen;varying float vAo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=.085+1.2*mix(ao,ao2,uOpen);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;').replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vAo;reflectedLight.indirectSpecular*=vAo;').replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\nvoid RE_Direct_Geo(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){IncidentLight l=directLight;l.color*=smoothstep(-.02,.06,dot(normalize(vNormal)*(gl_FrontFacing?1.:-1.),l.direction));RE_Direct_Physical(l,geometry,material,reflectedLight);}\n#undef RE_Direct\n#define RE_Direct RE_Direct_Geo')};
 const M=(k,o,raw)=>{const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o));if(!raw)m.onBeforeCompile=patch;return mats[k]=m};
 M('stone',{map:tStone.map,bumpMap:tStone.bump,bumpScale:.04,roughness:.95});M('flag',{map:tFlag.map,bumpMap:tFlag.bump,bumpScale:.012,roughness:.8});M('sand',{map:tSand,roughness:.88});
 M('red',{map:tRed,roughness:.36,envMapIntensity:.75});M('redo',{map:tRed,roughness:.92,envMapIntensity:.2});M('oak',{map:tOak,roughness:.62});M('oakw',{map:tOakw.map,bumpMap:tOakw.bump,bumpScale:.012,roughness:.66});M('boards',{map:tBoards.map,bumpMap:tBoards.bump,bumpScale:.012,roughness:.7});
 M('copper',{map:tCopper,roughness:.5,metalness:.72,envMapIntensity:.9});M('bronze',{color:0x3a2c22,roughness:.45,metalness:.7});M('cane',{map:tCane,roughness:.8});M('linen',{map:weave('#d6cdba'),roughness:1});M('wool',{map:weave('#3b4a62'),roughness:1});
 M('books',{map:tBooks});M('logs',{map:tLogs});M('soap',{color:0x3b403e,roughness:.45});M('steel',{color:0x9da2a0,roughness:.3,metalness:.7});M('white',{color:0xe6e2d8,roughness:.6});M('dark',{color:0x191816,roughness:.7});M('soil',{color:0x4a3b2c,roughness:1});
 M('plaster',{map:tex(256,256,[6,6],(g,w,h)=>{g.fillStyle='#e6dccb';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){const x=tr()*w,y=tr()*h,r=20+tr()*60,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,tr()<.5?'rgba(120,100,70,.05)':'rgba(255,255,255,.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}speck(g,w,h,1500,.035,2)}),roughness:.95});M('rug',{map:tRug,roughness:1});M('rug2',{map:tRug2,roughness:1});
 M('lamp',{color:0xfff0cf,emissive:0xffcf8f,emissiveIntensity:.5},1);
 M('meadow',{map:tMeadow,roughness:1,vertexColors:true},1);M('gravel',{map:tGravel,roughness:1},1);
 M('tuft',{roughness:1,vertexColors:true,side:THREE.DoubleSide},1);M('flower',{roughness:1},1);M('leaf',{roughness:1},1);M('cleaf',{roughness:1,side:THREE.DoubleSide},1);M('bark',{color:0x4a443d,roughness:1},1);for(const k of['tuft','cleaf'])mats[k].onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal*=faceDirection;\n#endif')};M('pine',{color:0x24392d,roughness:1},1);
 M('field',{map:tField,roughness:1},1);M('ridge',{color:0x36524a,roughness:1},1);M('river',{color:0x9db7c4,roughness:.25},1);M('barn',{color:0x7c2e22},1);M('barnw',{color:0xe2ded4},1);
 mats.fire=new THREE.MeshBasicMaterial({color:0xffa23a,side:THREE.DoubleSide,transparent:true,opacity:.9,depthWrite:false,fog:false});
 mats.glow=new THREE.MeshBasicMaterial({color:0xffc98a,transparent:true,opacity:.4,depthWrite:false,fog:false});
 mats.glass=new THREE.MeshStandardMaterial({color:0x0c1110,transparent:true,roughness:.015,metalness:0,envMapIntensity:1.25,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
 mats.glass.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <output_fragment>','float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);outgoingLight=reflectedLight.indirectSpecular+vec3(.004,.006,.006);diffuseColor.a=.05+.5*fr;\n#include <output_fragment>')};

 // ----- the house: batches with baked skylight
 const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
 const batch=(o,sky)=>{const n=o.P.length/3,p=new Float32Array(n*3),nn=new Float32Array(n*3);
  for(let i=0;i<n;i++){p[i*3]=o.P[i*3];p[i*3+1]=o.P[i*3+2];p[i*3+2]=-o.P[i*3+1];nn[i*3]=o.N[i*3];nn[i*3+1]=o.N[i*3+2];nn[i*3+2]=-o.N[i*3+1]}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.U,2));g.setIndex(o.I);
  const a=sky==null&&typeof AO!='undefined'&&AO[o.key];if(a){const a1=new THREE.BufferAttribute(b64(a[0]),1,true);g.setAttribute('ao',a1);g.setAttribute('ao2',a[1]?new THREE.BufferAttribute(b64(a[1]),1,true):a1)}
  else if(mats[o.m]&&mats[o.m].onBeforeCompile==patch){const f=new THREE.BufferAttribute(new Uint8Array(n).fill(255*(sky||1)),1,true);g.setAttribute('ao',f);g.setAttribute('ao2',f)}
  if(o.m=='meadow')g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));
  const m=new THREE.Mesh(g,mats[o.m]||mats.oak);m.castShadow=!o.nc;m.receiveShadow=true;if(o.m=='glass')m.renderOrder=3;return m};
 for(const o of buildGeo(H).values())Gr[o.g].add(batch(o));
 // parts that move: the four leaves of the glass roof, the oak screens and the gate
 H.MOV.forEach(m=>{const g=new THREE.Group();for(const o of buildGeo(m).values())g.add(batch(o,m.ao));Gr[m.g].add(g);moving.push([m,g])});pose();

 // ----- land: a grid of the terrain function, fine near the house
 const lines=(crit,c)=>{const s=new Set(crit);for(let v=-66;v<=66;v+=2)s.add(v+c);for(let v=-192;v<=192;v+=8)s.add(v+c);for(let v=-672;v<=672;v+=32)s.add(v+c);for(let v=-2560;v<=2560;v+=160)s.add(v+c);for(let v=-9600;v<=9600;v+=800)s.add(v+c);return[...s].sort((a,b)=>a-b)};
 const xs=lines([-56,-52,-44,-36,-28,-22.4,-21,-20,-12,12,20,21,28,36,44,52,56],0),ys=lines([-15,-14,-2,-1,0,16,28,40,48,54],20);
 {const P=[],Nn=[],Uv=[],Cl=[],I=[];let k=0;const e=.3;
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){const x0=xs[i],x1=xs[i+1],y0=ys[j],y1=ys[j+1],cx=(x0+x1)/2,cy=(y0+y1)/2;if(H.VOID(cx,cy))continue;
   for(const[x,y]of[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]){const qx=x+(cx-x)*.002,qy=y+(cy-y)*.002,z=H.T(qx,qy),gx=(H.T(qx+e,qy)-H.T(qx-e,qy))/(2*e),gy=(H.T(qx,qy+(qy+e>-1&&qy<-1?0:e))-H.T(qx,qy-(qy-e<-1&&qy>-1?0:e)))/(2*e),l=Math.hypot(gx,gy,1);
    P.push(x,z-.03,-y);Nn.push(-gx/l,1/l,gy/l);Uv.push(x,y);Cl.push(1,1,1)}
   I.push(k,k+1,k+2,k,k+2,k+3);k+=4}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(Cl,3));g.setIndex(I);
  const m=new THREE.Mesh(g,mats.meadow);m.receiveShadow=true;m.castShadow=true;Gr.site.add(m);Gr.site.userData.terr=g}
 const forest=(x,y)=>{const rr=Math.hypot(x,y-26),an=Math.abs(Math.atan2(x,-(y-26)))/D;return sm((rr-105)/50)*sm((an-62)/28)*(1-sm((rr-900)/300))};
 Gr.site.userData.tint=()=>{const g=Gr.site.userData.terr,c=g.attributes.color,p=g.attributes.position,f=cA.set(SEA.floor[season]),w=new THREE.Color(1,1,1),t=new THREE.Color();
  for(let i=0;i<c.count;i++){const x=p.getX(i),y=-p.getZ(i);t.copy(w).lerp(f,forest(x,y)*.8).multiplyScalar(.92+.13*Math.sin(x*.021+1)*Math.sin(y*.017)+.05*Math.sin(x*.09+y*.07));c.setXYZ(i,t.r,t.g,t.b)}c.needsUpdate=true};
 // path
 {const P=[],Uv=[],I=[];let k=0,d=0;const pts=[];for(let i=0;i<H.PATH.length-1;i++){const a=H.PATH[i],b=H.PATH[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);for(let j=0;j<n;j++)pts.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}pts.push(H.PATH[H.PATH.length-1]);
  for(let i=1;i<pts.length-1;i++){pts[i]=[(pts[i-1][0]+pts[i][0]*2+pts[i+1][0])/4,(pts[i-1][1]+pts[i][1]*2+pts[i+1][1])/4]}
  pts.forEach((p,i)=>{const q=pts[Math.min(pts.length-1,i+1)],r=pts[Math.max(0,i-1)],dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*2.1,ny=dx/l*2.1;if(i)d+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);
   for(const s of[-1,1]){const x=p[0]+nx*s,y=p[1]+ny*s;P.push(x,H.T(x,y)+.07,-y);Uv.push(s*2.1,d)}if(i){I.push(k-2,k,k-1,k,k+1,k-1)}k+=2});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mats.gravel);m.receiveShadow=true;Gr.site.add(m)}
 // valley floor, river, ridges, two barns
 {const g=new THREE.CircleGeometry(46000,72);g.rotateX(-Math.PI/2);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i),p.getZ(i));const m=new THREE.Mesh(g,mats.field);m.position.y=-49.2;Gr.site.add(m);
  const rib=(fy,w,z,mat,x0,x1,st)=>{const P=[],I=[];let k=0;for(let x=x0;x<=x1;x+=st,k++){const y=fy(x);P.push(x,z,-(y-w/2),x,z,-(y+w/2));if(k)I.push(k*2-2,k*2,k*2-1,k*2,k*2+1,k*2-1)}const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gg.setIndex(I);gg.computeVertexNormals();Gr.site.add(new THREE.Mesh(gg,mat))};
  rib(x=>-2700+420*Math.sin(x/1900)+160*Math.sin(x/700+1),200,-48.8,mats.river,-30000,30000,300);
  const ridge=(y0,hh,ph,fz)=>{const P=[],I=[],Cl=[],dir=y0<0?1:-1;let k=0;for(let x=-42000;x<=42000;x+=500,k++){const h=hh*(.58+.24*Math.sin(x/5600+ph)+.13*Math.sin(x/1900+ph*3)+.06*Math.sin(x/700+ph*7)+.03*Math.sin(x/240+ph*11));
    P.push(x,-49,-(y0+dir*hh*2.8),x,h,-y0,x,-49,-(y0-dir*hh*2.8));Cl.push(.45,.45,.45,1,1,1,.45,.45,.45);if(k){const a=k*3-3,b=k*3;I.push(a,b,a+1,b,b+1,a+1,a+1,b+1,a+2,b+1,b+2,a+2)}}
   const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gg.setIndex(I);gg.setAttribute('color',new THREE.Float32BufferAttribute(Cl,3));const mm=new THREE.ShaderMaterial({uniforms:{uA:{value:new THREE.Color()},uB:{value:new THREE.Color()}},vertexShader:'attribute vec3 color;varying float vK;void main(){vK=color.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 uA,uB;varying float vK;void main(){gl_FragColor=vec4(mix(uB,uA,smoothstep(.45,1.,vK)),1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});mm.userData.f=fz;ridges.push(mm);Gr.site.add(new THREE.Mesh(gg,mm))};
  ridge(-3300,400,6,.3);ridge(-5200,620,1,.47);ridge(-8200,860,2.2,.63);ridge(-12500,1150,4,.78);ridge(4600,560,3,.42);ridge(8600,900,5,.68);
  const barn=(x,y,r)=>{const q=(w,d,h,m,ox=0,oy=0)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.position.set(x+ox,-49+h/2,-(y+oy));me.rotation.y=r;Gr.site.add(me);return me};q(70,40,26,mats.barn);const rf=q(74,30,22,mats.dark);rf.position.y=-49+30;rf.scale.set(1,.5,1);
   const si=new THREE.Mesh(new THREE.CylinderGeometry(9,9,52,12),mats.barnw);si.position.set(x+52,-23,-(y+8));Gr.site.add(si);q(38,28,20,mats.barnw,-95,30)};
  barn(620,-1500,.3);barn(-1700,-2100,-.4)}

 // ----- planting
 const o3=new THREE.Object3D(),col=new THREE.Color();
 // meadow tufts: three bent blades each
 {const P=[],Cl=[],I=[],Nn=[];for(let k=0;k<7;k++){const a=k*.9+.4*Math.sin(k*3.1),sp=.1+.34*((k*37)%10)/10,cx=Math.cos(a),cz=Math.sin(a),px=-cz*.02,pz=cx*.02,b=P.length/3,hk=.72+.28*((k*53)%10)/10,tn=.86+.2*((k*29)%10)/10;
   [[0,1,.62],[.5,.8,.86],[1,0,1.08]].forEach(([h,w,c],i)=>{for(const s2 of[-1,1]){if(i==2&&s2>0)return;const ln=sp*h*h*1.25+.02;P.push(cx*ln+px*w*s2,h*hk,cz*ln+pz*w*s2);Cl.push(c*tn,c*tn,c*tn);Nn.push(cx*.55,.83,cz*.55)}});I.push(b,b+1,b+3,b,b+3,b+2,b+2,b+3,b+4)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));tg.setAttribute('color',new THREE.Float32BufferAttribute(Cl,3));tg.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));tg.setIndex(I);
  const tufts=(n,fn,grp)=>{const im=new THREE.InstancedMesh(tg,mats.tuft,n);let k=0;for(let i=0;i<n*4&&k<n;i++){const p=fn();if(!p)continue;o3.position.set(p[0],p[2]-.05,-p[1]);o3.rotation.set((rnd()-.5)*.3,rnd()*6.3,(rnd()-.5)*.3);const f=p[3]||1,hh=(1.5+rnd()*1.7)*f,ww=(1.6+rnd()*1.5)*(p[4]||1)*Math.min(1,.6+.4*f);o3.scale.set(ww,hh,ww);o3.updateMatrix();im.setMatrixAt(k,o3.matrix);col.setHSL(.075+rnd()*.045,.1+rnd()*.25,.5+rnd()*.3);im.setColorAt(k++,col)}im.count=k;im.receiveShadow=true;grp.add(im)};
  const MQ=H.Q.filter(q=>q.k=='meadow'),MA=MQ.map(q=>(q.x1-q.x0)*(q.y1-q.y0)),MT=MA.reduce((a,b)=>a+b,0);
  const onRoof=()=>{let r=rnd()*MT,i=0;while(r>MA[i])r-=MA[i++];const q=MQ[i],x=q.x0+.4+rnd()*(q.x1-q.x0-.8),y=q.y0+.4+rnd()*(q.y1-q.y0-.8);if((x>-2.7&&x<6.7&&y>.8&&y<13.2)||(y>14.6&&y<16)||(y>40&&y<41.3))return null;return[x,y,q.z,q.low?.14+.012*(y-16):1]};
  const land=(x,y,r)=>{if(H.VOID(x,y)||(y>-2.3&&y<.3&&Math.abs(x)<56))return null;
   let dm=9;for(let i=0;i<H.PATH.length-1;i++){const p=H.PATH[i],q=H.PATH[i+1],vx=q[0]-p[0],vy=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*vx+(y-p[1])*vy)/(vx*vx+vy*vy)));dm=Math.min(dm,Math.hypot(x-p[0]-vx*t,y-p[1]-vy*t))}if(dm<2.6)return null;
   const far=sm((r-50)/220),ed=1.02-sm((r-320)/100);return[x,y,H.T(x,y),(.3+.7*sm((dm-2.6)/9))*(1+far*.45)*ed,(1+far*1.9)*ed]};
  const onLand=()=>{const a=rnd()*6.283,r=14+410*Math.pow(rnd(),1.6);return land(Math.sin(a)*r,22+Math.cos(a)*r*.97,r)};
  // a thicker stand beside the path, where the walk begins
  const onNear=()=>{const a=rnd()*6.283,d=48*Math.sqrt(rnd()),x=-31+Math.sin(a)*d,y=-38+Math.cos(a)*d;return land(x,y,Math.hypot(x,y-22))};
  tufts(small?5000:11000,onRoof,Gr.roof);tufts(small?22000:66000,onLand,Gr.site);tufts(small?5000:7000,onNear,Gr.site);
  const flowers=(n,fn,grp)=>{const im=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.11,0),mats.flower,n);let k=0;for(let i=0;i<n*4&&k<n;i++){const p=fn();if(!p||p[3]<.5&&grp==Gr.roof)continue;o3.position.set(p[0],p[2]+1.2+rnd()*1.1,-p[1]);o3.rotation.set(rnd(),rnd(),rnd());o3.scale.setScalar(.7+rnd());o3.updateMatrix();im.setMatrixAt(k,o3.matrix);col.setHSL(rnd()<.5?.13:.78,.55,.62+rnd()*.2);im.setColorAt(k++,col)}im.count=k;grp.add(im)};
  flowers(600,onRoof,Gr.roof);flowers(1500,onLand,Gr.site)}
 // trees: a branching frame, with crowns in leaf
 const treeGeo=(seed,depth,spread,low)=>{let q=seed;const r=()=>(q=(q*16807)%2147483647)/2147483647;const P=[],I=[],tips=[];
  const cyl=(a,b,r0,r1,n)=>{const d=new THREE.Vector3().subVectors(b,a),u=new THREE.Vector3(1,0,0);if(Math.abs(d.y)<.99*d.length())u.set(0,1,0);const s=new THREE.Vector3().crossVectors(d,u).normalize(),t=new THREE.Vector3().crossVectors(d,s).normalize(),k=P.length/3;
   for(let i=0;i<n;i++){const an=i/n*6.283,c=Math.cos(an),sn=Math.sin(an);P.push(a.x+(s.x*c+t.x*sn)*r0,a.y+(s.y*c+t.y*sn)*r0,a.z+(s.z*c+t.z*sn)*r0,b.x+(s.x*c+t.x*sn)*r1,b.y+(s.y*c+t.y*sn)*r1,b.z+(s.z*c+t.z*sn)*r1)}
   for(let i=0;i<n;i++){const j=(i+1)%n;I.push(k+i*2,k+j*2,k+i*2+1,k+j*2,k+j*2+1,k+i*2+1)}};
  const grow=(a,dir,len,rad,lv)=>{const b=a.clone().addScaledVector(dir,len);cyl(a,b,rad,rad*.68,lv<2?6:lv<3?4:3);if(lv==2)tips.push(b.clone());if(lv>=depth){if(depth<3)tips.push(b.clone());return}
   const n=lv==0?3:2+(r()<.35?1:0);for(let i=0;i<n;i++){const az=r()*6.283,tilt=(lv==0?.5:.38)*spread+r()*.5*spread,d=dir.clone(),ax=new THREE.Vector3(Math.cos(az),0,Math.sin(az));d.applyAxisAngle(new THREE.Vector3().crossVectors(dir,ax).normalize(),tilt).normalize();d.y=Math.abs(d.y)*.9+.12;d.normalize();grow(b,d,len*(.6+r()*.2),rad*.6,lv+1)}};
  grow(new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0),low?.16:.3,low?.012:.013,0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.userData.tips=tips;return g};
 const blob=new THREE.IcosahedronGeometry(1,1);{const p=blob.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.17*Math.sin(x*5.1+y*3.3)+.12*Math.sin(z*6.7+x*2.1);p.setXYZ(i,x*k,y*k*.8,z*k)}blob.computeVertexNormals()}
 {const tr0=[];for(let i=0;i<9000&&tr0.length<(small?230:380);i++){const a=rnd()*6.283,rr=100+Math.pow(rnd(),1.6)*950,x=Math.sin(a)*rr,y=26-Math.cos(a)*rr;if(rnd()<forest(x,y))tr0.push([x,y,rr<360])}
  [[-104,-22],[-128,14],[86,-34],[104,8],[-150,-60]].forEach(p=>tr0.push([p[0],p[1],true]));
  for(let i=0;i<60;i++){const t=rnd();tr0.push(i%2?[-1900+t*3800,-900+70*Math.sin(t*9)+rnd()*16,false,1]:[(i%4?700:-1000)+rnd()*18,-470-t*1500,false,1])}
  const kinds=[treeGeo(11,4,1,0),treeGeo(29,4,1.15,0),treeGeo(53,3,1,0),treeGeo(71,3,1.2,0)],bins=kinds.map(()=>[]),cones=[],blobs=[];
  tr0.forEach(([x,y,near,valley],i)=>{const g=(valley?-49:H.T(x,y))-.6,h=34+rnd()*30;if(!valley&&i%9==0&&!near){cones.push([x,y,g,h*1.15]);return}const ki=near?Math.floor(rnd()*2):2+Math.floor(rnd()*2);bins[ki].push([x,y,g,h,rnd()*6.283])});
  bins.forEach((bn,ki)=>{const im=new THREE.InstancedMesh(kinds[ki],mats.bark,bn.length);bn.forEach(([x,y,g,h,ro],i)=>{o3.position.set(x,g,-y);o3.rotation.set(0,ro,0);o3.scale.setScalar(h);o3.updateMatrix();im.setMatrixAt(i,o3.matrix);
    kinds[ki].userData.tips.forEach((t,j)=>{if(ki>1&&j%2)return;const v=t.clone().applyMatrix4(o3.matrix);blobs.push([v.x,v.y+h*.04,v.z,h*(ki>1?.2:.15)])})});im.castShadow=true;Gr.site.add(im)});
  const bm=new THREE.InstancedMesh(blob,mats.leaf,blobs.length);blobs.forEach(([x,y,z,s2],i)=>{o3.position.set(x,y,z);o3.rotation.set(rnd(),rnd()*6,rnd());o3.scale.set(s2*(.85+rnd()*.4),s2*(.7+rnd()*.3),s2*(.85+rnd()*.4));o3.updateMatrix();bm.setMatrixAt(i,o3.matrix);col.setHSL(.24+rnd()*.07,.25+rnd()*.3,.5+rnd()*.32);bm.setColorAt(i,col)});bm.userData.crown=1;bm.castShadow=true;Gr.site.add(bm);
  const cg=new THREE.ConeGeometry(1,1,7),cn=new THREE.InstancedMesh(cg,mats.pine,cones.length*6),ck=new THREE.InstancedMesh(new THREE.CylinderGeometry(.012,.02,1,5),mats.bark,cones.length);let ci=0;
  cones.forEach(([x,y,g,h],i)=>{o3.rotation.set(0,0,0);o3.position.set(x,g+h*.5,-y);o3.scale.setScalar(h);o3.updateMatrix();ck.setMatrixAt(i,o3.matrix);for(let j=0;j<6;j++){const f=j/6;o3.rotation.set((rnd()-.5)*.1,rnd()*6,(rnd()-.5)*.1);o3.position.set(x,g+h*(.3+f*.62),-y);const w=h*(.15-f*.11);o3.scale.set(w,h*.27,w);o3.updateMatrix();cn.setMatrixAt(ci++,o3.matrix)}});cn.castShadow=ck.castShadow=true;Gr.site.add(cn,ck)}
 // court tree: a fig, kept under the glass
 H.Q.filter(q=>q.k=='tree').forEach(q=>{const g=treeGeo(97,4,1.25,1),m=new THREE.Mesh(g,M('cbark',{color:0x2e2a26,roughness:1},1));m.position.set(q.x,q.z,-q.y);m.scale.setScalar(q.h*1.35);m.castShadow=true;Gr.court.add(m);m.updateMatrix();
  const tips=g.userData.tips,lm=new THREE.InstancedMesh(new THREE.CircleGeometry(.22,5),mats.cleaf,700);for(let i=0;i<700;i++){const t=tips[Math.floor(rnd()*tips.length)].clone().applyMatrix4(m.matrix),rr=q.h*.2;o3.position.set(t.x+(rnd()-.5)*rr,t.y+(rnd()-.3)*rr*.9,t.z+(rnd()-.5)*rr);o3.rotation.set(rnd()*6,rnd()*6,0);o3.scale.setScalar(.7+rnd()*.9);o3.updateMatrix();lm.setMatrixAt(i,o3.matrix);col.setHSL(.08+rnd()*.05,.5,.5+rnd()*.25);lm.setColorAt(i,col)}lm.castShadow=true;Gr.court.add(lm)});
 // vine over the north terrace
 H.Q.filter(q=>q.k=='vine').forEach(q=>{const P=[];for(let x=q.x0+1;x<q.x1;x+=1)P.push(x,q.z,-q.y0,x,q.z,-q.y1);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));Gr.roof.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x8a8f90})));
  const n=small?900:1900,lm=new THREE.InstancedMesh(new THREE.CircleGeometry(.24,5),mats.cleaf,n);for(let i=0;i<n;i++){o3.position.set(q.x0+.4+rnd()*(q.x1-q.x0-.8),q.z+(rnd()-.4)*.5,-(q.y0+rnd()*(q.y1-q.y0)));o3.rotation.set(-1.57+(rnd()-.5)*1.2,rnd()*6,0);o3.scale.setScalar(.7+rnd());o3.updateMatrix();lm.setMatrixAt(i,o3.matrix);col.setHSL(.1+rnd()*.04,.5,.5+rnd()*.3);lm.setColorAt(i,col)}lm.castShadow=true;Gr.roof.add(lm)});
 // fire
 H.Q.filter(q=>q.k=='fire').forEach(q=>{const c=mk(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,40,2,32,36,30);gr.addColorStop(0,'rgba(255,236,170,1)');gr.addColorStop(.3,'rgba(255,150,50,.75)');gr.addColorStop(1,'rgba(255,80,10,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  mats.fire.map=new THREE.CanvasTexture(c);mats.fire.blending=THREE.AdditiveBlending;for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.7),mats.fire);m.position.set(q.x-.25+i*.2,q.z+.45,-(q.y+(i-1)*.75));m.rotation.y=-Math.PI/2;Gr.int.add(m)}});
 // lamps and sun bounce
 const pl=(x,y,z,c,i,d)=>{const l=new THREE.PointLight(c,i,d,1.7);l.position.set(x,z,-y);sc.add(l);return l};
 H.LAMPS.forEach(l=>lamps.push({l:pl(l.x,l.y,l.z,l.fire?0xff8a3c:0xffdfbc,l.i,l.d),i:l.i,fire:l.fire}));
 [[-4.5,11.2,.35,.8],[8,5,.35,.75],[2,42.4,.35,.8]].forEach(([x,y,z,i])=>bounce.push({l:pl(x,y,z,0xffc9a0,i,34),i}));
 // sky
 sky=new THREE.Mesh(new THREE.SphereGeometry(40000,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uGnd:{value:new THREE.Color()},uSun:{value:new THREE.Vector3(0,1,0)},uSunCol:{value:new THREE.Color()},uNight:{value:0}},
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 vD;uniform vec3 uZen,uHor,uGnd,uSun,uSunCol;uniform float uNight;
  float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*nn(p);p=p*2.03+7.;a*=.5;}return s;}
  void main(){vec3 d=normalize(vD);vec3 c=mix(uHor,uZen,pow(max(d.y,0.),.45));float sd=max(dot(d,uSun),0.);
  c+=uSunCol*(pow(sd,8.)*.16+pow(sd,2.)*.07)*(1.-uNight*.5);
  if(d.y>.012){vec2 p=d.xz/(d.y+.14)*1.1;float cl=smoothstep(.52,.86,fbm(p+vec2(2.,5.)))*smoothstep(.012,.2,d.y);c=mix(c,mix(uHor,vec3(1.),.7)*(1.-uNight*.7)+uSunCol*.12,cl*.55);}
  c+=uSunCol*(pow(sd,1500.)*9.+pow(sd,90.)*.3);c=mix(c,uGnd,smoothstep(0.,-.05,d.y));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  }`}));sky.renderOrder=-1;sky.frustumCulled=false;sc.add(sky);

 document.querySelectorAll('canvas[data-sw]').forEach(c=>{const m=mats[c.dataset.sw],im=m&&m.map&&m.map.image;if(!im)return;const g=c.getContext('2d'),k=+c.dataset.z||1;g.drawImage(im,0,0,im.width*k,im.height*k*c.height/c.width,0,0,c.width,c.height);if(c.dataset.tint){g.globalCompositeOperation='multiply';g.fillStyle=c.dataset.tint;g.fillRect(0,0,c.width,c.height)}});
 $('wait').remove();box.prepend(R.domElement);
 const size=()=>{const w=box.clientWidth,h=box.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;dirty=true};new ResizeObserver(size).observe(box);size();
};
const draw=()=>{const a=cam.aspect;
 if(mode=='model'){const az=orb.az*D,el=orb.el*D,c=Math.cos(el);cam.fov=a<1?50:34;cam.position.set(ORT[0]+orb.dist*c*Math.sin(az),ORT[2]+orb.dist*Math.sin(el),-(ORT[1]+orb.dist*c*Math.cos(az)));cam.lookAt(ORT[0],ORT[2],-ORT[1])}
 else{cam.fov=a<.8?78:a<1.2?68:56;cam.position.set(pos[0],pos[2],-pos[1]);cam.rotation.set(Math.max(-1.4,Math.min(1.4,pit+oy)),-(yaw+ox),0)}
 R.toneMappingExposure=expo;cam.updateProjectionMatrix();sky.position.copy(cam.position);R.render(sc,cam);
 if(meterN>0){meterN--;if(!meterC){meterC=document.createElement('canvas');meterC.width=16;meterC.height=10}const g=meterC.getContext('2d',{willReadFrequently:true});g.drawImage(R.domElement,0,0,16,10);const d=g.getImageData(0,0,16,10).data,ls=[];let l=0,ws=0;for(let i=0;i<160;i++){const x=i%16,y=(i-x)/16,w=1.6-Math.abs(x-7.5)/9-Math.abs(y-5.5)/7,v=(.2126*d[i*4]+.7152*d[i*4+1]+.0722*d[i*4+2])/255;l+=w*Math.log(v+.03);ws+=w;ls.push(v)}l=Math.exp(l/ws)-.03;ls.sort((a,b)=>a-b);
  const hi=ls[116],tg=.4-.13*night;let k=Math.pow(tg/Math.max(l,.02),.8);if(hi*k>.86)k=Math.max(.86/hi,Math.pow(.27/Math.max(l,.02),.8));k=Math.max(.72,Math.min(1.45,k));if(Math.abs(k-1)>.045){expo=Math.max(.45,Math.min(4.2,expo*k));dirty=true}else meterN=0}
 const me=$('me');if(me){me.setAttribute('transform',`translate(${pos[0]*10},${-pos[1]*10}) rotate(${(yaw+ox)/D})`);me.style.display=mode=='walk'&&Math.abs(pos[0])<60&&pos[1]>-40&&pos[1]<70?'':'none'}};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),ez=k=>k<.5?2*k*k:1-2*(1-k)*(1-k),ss=x=>x*x*(3-2*x);
const setLift=()=>{const e=ss(lift);Gr.roof.visible=lift<1;Gr.roof.position.y=e*36;U.uOpen.value=Math.min(1,e*2.5);R.shadowMap.needsUpdate=true;dirty=true;meterN=6};
const pose=()=>{const g=ss(sh.g),l=ss(sh.l);for(const[m,o]of moving){const p=m.pose(m.n=='glass'?g:l);o.position.set(p.x,0,-p.y);o.rotation.y=p.r}};
const step=dt=>{
 if(sh.g!=sh.gt||sh.l!=sh.lt){for(const[a,b,T]of[['g','gt',3],['l','lt',3.4]])if(sh[a]!=sh[b])sh[a]=still?sh[b]:sh[a]+Math.sign(sh[b]-sh[a])*Math.min(Math.abs(sh[b]-sh[a]),dt/T);pose();R.shadowMap.needsUpdate=true;dirty=true;meterN=Math.max(meterN,3)}
 if(lift!=liftTo){lift+=Math.sign(liftTo-lift)*Math.min(Math.abs(liftTo-lift),dt*1.4);if(still)lift=liftTo;setLift()}
 if(mode!='walk')return;
 if(mv){mv.k=Math.min(1,mv.k+dt/mv.T);const k=ez(mv.k),p=mv.cv.getPointAt(k);pos=[p.x,p.y,p.z];const[ty,tp]=aim(ST[mv.i]);meterN=Math.max(meterN,2);
  if(mv.n>0){const q=mv.cv.getPointAt(Math.min(1,k+.05)),f=Math.atan2(q.x-p.x,q.y-p.y),b=Math.min(1,Math.max(0,(k-.72)/.28)),a=Math.min(1,k/.14);if(k<.94)mv.lf=f;const g=mv.lf,yy=mv.y0+wrap(g-mv.y0)*ss(a);yaw=yy+wrap(ty-yy)*ss(b);pit=mv.p0*(1-ss(a))+tp*ss(b)}
  else{yaw=mv.y0+wrap(ty-mv.y0)*k;pit=mv.p0+(tp-mv.p0)*k}
  if(mv.k>=1){mv=null;hold=0;meterN=8}dirty=true}
 else if(play&&!dg){hold+=dt;if(hold>3.6){hold=0;if(cur<ST.length-1)go(cur+1);else setPlay(false)}}};
let last=0,seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)dirty=true}).observe(box);
const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;if(seen){step(dt);if(dirty){dirty=false;draw()}}if(!window.__stop)requestAnimationFrame(loop)};
try{if(!window.THREE)throw new Error('no three');cA=new THREE.Color();cB=new THREE.Color();build();cur=0;pos=ST[0].p.slice();[yaw,pit]=aim(ST[0]);label();setSeason(0);mkEnv();requestAnimationFrame(loop);
 const settle=()=>{sh.g=sh.gt;sh.l=sh.lt;pose();R.shadowMap.needsUpdate=true;meterN=8;for(let i=0;i<9&&(i<1||meterN>0);i++)draw()};
 window.__t={shot(i){setMode('walk');cur=i;pos=ST[i].p.slice();[yaw,pit]=aim(ST[i]);ox=oy=0;label();settle()},path(i,k){cur=i-1;pos=ST[i-1].p.slice();[yaw,pit]=aim(ST[i-1]);go(i);if(mv){step(mv.T*k)}settle()},
  season(s,h){$('hour').value=h;setSeason(s);mkEnv()},shut(g,l){sh.f=0;sh.ug=g;sh.ul=l;shutTo();sh.g=g;sh.l=l;pose();R.shadowMap.needsUpdate=true;settle()},part(g,l){sh.f=0;sh.g=sh.gt=g;sh.l=sh.lt=l;pose();R.shadowMap.needsUpdate=true;meterN=8;for(let i=0;i<9&&(i<1||meterN>0);i++)draw()},
  model(az,el,dist,lf){setMode('model');orb.az=az;orb.el=el;orb.dist=dist;lift=liftTo=lf||0;setLift();settle()},
  cam(p,t){mode='walk';pos=p;[yaw,pit]=aim({p,t});ox=oy=0;settle()},paths(){return ST.map((s,i)=>{if(!i||s.cut||ST[i-1].cut)return null;const cv=new THREE.CatmullRomCurve3([ST[i-1].p,...(s.v||[]),s.p].map(p=>new THREE.Vector3(...p)),false,'centripetal');return cv.getSpacedPoints(140).map(p=>[p.x,p.y,p.z])})}};
}catch(e){console.error(e);const w=$('wait');if(w)w.textContent='This browser could not start the 3D view. The drawings below show the house.';box.classList.add('off')}
}
