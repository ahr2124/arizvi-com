// Monthly heat balance of the house from its own geometry, and the house left empty in January. node energy.js -> src/energy.js
// Climate: Lewisburg, Pennsylvania (NOAA normals, heating degree days base 65 F). Solar: Williamsport monthly
// global horizontal (1.3 kWh/m2 a day in December, 6.2 in July, 1,415 kWh/m2 a year).
const fs=require('fs'),H=require('./src/model.js');
const D=Math.PI/180,LAT=41*D,DAYS=[31,28.25,31,30,31,30,31,31,30,31,30,31],MID=[17,47,75,105,135,162,198,228,258,288,318,344];
const HDD=[1174.7,1023.2,841.8,475.4,178.3,26.4,2.5,9.9,98,389.7,736.4,1002.8];
const TM=[27.1,28.8,37.8,49.6,60.2,68.9,73.2,71.3,64,52.6,40.5,32.7];           // mean outdoor, F
const GHI=[1.7,2.5,3.6,4.7,5.6,6.1,6.2,5.5,4.3,3.0,1.9,1.3];                    // kWh/m2 day, horizontal
const FT2=.092903,KB=3412,sum=(a,f)=>a.reduce((s,x,i)=>s+f(x,i),0);
// ---- the glass roof over the court. Laminated double glass, low-e. Shut from November to March, and whenever the house is empty
const ROOF={T:.56,U:.3,dirt:.92,A:622},SHUTM=[10,11,0,1,2];
// heat the covered court loses, Btu/h F: glass, cheeks, end flaps, gate, air at 0.35 changes an hour; and what it trades with the ground at 50 F
const COURT={out:ROOF.A*ROOF.U+78*.35+31*.6+36*.4+.018*9340*.35,gnd:784*.06+378*.03,cap:19000};
// ---- what casts shade: every solid, the ribs, ties and flaps of the glass roof parked or shut, and the oak screens when folded
const occ=[];H.E.forEach(e=>{if(Math.min(e.x1-e.x0,e.y1-e.y0,e.z1-e.z0)<.1||e.m=='dark'||e.g=='int')return;occ.push([e.x0,e.y0,e.z0,e.x1,e.y1,e.z1])});
const leaves=shut=>H.MOV.filter(m=>m.n=='glass').flatMap(m=>{const dx=m.pose(shut?1:0).x,r=[];
 m.P.filter(p=>p.rib).forEach(p=>{const[a,b]=p.poly;for(let k=0;k<8;k++){const z=a[1]+(b[1]-a[1])*(k+.5)/8;r.push([p.lo+dx,a[0]+(b[0]-a[0])*k/8,z,p.hi+dx,a[0]+(b[0]-a[0])*(k+1)/8,z+H.RIB])}});
 m.E.filter(e=>e.m=='bronze'||e.m=='copper').forEach(e=>r.push([e.x0+dx,e.y0,e.z0,e.x1+dx,e.y1,e.z1]));return r});
const STACK=[-1,1].map(s=>[s<0?-11.97:11.13,-2.46,.04,s<0?-11.13:11.97,-.34,7.7]);
const tracer=list=>{const O=new Float64Array(list.flat()),NB=list.length;return(ox,oy,oz,dx,dy,dz)=>{const ix=1/(dx||1e-9),iy=1/(dy||1e-9),iz=1/(dz||1e-9);for(let i=0;i<NB;i++){const k=i*6;
 let t1=(O[k]-ox)*ix,t2=(O[k+3]-ox)*ix;if(t1>t2){const t=t1;t1=t2;t2=t}let tn=t1,tf=t2;
 t1=(O[k+1]-oy)*iy;t2=(O[k+4]-oy)*iy;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>tn)tn=t1;if(t2<tf)tf=t2;if(tn>tf)continue;
 t1=(O[k+2]-oz)*iz;t2=(O[k+5]-oz)*iz;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>tn)tn=t1;if(t2<tf)tf=t2;if(tn>tf||tf<1e-4||tn<1e-4)continue;return true}return false}};
// ---- glass of the heated envelope: [name group, axis, at, a, b, z0, z1, outward normal]
const panes=[];
H.G.forEach(g=>{if(g.bare||g.at==44)return;let n,grp;
 if(g.ax=='y'){if(g.at==0||g.at==-1){n=[0,-1];grp='South range, south glass'}else if(g.at==16){n=[0,1];grp='South range, court glass'}else{n=[0,-1];grp=g.hi?'North range, high windows':'North range, south glass'}}
 else{n=[-1,0];grp='Gallery, court glass'}
 panes.push({grp,ax:g.ax,at:g.at,a:g.a,b:g.b,z0:g.z0,z1:g.z1,n})});
