// Drawings and figures, drawn from the same model as the 3D view.
{
const H=HOUSE,EN=typeof ENERGY!='undefined'?ENERGY:null,NS='http://www.w3.org/2000/svg',$=i=>document.getElementById(i),S=10;
const el=(p,t,a,txt)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;p.appendChild(e);return e};
const R=(p,x0,x1,y0,y1,c,a)=>el(p,'rect',Object.assign({x:x0*S,y:-y1*S,width:(x1-x0)*S,height:(y1-y0)*S,class:c},a));
const L=(p,x0,y0,x1,y1,c)=>el(p,'line',{x1:x0*S,y1:-y0*S,x2:x1*S,y2:-y1*S,class:c});
const T=(p,x,y,s,c,a)=>el(p,'text',Object.assign({x:x*S,y:-y*S,class:c},a),s);
const GO={Living:4,Dining:5,Kitchen:5,Gallery:6,'Sun gallery':7,Study:7,Bath:7,Utility:7,Bedroom:8,Entry:2,Loggia:3,Court:3,'North terrace':9,'South terrace':1};
const MV=(n,s)=>H.MOV.filter(m=>m.n==n&&(s==null||m.s==s));

// ---------- plan
const plan=(svg,mini)=>{const g=el(svg,'g',{});
 if(!mini){ // contours of the land at 2 ft
  const st=2,x0=-60,x1=60,y0=-28,y1=66,f=(x,y)=>H.T(x,y+(y>-1&&y<-.99?.01:0));let d='';
  for(let lv=-8;lv<=30;lv+=2)for(let x=x0;x<x1;x+=st)for(let y=y0;y<y1;y+=st){if(H.VOID(x+1,y+1)||(y<-1&&y+st>-1&&Math.abs(x)>19))continue;const a=f(x,y)-lv,b=f(x+st,y)-lv,c=f(x+st,y+st)-lv,e=f(x,y+st)-lv,p=[];
   const cr=(u,v,ax,ay,bx,by)=>{if((u<0)!=(v<0)){const t=u/(u-v);p.push([(ax+(bx-ax)*t)*S,-(ay+(by-ay)*t)*S])}};cr(a,b,x,y,x+st,y);cr(b,c,x+st,y,x+st,y+st);cr(c,e,x+st,y+st,x,y+st);cr(e,a,x,y+st,x,y);
   for(let i=0;i+1<p.length;i+=2)d+=`M${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)}L${p[i+1][0].toFixed(1)} ${p[i+1][1].toFixed(1)}`}
  el(g,'path',{d,class:'contour'});
  el(g,'polyline',{points:H.PATH.map(p=>p[0]*S+','+-p[1]*S).join(' '),class:'path'})}
 const E=H.E,fl=E.filter(e=>e.k=='floor'),cls={red:'f-red',redo:'f-red',flag:'f-flag',sand:'f-sand'};
 fl.forEach(e=>R(g,e.x0,e.x1,e.y0,e.y1,cls[e.mt||e.m]||'f-flag'));
 if(!mini){fl.filter(e=>/^red/.test(e.mt||e.m)).forEach(e=>{for(let x=Math.ceil(e.x0/4)*4;x<e.x1;x+=4)if(x>e.x0)L(g,x,e.y0,x,e.y1,'score');for(let y=Math.ceil(e.y0/4)*4;y<e.y1;y+=4)if(y>e.y0)L(g,e.x0,y,e.x1,y,'score')});
  E.filter(e=>e.k=='step').forEach(e=>R(g,e.x0,e.x1,e.y0,e.y1,'step'))}
 if(!mini){E.filter(e=>e.k=='eave').forEach(e=>R(g,e.x0,e.x1,e.y0,e.y1,'over'));
  E.filter(e=>e.k=='low'||e.k=='hearth'||e.k=='sill').forEach(e=>R(g,e.x0,e.x1,e.y0,e.y1,'low'));
  E.filter(e=>e.k=='furn').forEach(e=>R(g,e.x0,e.x1,e.y0,e.y1,'furn'));
  H.Q.filter(q=>q.k=='tree').forEach(q=>{el(g,'circle',{cx:q.x*S,cy:-q.y*S,r:.31*q.h*S,class:'canopy'});el(g,'circle',{cx:q.x*S,cy:-q.y*S,r:3,class:'post'})});
  H.Q.filter(q=>q.k=='vine').forEach(q=>{for(let x=q.x0+1;x<q.x1;x+=1)L(g,x,q.y0,x,q.y1,'over')})}
 if(!mini){ // the glass roof over the court: the joints between its four leaves. Drains
  for(const x of[-12.35,-6.2,0,6.2,12.35])L(g,x,15.3,x,40.7,'pane');for(const y of[15.3,40.7])L(g,-12.35,y,12.35,y,'pane');
  E.filter(e=>e.k=='drain').forEach(e=>R(g,e.x0,e.x1,e.y0,e.y1,'post'))}
 E.filter(e=>e.k=='wall').forEach(e=>R(g,e.x0,e.x1,e.y0,e.y1,'w-stone'));
 if(!mini){ // oak screens folded against the stone ends, the kitchen screen slid aside, the gate standing open
  for(const m of MV('screen')){const p=m.pose(0),e=m.E[0],f=m.E[1],c=Math.cos(p.r),n=Math.sin(p.r),pt=(x,y)=>((p.x+x*c-y*n)*S).toFixed(1)+','+(-(p.y+x*n+y*c)*S).toFixed(1);el(g,'polygon',{points:[pt(e.x0,e.y0),pt(f.x1,e.y0),pt(f.x1,e.y1),pt(e.x0,e.y1)].join(' '),class:'w-oak'})}
  L(g,-11,-.41,11,-.41,'over');for(const m of MV('kitchen')){const d=m.pose(0).x;R(g,12.65+d,17.35+d,-2.2,-2,'w-oak')}
  const p=MV('gate')[0].pose(1);L(g,p.x,p.y,p.x,p.y+3.4,'leaf');el(g,'path',{d:`M${(p.x+3.4)*S} ${-p.y*S}A${3.4*S} ${3.4*S} 0 0 0 ${p.x*S} ${-(p.y+3.4)*S}`,class:'swing'})}
 E.filter(e=>e.k=='tw').forEach(e=>R(g,e.x0,e.x1,e.y0,e.y1,'w-oak'));
 if(!mini)E.filter(e=>e.k=='post').forEach(e=>R(g,e.x0,e.x1,e.y0,e.y1,'post'));
 H.G.filter(q=>!q.tr&&!q.bare&&(q.z0==0||q.at==-1)).forEach(q=>{q.ax=='y'?L(g,q.a,q.at,q.b,q.at,'glass'):L(g,q.at,q.a,q.at,q.b,'glass');
  if(!mini&&q.door){const n=q.door,w=(q.b-q.a)/n;for(let i=0;i<=n;i++){const s=q.a+w*i;q.ax=='y'?L(g,s,q.at-.35,s,q.at+.35,'tick'):L(g,q.at-.35,s,q.at+.35,s,'tick')}}});
 if(!mini)H.LEAF.forEach(l=>{const h=l.hinge,t=l.to,c=l.closed,r=Math.hypot(t[0]-h[0],t[1]-h[1]),z=(c[0]-h[0])*(t[1]-h[1])-(c[1]-h[1])*(t[0]-h[0]);
  L(g,h[0],h[1],t[0],t[1],'leaf');el(g,'path',{d:`M${c[0]*S} ${-c[1]*S}A${r*S} ${r*S} 0 0 ${z>0?0:1} ${t[0]*S} ${-t[1]*S}`,class:'swing'})});
 return g};
