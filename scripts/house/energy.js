// Monthly heat balance of the house from its own geometry. node energy.js -> src/energy.js
// Climate: Lewisburg, Pennsylvania (NOAA normals, heating degree days base 65 F). Solar: Williamsport monthly
// global horizontal (1.3 kWh/m2 a day in December, 6.2 in July, 1,415 kWh/m2 a year).
const fs=require('fs'),H=require('./src/model.js');
const D=Math.PI/180,LAT=41*D,DAYS=[31,28.25,31,30,31,30,31,31,30,31,30,31],MID=[17,47,75,105,135,162,198,228,258,288,318,344];
const HDD=[1174.7,1023.2,841.8,475.4,178.3,26.4,2.5,9.9,98,389.7,736.4,1002.8];
const TM=[27.1,28.8,37.8,49.6,60.2,68.9,73.2,71.3,64,52.6,40.5,32.7];           // mean outdoor, F
const GHI=[1.7,2.5,3.6,4.7,5.6,6.1,6.2,5.5,4.3,3.0,1.9,1.3];                    // kWh/m2 day, horizontal
const FT2=.092903;
// occluders
const occ=[];H.E.forEach(e=>{if(Math.min(e.x1-e.x0,e.y1-e.y0,e.z1-e.z0)<.1||e.m=='dark'||e.g=='int')return;occ.push(e.x0,e.y0,e.z0,e.x1,e.y1,e.z1)});
const NB=occ.length/6,O=new Float64Array(occ);
const blocked=(ox,oy,oz,dx,dy,dz)=>{const ix=1/(dx||1e-9),iy=1/(dy||1e-9),iz=1/(dz||1e-9);for(let i=0;i<NB;i++){const k=i*6;
 let t1=(O[k]-ox)*ix,t2=(O[k+3]-ox)*ix;if(t1>t2){const t=t1;t1=t2;t2=t}let tn=t1,tf=t2;
 t1=(O[k+1]-oy)*iy;t2=(O[k+4]-oy)*iy;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>tn)tn=t1;if(t2<tf)tf=t2;if(tn>tf)continue;
 t1=(O[k+2]-oz)*iz;t2=(O[k+5]-oz)*iz;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>tn)tn=t1;if(t2<tf)tf=t2;if(tn>tf||tf<1e-4||tn<1e-4)continue;return true}return false};
// glass of the heated envelope: [name group, axis, at, a, b, z0, z1, outward normal]
const panes=[];
H.G.forEach(g=>{if(g.bare||g.at==44)return;let n,grp;
 if(g.ax=='y'){if(g.at==0||g.at==-1){n=[0,-1];grp='South range, south glass'}else if(g.at==16){n=[0,1];grp='South range, court glass'}else{n=[0,-1];grp=g.hi?'North range, high windows':'North range, south glass'}}
 else{n=[-1,0];grp='Gallery, court glass'}
 panes.push({grp,ax:g.ax,at:g.at,a:g.a,b:g.b,z0:g.z0,z1:g.z1,n})});
panes.push({grp:'South range, court glass',ax:'y',at:16,a:-3.75,b:-.25,z0:0,z1:H.GH,n:[0,1]});       // front door
panes.push({grp:'North range, south glass',ax:'y',at:40,a:-17,b:-14,z0:0,z1:H.GH,n:[0,-1]});     // bedroom door
const sunDir=(dec,ha)=>{const sa=Math.sin(LAT)*Math.sin(dec)+Math.cos(LAT)*Math.cos(dec)*Math.cos(ha);return[-Math.cos(dec)*Math.sin(ha),Math.cos(LAT)*Math.sin(dec)-Math.sin(LAT)*Math.cos(dec)*Math.cos(ha),sa]};
const pts=p=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<4;j++){const s=p.a+(p.b-p.a)*(i+.5)/3,z=p.z0+(p.z1-p.z0)*(j+.5)/4;r.push(p.ax=='y'?[s,p.at+p.n[1]*.18,z]:[p.at+p.n[0]*.18,s,z])}return r};
// sky and ground view factors (cosine weighted) for diffuse light
const hemi=[];{let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<96;k++){const u1=(k+r())/96,u2=(k*.618034+r()*.02)%1,rr=Math.sqrt(u1),ph=6.2832*u2;hemi.push([rr*Math.cos(ph),rr*Math.sin(ph),Math.sqrt(1-u1)])}}
panes.forEach(p=>{const P=pts(p),n=[p.n[0],p.n[1],0],t=[-n[1],n[0],0],b=[0,0,1];let sky=0,gnd=0,c=0;
 for(const q of[P[1],P[6],P[10]])for(const h of hemi){const d=[t[0]*h[0]+b[0]*h[1]+n[0]*h[2],t[1]*h[0]+b[1]*h[1]+n[1]*h[2],b[2]*h[1]];c++;if(blocked(q[0],q[1],q[2],d[0]||1e-6,d[1]||1e-6,d[2]||1e-6))continue;if(d[2]>0)sky++;else gnd++}
 p.sky=sky/c;p.gnd=gnd/c;p.area=(p.b-p.a)*(p.z1-p.z0);p.P=P});
