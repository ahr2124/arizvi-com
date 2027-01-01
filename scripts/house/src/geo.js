// Turns HOUSE into batched quads, split to about 2 ft so baked skylight can vary across a surface.
// Shared by the page and by the light bake. House coordinates [x east, y north, z up].
function buildGeo(H){
const bat=new Map(),S=2.2,FLAT={glass:1,meadow:1,rug:1,rug2:1};
const B=(g,m,nc)=>{const k=g+'|'+m+'|'+(nc?1:0);let o=bat.get(k);if(!o)bat.set(k,o={key:k,g,m,nc:!!nc,P:[],N:[],U:[],I:[]});return o};
const quad=(a,b,c,d,m,g,o)=>{o=o||{};
 const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
 let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz);if(l<1e-9)return;nx/=l;ny/=l;nz/=l;
 if(o.ctr){const mx=(a[0]+c[0])/2-o.ctr[0],my=(a[1]+c[1])/2-o.ctr[1],mz=(a[2]+c[2])/2-o.ctr[2];if(nx*mx+ny*my+nz*mz<0){const t=b;b=d;d=t;nx=-nx;ny=-ny;nz=-nz}}
 const t=B(g,m,o.nc),ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz),la=o.la;
 const uv=p=>{if(az>.7)return la=='x'?[p[1],p[0]]:[p[0],p[1]];const q=ax>ay?[p[1],p[2]]:[p[0],p[2]];return la?[q[1],q[0]]:q};
 const fl=FLAT[m],L=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
 const nu=fl?1:Math.min(60,Math.max(1,Math.ceil(L(a,b)/S))),nv=fl?1:Math.min(60,Math.max(1,Math.ceil(L(a,d)/S))),base=t.P.length/3;
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const s=i/nu,r=j/nv,p=[0,1,2].map(k=>(a[k]*(1-s)+b[k]*s)*(1-r)+(d[k]*(1-s)+c[k]*s)*r);t.P.push(p[0],p[1],p[2]);t.N.push(nx,ny,nz);const w=uv(p);t.U.push(w[0],w[1])}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=base+j*(nu+1)+i;t.I.push(q,q+1,q+nu+2,q,q+nu+2,q+nu+1)}};
const box=e=>{const{x0,x1,y0,y1,z0,z1,g}=e,f=e.f||{},m=k=>f[k]||(k=='z1'&&e.mt)||(k=='z0'&&e.mb)||e.m,o={nc:e.nc,la:e.uvr?(x1-x0>y1-y0?'x':'y'):0};
 quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],m('z1'),g,o);quad([x0,y1,z0],[x1,y1,z0],[x1,y0,z0],[x0,y0,z0],m('z0'),g,o);
 quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],m('y0'),g,o);quad([x1,y1,z0],[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],m('y1'),g,o);
 quad([x0,y1,z0],[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],m('x0'),g,o);quad([x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],m('x1'),g,o)};
H.E.forEach(box);
(H.S4||[]).forEach(q=>quad(q.p[0],q.p[1],q.p[2],q.p[3],q.m,q.g,{nc:1}));
H.P.forEach(p=>{const pt=(s,q)=>p.ax=='x'?[s,q[0],q[1]]:[q[0],s,q[1]],n=p.poly.length,c=[0,0];p.poly.forEach(q=>{c[0]+=q[0]/n;c[1]+=q[1]/n});
 const o={nc:p.nc,la:p.uvr?(p.ax=='x'?'y':'x'):0,ctr:pt((p.lo+p.hi)/2,c)};
 for(let i=0;i<n;i++){const q=p.poly[i],r=p.poly[(i+1)%n];quad(pt(p.lo,q),pt(p.hi,q),pt(p.hi,r),pt(p.lo,r),p.m,p.g,o)}
 for(const s of[p.lo,p.hi])quad(pt(s,p.poly[0]),pt(s,p.poly[1]),pt(s,p.poly[2]),pt(s,p.poly[3]),p.m,p.g,o)});