panes.push({grp:'South range, court glass',ax:'y',at:16,a:-3.75,b:-.25,z0:0,z1:H.GH,n:[0,1]});       // front door
panes.push({grp:'North range, south glass',ax:'y',at:40,a:-17,b:-14,z0:0,z1:H.GH,n:[0,-1]});     // bedroom door
panes.forEach(p=>{p.out=p.grp=='South range, south glass';p.area=(p.b-p.a)*(p.z1-p.z0);p.P=[];for(let i=0;i<3;i++)for(let j=0;j<4;j++){const s=p.a+(p.b-p.a)*(i+.5)/3,z=p.z0+(p.z1-p.z0)*(j+.5)/4;p.P.push(p.ax=='y'?[s,p.at+p.n[1]*.18,z]:[p.at+p.n[0]*.18,s,z])}});
const sunDir=(dec,ha)=>{const sa=Math.sin(LAT)*Math.sin(dec)+Math.cos(LAT)*Math.cos(dec)*Math.cos(ha);return[-Math.cos(dec)*Math.sin(ha),Math.cos(LAT)*Math.sin(dec)-Math.sin(LAT)*Math.cos(dec)*Math.cos(ha),sa]};
// cosine weighted directions for diffuse light
const hemi=[];{let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<96;k++){const u1=(k+r())/96,u2=(k*.618034+r()*.02)%1,rr=Math.sqrt(u1),ph=6.2832*u2;hemi.push([rr*Math.cos(ph),rr*Math.sin(ph),Math.sqrt(1-u1)])}}
const SHG={S:.55,W:.35,N:.5},FRAME=.86,DIRT=.95,RHO=.2,UG=.13,SL=3/24.3,NR=[0,-SL/Math.hypot(1,SL),1/Math.hypot(1,SL)];
const iam=c=>Math.max(0,1-.1*(1/Math.max(.05,c)-1));
// oak screens: slats 1.5 in deep and 0.3 in thick, 0.95 in apart, tilted to the December noon sun, in frames that fill 23%
const slats=s=>{if(s[1]>=0)return 0;const d=1.5*Math.abs(s[2]/-s[1]-Math.tan(25.56*D));return .77*Math.max(0,1-(.333+d)/.95)},SKY=.2;
// transmitted sun by pane and month, kWh/day. shut: glass roof over the court. screens: oak screens drawn across the south front
const solve=(shut,screens)=>{const hit=tracer(occ.concat(leaves(shut),screens?[]:STACK));
 const view=panes.map(p=>{const n=[p.n[0],p.n[1],0],t=[-n[1],n[0],0];let sky=0,gnd=0,c=0;
  for(const q of[p.P[1],p.P[6],p.P[10]])for(const h of hemi){const d=[t[0]*h[0]+n[0]*h[2],t[1]*h[0]+n[1]*h[2],h[1]];c++;if(hit(q[0],q[1],q[2],d[0]||1e-6,d[1]||1e-6,d[2]||1e-6))continue;if(d[2]>0)sky++;else gnd++}return[sky/c,gnd/c]});
 return TM.map((_,m)=>{const n=MID[m],dec=23.45*D*Math.sin(2*Math.PI*(284+n)/365),ws=Math.acos(-Math.tan(LAT)*Math.tan(dec));
  const H0=24/Math.PI*1.367*(1+.033*Math.cos(2*Math.PI*n/365))*(Math.cos(LAT)*Math.cos(dec)*Math.sin(ws)+ws*Math.sin(LAT)*Math.sin(dec)),Kt=GHI[m]/H0;
  const fd=ws<81.4*D?1.391-3.56*Kt+4.189*Kt*Kt-2.137*Kt**3:1.311-3.022*Kt+3.427*Kt*Kt-1.821*Kt**3,Hd=GHI[m]*fd;
  const a=.409+.5016*Math.sin(ws-60*D),b=.6609-.4767*Math.sin(ws-60*D),den=Math.sin(ws)-ws*Math.cos(ws),dt=.25;
  const g=panes.map(()=>0),sunh=panes.map(()=>0),lit=panes.map(()=>0),free=panes.map(()=>0);let court=0;
  for(let h=4;h<=20;h+=dt){const w=(h-12)*15*D;if(Math.abs(w)>=ws)continue;const rd=Math.PI/24*(Math.cos(w)-Math.cos(ws))/den,rt=rd*(a+b*Math.cos(w));
   const I=Math.max(0,rt*GHI[m])*dt,Id=Math.max(0,Math.min(I,rd*Hd*dt)),Ib=I-Id,s=sunDir(dec,w);if(s[2]<.035)continue;
   const cr=Math.max(0,s[1]*NR[1]+s[2]*NR[2]),Tb=ROOF.T*iam(cr)*ROOF.dirt,Td=ROOF.T*.86*ROOF.dirt;
   if(shut)court+=(Ib*cr/s[2]*(1-Math.min(.5,(.25+H.RIB*Math.abs(s[0])/Math.max(s[2],.05))/3.1))*Tb+Id*.9*Td)*ROOF.A*FT2;
   panes.forEach((p,i)=>{const ci=s[0]*p.n[0]+s[1]*p.n[1],c=shut&&!p.out,k=SHG[p.n[1]<0?'S':p.n[0]<0?'W':'N']*p.area*FT2*FRAME*DIRT;
    let q=(Id*view[i][0]*(screens&&p.out?SKY:1)+RHO*I*view[i][1]*(screens&&p.out?0:1))*.86*(c?Td:1);
    if(ci>0){let v=0;for(const o of p.P)if(!hit(o[0],o[1],o[2],s[0],s[1],s[2]))v++;v/=p.P.length;const bm=Ib*Math.min(ci/s[2],6)*iam(Math.min(1,ci));
     q+=bm*v*(c?Tb:1)*(screens&&p.out?slats(s):1);sunh[i]+=v*dt;lit[i]+=bm*v;free[i]+=bm}
    g[i]+=q*k})}
  return{g,sunh,lit,free,court,total:sum(g,x=>x),in:sum(g,(x,i)=>panes[i].out?0:x)}})};