// monthly irradiation on each pane, kWh/m2 day, transmitted fraction applied later
const SHG={S:.55,W:.35,N:.5},FRAME=.86,DIRT=.95,RHO=.2,UG=.13;
const month=m=>{const n=MID[m],dec=23.45*D*Math.sin(2*Math.PI*(284+n)/365),ws=Math.acos(-Math.tan(LAT)*Math.tan(dec));
 const H0=24/Math.PI*1.367*(1+.033*Math.cos(2*Math.PI*n/365))*(Math.cos(LAT)*Math.cos(dec)*Math.sin(ws)+ws*Math.sin(LAT)*Math.sin(dec)),Kt=GHI[m]/H0;
 const fd=ws<81.4*D?1.391-3.56*Kt+4.189*Kt*Kt-2.137*Kt**3:1.311-3.022*Kt+3.427*Kt*Kt-1.821*Kt**3,Hd=GHI[m]*fd;
 const a=.409+.5016*Math.sin(ws-60*D),b=.6609-.4767*Math.sin(ws-60*D),den=Math.sin(ws)-ws*Math.cos(ws),dt=.25;
 const res=panes.map(()=>({beam:0,dif:0,gnd:0,free:0,sunh:0}));
 for(let h=4;h<=20;h+=dt){const w=(h-12)*15*D;if(Math.abs(w)>=ws)continue;const rd=Math.PI/24*(Math.cos(w)-Math.cos(ws))/den,rt=rd*(a+b*Math.cos(w));
  const I=Math.max(0,rt*GHI[m])*dt,Id=Math.max(0,Math.min(I,rd*Hd*dt)),Ib=I-Id,s=sunDir(dec,w);if(s[2]<.035)continue;
  panes.forEach((p,i)=>{const ci=s[0]*p.n[0]+s[1]*p.n[1],r=res[i];r.dif+=Id*p.sky;r.gnd+=RHO*I*p.gnd;if(ci<=0)return;
   let vis=0;for(const q of p.P)if(!blocked(q[0],q[1],q[2],s[0],s[1],s[2]))vis++;vis/=p.P.length;
   const th=Math.acos(Math.min(1,ci)),iam=Math.max(0,1-.1*(1/Math.max(.05,Math.cos(th))-1)),bm=Ib*Math.min(ci/s[2],6);
   r.beam+=bm*vis*iam;r.free+=bm*iam;r.sunh+=vis*dt})}
 return res};
const M=[];for(let m=0;m<12;m++)M.push(month(m));
// gains by group, kWh/day
const groups=[...new Set(panes.map(p=>p.grp))];
const gain=(m,i)=>{const r=M[m][i],p=panes[i],sh=p.n[1]<0?SHG.S:p.n[0]<0?SHG.W:SHG.N;return(r.beam+(r.dif+r.gnd)*.86)*p.area*FT2*FRAME*sh*DIRT};
const solar=M.map((_,m)=>panes.reduce((s,p,i)=>s+gain(m,i),0));
const byGroup=groups.map(g=>({name:g,area:Math.round(panes.filter(p=>p.grp==g).reduce((s,p)=>s+p.area,0)),dec:+panes.reduce((s,p,i)=>s+(p.grp==g?gain(11,i):0),0).toFixed(1),jun:+panes.reduce((s,p,i)=>s+(p.grp==g?gain(5,i):0),0).toFixed(1),
 shade:+(panes.reduce((s,p,i)=>s+(p.grp==g?M[11][i].beam*p.area:0),0)/Math.max(1e-9,panes.reduce((s,p,i)=>s+(p.grp==g?M[11][i].free*p.area:0),0))).toFixed(2),
 sunDec:+(panes.reduce((s,p,i)=>s+(p.grp==g?M[11][i].sunh*p.area:0),0)/panes.filter(p=>p.grp==g).reduce((s,p)=>s+p.area,0)).toFixed(1)}));