const full=$('plan');
if(full){const g=plan(full,0);
 // dimensions, section mark, north, scale
 const dim=(x0,y0,x1,y1,s,off)=>{L(g,x0,y0,x1,y1,'dim');const v=x0==x1;for(const[x,y]of[[x0,y0],[x1,y1]])v?L(g,x-.6,y,x+.6,y,'dim'):L(g,x,y-.6,x,y+.6,'dim');T(g,(x0+x1)/2+(v?off:0),(y0+y1)/2+(v?0:off),s,'dimt',v?{transform:`rotate(-90 ${(x0+x1)/2*S+off*S} ${-(y0+y1)/2*S})`}:{})};
 dim(-20,-19,20,-19,'40 ft',-1.9);dim(-12,58,12,58,'court 24 ft',1);L(g,-23.5,-2,-23.5,54,'dim');L(g,-24.1,-2,-22.9,-2,'dim');L(g,-24.1,54,-22.9,54,'dim');T(g,-24.4,12,'56 ft','dimt',{transform:`rotate(-90 ${-24.4*S} ${-12*S})`});
 L(g,-6,-22,-6,62,'cutline');T(g,-6,-23.6,'A','mark');T(g,-6,63.2,'A','mark');
 const n=el(g,'g',{transform:`translate(${40*S},${-58*S})`});el(n,'circle',{r:20,class:'north'});el(n,'path',{d:'M0 -26L7 8L0 2L-7 8Z',class:'northa'});T(n,0,3.6,'N','mark');
 const sb=el(g,'g',{transform:`translate(${17*S},${21.5*S})`});[0,8,16,24].forEach((v,i)=>{if(i<3)el(sb,'rect',{x:v*S,y:0,width:8*S,height:5,class:i%2?'sb0':'sb1'});T(sb,v,-1.5,v+(v==24?' ft':''),'dimt')});
 H.ROOMS.forEach(r=>{const a=el(g,'g',{class:'rm',tabindex:0,role:'button','aria-label':'Show the '+r.n.toLowerCase()+' in 3D'});T(a,r.x,r.y,r.n.toUpperCase(),'rn',r.v?{transform:`rotate(-90 ${r.x*S} ${-r.y*S})`}:{});if(r.h&&!r.v&&r.a>=80)T(a,r.x,r.y-1.9,r.a+' sq ft','ra');
  const go=()=>window.HOUSE_GO&&window.HOUSE_GO(GO[r.n]);a.addEventListener('click',go);a.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();go()}})});
}
const mm=$('map');if(mm){plan(mm,1);const me=el(mm,'g',{id:'me'});el(me,'path',{d:'M0 -30L16 14L0 6L-16 14Z',class:'me'})}