const OPEN=solve(0,0),SHUT=solve(1,0),AWAY=solve(1,1);
const YEAR=TM.map((_,m)=>SHUTM.includes(m)?SHUT[m]:OPEN[m]);
const groups=[...new Set(panes.map(p=>p.grp))].map(name=>{const of=f=>sum(panes,(p,i)=>p.grp==name?f(p,i):0),area=of(p=>p.area);
 return{name,area:Math.round(area),dec:+of((p,i)=>OPEN[11].g[i]).toFixed(1),decShut:+of((p,i)=>SHUT[11].g[i]).toFixed(1),jun:+of((p,i)=>OPEN[5].g[i]).toFixed(1),
  shade:+(of((p,i)=>OPEN[11].lit[i]*p.area)/Math.max(1e-9,of((p,i)=>OPEN[11].free[i]*p.area))).toFixed(2),sunDec:+(of((p,i)=>OPEN[11].sunh[i]*p.area)/area).toFixed(1),sunShut:+(of((p,i)=>SHUT[11].sunh[i]*p.area)/area).toFixed(1)}});
// ---- heat loss, Btu/h F
// buried walls: east wall 40 ft at the 9 ft ceiling; east, north and west walls of the north range at 12 ft. The north range holds 432 sq ft x 3 ft more air
const glassA=sum(panes,p=>p.area)/.9,AF=1000,BW=40*9.3+(12+36+12)*12.3,VOL=AF*9.2+432*3;
const UA={glass:glassA*UG,roof:1060*(1/60),earthWalls:BW*(1/32)*.62,openWalls:290*(1/30),floor:AF*(1/28)*.5,air:.018*VOL*(.35*.15+.04)};
UA.bridges=.05*Object.values(UA).reduce((a,b)=>a+b,0);const UAt=Object.values(UA).reduce((a,b)=>a+b,0),UAC=sum(panes,p=>p.out?0:p.area)/.9*UG;
const TSET=68,GI=2.4*AF*FT2/1000*24,CAP=42500,tau=CAP/UAt,aa=1+tau/15;
// mean temperature of the covered court with the rooms at Ti
const courtT=(m,Ti,S)=>(COURT.out*TM[m]+COURT.gnd*50+UAC*Ti+Math.max(0,S[m].court*.88-S[m].in)*KB/24)/(COURT.out+COURT.gnd+UAC);
const rows=TM.map((t,m)=>{const shut=SHUTM.includes(m),back=shut?UAC*(courtT(m,TSET,SHUT)-t):0;
 const loss=Math.max(0,(UAt*(TSET-t)-back)*24*DAYS[m]/KB),g=(YEAR[m].total+GI)*DAYS[m],gam=g/Math.max(loss,1e-6),eta=loss<=0?0:Math.abs(gam-1)<1e-6?aa/(aa+1):(1-gam**aa)/(1-gam**(aa+1)),heat=Math.max(0,loss-eta*g);
 return{loss:Math.round(loss),solar:Math.round(YEAR[m].total*DAYS[m]),internal:Math.round(GI*DAYS[m]),heat:Math.round(heat),used:Math.round(Math.min(loss,eta*g))}});
