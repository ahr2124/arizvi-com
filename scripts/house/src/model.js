// Aangan House. One geometry model drives the 3D view, the drawings and the figures.
// Feet. x east, y north, z up. Plan module 4 ft. Origin: south glass line, centre, floor. Every room is on one level.
const HOUSE=(()=>{
// CT, CO: court floor and the step round it. C1, T1, H1: ceiling, roof and beam soffit of the south range and the two links.
// C2, T2, H2: the same for the north range, 3 ft higher, so a band of high windows takes the winter sun over the south roof
const CT=-4/3,CO=CT/2,C1=9,C2=12,T1=11,T2=14,H1=8,H2=11,GH=7.67,GH2=10.67,CH=T1+7.5;
const E=[],G=[],P=[],C=[],Q=[],LEAF=[],LAMPS=[],RAIL=[],S4=[],MOV=[];
const b=(x0,x1,y0,y1,z0,z1,m,g,o)=>{const e=Object.assign({x0,x1,y0,y1,z0,z1,m,g:g||'shell'},o);E.push(e);return e};
const S='stone',O='oak';
const wall=(x0,x1,y0,y1,z0,z1,g,k)=>b(x0,x1,y0,y1,z0,z1,S,g||'shell',{k:k||'wall'});

// ---- sandstone walls, 2 ft
// the buried walls are lime plastered on the room side
const pw=(x0,x1,y0,y1,z0,z1,f)=>b(x0,x1,y0,y1,z0,z1,S,'shell',{k:'wall',f});
wall(-20,-18,-2,40,-2,C1);pw(-20,-18,40,54,-2,C2,{x1:'plaster'});
wall(18,20,-2,0,-2,C1);pw(18,20,0,40,-2,C1,{x0:'plaster'});pw(18,20,40,54,-2,C2,{x0:'plaster'});
pw(-18,18,52,54,-2,C2,{y0:'plaster'});
wall(-14,-12,-2,16,-2,C1);
wall(-12,-8,14,16,-2,C1);wall(0,4,14,16,-2,C1);
wall(12,18,-2,0,-2,3.5,0,'sill');wall(12,18,-2,0,6.5,C1,0,'head');wall(12,12.75,-2,0,3.5,6.5);wall(17.25,18,-2,0,3.5,6.5);
[11.25,8,4.75,1.5].forEach((t,i)=>{wall(20+8*i,28+8*i,-2,0,-5,t,'ext');wall(-28-8*i,-20-8*i,-2,0,-5,t,'ext')});
// hearth and chimney
b(.5,3.5,4,10,0,.6,S,'int',{k:'wall'});b(-.7,.5,4.6,9.4,0,.6,S,'int',{k:'hearth'});
b(.5,1.7,4,5.5,.6,3.2,S,'int');b(.5,1.7,8.5,10,.6,3.2,S,'int');b(1.7,3.5,4,10,.6,3.2,S,'int');
b(.5,3.5,4,10,3.2,CH,S,'shell');b(.3,3.7,3.8,10.2,CH,CH+.35,S,'shell');
b(.52,1.7,5.5,8.5,.6,.62,'dark','int',{nc:1});b(1.66,1.7,5.5,8.5,.6,3.2,'dark','int',{nc:1});b(1,3,5.5,8.5,CH+.35,CH+.37,'dark','shell',{nc:1});
[[.75,6.1],[1.0,7.0],[.8,7.8]].forEach(([x,y])=>b(x,x+.75,y-.2,y+.2,.62,.98,'dark','int',{nc:1}));
Q.push({k:'fire',x:1.15,y:7,z:.95});
b(.6,3.4,3.15,4,0,2.3,'logs','int',{k:'furn'});

// ---- floors, terraces, court
b(-12,18,0,16,-.7,0,'red','shell',{k:'floor'});b(-12,12,16,20,-.7,0,'redo','shell',{k:'floor'});
b(-18,-12,16,40,-.7,0,'redo','shell',{k:'floor'});b(12,18,16,40,-.7,0,'red','shell',{k:'floor'});
b(-12,12,36,40,-.7,0,'redo','shell',{k:'floor'});b(-18,18,40,52,-.7,0,'red','shell',{k:'floor'});
b(-18,-14,-2,16,-1.5,0,'flag','shell',{k:'floor'});
b(-20,20,-14,-2,-1.5,0,'flag','ext',{k:'floor'});b(-12,12,-2,0,-1.5,0,'flag','ext',{k:'floor'});
b(-20,21,-15,-14,-6,1.33,S,'ext',{k:'low'});b(20,21,-14,-2,-6,1.33,S,'ext',{k:'low'});b(-21,-20,-15,-9,-6,1.33,S,'ext',{k:'low'});
b(-21.2,-20,-9,-2,-4,-.42,'flag','ext',{k:'step'});b(-22.4,-21.2,-9,-2,-4,-.84,'flag','ext',{k:'step'});
// the sunk court: a flagged floor 16 in below the rooms, with one stone step all round it. A sliding glass roof covers it
b(-12,12,20,21,-3.4,CO,'sand','court',{k:'step'});b(-12,12,35,36,-3.4,CO,'sand','court',{k:'step'});
b(-12,-11,21,35,-3.4,CO,'sand','court',{k:'step'});b(11,12,21,35,-3.4,CO,'sand','court',{k:'step'});
b(-11,11,21,35,-3.4,CT,'flag','court',{k:'floor'});
// stone pads on the step, under the post bases that stand on the edge of a slab, each 1 in bigger than the base on its open sides
[[-4.375,-3.625,20,20.375],[3.625,4.375,20,20.375],[-12,-11.625,20,20.375],[-12,-11.625,27.625,28.375],[-12,-11.625,35.625,36],[11.667,12,20,20.333],[11.667,12,35.667,36],[-4.29,-3.71,35.71,36],[3.71,4.29,35.71,36]].forEach(([x0,x1,y0,y1])=>b(x0,x1,y0,y1,CO,0,'sand','court'));
[24,28,32].forEach(y=>b(11.667,12,y-.333,y+.333,CO,0,'sand','court'));
// the court tree, planted in the floor
b(4.5,7.5,27.5,30.5,CT,CT+.03,'soil','court',{nc:1});Q.push({k:'tree',x:6,y:29,z:CT,h:11.5});
// two floor drains in opposite corners and an overflow in the edge of the loggia slab, 7 in below the room floors
[[-10.5,21.5],[9.5,33.5]].forEach(([x,y])=>b(x,x+1,y,y+1,CT,CT+.02,'bronze','court',{nc:1,k:'drain'}));b(-12,-11.97,30,31.5,-.6,-.3,'bronze','court',{nc:1,k:'drain'});
wall(12,12.5,16,40,-3.4,-.7,'court','base');

// ---- oak posts, plates
const post=(x,y,z0,z1,w=.5,g='shell')=>b(x-w/2,x+w/2,y-w/2,y+w/2,z0,z1,O,g,{k:'post'});
const plate=(x0,x1,y0,y1,z0,z1)=>b(x0,x1,y0,y1,z0,z1,O,'shell',{k:'plate',uvr:1});
for(let x=-12;x<=12;x+=4){post(x,0,0,GH);post(x,40,0,GH2)}
plate(-12,12,-.25,.25,GH,H1);plate(-12,12,39.75,40.25,GH,H1);plate(-12,12,39.75,40.25,GH2,H2);
[-8,-4,0,4,8,12].forEach(x=>post(x,16,0,GH));plate(-8,0,15.75,16.25,GH,H1);plate(4,12,15.75,16.25,GH,H1);
[-12,-4,4].forEach(x=>post(x,20,0,H1,.58));[28,36].forEach(y=>post(-12,y,0,H1,.58));
[20,24,28,32,36].forEach(y=>post(12,y,0,GH));plate(11.75,12.25,16,40,GH,H1);
[-4,4].forEach(x=>post(x,36,0,H1-.5,.42));

// ---- roof timber: beams at 4 ft, edge beams on the court posts, tapered eave ends
const beam=(x0,x1,y0,y1,z)=>b(x0,x1,y0,y1,z,z+1,O,'roof',{k:'beam',uvr:1});
// the beams over the rooms are 16 in deep between the plates, with a sloped haunch at each end; no beam over the entry slot
[-8,-4,0,4,8,12,16].forEach(x=>{beam(x-.333,x+.333,0,x>8?40:20,H1);P.push({ax:'x',lo:x-.333,hi:x+.333,poly:[[.25,H1],[.917,C1-4/3],[15.083,C1-4/3],[15.75,H1]],m:O,g:'roof',uvr:1})});beam(-16.25,-15.75,16,40,H1);
[-8,-4,0,4,8,12,16].forEach(x=>P.push({ax:'x',lo:x-.333,hi:x+.333,poly:[[-4,H1+.62],[0,H1],[0,C1],[-4,C1]],m:O,g:'roof',uvr:1}));
// eave brackets built into the wall ends
[-19,-13,19].forEach(x=>P.push({ax:'x',lo:x-.25,hi:x+.25,poly:[[-4,H1+.62],[-2,H1],[0,H1],[0,C1],[-4,C1]],m:O,g:'roof',uvr:1}));
beam(-18,18,19.75,20.25,H1);beam(12.33,18,15.75,16.25,H1);beam(-12.25,-11.75,16,40,H1);
[28,40].forEach(y=>{beam(-18,-12.25,y-.25,y+.25,H1);beam(12.33,18,y-.25,y+.25,H1)});
// the north range, 3 ft higher: beams from the glass to a ledger on the back wall, tapered tips under the eave
[-16,-12,-8,-4,0,4,8,12,16].forEach(x=>{beam(x-.25,x+.25,40,52,H2);if(Math.abs(x)<11)P.push({ax:'x',lo:x-.25,hi:x+.25,poly:[[38,H2+.62],[40,H2],[40,C2],[38,C2]],m:O,g:'roof',uvr:1})});
beam(-18,-12.25,39.75,40.25,H2);beam(12.25,18,39.75,40.25,H2);b(-17.9,17.9,51.5,52,H2,C2,O,'roof',{k:'beam',uvr:1});
b(12.25,18,39.83,40.17,C1,H2,'oakw','roof',{k:'head'});
// vine frame over the north terrace: a rail on two slender posts, tied back to the plate of the glass wall, wires between
b(-12,12,35.83,36.17,H1-.5,H1,O,'roof',{k:'beam',uvr:1});[-4,4].forEach(x=>b(x-.17,x+.17,36.17,39.75,H1-.5,H1,O,'roof',{k:'beam',uvr:1}));
Q.push({k:'vine',x0:-12,x1:12,y0:36,y1:39.75,z:H1-.08});
// outriggers under the court eaves of the links
for(const s of[-1,1])[24,28,32].forEach(y=>P.push({ax:'y',lo:y-.25,hi:y+.25,poly:[[s*12,H1],[s*10,H1+.62],[s*10,C1],[s*12,C1]],m:O,g:'roof',uvr:1}));

// ---- roofs: thick meadow slabs over the rooms, thin copper-edged eaves beyond
const slab=(x0,x1,y0,y1,c,t,low)=>{b(x0,x1,y0,y1,c,t,'copper','roof',{k:'roof',mb:'boards',mt:'soil'});Q.push({k:'meadow',x0,x1,y0,y1,z:t+.03,low})};
slab(-20,20,0,16,C1,T1);slab(-20,-12,16,40,C1,T1,1);slab(12,20,16,40,C1,T1,1);slab(-20,20,40,54,C2,T2);
const eave=(x0,x1,y0,y1,c)=>b(x0,x1,y0,y1,c,c+.24,'copper','roof',{k:'eave',mb:'boards'});
eave(-20.5,20.5,-4,0,C1);eave(-12,12,16,20.3,C1);eave(-12,-10,20.3,35.7,C1);eave(10,12,20.3,35.7,C1);eave(-12,12,38,40,C2);
const kerb=(x0,x1,y0,y1,t)=>b(x0,x1,y0,y1,t-.2,t+.3,'copper','roof',{k:'kerb'});
kerb(-20,20,0,.3,T1);kerb(-12.3,-12,16,40,T1);kerb(12,12.3,16,40,T1);
kerb(-19,19,15.25,16,T1);kerb(-20,20,40,40.75,T2);kerb(-20,-19.7,40.75,48,T2);kerb(19.7,20,40.75,48,T2);
// copper upstand where the link roofs meet the higher roof
for(const s of[-1,1])b(s<0?-20:12,s<0?-12:20,39.8,40,T1-.2,C2,'copper','roof',{k:'kerb'});
// bronze guards, 42 in, along every roof edge and wall top with a drop below it
const rl=(a,c,g,h)=>RAIL.push({a,b:c,g:g||'roof',h});
rl([-20,.15,T1+.3],[20,.15,T1+.3]);
// one ring round the glass roof and the two link roofs it parks over
rl([-19.85,14.5,T1],[19.85,14.5,T1]);for(const s of[-1,1])rl([s*19.85,14.5,T1],[s*19.85,39.78,T1]);rl([-19.85,41.1,T2],[19.85,41.1,T2]);
// returns: at the front they join the roof guard to the wing wall guards; at the back they start at the step between the roofs, which closes the ring, and follow the roof ends until the bank is level with the roof
for(const s of[-1,1]){rl([s*20,-1,T1+.3],[s*20,.15,T1+.3]);rl([s*19.85,40.1,T2],[s*19.85,46.1,T2]);
 [11.25,8,4.75].forEach((t,i)=>rl([s*(20+8*i),-1,t],[s*(28+8*i),-1,t],'ext'))}
// stone margin round the chimney
b(-2.5,6.5,1,13,T1+.02,T1+.1,'flag','roof',{nc:1});
// ---- glass roof over the court: four leaves on level rails, sloping 3 ft from the north roof down to the south roof
// ZG: underside of the lower leaves. The outer leaf on each side is the lower one; the inner leaf runs UPZ above it. Both park over the link roof
const SG=3/24.3,ZG=y=>T1+.6+(y-15.85)*SG,UPZ=.68,LW=6.25,RIB=.5;
[[15.85,T1],[15.45,T1],[40.15,T2],[40.55,T2]].forEach(([y,t])=>b(-18.8,18.8,y-.083,y+.083,t+.3,t+.5,'bronze','roof',{k:'rail'}));
// glazed cheeks close the wedge between each link roof and the underside of the glass
for(const s of[-1,1]){const q=(y0,z0,y1,z1,y2,z2,y3,z3,w)=>P.push({ax:'x',lo:s*12.15-w,hi:s*12.15+w,poly:[[y0,z0],[y1,z1],[y2,z2],[y3,z3]],m:'bronze',g:'roof'});
 const zt=y=>ZG(y)-.04;q(16,zt(16)-.14,39.8,zt(39.8)-.14,39.8,zt(39.8),16,zt(16),.06);q(16,T1+.3,39.8,T1+.3,39.8,T1+.38,16,T1+.38,.06);
 [22,28,34,39.72].forEach(y=>q(y-.06,T1+.38,y+.06,T1+.38,y+.06,zt(y+.06)-.14,y-.06,zt(y-.06)-.14,.06));
 S4.push({p:[[s*12.15,16,T1+.38],[s*12.15,39.8,T1+.38],[s*12.15,39.8,zt(39.8)-.1],[s*12.15,16,zt(16)-.1]],m:'glass',g:'roof'})}
// the leaves, drawn shut. d: how far each one slides to open
for(const s of[-1,1])for(const up of[0,1]){const m={n:'glass',s,up,g:'roof',ao:.9,E:[],P:[],S4:[],C:[],d:up?12.4:6.32},u=up*UPZ,x0=up?.02:6.1,X=v=>s*(x0+v),y0=up?15.3:15.6,y1=up?40.7:40.4;
 const R=(a,c,ya,yb,za,zb,mt,o)=>m.E.push(Object.assign({x0:Math.min(X(a),X(c)),x1:Math.max(X(a),X(c)),y0:ya,y1:yb,z0:za,z1:zb,m:mt||'bronze',g:'roof'},o));
 [0,3,LW-.25].forEach(v=>m.P.push({ax:'x',lo:Math.min(X(v),X(v+.25)),hi:Math.max(X(v),X(v+.25)),poly:[[y0,ZG(y0)+u],[y1,ZG(y1)+u],[y1,ZG(y1)+u+RIB],[y0,ZG(y0)+u+RIB]],m:'bronze',g:'roof',rib:1}));
 [[15.95,16.13],[39.87,40.05]].forEach(([a,c])=>R(.25,LW-.25,a,c,ZG(a)+u-(up?0:.05),ZG(a)+u+.33));
 // wheels: the lower leaf on the near rails, the upper leaf on legs to the far rails
 [[up?15.45:15.85,T1],[up?40.55:40.15,T2]].forEach(([y,t])=>[.7,LW-.95].forEach(v=>{R(v,v+.24,y-.05,y+.05,t+.5,t+.74,'dark');if(up)R(v+.02,v+.22,y-.05,y+.05,t+.74,ZG(y)+u+.1)}));
 // hinged copper flaps under both ends, opened for summer air
 R(0,LW,up?15.28:15.62,up?15.32:15.66,T1+.32,ZG(up?15.3:15.64)+u+.02,'copper');R(0,LW,up?40.68:40.34,up?40.72:40.38,T2+.32,ZG(up?40.7:40.36)+u+.02,'copper');
 // canvas blinds, rolled up between the ribs at the high end
 [[.3,2.95],[3.3,5.95]].forEach(([a,c])=>R(a,c,39.4,39.65,ZG(39.5)+u+.1,ZG(39.5)+u+.35,'linen',{nc:1}));
 m.S4.push({p:[[X(0),y0,ZG(y0)+u+RIB+.06],[X(LW),y0,ZG(y0)+u+RIB+.06],[X(LW),y1,ZG(y1)+u+RIB+.06],[X(0),y1,ZG(y1)+u+RIB+.06]],m:'glass',g:'roof'});
 [[y0,y0+.12],[y1-.12,y1]].forEach(([a,c])=>m.P.push({ax:'x',lo:Math.min(X(0),X(LW)),hi:Math.max(X(0),X(LW)),poly:[[a,ZG(a)+u+RIB],[c,ZG(c)+u+RIB],[c,ZG(c)+u+RIB+.09],[a,ZG(a)+u+RIB+.09]],m:'bronze',g:'roof'}));
 m.pose=k=>({x:s*m.d*(1-k),y:0,r:0});MOV.push(m)}

// ---- oak screens on the south front: six leaves a side on a top track, folded flat against the stone ends
// the slats tilt up to the south at the angle of the December noon sun, so it passes between them and a level view does not
const SL=1.985,ST=.125,SX=11.97,SY=-.47,SH=7.7,tilt=ST*Math.tan(25.56*Math.PI/180),slat=(m,a,c,y0,y1,z0,z1)=>{for(let z=z0+.03;z<z1-.09;z+=.0792)m.P.push({ax:'x',lo:a,hi:c,poly:[[y0,z+tilt],[y1,z],[y1,z+.0277],[y0,z+tilt+.0277]],m:O,g:'ext'})};
b(-12,12,-.56,-.26,7.78,8,'bronze','shell',{k:'track'});b(-12,12,-.56,-.3,0,.012,'bronze','ext',{nc:1});
for(const s of[-1,1])for(let j=0;j<6;j++){const m={n:'screen',s,j,g:'ext',ao:.45,E:[],P:[],S4:[],C:[]},odd=j%2,x0=s<0?0:-SL,x1=s<0?SL:0,y0=odd?-ST:0,y1=odd?0:ST,B=(a,c,z0,z1,mt)=>m.E.push({x0:a,x1:c,y0,y1,z0,z1,m:mt||O,g:'ext'});
 B(x0+.01,x0+.16,.04,SH);B(x1-.16,x1-.01,.04,SH);B(x0+.16,x1-.16,.04,.3);B(x0+.16,x1-.16,SH-.25,SH);B(x0+.16,x1-.16,3.75,3.95);slat(m,x0+.16,x1-.16,y0,y1,.3,3.75);slat(m,x0+.16,x1-.16,y0,y1,3.95,SH-.25);
 if(j==5)m.E.push({x0:s<0?x1-.14:x0+.02,x1:s<0?x1-.02:x0+.14,y0:y0-.03,y1:y1+.03,z0:3.2,z1:3.9,m:'bronze',g:'ext'});
 m.pose=k=>{const t=(1-k)*Math.PI/2*.995,c=Math.cos(t),n=Math.sin(t),q=Math.floor(j/2)*(2*SL*c+2*ST*n)+(odd?SL*c+ST*n:0);return{x:s*(SX-q),y:SY+(odd?-SL*n+ST*c:0),r:s*(odd?-t:t)}};MOV.push(m)}
// one sliding screen of the same slats for the kitchen window, on a track along the stone
b(12.5,22.2,-2.17,-2,6.66,6.82,'bronze','ext',{k:'track'});
{const m={n:'kitchen',s:1,g:'ext',ao:.6,E:[],P:[],S4:[],C:[]},B=(a,c,z0,z1)=>m.E.push({x0:a,x1:c,y0:-2.155,y1:-2.03,z0,z1,m:O,g:'ext'});B(12.65,12.8,3.38,6.64);B(17.2,17.35,3.38,6.64);B(12.8,17.2,3.38,3.58);B(12.8,17.2,6.44,6.64);B(14.92,15.08,3.58,6.44);slat(m,12.8,14.92,-2.155,-2.03,3.58,6.44);slat(m,15.08,17.2,-2.155,-2.03,3.58,6.44);m.pose=k=>({x:4.75*(1-k),y:0,r:0});MOV.push(m)}

// ---- the gate: an oak door across the entry slot, with a slatted vent over it. It is the one lock for the court and every room round it
b(-18,-17.72,.85,1.15,0,C1,O,'shell',{k:'post'});b(-14.28,-14,.85,1.15,0,C1,O,'shell',{k:'post'});b(-17.72,-14.28,.85,1.15,7.67,7.95,O,'shell',{k:'head'});
for(let z=8.02;z<8.95;z+=.12)P.push({ax:'x',lo:-17.72,hi:-14.28,poly:[[.9,z],[1.1,z+.09],[1.1,z+.12],[.9,z+.03]],m:O,g:'shell'});
{const m={n:'gate',s:-1,g:'shell',ao:.3,E:[],P:[],S4:[],C:[]};m.E.push({x0:.01,x1:3.41,y0:-.125,y1:0,z0:.04,z1:7.64,m:'oakw',g:'shell'},{x0:3.1,x1:3.17,y0:-.25,y1:.125,z0:3,z1:4.4,m:'bronze',g:'shell'});m.pose=k=>({x:-17.71,y:1.06,r:(1-k)*Math.PI/2});MOV.push(m)}
// parcel box in the stone outside the gate; the away cabinet inside it: water main, drain-down, heat and power on one switch
b(-18,-17.97,-1.6,-.3,2.3,3.9,'bronze','shell',{nc:1});b(-17.97,-17.95,-1.35,-.55,3.45,3.55,'dark','shell',{nc:1});
b(-18,-17.6,5.6,7.6,3.3,6,O,'shell',{k:'furn'});b(-17.6,-17.58,6.55,6.65,4.3,4.9,'bronze','shell',{nc:1});
// copper gutter behind the low rail, a leader down the court side of the roof and a channel across the eave to the spout
b(-12.5,12.5,14.9,15.25,T1,T1+.18,'copper','roof',{nc:1});b(8.85,9.15,16,16.22,C1+.24,T1,'copper','roof');b(8.85,9.15,16.22,20.2,C1+.24,C1+.34,'copper','roof',{nc:1});
// rain spout and chain to a stone basin on the court step
b(8.8,9.2,20.2,20.65,C1-.02,C1+.2,'copper','roof',{nc:1});C.push({x:9,y:20.5,r:.025,z0:CO+.58,z1:C1,m:'copper',g:'roof'});
for(let z=CO+.75;z<C1-.2;z+=.42)C.push({x:9,y:20.5,r:.06,z0:z,z1:z+.15,m:'copper',g:'roof',n:6});
b(8.5,9.5,20.08,20.92,CO,CO+.58,'sand','court');b(8.66,9.34,20.24,20.76,CO+.58,CO+.6,'dark','court',{nc:1});

// ---- glass in oak frames
const gl=(ax,at,a,c,z0,z1,g,o)=>G.push(Object.assign({ax,at,a,b:c,z0,z1,g:g||'shell'},o));
for(let i=0;i<6;i++){const a=-12+4*i;gl('y',0,a+.25,a+3.75,0,GH,'shell',{door:(i==1||i==4)?2:0});gl('y',0,a+.25,a+3.75,H1,C1,'roof',{tr:1});
 gl('y',40,a+.25,a+3.75,0,GH,'shell',{door:i==3?2:0});gl('y',40,a+.25,a+3.75,H1,GH2,'shell',{hi:1});gl('y',40,a+.25,a+3.75,H2,C2,'roof',{tr:1,hi:1})}
[-8,4,8].forEach(a=>gl('y',16,a+.25,a+3.75,0,GH));[-8,-4,4,8].forEach(a=>gl('y',16,a+.25,a+3.75,H1,C1,'roof',{tr:1}));
LEAF.push({ax:'x',at:-.1,a:12.55,b:15.85,z0:0,z1:GH-.08,g:'shell',hinge:[0,16],to:[0,12.5],closed:[-3.5,16]});
[16,20,24,28,32,36].forEach((y,i)=>{gl('x',12,y+.25,y+3.75,0,GH,'shell',{door:i==0||i==5?1:0});gl('x',12,y+.25,y+3.75,H1,C1,'roof',{tr:1})});
gl('y',-1,12.75,17.25,3.5,6.5);
gl('y',44,-3.83,5.83,H1,C2,'roof',{tr:1});gl('y',49,-3.83,1.83,0,7,'int',{bare:1});

// ---- oak partitions in the north range; the bath and utility front stops at 8 ft with glass above, so the high sun reaches the back wall
const tw=(x0,x1,y0,y1,z0,z1,k)=>b(x0,x1,y0,y1,z0,z1,'oakw','shell',{k:k||'tw'});
tw(-18,-17,39.83,40.17,0,C2);tw(-14,-12.25,39.83,40.17,0,C2);tw(-17,-14,39.83,40.17,GH,C2,'head');
LEAF.push({ax:'x',at:-16.9,a:40.25,b:43.2,z0:0,z1:GH-.08,g:'shell',hinge:[-17,40],to:[-17,43.2],closed:[-14,40]});
tw(-4.17,-3.83,43.6,52,0,C2);tw(-4.17,-3.83,40.25,43.6,GH,C2,'head');b(-4.5,-4.25,43.7,46.9,0,GH-.1,'oakw','int',{k:'slide'});
tw(-3.83,6.17,43.83,44.17,0,H1);tw(1.83,2.17,44.17,52,0,C2);tw(5.83,6.17,44.17,52,0,C2);

// ---- furniture and fittings (functional pieces only)
const F=(x0,x1,y0,y1,z0,z1,m,o)=>b(x0,x1,y0,y1,z0,z1,m,'int',o);
const fk={k:'furn'};
const seat=(cx,cy,d,z,w,dp,sh,bh)=>{ // oak and cane chair facing d
 const R=(u0,u1,v0,v1,z0,z1,m,o)=>{let x0,x1,y0,y1;if(d=='n'){x0=cx+u0;x1=cx+u1;y0=cy+v0;y1=cy+v1}else if(d=='s'){x0=cx-u1;x1=cx-u0;y0=cy-v1;y1=cy-v0}else if(d=='e'){x0=cx+v0;x1=cx+v1;y0=cy-u1;y1=cy-u0}else{x0=cx-v1;x1=cx-v0;y0=cy+u0;y1=cy+u1}F(x0,x1,y0,y1,z+z0,z+z1,m,o)};
 R(-w/2,w/2,-dp/2,dp/2,sh-.12,sh,'cane',fk);R(-w/2,w/2,-dp/2,-dp/2+.12,sh,bh,'cane');
 for(const a of[-1,1]){R(a*w/2-.06,a*w/2+.06,-dp/2,-dp/2+.12,0,bh,O);R(a*w/2-.06,a*w/2+.06,dp/2-.12,dp/2,0,sh+(bh>2.6?.75:0),O);if(bh>2.6)R(a*w/2-.07,a*w/2+.07,-dp/2,dp/2,sh+.7,sh+.8,O)}};
// living
F(-12,-9.4,2,12,0,1.2,O,fk);F(-11.95,-9.45,2.05,11.95,1.2,1.6,'linen');F(-12,-11.35,2.05,11.95,1.6,2.9,'linen');
F(-12,-11.1,1,13,4.7,4.85,O);F(-11.95,-11.25,1.4,7.4,4.85,5.6,O,{f:{x1:'books'}});
F(-8,-5.4,5.6,8.4,1.05,1.2,O,fk);[[-7.9,5.7],[-5.55,5.7],[-7.9,8.25],[-5.55,8.25]].forEach(([x,y])=>F(x,x+.12,y,y+.12,0,1.05,O));
seat(-6.2,3.4,'n',0,2.2,2.3,1.15,2.75);seat(-6.2,10.6,'s',0,2.2,2.3,1.15,2.75);
Q.push({k:'rug',x0:-9.1,x1:-2.6,y0:2.2,y1:11.8,z:.02});
C.push({x:-9.9,y:1.1,r:.04,z0:0,z1:5.1,m:'dark',g:'int'});C.push({x:-9.9,y:1.1,r:.5,z0:5.1,z1:6,m:'lamp',g:'int',n:14});
// dining
F(7,10,3.5,10.5,2.3,2.46,O,fk);[[7.15,3.65],[9.7,3.65],[7.15,10.2],[9.7,10.2]].forEach(([x,y])=>F(x,x+.15,y,y+.15,0,2.3,O));
[4.7,7,9.3].forEach(y=>{seat(6.3,y,'e',0,1.5,1.45,1.5,2.85);seat(10.7,y,'w',0,1.5,1.45,1.5,2.85)});
for(const y of[5.5,8.5]){C.push({x:8.5,y,r:.02,z0:6.9,z1:C1,m:'dark',g:'int'});C.push({x:8.5,y,r:.55,z0:6.2,z1:6.9,m:'lamp',g:'int',n:14})}
F(3.5,4.9,4.6,9.4,0,2.7,O,fk);
// kitchen
F(16,18,.2,9,0,3,O,{k:'furn',mt:'soap'});F(16,18,9,11.6,0,7,O,fk);F(12.4,16,0,2,0,3,O,{k:'furn',mt:'soap'});
F(17,18,.4,9,4.6,4.72,O);F(17,18,.4,9,5.9,6.02,O);F(16.3,17.7,4.2,6.6,3,3.03,'dark',{nc:1});F(13,15.4,.35,1.65,3,3.03,'steel',{nc:1});
// gallery book wall
F(17,18,16.2,39.6,0,8,O,{k:'furn',f:{x0:'books'}});
// bedroom
F(-14,-9,45.2,52,0,1.1,O,fk);F(-13.9,-9.1,45.4,51.95,1.1,1.75,'linen');F(-13.6,-11.7,50.2,51.7,1.75,2.15,'white');F(-11.3,-9.4,50.2,51.7,1.75,2.15,'white');
F(-13.9,-9.1,45.4,48,1.75,1.85,'wool');
F(-15.6,-14.3,50.4,51.8,0,1.7,O,fk);F(-8.7,-7.4,50.4,51.8,0,1.7,O,fk);F(-6.2,-4.17,47,52,0,GH,O,fk);F(-13.5,-9.5,44,44.9,0,1.4,O,fk);
Q.push({k:'rug',x0:-16.5,x1:-7,y0:41,y1:44.6,z:.02,v:1});
// bath, utility
F(-3.83,-2,44.4,48.6,0,2.8,O,{k:'furn',mt:'soap'});F(.3,1.83,45.6,47.4,0,1.4,'white',fk);F(2.4,5.6,49,51.8,0,6.2,'white',fk);
// study
F(11,17,50,52,2.3,2.46,O,fk);F(11,11.15,50,52,0,2.3,O);F(16.85,17,50,52,0,2.3,O);seat(13.6,48.9,'n',0,1.5,1.45,1.5,2.85);
F(6.3,9.3,44.6,51.4,0,1.15,O,fk);F(6.4,9.2,44.7,51.3,1.15,1.6,'linen');F(6.4,9.2,50.1,51.3,1.6,2.1,'wool');
F(17,18,44.3,51.8,0,8,O,{k:'furn',f:{x0:'books'}});
C.push({x:16.2,y:51,r:.03,z0:2.46,z1:3.9,m:'dark',g:'int'});C.push({x:16.2,y:51,r:.38,z0:3.9,z1:4.5,m:'lamp',g:'int',n:12});
// outdoors: swing in the loggia, bench on the verandah, two chairs on the south terrace
b(-17.3,-15.6,21.6,26.4,1.42,1.58,O,'court',fk);[[-17.2,21.8],[-15.75,21.8],[-17.2,26.2],[-15.75,26.2]].forEach(([x,y])=>b(x,x+.05,y-.025,y+.025,1.58,C1,'dark','court',{nc:1}));
b(.3,3.7,16.1,17.5,1.3,1.45,O,'court',fk);b(.35,.5,16.15,17.45,0,1.3,O,'court');b(3.5,3.65,16.15,17.45,0,1.3,O,'court');
{const k=E.length;seat(-5.5,-8.6,'s',0,2.2,2.3,1.15,2.75);seat(-1.6,-8.6,'s',0,2.2,2.3,1.15,2.75);for(let i=k;i<E.length;i++)E[i].g='ext'}

// ---- lamps (warm point lights)
LAMPS.push({x:-5.5,y:7,z:6.2,i:1.1,d:13},{x:8.5,y:7,z:5.8,i:1.2,d:13},{x:15,y:5,z:7.2,i:.8,d:11},{x:15,y:22,z:7.4,i:.8,d:13},{x:15,y:34,z:7.4,i:.8,d:13},{x:3,y:42,z:7.2,i:.9,d:14},{x:-11,y:46.5,z:6.4,i:1,d:13},{x:12.5,y:48,z:5.4,i:.9,d:12},{x:-16,y:7,z:7.2,i:.5,d:10},{x:-2,y:13.2,z:7.2,i:.6,d:9.5},{x:-.2,y:7,z:1.8,i:.9,d:12,fire:1});

// ---- land
const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const nat=(x,y)=>{let h=y>0?62*Math.tanh(.15*y/62)/(1+(x/800)*(x/800)):-48*Math.tanh(.15*-y/48);
 const r=Math.hypot(x,y-26),k=sm((r-55)/150);h+=k*(1.8*Math.sin(x*.013+1.3)*Math.sin(y*.009+.4)+1.1*Math.sin(x*.031+y*.027+2));
 const f=sm((Math.hypot(x,y)-1300)/900);return(h-.5)*(1-f)-48*f};
const dR=(x,y,r)=>Math.hypot(Math.max(r[0]-x,0,x-r[1]),Math.max(r[2]-y,0,y-r[3])),FOOT=[-20,20,-2,54];
// earth is banked to the roof edge at 1 in 2.5; beside the north range it climbs 3 ft more from y 40 to 48, and behind it the hill comes down at 1 in 4
const berm=(x,y)=>{let v=T1-dR(x,y,FOOT)/2.5;if(y>20)v=Math.max(v,T2-Math.hypot(Math.max(Math.abs(x)-20,0)/2.5,Math.max(y-54,0)/4,Math.max(48-y,0)*3/8));return v};
const T=(x,y)=>{const g=nat(x,y);if(y<-1)return g;const m=berm(x,y),k=1.4,d=Math.abs(m-g);return Math.max(m,g)+(d<k?(k-d)*(k-d)/(4*k):0)};
const inR=(x,y,r)=>x>r[0]&&x<r[1]&&y>r[2]&&y<r[3];
const VOID=(x,y)=>inR(x,y,FOOT)||inR(x,y,[-22.4,21,-15,-2]);
const PATH=[[-90,-160],[-68,-104],[-52,-64],[-40,-36],[-30,-15],[-25,-7],[-22.4,-5.6]];

const ROOMS=[
 {n:'Living',x:-8,y:13.2,a:210,h:1},{n:'Dining',x:7.6,y:13.2,a:131,h:1},{n:'Kitchen',x:15.3,y:6.4,a:83,h:1,v:1},{n:'Gallery',x:15,y:28,a:150,h:1,v:1},
 {n:'Sun gallery',x:4,y:42.5,a:60,h:1},{n:'Study',x:12.4,y:47.9,a:118,h:1},{n:'Bath',x:-.9,y:50.4,a:48,h:1},{n:'Utility',x:4,y:48,a:32,h:1,v:1},{n:'Bedroom',x:-11,y:43,a:166,h:1},
 {n:'Entry',x:-15.6,y:7,a:64,v:1},{n:'Loggia',x:-14.6,y:31.5,a:144,v:1},{n:'Court',x:-4,y:27.6,a:384},{n:'North terrace',x:0,y:37.7,a:96},{n:'South terrace',x:4,y:-11.4,a:480}];

// ---- the walk. p: eye, t: target, v: points to pass through, z null = follow the ground
const e=5.3;
const STOPS=[
 {n:'Approach',c:'A path climbs the meadow toward a long sandstone wall. The house is a low line of glass under a deep eave, and the meadow carries over its roofs.',p:[-39,-40,null],t:[2,6,6.2],ev:1,out:1},
 {n:'South front',c:'Six bays of glass face due south across a stone terrace. The eave reaches 4 ft past the glass: winter sun passes under it and summer sun stops at its edge. Oak screens fold back against the stone at each end.',p:[-18.5,-8.5,e],t:[8,-.5,5.2],v:[[-38,-32,null],[-29,-13,null],[-24.5,-6.8,4.3]],ev:1,out:1},
 {n:'Entry',c:'The way in is a 4 ft slot between two stone walls. One oak gate closes it, and with it the court and every room round the court.',p:[-16,-4.5,e],t:[-16,16,5],v:[[-17.5,-6.5,e]],ev:1.15,out:1},
 {n:'Court',c:'The court is the centre of the house, and every room is on its level. Rain runs down a copper chain into a stone basin. The stone edge is a seat all the way round, and a small fig shades it in summer.',p:[-9.4,19.5,e],t:[3,33,4.6],v:[[-16,4,e],[-16,14,e],[-14.2,17.5,e],[-11.8,18.2,e]],ev:1.05},
 {n:'Living room',c:'One room runs the length of the south range. A sandstone hearth stands free in the middle of it, on a red concrete floor that stores the day\'s sun.',p:[-9,12.7,5.1],t:[.6,6.6,3.3],v:[[-3.4,18.2,e],[-2,16.4,e],[-2.2,13.3,e],[-5.5,13,5.1]],ev:1.55},
 {n:'Dining',c:'The table sits behind the hearth with the valley in front of it and the court behind. The kitchen is the east end of the same room.',p:[5.3,14.9,5.2],t:[10.4,3.4,3.3],v:[[-4.5,13,5.1],[0,12.7,5.1],[4.7,12.9,5.2]],ev:1.5},
 {n:'Gallery',c:'A glazed gallery runs the full length of the court to the north range, with the court on one side and a wall of books on the other.',p:[14.4,13.6,e],t:[14.5,34,4.7],v:[[9.5,12.6,5.2],[13.6,12.4,e]],ev:1.5},
 {n:'Sun gallery',c:'The roof lifts 3 ft over the north range for a band of high windows. On the shortest day the noon sun clears the south roof, crosses the court and reaches the back wall.',p:[12.8,42.8,e],t:[-5,41.5,6.5],v:[[14.6,21,e],[14.6,34,e],[14.6,40.6,e]],ev:1.4},
 {n:'Bedroom',c:'The bedroom takes the west end, with its own door to the loggia.',p:[-6.6,42,e],t:[-13.4,49.5,2.6],v:[[3,42,e],[-2.6,42,e]],ev:1.6},
 {n:'North terrace',c:'The north terrace faces south across the court under an oak frame strung with wires for a vine: bare to the winter sun, in leaf through the summer.',p:[-9.6,38.5,e],t:[4,24,1.2],v:[[-10.5,42,e],[-15.4,41.6,e],[-15.4,38.4,e],[-12.9,38.2,e]],ev:1.05},
 {n:'Glass roof',c:'A glass roof rolls in from both sides and meets in the middle. Shut, it keeps out rain, snow, leaves and people, and the court averages <span data-f="courtj">48</span> °F in January when it is 27 °F outside.',p:[-7.2,31.6,4],t:[3.2,17,10.6],v:[[-9.2,37.6,e],[-9,35.4,4.6],[-8.6,33.6,4]],ev:1.05,glass:1},
 {n:'Roof meadow',c:'The roofs are meadow. From the hill behind, the glass over the court lies between them, sloping down to the south roof.',p:[7,45.2,T2+5.6],t:[-3,17,7],cut:1,ev:1,out:1,glass:1},
 {n:'From above',c:'One floor round a 24 ft square court. Open, the glass parks over the two side roofs and the court has the whole sky.',p:[-43,-45,54],t:[0,23,3],cut:1,ev:1,out:1},
 {n:'Locked up',c:'Three things close: the glass roof, the oak screens and the gate. The away switch shuts off the water, drains the pipes and holds the rooms at 45 °F.',p:[-25,-15.5,5.2],t:[3,4,5],cut:1,ev:1,out:1,glass:1,lock:1}];

return{CT,C1,C2,T1,T2,H1,H2,GH,GH2,CH,E,G,P,C,Q,S4,MOV,ZG,UPZ,RIB,LEAF,LAMPS,RAIL,ROOMS,STOPS,T,nat,VOID,PATH,sm};
})();
if(typeof module!='undefined')module.exports=HOUSE;