// ---------- section A-A, looking east
const sec=$('section');
if(sec){const X=-6,g=el(sec,'g',{}),P=(y,z)=>(y*S).toFixed(1)+','+(-z*S).toFixed(1),B=(y0,y1,z0,z1,c)=>el(g,'rect',{x:y0*S,y:-z1*S,width:(y1-y0)*S,height:(z1-z0)*S,class:c});
 const pts=[[-34,-9]];for(let y=-34;y<=-15;y+=1)pts.push([y,H.T(X,y)]);pts.push([-15,-1.5],[0,-1.5],[0,-.7],[20,-.7],[20,-1.27],[21,-1.27],[21,H.CT-.6],[35,H.CT-.6],[35,-1.27],[36,-1.27],[36,-.7],[54,-.7]);for(let y=54;y<=82;y+=1)pts.push([y,H.T(X,y+.01)]);pts.push([82,-9]);
 el(g,'polygon',{points:pts.map(p=>P(p[0],p[1])).join(' '),class:'earth'});
 // beyond the cut: the gallery side of the court, the chimney, the tree
 B(16,40,H.C1,H.T1+.3,'beyond');[16,20,24,28,32,36].forEach(y=>B(y-.2,y+.2,0,H.C1,'beyond'));B(39.8,40.2,0,H.C2,'beyond');
 B(4,10,H.T1,H.CH+.35,'beyond');B(4,10,.6,H.C1,'beyond2');
 H.Q.filter(q=>q.k=='tree').forEach(q=>{el(g,'line',{x1:q.y*S,y1:-q.z*S,x2:q.y*S,y2:-(q.z+q.h*.5)*S,class:'beyondl'});el(g,'circle',{cx:q.y*S,cy:-(q.z+q.h*.73)*S,r:.29*q.h*S,class:'canopy'})});
 const cut={stone:'c-stone',sand:'c-stone',flag:'c-stone',red:'c-red',redo:'c-red',oak:'c-oak',oakw:'c-oak',copper:'c-roof',dark:'c-void',soil:'c-void',cane:'c-furn',linen:'c-furn',wool:'c-furn',white:'c-furn',logs:'c-furn'};
 H.E.filter(e=>e.x0<X&&e.x1>X&&e.k!='kerb').sort((a,b)=>(a.g=='int')-(b.g=='int')).forEach(e=>{const f=e.k=='furn'||e.g=='int'||e.g=='ext'&&(e.m=='cane'||e.m=='oak')?'c-furn':cut[e.m]||'c-stone';
  if(e.k=='roof'){B(e.y0,e.y1,e.z0,e.z1,'c-roof');B(e.y0,e.y1,e.z1-.75,e.z1,'c-soil');for(let y=e.y0+.4;y<e.y1;y+=.8)el(g,'line',{x1:y*S,y1:-e.z1*S,x2:(y+.25*Math.sin(y*7))*S,y2:-(e.z1+1.1+.6*Math.sin(y*3.1))*S,class:'grass'});return}
  B(e.y0,e.y1,(e.k=='step'||e.k=='floor')&&e.z1-e.z0>.8?e.z1-.6:e.z0,e.z1,e.k=='eave'?'c-eave':f)});
 H.G.filter(q=>q.ax=='y'&&q.a<X&&q.b>X&&!q.bare).forEach(q=>el(g,'line',{x1:q.at*S,y1:-q.z0*S,x2:q.at*S,y2:-q.z1*S,class:'glass'}));
 // the glass roof, shut: glass on a 6 in rib, with a wheel rail on the kerb at each end
 {const y0=15.3,y1=40.7,z=y=>H.ZG(y)+H.UPZ;el(g,'polygon',{points:[P(y0,z(y0)),P(y1,z(y1)),P(y1,z(y1)+H.RIB),P(y0,z(y0)+H.RIB)].join(' '),class:'rib'});el(g,'line',{x1:y0*S,y1:-(z(y0)+H.RIB+.1)*S,x2:y1*S,y2:-(z(y1)+H.RIB+.1)*S,class:'glass'});
  H.E.filter(e=>e.k=='rail').forEach(e=>B(e.y0,e.y1,e.z0,e.z1,'post'))}
 // noon sun, 21 December (25.6 degrees) and 21 June (72.4 degrees)
 const w=Math.tan(25.56*Math.PI/180),s=Math.tan(72.44*Math.PI/180),ray=(y1,z1,len,k,c)=>el(g,'line',{x1:(y1-len)*S,y1:-(z1+len*k)*S,x2:y1*S,y2:-z1*S,class:c});
 // December: under the south eave, over the kerb of the south roof, and under the high eave. June: stopped by the south eave and by the vine
 ray(-4+9/w,0,30,w,'sunw');ray(16+(H.T1+.3)/w,0,37,w,'sunw');ray(52,H.C2-14*w,36,w,'sunw');ray(-4+9/s,0,6.2,s,'suns');ray(38+(H.C2-H.H1+.08)/s,H.H1-.08,3.9,s,'suns');
 const lab=(y,z,t,c)=>el(g,'text',{x:y*S,y:-z*S,class:c||'rn'},t);
 lab(7,4.4,'LIVING');lab(28,2.6,'COURT');lab(22.6,15.1,'GLASS ROOF','rn2');lab(46,4.4,'BEDROOM');lab(-8,3.2,'SOUTH TERRACE');[[-.6,13],[47,H.T2+2.1]].forEach(([y,z])=>{lab(y,z+1.15,'MEADOW','rn2');lab(y,z,'ROOF','rn2')});lab(7,H.CH+1.25,'CHIMNEY','rn2');
 lab(-27,24.4,'21 December, noon: sun at 26°','sunt');lab(-11,20,'21 June, noon: 72°','sunt');
 [[0,0,'0'],[60,0,'0'],[60,H.T2,'+14 ft']].forEach(([y,z,t])=>{el(g,'line',{x1:(y?56:-20)*S,y1:-z*S,x2:(y?60:-16)*S,y2:-z*S,class:'dim'});lab(y?60.6:-20.6,z-.35,t,y?'lv':'lv e')});
 lab(-20.6,H.T1-.35,'+11 ft','lv e');el(g,'line',{x1:-20*S,y1:-H.T1*S,x2:-16*S,y2:-H.T1*S,class:'dim'})}

