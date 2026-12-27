// Bakes skylight at every vertex: sky visibility plus three bounces between surfaces, with the roofs on and off.
// node bake.js  ->  src/ao.js
const fs=require('fs'),H=require('./src/model.js'),buildGeo=require('./src/geo.js');
const bat=buildGeo(H),NOAO={glass:1,water:1,meadow:1,rug:1,rug2:1,lamp:1};
const ALB={bronze:.15,plaster:.7,red:.26,redo:.26,pool:.4,stone:.42,sand:.5,flag:.36,oak:.36,oakw:.36,boards:.42,copper:.2,linen:.6,white:.7,books:.25,soil:.15,cane:.5,logs:.3,wool:.12,soap:.12,steel:.4,dark:.03};
const occ=[];H.E.forEach(e=>{if(Math.min(e.x1-e.x0,e.y1-e.y0,e.z1-e.z0)<.1||e.m=='dark')return;occ.push(e.x0,e.y0,e.z0,e.x1,e.y1,e.z1,e.g=='roof'?1:0)});
const NB=occ.length/7,O=new Float64Array(occ);let ha=0,hs=0;
function trace(ox,oy,oz,dx,dy,dz,noRoof){const ix=1/dx,iy=1/dy,iz=1/dz;let best=1e9,ba=0;
 for(let i=0;i<NB;i++){const k=i*7;if(noRoof&&O[k+6])continue;
  let t1=(O[k]-ox)*ix,t2=(O[k+3]-ox)*ix,a=0;if(t1>t2){const t=t1;t1=t2;t2=t}let tn=t1,tf=t2;
  t1=(O[k+1]-oy)*iy;t2=(O[k+4]-oy)*iy;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>tn){tn=t1;a=1}if(t2<tf)tf=t2;if(tn>tf)continue;
  t1=(O[k+2]-oz)*iz;t2=(O[k+5]-oz)*iz;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>tn){tn=t1;a=2}if(t2<tf)tf=t2;if(tn>tf||tn<1e-4)continue;
  if(tn<best){best=tn;ba=a}}
 if(best<1e8){ha=ba;hs=[dx,dy,dz][ba]>0?0:1}return best}
const NS=40,samp=[];{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<NS;k++){const u1=(k+r())/NS,u2=((k*.61803398875)%1+r()*.02)%1,rr=Math.sqrt(u1),ph=6.2831853*u2;samp.push([rr*Math.cos(ph)+1e-4,rr*Math.sin(ph)+1.3e-4,Math.sqrt(1-u1)+1.7e-4])}}
// unique vertices
const V=[],ids=new Map(),ref=new Map();
const nidx=(x,y,z)=>{const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);return az>=ax&&az>=ay?(z>0?5:4):ax>=ay?(x>0?1:0):(y>0?3:2)};
for(const b of bat.values()){if(NOAO[b.m])continue;const n=b.P.length/3,r=new Int32Array(n);for(let i=0;i<n;i++){const p=[b.P[i*3],b.P[i*3+1],b.P[i*3+2]],nn=[b.N[i*3],b.N[i*3+1],b.N[i*3+2]];
  const key=Math.round(p[0]*8)+','+Math.round(p[1]*8)+','+Math.round(p[2]*8)+','+Math.round(nn[0]*4)+','+Math.round(nn[1]*4)+','+Math.round(nn[2]*4);let v=ids.get(key);if(v==null){v=V.length;ids.set(key,v);V.push({p,n:nn,a:ALB[b.m]??.35,ni:nidx(...nn),roof:b.g=='roof'})}r[i]=v}ref.set(b.key,r)}
const HS=2.6,hash=new Map(),ck=(x,y,z,ni)=>Math.floor(x/HS)+','+Math.floor(y/HS)+','+Math.floor(z/HS)+','+ni;
V.forEach((v,i)=>{const k=ck(v.p[0],v.p[1],v.p[2],v.ni);let l=hash.get(k);if(!l)hash.set(k,l=[]);l.push(i)});
const near=(x,y,z,ni,noRoof)=>{let best=9,bi=-2;const cx=Math.floor(x/HS),cy=Math.floor(y/HS),cz=Math.floor(z/HS);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const l=hash.get((cx+a)+','+(cy+b)+','+(cz+c)+','+ni);if(!l)continue;for(const i of l){const v=V[i];if(noRoof&&v.roof)continue;const d=(v.p[0]-x)**2+(v.p[1]-y)**2+(v.p[2]-z)**2;if(d<best){best=d;bi=i}}}return bi};
function solve(noRoof){const N=V.length,dir=new Float32Array(N),hits=new Int32Array(N*NS).fill(-1);
 for(let i=0;i<N;i++){const v=V[i],nx=v.n[0],ny=v.n[1],nz=v.n[2];let tx,ty,tz;if(Math.abs(nz)<.9){tx=-ny;ty=nx;tz=0}else{tx=1;ty=0;tz=0}const tl=Math.hypot(tx,ty,tz);tx/=tl;ty/=tl;tz/=tl;const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;
  const ox=v.p[0]+nx*.06,oy=v.p[1]+ny*.06,oz=v.p[2]+nz*.06;let s=0;
  for(let k=0;k<NS;k++){const q=samp[k],dx=tx*q[0]+bx*q[1]+nx*q[2],dy=ty*q[0]+by*q[1]+ny*q[2],dz=tz*q[0]+bz*q[1]+nz*q[2],t=trace(ox,oy,oz,dx,dy,dz,noRoof);
   if(t>1e8){s+=dz>0?.75+.5*dz:.2;continue}hits[i*NS+k]=near(ox+dx*t,oy+dy*t,oz+dz*t,ha*2+hs,noRoof)}
  dir[i]=s/NS}
 let E=dir;for(let it=0;it<3;it++){const En=new Float32Array(N);for(let i=0;i<N;i++){let s=0;for(let k=0;k<NS;k++){const h=hits[i*NS+k];if(h>=0)s+=E[h]*V[h].a;else if(h==-2)s+=.04}En[i]=dir[i]+s/NS}E=En}
 return E}
const t0=Date.now(),E1=solve(0),E2=solve(1),out={};let nv=0;
for(const b of bat.values()){if(NOAO[b.m])continue;const r=ref.get(b.key),n=r.length,A=Buffer.alloc(n),A2=Buffer.alloc(n);nv+=n;let diff=0;
 for(let i=0;i<n;i++){A[i]=Math.round(255*Math.min(1,E1[r[i]]/1.25));A2[i]=Math.round(255*Math.min(1,E2[r[i]]/1.25));if(A[i]!=A2[i])diff=1}
 out[b.key]=diff?[A.toString('base64'),A2.toString('base64')]:[A.toString('base64')]}
fs.writeFileSync(__dirname+'/src/ao.js','const AO='+JSON.stringify(out)+';\n');
console.log('batches',bat.size,'verts',nv,'unique',V.length,'boxes',NB,'sec',((Date.now()-t0)/1000).toFixed(1),'bytes',fs.statSync(__dirname+'/src/ao.js').size);