const tot=k=>sum(rows,r=>r[k]),heat=tot('heat'),SEAS=[0,1,2,3,9,10,11],lossSeason=sum(SEAS,m=>rows[m].loss);
// the same year with the court left open all winter
const heatOpen=Math.round(sum(TM,(t,m)=>{const loss=Math.max(0,UAt*(TSET-t)*24*DAYS[m]/KB),g=(OPEN[m].total+GI)*DAYS[m],gam=g/Math.max(loss,1e-6),eta=loss<=0?0:(1-gam**aa)/(1-gam**(aa+1));return Math.max(0,loss-eta*g)}));
// ---- the house left empty: hour by hour, rooms and court as two stores of heat. Glass roof and screens shut, nobody home, no fire
// bright and dull days come in pairs, with the month's own average; cold: a run of days at a given mean with little sun; hold: a heater that keeps the rooms at this temperature
const empty=({m=0,days=90,cold,hold,snow})=>{let T=68,Tc=50,q0=0,n=0,sT=0,sC=0,lo=99,loC=99;const S=AWAY[m],UX=UAt-UAC;
 for(let d=0;d<days;d++){const c=cold&&d>=cold.at&&d<cold.at+cold.days,b=d%4<2,sun=c?.2:b?1.6:.4,mean=c?cold.T:TM[m]+(b?-3:3);
  for(let h=0;h<24;h+=.25){const To=mean-10*Math.cos((h-3)/12*Math.PI),day=h>=8&&h<16?KB/8*sun:0,k=snow?.05:1;
   Tc+=(Math.max(0,S.court*.88-S.in)*k*day+COURT.out*(To-Tc)+COURT.gnd*(50-Tc)+UAC*(T-Tc))/COURT.cap*.25;
   const q=((S.total-S.in)+S.in*k)*day+UX*(To-T)+UAC*(Tc-T),add=hold!=null?Math.max(0,Math.min(7500,(hold-T)*CAP-q)):0;T+=(q+add)/CAP*.25;
   if(d>=30){q0+=add*.25;n++;sT+=T;sC+=Tc;lo=Math.min(lo,T);loC=Math.min(loC,Tc)}}}
 return{rooms:Math.round(sT/n),low:Math.round(lo),court:Math.round(sC/n),courtLow:Math.round(loC),kwhMonth:Math.round(q0/KB*30.4/(days-30))}};
const COLD={at:60,days:7,T:5},e0=empty({}),e1=empty({cold:COLD}),e2=empty({hold:45}),e3=empty({hold:45,cold:COLD}),e4=empty({snow:1});
const away={courtj:Math.round(courtT(0,TSET,SHUT)),courtd:Math.round(courtT(11,TSET,SHUT)),outj:Math.round(TM[0]),emptyj:e0.rooms,emptycold:e1.low,holdk:Math.round(e2.kwhMonth/10)*10,holdcold:Math.round(e3.kwhMonth/10)*10,emptycourt:e0.courtLow,saved:heatOpen-heat,
 back:+(groups[1].dec+groups[2].dec).toFixed(1),backshut:+(groups[1].decShut+groups[2].decShut).toFixed(1)};