// ---------- heat, month by month
const ch=$('heat');
if(ch&&EN){const W=720,Hh=300,m={l:52,r:12,t:16,b:30},pw=W-m.l-m.r,ph=Hh-m.t-m.b,rows=EN.rows,mx=1800,y=v=>m.t+ph*(1-v/mx),MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const g=el(ch,'g',{});[0,500,1000,1500].forEach(v=>{el(g,'line',{x1:m.l,x2:W-m.r,y1:y(v),y2:y(v),class:'grid'});el(g,'text',{x:m.l-8,y:y(v)+4,class:'tick e'},v.toLocaleString('en-CA'))});
 el(g,'text',{x:m.l-8,y:m.t-4,class:'tick e'},'kWh');
 const tip=$('heattip'),band=pw/12,bw=22,fmt=v=>v.toLocaleString('en-CA')+' kWh';
 rows.forEach((r,i)=>{const cx=m.l+band*(i+.5),used=r.loss-r.heat,gs=r.solar+r.internal,su=gs?used*r.solar/gs:0,iu=used-su,parts=[['c1',iu],['c2',su],['c3',r.heat]].filter(p=>p[1]>.5);let base=0;
  const col=el(g,'g',{class:'col',tabindex:0,role:'img','aria-label':`${MN[i]}: heat lost ${fmt(r.loss)}; sun ${fmt(Math.round(su))}; household ${fmt(Math.round(iu))}; heater ${fmt(r.heat)}`});
  parts.forEach(([c,v],k)=>{const y1=y(base),y0=y(base+v)+(k<parts.length-1?2:0),top=k==parts.length-1,hh=Math.max(0,y1-y0),rr=top?Math.min(4,hh):0;
   el(col,'path',{d:`M${cx-bw/2} ${y1}V${y0+rr}Q${cx-bw/2} ${y0} ${cx-bw/2+rr} ${y0}H${cx+bw/2-rr}Q${cx+bw/2} ${y0} ${cx+bw/2} ${y0+rr}V${y1}Z`,class:c});base+=v});
  el(g,'text',{x:cx,y:Hh-10,class:'tick m'},MN[i].slice(0,3));
  const hit=el(col,'rect',{x:cx-band/2,y:m.t,width:band,height:ph,class:'hit'});
  const show=()=>{tip.textContent='';const h=document.createElement('b');h.textContent=MN[i];tip.appendChild(h);[['c3','Masonry heater',r.heat],['c2','Sun through the glass',Math.round(su)],['c1','People and appliances',Math.round(iu)],['','Heat lost',r.loss]].forEach(([c,n,v])=>{const d=document.createElement('div');const k=document.createElement('i');if(c)k.className=c;d.appendChild(k);const sv=document.createElement('strong');sv.textContent=fmt(v);d.appendChild(sv);d.appendChild(document.createTextNode(' '+n));tip.appendChild(d)});
   const bx=ch.getBoundingClientRect(),px=bx.width*(cx/W);tip.style.left=Math.max(8,Math.min(bx.width-190,px-90))+'px';tip.style.top=Math.max(0,bx.height*(y(r.loss)/Hh)-118)+'px';tip.hidden=false;col.classList.add('on')};
  const hide=()=>{tip.hidden=true;col.classList.remove('on')};col.addEventListener('pointerenter',show);col.addEventListener('pointerleave',hide);col.addEventListener('focus',show);col.addEventListener('blur',hide)});
 // table view
 const tb=$('heattable');if(tb){const tr=(cells,h)=>{const r=document.createElement('tr');cells.forEach((c,i)=>{const d=document.createElement(h||!i?'th':'td');d.textContent=c;r.appendChild(d)});tb.appendChild(r)};tr(['Month','Heat lost','Sun','Household','Heater'],1);
  rows.forEach((r,i)=>{const used=r.loss-r.heat,gs=r.solar+r.internal,su=gs?Math.round(used*r.solar/gs):0;tr([MN[i],r.loss,su,used-su,r.heat].map((v,k)=>k?v.toLocaleString('en-CA'):v))})}}