H.C.forEach(c=>{const n=c.n||8,ctr=[c.x,c.y,(c.z0+c.z1)/2],o={nc:c.nc,ctr};for(let i=0;i<n;i++){const a=i/n*6.2832,e=(i+1)/n*6.2832,p=[c.x+Math.cos(a)*c.r,c.y+Math.sin(a)*c.r],q=[c.x+Math.cos(e)*c.r,c.y+Math.sin(e)*c.r];
 quad([p[0],p[1],c.z0],[q[0],q[1],c.z0],[q[0],q[1],c.z1],[p[0],p[1],c.z1],c.m,c.g,o);
 if(c.r>.08){quad([c.x,c.y,c.z1],[p[0],p[1],c.z1],[q[0],q[1],c.z1],[q[0],q[1],c.z1],c.m,c.g,o);quad([c.x,c.y,c.z0],[q[0],q[1],c.z0],[p[0],p[1],c.z0],[p[0],p[1],c.z0],c.m,c.g,o)}}});
const glaze=g=>{const Pt=(s,off,z)=>g.ax=='y'?[s,g.at+off,z]:[g.at+off,s,z];
 const fr=(s0,s1,z0,z1,d=.08)=>{const a=Pt(s0,-d,z0),c=Pt(s1,d,z1);box({x0:Math.min(a[0],c[0]),x1:Math.max(a[0],c[0]),y0:Math.min(a[1],c[1]),y1:Math.max(a[1],c[1]),z0,z1,m:'oak',g:g.g,nc:1})};
 const pane=()=>quad(Pt(g.a,0,g.z0),Pt(g.b,0,g.z0),Pt(g.b,0,g.z1),Pt(g.a,0,g.z1),'glass',g.g,{nc:1});
 if(g.bare){pane();return}
 const t=g.tr?.07:.13;fr(g.a,g.b,g.z1-t,g.z1);fr(g.a,g.b,g.z0,g.z0+t);fr(g.a,g.a+t,g.z0,g.z1);fr(g.b-t,g.b,g.z0,g.z1);
 const n=g.door||1,w=(g.b-g.a)/n;for(let i=1;i<n;i++)fr(g.a+w*i-t*.8,g.a+w*i+t*.8,g.z0,g.z1);
 if(g.door)fr(g.a,g.b,g.z0+3.1,g.z0+3.24,.06);pane()};
(H.G||[]).forEach(glaze);(H.LEAF||[]).forEach(l=>glaze(Object.assign({door:1},l)));
(H.RAIL||[]).forEach(r=>{const dx=r.b[0]-r.a[0],dy=r.b[1]-r.a[1],l=Math.hypot(dx,dy),n=Math.max(1,Math.round(l/4)),z=r.a[2],ax=Math.abs(dx)>Math.abs(dy),t=.045,hh=r.h||3.5;
 for(let i=0;i<=n;i++){const x=r.a[0]+dx*i/n,y=r.a[1]+dy*i/n;box({x0:x-t,x1:x+t,y0:y-t,y1:y+t,z0:z,z1:z+hh,m:'bronze',g:r.g,nc:1})}
 const x0=Math.min(r.a[0],r.b[0]),x1=Math.max(r.a[0],r.b[0]),y0=Math.min(r.a[1],r.b[1]),y1=Math.max(r.a[1],r.b[1]);
 [[hh-.08,hh+.02,.05],[hh*.657,hh*.657+.04,.02],[hh*.343,hh*.343+.04,.02]].forEach(([a,b,w])=>box(ax?{x0,x1,y0:y0-w,y1:y1+w,z0:z+a,z1:z+b,m:'bronze',g:r.g,nc:1}:{x0:x0-w,x1:x1+w,y0,y1,z0:z+a,z1:z+b,m:'bronze',g:r.g,nc:1}))});
(H.Q||[]).forEach(q=>{const z=q.z,r=(m,g)=>quad([q.x0,q.y0,z],[q.x1,q.y0,z],[q.x1,q.y1,z],[q.x0,q.y1,z],m,g,{nc:1});
 if(q.k=='meadow')r('meadow','roof');if(q.k=='rug')r(q.v?'rug2':'rug','int')});
return bat}
if(typeof module!='undefined')module.exports=buildGeo;