// July, locked up: canvas under the glass stops three quarters of the sun; the copper flaps at both ends of the glass stand open, 9 sq ft clear each, 3 ft apart in height.
// Air rises through them at 0.6 A (2 g h dT/T)^0.5, the two openings in series; the rooms keep their windows shut
const july=canvas=>{let T=74,Tc=75,hi=0,hiC=0;const S=AWAY[6],UX=UAt-UAC,k=canvas?.25:1,Av=9*9/Math.hypot(9,9)*FT2;
 for(let d=0;d<45;d++)for(let h=0;h<24;h+=.05){const To=TM[6]-11*Math.cos((h-3)/12*Math.PI),day=h>=6&&h<18?KB/12*(d%4<2?1.15:.85)*Math.PI/2*Math.sin((h-6)/12*Math.PI):0,dT=Math.max(0,Tc-To)/1.8;
  const air=.6*Av*Math.sqrt(2*9.81*.91*dT/300)*1206*dT*3.412;Tc+=(Math.max(0,S.court*.88-S.in)*k*day+COURT.out*(To-Tc)+COURT.gnd*(62-Tc)+UAC*(T-Tc)-air)/COURT.cap*.05;
  T+=(((S.total-S.in)+S.in*k)*day+UX*(To-T)+UAC*(Tc-T))/CAP*.05;if(d>20){hi=Math.max(hi,T);hiC=Math.max(hiC,Tc)}}
 return[Math.round(hi),Math.round(hiC)]};
const j1=july(1),j0=july(0);away.julrooms=j1[0];away.julcourt=j1[1];
// sun on outdoor places, 21 December
const hitO=tracer(occ.concat(leaves(0),STACK)),spot=(x,y,z)=>{const dec=-23.44*D;let h=0;for(let t=7;t<=17;t+=.1){const s=sunDir(dec,(t-12)*15*D);if(s[2]>.03&&!hitO(x,y,z,s[0],s[1],s[2]))h+=.1}return+h.toFixed(1)};
const solarUsed=sum(SEAS,m=>(rows[m].loss-rows[m].heat)*rows[m].solar/(rows[m].solar+rows[m].internal));
const out={solarShare:Math.round(100*solarUsed/lossSeason),seasonLoss:lossSeason,hdd:Math.round(sum(HDD,x=>x)),ghi:GHI,tm:TM,rows,UA:Object.fromEntries(Object.entries(UA).map(([k,v])=>[k,+v.toFixed(1)])),UAt:+UAt.toFixed(0),glassA:Math.round(glassA),groups,
 heat,heatOpen,heatKbtuFt2:+(heat*3.412/AF).toFixed(1),heatKwhM2:+(heat/(AF*FT2)).toFixed(1),loss:tot('loss'),sunShare:Math.round(100*(1-heat/lossSeason)),peakW:Math.round(UAt*(TSET-7)/3.412),peakBtu:Math.round(UAt*(TSET-7)/100)*100,
 cords:+(heat/(24e6*.78/3412)).toFixed(2),tauH:Math.round(tau),spots:{terrace:spot(0,38,2.5),court:spot(0,34,H.CT+.2),southTerrace:spot(0,-8,.2)},away};
// the figures in the page's text, as it shows them: build.py writes them into the HTML and src/draw.js fills in the captions
const L=v=>typeof v=='number'?v.toLocaleString('en-CA'):v,south=groups.filter(g=>/south glass|high windows/.test(g.name));
out.fig=Object.fromEntries(Object.entries({heat:out.heat,kbtu:out.heatKbtuFt2,share:out.sunShare,solar:out.solarShare,peak:(out.peakW/1000).toFixed(1),btu:out.peakBtu,cords:out.cords,hdd:out.hdd,glass:out.glassA,ua:out.UAt,kwhm2:out.heatKwhM2,
 sglass:sum(south,g=>g.area),sun1:groups[0].sunDec,high:groups.find(g=>/high windows/.test(g.name)).sunDec,ter:out.spots.terrace,heatopen:out.heatOpen,...away}).map(([k,v])=>[k,String(L(v))]));
fs.writeFileSync(__dirname+'/src/energy.js','const ENERGY='+JSON.stringify(out)+';\n');
console.log('heater',heat,'kWh/yr (court open all winter',heatOpen+')','share',out.sunShare,'solar',out.solarShare,'UA',out.UAt,'court glass',UAC.toFixed(0),'court loses',COURT.out.toFixed(0));
console.log('December kWh/day: open',OPEN[11].total.toFixed(1),'shut',SHUT[11].total.toFixed(1),'locked up',AWAY[11].total.toFixed(1),'| January: open',OPEN[0].total.toFixed(1),'shut',SHUT[0].total.toFixed(1),'locked up',AWAY[0].total.toFixed(1),'court',SHUT[0].court.toFixed(0));
groups.forEach(g=>console.log(' ',JSON.stringify(g)));console.log('away',JSON.stringify(away));console.log('July locked up: rooms, court with canvas',j1,'without',j0);console.log('empty Jan',JSON.stringify({e0,e1,e2,e3,e4}));