// figures in the text
window.HOUSE_FIG=box=>{if(EN)box.querySelectorAll('[data-f]').forEach(e=>{const k=e.dataset.f,v={heat:EN.heat.toLocaleString('en-CA'),kbtu:EN.heatKbtuFt2,share:EN.sunShare,solar:EN.solarShare,peak:(EN.peakW/1000).toFixed(1),btu:EN.peakBtu.toLocaleString('en-CA'),cords:EN.cords,hdd:EN.hdd.toLocaleString('en-CA'),glass:EN.glassA,ua:EN.UAt,kwhm2:EN.heatKwhM2,
 sglass:EN.groups.filter(g=>/south glass|high windows/.test(g.name)).reduce((s,g)=>s+g.area,0),sun1:EN.groups[0].sunDec,high:EN.groups.find(g=>/high windows/.test(g.name)).sunDec,ter:EN.spots.terrace,heatopen:EN.heatOpen,...EN.away}[k];if(v!=null)e.textContent=typeof v=='number'?v.toLocaleString('en-CA'):v})};window.HOUSE_FIG(document);
document.querySelectorAll('.draw.scroll').forEach(d=>{d.scrollLeft=(d.scrollWidth-d.clientWidth)/2});
const gt=$('glasstable');if(gt&&EN){EN.groups.forEach(q=>{const r=document.createElement('tr');[q.name,q.area+' sq ft',q.sunDec+' h',q.dec+' kWh',q.decShut+' kWh'].forEach((c,i)=>{const d=document.createElement(i?'td':'th');d.textContent=c;r.appendChild(d)});gt.appendChild(r)})}
}
