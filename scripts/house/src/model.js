// Aangan House. One geometry model drives the 3D view, the drawings and the figures.
// Feet. x east, y north, z up. Plan module 4 ft. Origin: south glass line, centre, lower floor.
const HOUSE=(()=>{
const UP=16/3,CT=-4/3,C1=9,C2=UP+9,T1=11,T2=UP+11,H1=8,H2=UP+8,GH=7.67,GH2=UP+GH,CH=T1+7.5;
const E=[],G=[],P=[],C=[],Q=[],LEAF=[],LAMPS=[],RAIL=[];
const b=(x0,x1,y0,y1,z0,z1,m,g,o)=>{const e=Object.assign({x0,x1,y0,y1,z0,z1,m,g:g||'shell'},o);E.push(e);return e};
const S='stone',O='oak';
const wall=(x0,x1,y0,y1,z0,z1,g,k)=>b(x0,x1,y0,y1,z0,z1,S,g||'shell',{k:k||'wall'});

// ---- sandstone walls, 2 ft
// the buried walls are lime plastered on the room side
const pw=(x0,x1,y0,y1,z0,z1,f)=>b(x0,x1,y0,y1,z0,z1,S,'shell',{k:'wall',f});
wall(-20,-18,-2,28,-2,C1);wall(-20,-18,28,40,-2,C2);pw(-20,-18,40,54,-2,C2,{x1:'plaster'});
wall(18,20,-2,0,-2,C1);pw(18,20,0,28,-2,C1,{x0:'plaster'});pw(18,20,28,54,-2,C2,{x0:'plaster'});
pw(-18,18,52,54,UP-2,C2,{y0:'plaster'});
wall(-14,-12,-2,16,-2,C1);
wall(-12,-8,14,16,-2,C1);wall(0,4,14,16,-2,C1);
wall(12,18,-2,0,-2,3.5,0,'sill');wall(12,18,-2,0,6.5,C1,0,'head');wall(12,12.75,-2,0,3.5,6.5);wall(17.25,18,-2,0,3.5,6.5);
wall(11.75,12.5,28,36,-3.4,UP,0,'base');
[11.25,8,4.75,1.5].forEach((t,i)=>{wall(20+8*i,28+8*i,-2,0,-5,t,'ext');wall(-28-8*i,-20-8*i,-2,0,-5,t,'ext')});
[16.63,13.4,10.2,7].forEach((t,i)=>{wall(20+8*i,28+8*i,26,28,t-13,t,'ext');wall(-28-8*i,-20-8*i,26,28,t-13,t,'ext')});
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
b(-18,-12,16,29,-.7,0,'redo','shell',{k:'floor'});b(12,18,16,29,-.7,0,'red','shell',{k:'floor'});
b(-18,18,40,52,UP-.7,UP,'red','shell',{k:'floor'});
b(-18,-14,-2,16,-1.5,0,'flag','shell',{k:'floor'});
b(-20,20,-14,-2,-1.5,0,'flag','ext',{k:'floor'});b(-12,12,-2,0,-1.5,0,'flag','ext',{k:'floor'});
b(-20,21,-15,-14,-6,1.33,S,'ext',{k:'low'});b(20,21,-14,-2,-6,1.33,S,'ext',{k:'low'});b(-21,-20,-15,-9,-6,1.33,S,'ext',{k:'low'});
b(-21.2,-20,-9,-2,-4,-.42,'flag','ext',{k:'step'});b(-22.4,-21.2,-9,-2,-4,-.84,'flag','ext',{k:'step'});
// lap pool across the sunk court: 22 x 6 ft of water, 4 ft deep, ringed by a stone coping step 8 in below the floors
const PW=-1,PF=-5,CO=CT/2;
b(-12,12,20,21,CO-.5,CO,'sand','court',{k:'step'});b(-12,12,27,28,CO-.5,CO,'sand','court',{k:'step'});
b(-12,-11,21,27,CO-.5,CO,'sand','court',{k:'step'});b(11,12,21,27,CO-.5,CO,'sand','court',{k:'step'});
b(-11.67,11.67,20.33,21,PF-.6,CO-.5,'pool','court',{k:'pool'});b(-11.67,11.67,27,27.67,PF-.6,CO-.5,'pool','court',{k:'pool'});
b(-11.67,-11,21,27,PF-.6,CO-.5,'pool','court',{k:'pool'});b(11,11.67,21,27,PF-.6,CO-.5,'pool','court',{k:'pool'});
b(-11,11,21,27,PF-.6,PF,'pool','court',{k:'pool'});
Q.push({k:'water',x0:-11,x1:11,y0:21,y1:27,z:PW,zb:PF});
// stone pads under the post bases that stand on the edge of a slab, each 1 in bigger than the base on its open sides
[[-4.375,-3.625,20,20.375],[3.625,4.375,20,20.375],[-12,-11.625,20,20.375],[-12,-11.625,27.625,28],[11.667,12,20,20.333],[11.667,12,27.667,28],[11.667,12,23.667,24.333]].forEach(([x0,x1,y0,y1])=>b(x0,x1,y0,y1,CO,0,'sand','court'));
b(-12.375,-11.625,31.625,32,4/3,8/3,'sand','court');b(-12.375,-11.625,35.625,36,4,UP,'sand','court');[-4,4].forEach(x=>b(x-.29,x+.29,35.71,36,4,UP,'sand','court'));
// steps into the water in the south-west corner: four treads, five risers of 10.4 in, and a bronze grab hoop on the coping
[-1.533,-2.4,-3.267,-4.133].forEach((z,i)=>b(-11+i,-10+i,21,24,PF,z,'pool','court',{k:'pstep'}));
b(-11.56,-11.44,20.44,20.56,CO,CO+2.83,'bronze','court',{nc:1});b(-10.73,-10.61,20.44,20.56,CO,CO+2.83,'bronze','court',{nc:1});b(-11.56,-10.61,20.44,20.56,CO+2.71,CO+2.83,'bronze','court',{nc:1});
// the court tree stands in the first seat step, at the north-east corner of the pool
b(7.7,10.3,28.2,29.8,0,.03,'soil','court',{nc:1});Q.push({k:'tree',x:9,y:29,z:0,h:16});
wall(12,12.5,16,28,-3.4,-.7,'court','base');
for(let i=0;i<4;i++)b(-12,12,28+2*i,30+2*i,-3.4,CT+4/3*(i+1),'sand','court',{k:'step'});
b(-12,12,36,40,-3.4,UP,'sand','court',{k:'floor',mt:'redo'});
for(let i=1;i<5;i++)b(0,4,27+2*i,28+2*i,-3.4,CT+4/3*i+2/3,'sand','court',{k:'step'});
for(let k=1;k<8;k++){b(-18,-12,28+k,29+k,-2,2/3*k,'sand','court',{k:'step'});b(12.5,18,28+k,29+k,-2,2/3*k,'sand','shell',{k:'step'})}
b(-18,-12,36,40,-2,UP,'sand','court',{k:'floor',mt:'redo'});b(12,18,36,40,-2,UP,'sand','shell',{k:'floor',mt:'red'});

// ---- oak posts, plates
const post=(x,y,z0,z1,w=.5,g='shell')=>b(x-w/2,x+w/2,y-w/2,y+w/2,z0,z1,O,g,{k:'post'});
const plate=(x0,x1,y0,y1,z0,z1)=>b(x0,x1,y0,y1,z0,z1,O,'shell',{k:'plate',uvr:1});
for(let x=-12;x<=12;x+=4){post(x,0,0,GH);post(x,40,UP,GH2)}
plate(-12,12,-.25,.25,GH,H1);plate(-12,12,39.75,40.25,GH2,H2);
[-8,-4,0,4,8,12].forEach(x=>post(x,16,0,GH));plate(-8,0,15.75,16.25,GH,H1);plate(4,12,15.75,16.25,GH,H1);
[-12,-4,4].forEach(x=>post(x,20,0,H1,.58));post(12,20,0,GH);post(12,24,0,GH);post(12,28,0,H2);
post(-12,28,0,H2,.58);post(-12,32,8/3,H2,.58);post(-12,36,UP,H2,.58);post(-4,36,UP,C2-.5,.42);post(4,36,UP,C2-.5,.42);
[32,36,40].forEach(y=>post(12,y,UP,GH2));
plate(11.75,12.25,16,28,GH,H1);plate(11.75,12.25,28,40,GH2,H2);

// ---- roof timber: beams at 4 ft, edge beams on the court posts, tapered eave ends
const beam=(x0,x1,y0,y1,z)=>b(x0,x1,y0,y1,z,z+1,O,'roof',{k:'beam',uvr:1});
// the beams over the rooms are 16 in deep between the plates, with a sloped haunch at each end; no beam over the entry slot
[-8,-4,0,4,8,12,16].forEach(x=>{beam(x-.333,x+.333,0,x>8?28:20,H1);P.push({ax:'x',lo:x-.333,hi:x+.333,poly:[[.25,H1],[.917,C1-4/3],[15.083,C1-4/3],[15.75,H1]],m:O,g:'roof',uvr:1})});beam(-16.25,-15.75,16,28,H1);
[-8,-4,0,4,8,12,16].forEach(x=>P.push({ax:'x',lo:x-.333,hi:x+.333,poly:[[-4,H1+.62],[0,H1],[0,C1],[-4,C1]],m:O,g:'roof',uvr:1}));
// eave brackets built into the wall ends
[-19,-13,19].forEach(x=>P.push({ax:'x',lo:x-.25,hi:x+.25,poly:[[-4,H1+.62],[-2,H1],[0,H1],[0,C1],[-4,C1]],m:O,g:'roof',uvr:1}));
beam(-18,18,19.75,20.25,H1);beam(12.33,18,15.75,16.25,H1);beam(-12.25,-11.75,16,28,H1);beam(-18,-12,27.75,28.25,H1);beam(12,18,27.75,28.25,H1);
[-16,-12,12,16].forEach(x=>beam(x-.25,x+.25,28,52,H2));[-8,-4,0,4,8].forEach(x=>{beam(x-.25,x+.25,40,52,H2);P.push({ax:'x',lo:x-.25,hi:x+.25,poly:[[38,H2+.62],[40,H2],[40,C2],[38,C2]],m:O,g:'roof',uvr:1})});
[-4,4].forEach(x=>b(x-.17,x+.17,36.17,38,C2-.5,C2,O,'roof',{k:'beam',uvr:1}));
Q.push({k:'vine',x0:-12,x1:12,y0:36,y1:38.1,z:C2-.08});
b(-12,12,35.83,36.17,C2-.5,C2,O,'roof',{k:'beam',uvr:1});beam(-18,-12,27.75,28.25,H2);beam(12,18,27.75,28.25,H2);beam(-18,-12.25,39.75,40.25,H2);beam(12.25,18,39.75,40.25,H2);b(-17.9,17.9,51.5,52,H2,C2,O,'roof',{k:'beam',uvr:1});
for(const s of[-1,1]){[[24,H1,C1],[28,H1,C1],[32,H2,C2]].forEach(([y,z0,z1])=>P.push({ax:'y',lo:y-.25,hi:y+.25,poly:[[s*12,z0],[s*10,z0+.62],[s*10,z1],[s*12,z1]],m:O,g:'roof',uvr:1}));
 [12,16].forEach(x=>P.push({ax:'x',lo:s*x-.25,hi:s*x+.25,poly:[[26.5,H2+.62],[28,H2],[28,C2],[26.5,C2]],m:O,g:'roof',uvr:1}))}

// ---- roofs: thick meadow slabs over the rooms, thin copper-edged eaves beyond
const slab=(x0,x1,y0,y1,c,t)=>{b(x0,x1,y0,y1,c,t,'copper','roof',{k:'roof',mb:'boards',mt:'soil'});Q.push({k:'meadow',x0,x1,y0,y1,z:t+.03})};
slab(-20,20,0,16,C1,T1);slab(-20,-12,16,28,C1,T1);slab(12,20,16,28,C1,T1);
slab(-20,20,40,54,C2,T2);slab(-20,-12,28,40,C2,T2);slab(12,20,28,40,C2,T2);
const eave=(x0,x1,y0,y1,c)=>b(x0,x1,y0,y1,c,c+.24,'copper','roof',{k:'eave',mb:'boards'});
eave(-20.5,20.5,-4,0,C1);eave(-12,12,16,20.3,C1);eave(-12,-10,20.3,28,C1);eave(10,12,20.3,28,C1);
eave(-12,12,38,40,C2);eave(-12,-10,28,35.7,C2);eave(10,12,28,35.7,C2);eave(-20,-12,26.5,28,C2);eave(12,20,26.5,28,C2);
const kerb=(x0,x1,y0,y1,t)=>b(x0,x1,y0,y1,t-.2,t+.3,'copper','roof',{k:'kerb'});
kerb(-20,20,0,.3,T1);kerb(-12,12,15.7,16,T1);kerb(-12.3,-12,16,28,T1);kerb(12,12.3,16,28,T1);
kerb(-12,12,40,40.3,T2);kerb(-12.3,-12,28,40,T2);kerb(12,12.3,28,40,T2);kerb(-20,-12,28,28.3,T2);kerb(12,20,28,28.3,T2);
// bronze guards, 42 in, along every roof edge and wall top with a drop below it
const rl=(a,c,g,h)=>RAIL.push({a,b:c,g:g||'roof',h});
rl([-20,.15,T1+.3],[20,.15,T1+.3]);rl([-12,15.85,T1+.3],[12,15.85,T1+.3]);rl([-12.15,15.85,T1+.3],[-12.15,26.2,T1+.3]);rl([12.15,15.85,T1+.3],[12.15,26.2,T1+.3]);rl([-20,26.2,T1+.3],[-12.15,26.2,T1+.3]);rl([12.15,26.2,T1+.3],[20,26.2,T1+.3]);
rl([-12.15,40.15,T2+.3],[12.15,40.15,T2+.3]);rl([-12.15,28.15,T2+.3],[-12.15,40.15,T2+.3]);rl([12.15,28.15,T2+.3],[12.15,40.15,T2+.3]);rl([-20,28.15,T2+.3],[-12.15,28.15,T2+.3]);rl([12.15,28.15,T2+.3],[20,28.15,T2+.3]);
// returns close the corners between the roof guards and the wing wall guards; 36 in guards at the upper terrace, either side of the stair
for(const s of[-1,1]){rl([s*20,-1,T1+.3],[s*20,.15,T1+.3]);rl([s*20,27,T2+.3],[s*20,28.15,T2+.3])}
rl([-11.7,36.12,UP],[-.08,36.12,UP],'court',3);rl([4.25,36.12,UP],[11.75,36.12,UP],'court',3);
for(const s of[-1,1]){[11.25,8,4.75].forEach((t,i)=>rl([s*(20+8*i),-1,t],[s*(28+8*i),-1,t],'ext'));[16.63,13.4,10.2,7].forEach((t,i)=>rl([s*(20+8*i),27,t],[s*(28+8*i),27,t],'ext'))}
// handrails on the gallery and loggia stairs
for(const x of[17.86,-17.94])P.push({ax:'x',lo:x,hi:x+.08,poly:[[28.6,2.75],[36.4,UP+2.9],[36.4,UP+3.02],[28.6,2.87]],m:'bronze',g:'shell',nc:1});
P.push({ax:'x',lo:4,hi:4.08,poly:[[27.2,CT+3.167],[36.4,UP+2.9],[36.4,UP+3.02],[27.2,CT+3.287]],m:'bronze',g:'court',nc:1});[27.4,31.5,36].forEach(y=>b(4,4.08,y-.04,y+.04,CT+(y-27)*.667+.3,CT+(y-27)*.667+2.85+(y>35?.1:0),'bronze','court',{nc:1}));
// stone margin round the chimney
b(-2.5,6.5,1,13,T1+.02,T1+.1,'flag','roof',{nc:1});
// rain spout and chain to a stone basin on the pool coping, so roof water stays out of the pool
b(8.8,9.2,20.2,20.65,C1-.02,C1+.2,'copper','roof',{nc:1});C.push({x:9,y:20.5,r:.025,z0:CO+.58,z1:C1,m:'copper',g:'roof'});
for(let z=CO+.75;z<C1-.2;z+=.42)C.push({x:9,y:20.5,r:.06,z0:z,z1:z+.15,m:'copper',g:'roof',n:6});
b(8.5,9.5,20.08,20.92,CO,CO+.58,'sand','court');b(8.66,9.34,20.24,20.76,CO+.58,CO+.6,'dark','court',{nc:1});

// ---- glass in oak frames
const gl=(ax,at,a,c,z0,z1,g,o)=>G.push(Object.assign({ax,at,a,b:c,z0,z1,g:g||'shell'},o));
for(let i=0;i<6;i++){const a=-12+4*i;gl('y',0,a+.25,a+3.75,0,GH,'shell',{door:(i==1||i==4)?2:0});gl('y',0,a+.25,a+3.75,H1,C1,'roof',{tr:1});
 gl('y',40,a+.25,a+3.75,UP,GH2,'shell',{door:i==3?2:0});gl('y',40,a+.25,a+3.75,H2,C2,'roof',{tr:1})}
[-8,4,8].forEach(a=>gl('y',16,a+.25,a+3.75,0,GH));[-8,-4,4,8].forEach(a=>gl('y',16,a+.25,a+3.75,H1,C1,'roof',{tr:1}));
LEAF.push({ax:'x',at:-.1,a:12.55,b:15.85,z0:0,z1:GH-.08,g:'shell',hinge:[0,16],to:[0,12.5],closed:[-3.5,16]});
[16,20,24].forEach((y,i)=>{gl('x',12,y+.25,y+3.75,0,GH,'shell',{door:i?0:1});gl('x',12,y+.25,y+3.75,H1,C1,'roof',{tr:1})});
[28,32,36].forEach((y,i)=>{gl('x',12,y+.25,y+3.75,UP,GH2,'shell',{door:i==2?1:0});gl('x',12,y+.25,y+3.75,H2,C2,'roof',{tr:1})});
gl('y',28,12.25,18,T1+.3,H2,'roof',{tr:1});
gl('y',-1,12.75,17.25,3.5,6.5);
gl('y',44,-3.83,5.83,H2,C2,'roof',{tr:1});gl('y',49,-3.83,1.83,UP,UP+7,'int',{bare:1});

// ---- upper level oak partitions
const tw=(x0,x1,y0,y1,z0,z1,k)=>b(x0,x1,y0,y1,z0,z1,'oakw','shell',{k:k||'tw'});
tw(-18,-17,39.83,40.17,UP,C2);tw(-14,-12.25,39.83,40.17,UP,C2);tw(-17,-14,39.83,40.17,GH2,C2,'head');
LEAF.push({ax:'x',at:-16.9,a:40.25,b:43.2,z0:UP,z1:GH2-.08,g:'shell',hinge:[-17,40],to:[-17,43.2],closed:[-14,40]});
tw(-4.17,-3.83,43.6,52,UP,C2);tw(-4.17,-3.83,40.25,43.6,GH2,C2,'head');b(-4.5,-4.25,43.7,46.9,UP,GH2-.1,'oakw','int',{k:'slide'});
tw(-3.83,6.17,43.83,44.17,UP,H2);tw(1.83,2.17,44.17,52,UP,C2);tw(5.83,6.17,44.17,52,UP,C2);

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
F(17,18,16.2,27.8,0,8,O,{k:'furn',f:{x0:'books'}});
// bedroom
F(-14,-9,45.2,52,UP,UP+1.1,O,fk);F(-13.9,-9.1,45.4,51.95,UP+1.1,UP+1.75,'linen');F(-13.6,-11.7,50.2,51.7,UP+1.75,UP+2.15,'white');F(-11.3,-9.4,50.2,51.7,UP+1.75,UP+2.15,'white');
F(-13.9,-9.1,45.4,48,UP+1.75,UP+1.85,'wool');
F(-15.6,-14.3,50.4,51.8,UP,UP+1.7,O,fk);F(-8.7,-7.4,50.4,51.8,UP,UP+1.7,O,fk);F(-6.2,-4.17,47,52,UP,GH2,O,fk);F(-13.5,-9.5,44,44.9,UP,UP+1.4,O,fk);
Q.push({k:'rug',x0:-16.5,x1:-7,y0:41,y1:44.6,z:UP+.02,v:1});
// bath, utility
F(-3.83,-2,44.4,48.6,UP,UP+2.8,O,{k:'furn',mt:'soap'});F(.3,1.83,45.6,47.4,UP,UP+1.4,'white',fk);F(2.4,5.6,49,51.8,UP,UP+6.2,'white',fk);
// study
F(11,17,50,52,UP+2.3,UP+2.46,O,fk);F(11,11.15,50,52,UP,UP+2.3,O);F(16.85,17,50,52,UP,UP+2.3,O);seat(13.6,48.9,'n',UP,1.5,1.45,1.5,2.85);
F(6.3,9.3,44.6,51.4,UP,UP+1.15,O,fk);F(6.4,9.2,44.7,51.3,UP+1.15,UP+1.6,'linen');F(6.4,9.2,50.1,51.3,UP+1.6,UP+2.1,'wool');
F(17,18,44.3,51.8,UP,UP+8,O,{k:'furn',f:{x0:'books'}});
C.push({x:16.2,y:51,r:.03,z0:UP+2.46,z1:UP+3.9,m:'dark',g:'int'});C.push({x:16.2,y:51,r:.38,z0:UP+3.9,z1:UP+4.5,m:'lamp',g:'int',n:12});
// outdoors: swing in the loggia, bench on the verandah, two chairs on the south terrace
b(-17.3,-15.6,21.6,26.4,1.42,1.58,O,'court',fk);[[-17.2,21.8],[-15.75,21.8],[-17.2,26.2],[-15.75,26.2]].forEach(([x,y])=>b(x,x+.05,y-.025,y+.025,1.58,C1,'dark','court',{nc:1}));
b(.3,3.7,16.1,17.5,1.3,1.45,O,'court',fk);b(.35,.5,16.15,17.45,0,1.3,O,'court');b(3.5,3.65,16.15,17.45,0,1.3,O,'court');
{const k=E.length;seat(-5.5,-8.6,'s',0,2.2,2.3,1.15,2.75);seat(-1.6,-8.6,'s',0,2.2,2.3,1.15,2.75);for(let i=k;i<E.length;i++)E[i].g='ext'}

// ---- lamps (warm point lights)
LAMPS.push({x:-5.5,y:7,z:6.2,i:1.1,d:13},{x:8.5,y:7,z:5.8,i:1.2,d:13},{x:15,y:5,z:7.2,i:.8,d:11},{x:15,y:22,z:7.4,i:.8,d:13},{x:15,y:35,z:UP+7,i:.8,d:12},{x:3,y:42,z:UP+7.2,i:.9,d:14},{x:-11,y:46.5,z:UP+6.4,i:1,d:13},{x:12.5,y:48,z:UP+5.4,i:.9,d:12},{x:-16,y:7,z:7.2,i:.5,d:10},{x:-2,y:13.2,z:7.2,i:.6,d:9.5},{x:-.2,y:7,z:1.8,i:.9,d:12,fire:1});

// ---- land
const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const nat=(x,y)=>{let h=y>0?62*Math.tanh(.15*y/62)/(1+(x/800)*(x/800)):-48*Math.tanh(.15*-y/48);
 const r=Math.hypot(x,y-26),k=sm((r-55)/150);h+=k*(1.8*Math.sin(x*.013+1.3)*Math.sin(y*.009+.4)+1.1*Math.sin(x*.031+y*.027+2));
 const f=sm((Math.hypot(x,y)-1300)/900);return(h-.5)*(1-f)-48*f};
const LO=[[-20,20,-2,16],[-20,-12,16,28],[12,20,16,28]],HI=[[-20,20,40,54],[-20,-12,28,40],[12,20,28,40]];
const dR=(x,y,r)=>Math.hypot(Math.max(r[0]-x,0,x-r[1]),Math.max(r[2]-y,0,y-r[3]));
const berm=(x,y)=>{let v=-99;for(const r of LO)v=Math.max(v,T1-dR(x,y,r)/2.5);if(y>27)for(const r of HI)v=Math.max(v,T2-dR(x,y,r)/2.5);return v};
const T=(x,y)=>{const g=nat(x,y);if(y<-1)return g;const m=berm(x,y),k=1.4,d=Math.abs(m-g);return Math.max(m,g)+(d<k?(k-d)*(k-d)/(4*k):0)};
const inR=(x,y,r)=>x>r[0]&&x<r[1]&&y>r[2]&&y<r[3];
const VOID=(x,y)=>LO.some(r=>inR(x,y,r))||HI.some(r=>inR(x,y,r))||inR(x,y,[-12,12,16,40])||inR(x,y,[-22.4,21,-15,-2]);
const PATH=[[-90,-160],[-68,-104],[-52,-64],[-40,-36],[-30,-15],[-25,-7],[-22.4,-5.6]];

const ROOMS=[
 {n:'Living',x:-8,y:13.2,a:210,h:1},{n:'Dining',x:7.6,y:13.2,a:131,h:1},{n:'Kitchen',x:15.3,y:6.4,a:83,h:1,v:1},{n:'Gallery',x:15.4,y:23,a:150,h:1,v:1},
 {n:'Sun gallery',x:4,y:42.5,a:60,h:1},{n:'Study',x:12.4,y:47.9,a:118,h:1},{n:'Bath',x:-.9,y:50.4,a:48,h:1},{n:'Utility',x:4,y:46.6,a:32,h:1,v:1},{n:'Bedroom',x:-11,y:43,a:166,h:1},
 {n:'Entry',x:-15.6,y:7,a:64,v:1},{n:'Loggia',x:-13.4,y:23.6,a:144,v:1},{n:'Pool',x:0,y:24.6,a:132},{n:'Court',x:-9.2,y:32.6,a:192},{n:'Terrace',x:6,y:38.2,a:96},{n:'South terrace',x:4,y:-11.4,a:480}];

// ---- the walk. p: eye, t: target, v: points to pass through, z null = follow the ground
const e=5.3,u=UP+5.3;
const STOPS=[
 {n:'Approach',c:'A path climbs the meadow toward a long sandstone wall. The house is a low line of glass under a deep eave, and the meadow carries over its roofs.',p:[-39,-40,null],t:[2,6,6.2],ev:1},
 {n:'South front',c:'Six bays of glass face due south across a stone terrace. The eave reaches 4 ft past the glass: winter sun passes under it and summer sun stops at its edge.',p:[-18.5,-8.5,e],t:[8,-.5,5.2],v:[[-38,-32,null],[-29,-13,null],[-24.5,-6.8,4.3]],ev:1},
 {n:'Entry',c:'The way in is a 4 ft slot between two stone walls, open to the court at its far end.',p:[-16,-4.5,e],t:[-16,16,5],v:[[-17.5,-6.5,e]],ev:1.15},
 {n:'Court',c:'The court is the centre of the house. Stone steps climb from the pool to the upper terrace, which takes the winter sun. Rain runs down a copper chain to a stone basin at the water\'s edge.',p:[-9.6,17.7,e],t:[3,33,4.6],v:[[-16,4,e],[-16,14,e],[-14.4,18,e]],ev:1.05},
 {n:'Pool',c:'A lap pool lies across the court: 22 ft of water, 6 ft wide and 4 ft deep, with stone steps in at this end. A powered safety cover closes it when it is not in use.',p:[-12.7,22.7,e],t:[10.5,24.5,-1.3],v:[[-11.6,18.4,e],[-13.5,19.2,e],[-13.4,21.4,e]],ev:1.05},
 {n:'Living room',c:'One room runs the length of the south range. A sandstone hearth stands free in the middle of it, on a red concrete floor that stores the day\'s sun.',p:[-9,12.7,5.1],t:[.6,6.6,3.3],v:[[-13.5,20.6,e],[-12.6,18.5,e],[-9.5,18.2,e],[-3.4,18.2,e],[-2,16.4,e],[-2.2,13.3,e],[-5.5,13,5.1]],ev:1.55},
 {n:'Dining',c:'The table sits behind the hearth with the valley in front of it and the court behind. The kitchen is the east end of the same room.',p:[5.3,14.9,5.2],t:[10.4,3.4,3.3],v:[[-4.5,13,5.1],[0,12.7,5.1],[4.7,12.9,5.2]],ev:1.5},
 {n:'Gallery',c:'A glazed gallery lined with books runs up the east side of the court and holds the stair to the upper range.',p:[15,13.2,e],t:[14.4,31,6.6],v:[[9.5,12.6,5.2],[13.6,12.4,e]],ev:1.5},
 {n:'Upper gallery',c:'Half a storey up, the stair arrives under a south clerestory. The court and both meadow roofs are in view.',p:[13.3,37.8,u],t:[-2.5,25,1.6],v:[[15,21,e],[15,28.4,e],[15,30.5,e+1.67],[15,33.5,e+3.67],[14.6,36,u]],ev:1.3},
 {n:'Sun gallery',c:'The upper range is one room deep. Winter sun crosses the court, comes through 24 ft of glass and lands on the red floor and the oak wall behind it.',p:[10.4,41.5,u],t:[-6,40.6,UP+4.2],v:[[15.2,40.6,u],[13,42,u]],ev:1.4},
 {n:'Bedroom',c:'The bedroom takes the west end, with its own door to the upper loggia.',p:[-6.6,42,u],t:[-13.4,49.5,UP+2.2],v:[[3,42,u],[-2.6,42,u]],ev:1.6},
 {n:'Terrace',c:'The upper terrace faces south over the court under an oak frame strung with wires for a vine: bare to the winter sun, in leaf through the summer.',p:[-6.6,36.75,u],t:[3.5,21,-2],v:[[-10.5,42,u],[-15.4,41.6,u],[-15.4,38.4,u],[-11,38,u]],ev:1.05},
 {n:'Roof meadow',c:'The roofs are meadow. From the hill behind, the house is two planted terraces around an open court.',p:[5,46.5,T2+5.4],t:[-2,-40,-6],cut:1,ev:1},
 {n:'From above',c:'Two U-shaped roofs, one half a storey above the other, close a 24 ft square court.',p:[-66,-70,74],t:[0,26,4],cut:1,ev:1}];

return{UP,CT,C1,C2,T1,T2,H1,H2,GH,GH2,CH,E,G,P,C,Q,LEAF,LAMPS,RAIL,ROOMS,STOPS,T,nat,VOID,PATH,LO,HI,sm};
})();
if(typeof module!='undefined')module.exports=HOUSE;