// heat loss, Btu/h F
// buried walls: east wall 40 ft at the 9 ft ceiling; east, north and west walls of the north range at 12 ft. The north range holds 432 sq ft x 3 ft more air
const glassA=panes.reduce((s,p)=>s+p.area,0)/.9,AF=1000,BW=40*9.3+(12+36+12)*12.3,VOL=AF*9.2+432*3;
const UA={glass:glassA*UG,roof:1060*(1/60),earthWalls:BW*(1/32)*.62,openWalls:290*(1/30),floor:AF*(1/28)*.5,air:.018*VOL*(.35*.15+.04)};
UA.bridges=.05*Object.values(UA).reduce((a,b)=>a+b,0);const UAt=Object.values(UA).reduce((a,b)=>a+b,0);
const TSET=68,GI=2.4*AF*FT2/1000*24,CAP=42500,tau=CAP/UAt,aa=1+tau/15;
const rows=TM.map((t,m)=>{const loss=Math.max(0,UAt*(TSET-t)*24*DAYS[m]/3412),g=(solar[m]+GI)*DAYS[m],gam=g/Math.max(loss,1e-6),eta=loss<=0?0:Math.abs(gam-1)<1e-6?aa/(aa+1):(1-gam**aa)/(1-gam**(aa+1)),heat=Math.max(0,loss-eta*g);
 return{loss:Math.round(loss),solar:Math.round(solar[m]*DAYS[m]),internal:Math.round(GI*DAYS[m]),heat:Math.round(heat),used:Math.round(Math.min(loss,eta*g))}});
const tot=k=>rows.reduce((s,r)=>s+r[k],0),heat=tot('heat'),lossH=rows.reduce((s,r)=>s+(r.loss>0?r.loss:0),0),lossSeason=rows.filter((r,m)=>[0,1,2,3,9,10,11].includes(m)).reduce((s,r)=>s+r.loss,0);
// sun on outdoor places, 21 December
const spot=(x,y,z)=>{const dec=-23.44*D;let h=0;for(let t=7;t<=17;t+=.1){const s=sunDir(dec,(t-12)*15*D);if(s[2]>.03&&!blocked(x,y,z,s[0],s[1],s[2]))h+=.1}return+h.toFixed(1)};
const SEAS=[0,1,2,3,9,10,11],solarUsed=SEAS.reduce((s,m)=>s+(rows[m].loss-rows[m].heat)*rows[m].solar/(rows[m].solar+rows[m].internal),0);
const out={solarShare:Math.round(100*solarUsed/lossSeason),seasonLoss:lossSeason,hdd:Math.round(HDD.reduce((a,b)=>a+b,0)),ghi:GHI,tm:TM,rows,UA:Object.fromEntries(Object.entries(UA).map(([k,v])=>[k,+v.toFixed(1)])),UAt:+UAt.toFixed(0),glassA:Math.round(glassA),groups:byGroup,
 heat,heatKbtuFt2:+(heat*3.412/AF).toFixed(1),heatKwhM2:+(heat/(AF*FT2)).toFixed(1),loss:lossH,sunShare:Math.round(100*(1-heat/lossSeason)),peakW:Math.round(UAt*(TSET-7)/3.412),peakBtu:Math.round(UAt*(TSET-7)/100)*100,
 cords:+(heat/(24e6*.78/3412)).toFixed(2),tauH:Math.round(tau),spots:{terrace:spot(0,38,2.5),court:spot(0,34,H.CT+.2),southTerrace:spot(0,-8,.2)}};
fs.writeFileSync(__dirname+'/src/energy.js','const ENERGY='+JSON.stringify(out)+';\n');
console.log(JSON.stringify(out,null,1).slice(0,2600));
