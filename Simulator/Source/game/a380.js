import * as THREE from 'three';
import {fin,mir,cat} from './jet.js';
const {sin,cos,PI,abs,pow,sign,max,min,asin,floor}=Math;
// Real size: 72.7 m long, 79.8 m wide. Nose is at -z. The origin is near the centre of gravity
const Z0=-33,LEN=72.7;
const BODY=[[-33,.05,.05,.05,-1.45,2,0],[-32.55,.85,.80,.78,-1.38,2,0],[-31.4,1.62,1.62,1.45,-1.18,2,0],[-29.6,2.38,2.62,2.15,-.88,2.02,0],[-27.2,2.98,3.55,2.85,-.52,2.05,0],[-24,3.40,4.18,3.55,-.16,2.12,0],[-20.5,3.56,4.40,3.92,0,2.15,0],[-12,3.57,4.42,3.98,0,2.15,0],[0,3.57,4.42,3.98,0,2.15,0],[10,3.57,4.42,3.98,0,2.15,0],[16,3.50,4.36,3.70,.05,2.12,0],[22,3.05,4.02,2.95,.40,2.08,0],[28,2.28,3.22,2.05,1.05,2.04,0],[33,1.45,2.25,1.28,1.72,2,0],[37,.75,1.25,.68,2.28,2,0],[39.2,.32,.55,.30,2.62,2,0],[39.7,.03,.05,.03,2.72,2,0]];
const at=(z)=>{let k=0;while(k<BODY.length-2&&BODY[k+1][0]<z)k++;const a=BODY[k],b=BODY[k+1],t=max(0,min(1,(z-a[0])/(b[0]-a[0])));return a.map((v,i)=>v+(b[i]-v)*t);};
function body(nz,nr){const P=[],I=[],U=[],zs=[];for(let i=0;i<=nz;i++){const t=i/nz;zs.push(Z0+LEN*(t<.25?.25*pow(t/.25,1.5):t));}
  for(const z of zs){let k=0;while(k<BODY.length-2&&BODY[k+1][0]<z)k++;const n=BODY.length,A=BODY[max(0,k-1)],B=BODY[k],C=BODY[k+1],D=BODY[min(n-1,k+2)],t=(z-B[0])/(C[0]-B[0]);const g=q=>{const m1=(C[q]-A[q])/((C[0]-A[0])||1),m2=(D[q]-B[q])/((D[0]-B[0])||1),h=C[0]-B[0],t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*B[q]+(t3-2*t2+t)*h*m1+(-2*t3+3*t2)*C[q]+(t3-t2)*h*m2;};const w=max(.01,g(1)),tp=max(.01,g(2)),bt=max(.01,g(3)),y=g(4),e=g(5);
    for(let j=0;j<=nr;j++){const v=j/nr,a=(v-.25)*2*PI,c=cos(a),s=sin(a);P.push(w*sign(c)*pow(abs(c),2/e),y+(s>0?tp:bt)*sign(s)*pow(abs(s),2/e),z);U.push((z-Z0)/LEN,v);}}
  const m=nr+1;for(let i=0;i<nz;i++)for(let j=0;j<nr;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;I.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<=nz;i++){const a=i*m,b=a+nr,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l);}return g;}
const tex=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;};
function swirl(x,cx,cy,r,cols){for(let k=0;k<cols.length;k++){x.strokeStyle=cols[k];x.lineCap='round';for(let a=0;a<3;a++){const o=a*2.094+k*.42;x.beginPath();for(let i=0;i<=40;i++){const t=i/40,an=o+t*2.9,q=r*(.10+.95*t)*(1-k*.05);const X=cx+cos(an)*q,Y=cy+sin(an)*q;i?x.lineTo(X,Y):x.moveTo(X,Y);}x.lineWidth=r*(.13-.025*k);x.stroke();}}}
export const LIVERY=[{name:'VORTEX',tail:'#0c2a5e',mid:'#12508f',arc:['#1f86c9','#5fc4e8','#ffffff'],text:'#0c2a5e',reg:'VX-A07',nac:'#0c2a5e'},{name:'NORDVIK',tail:'#8a1b2b',mid:'#b02a3a',arc:['#d9545f','#f4b7a6','#fff4ea'],text:'#8a1b2b',reg:'NV-A12',nac:'#e8eaec'},{name:'SOLARA',tail:'#c96a12',mid:'#e08a1e',arc:['#f0ad3c','#ffd77a','#fff'],text:'#6b3a08',reg:'SL-A31',nac:'#c96a12'}];
function skinBody(L){const W=8192,H=2048,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),X=z=>(z-Z0)/LEN*W,Y=v=>(1-v)*H,px=W/LEN;
  x.fillStyle='#f3f4f4';x.fillRect(0,0,W,H);
  // grey belly with a sweeping edge
  x.fillStyle='#c3c9ce';x.fillRect(0,Y(.115),W,H*.115);x.fillRect(0,0,W,H*.115);
  // tail colour comes down onto the body
  for(const s of[0,1]){x.save();const g=x.createLinearGradient(X(18),0,X(34),0);g.addColorStop(0,L.mid);g.addColorStop(1,L.tail);x.fillStyle=g;x.beginPath();const y0=Y(s?.5:.5);if(!s){x.moveTo(X(17),y0);x.bezierCurveTo(X(24),y0+H*.02,X(28),Y(.30),X(31),Y(.12));x.lineTo(W,Y(.12));x.lineTo(W,y0);}else{x.moveTo(X(17),y0);x.bezierCurveTo(X(24),y0-H*.02,X(28),Y(.70),X(31),Y(.88));x.lineTo(W,Y(.88));x.lineTo(W,y0);}x.fill();x.restore();}
  // faint panel joints
  x.strokeStyle='rgba(60,70,80,.16)';x.lineWidth=2;for(let z=-29;z<38;z+=2.55){x.beginPath();x.moveTo(X(z),0);x.lineTo(X(z),H);x.stroke();}for(const v of[.13,.2,.31,.40,.5,.60,.69,.8,.87]){x.beginPath();x.moveTo(X(-31),Y(v));x.lineTo(X(37),Y(v));x.stroke();}
  for(let i=0;i<900;i++){x.fillStyle=`rgba(40,50,60,${.012+.02*((i*7919%97)/97)})`;x.fillRect((i*48271%W),(i*16807%H),30+(i*31%160),3+(i*17%30));}
  const ang=(y,z)=>{const b=at(z),d=(y-b[4])/(y>b[4]?b[2]:b[3]);return asin(sign(d)*pow(min(1,abs(d)),b[5]/2))/(2*PI);};   // height to how far round the body
  const both=(z,y,f)=>{for(const s of[0,1]){const v=s?.75-ang(y,z):.25+ang(y,z);x.save();x.translate(X(z),Y(v));x.scale(s?1:-1,s?-1:1);f(s);x.restore();}};
  const win=(z,y,w=.27,h=.40)=>both(z,y,()=>{x.fillStyle='#b4bbc0';x.beginPath();x.roundRect(-w*.72*px,-h*.66*px,w*1.44*px,h*1.32*px,w*.5*px);x.fill();const g=x.createLinearGradient(0,-h*.5*px,0,h*.5*px);g.addColorStop(0,'#070a0e');g.addColorStop(1,'#27323c');x.fillStyle=g;x.beginPath();x.roundRect(-w*.5*px,-h*.5*px,w*px,h*px,w*.42*px);x.fill();});
  const D1=[-26.2,-19.2,-8.2,9.6,21.5],D2=[-21.6,-6,11.8];const clear=(z,D)=>D.every(d=>abs(z-d)>1.05);
  for(let z=-27.8;z<27.6;z+=.56)if(clear(z,D1))win(z,-.55);for(let z=-24.8;z<22.4;z+=.56)if(clear(z,D2))win(z,2.22,.25,.36);
  const door=(z,y,h)=>both(z,y,()=>{x.strokeStyle='#59636b';x.lineWidth=4;x.beginPath();x.roundRect(-.55*px,-h*.55*px,1.1*px,h*1.1*px,14);x.stroke();x.fillStyle='#10161c';x.beginPath();x.roundRect(-.13*px,-h*.28*px,.26*px,.36*px,8);x.fill();x.fillStyle='#8a949b';x.fillRect(.18*px,.05*px,.24*px,.08*px);});for(const z of D1)door(z,-.9,1.95);for(const z of D2)door(z,1.95,1.9);
  for(const z of[-14.5,16.4])both(z,-3,s=>{if(s)return;x.strokeStyle='#7b858c';x.lineWidth=3;x.strokeRect(-1.4*px,-.75*px,2.8*px,1.5*px);});
  // cockpit windows
  both(-30.55,-.02,()=>0);for(const s of[0,1]){const V=(z,y)=>{const v=s?.75-ang(y,z):.25+ang(y,z);return[X(z),Y(v)];};const poly=(l,f)=>{x.fillStyle=f;x.beginPath();l.forEach((p,i)=>{const q=V(...p);i?x.lineTo(...q):x.moveTo(...q);});x.closePath();x.fill();};
    poly([[-31.02,-.02],[-30.36,.92],[-28.75,1.06],[-28.35,.12],[-30.2,-.16]],'#2a3036');poly([[-30.90,.04],[-30.33,.82],[-29.86,.88],[-30.12,-.04]],'#070a0d');poly([[-30.02,-.04],[-29.77,.89],[-29.22,.94],[-29.30,.02]],'#090d11');poly([[-29.18,.03],[-29.12,.94],[-28.82,.97],[-28.50,.18]],'#0b1015');}
  // name and registration
  both(-11.5,.85,()=>{x.fillStyle=L.text;x.font=`800 ${2.0*px}px "Arial Black",Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.save();x.scale(1.2,.80);x.fillText(L.name,0,0);x.restore();});
  both(17.2,.75,()=>{x.fillStyle='#39434b';x.font=`700 ${.82*px}px Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(L.reg,0,0);});both(-23,-2.1,()=>{x.fillStyle='#39434b';x.font=`700 ${.7*px}px Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('A380',0,0);});
  return tex(c);}
function skinWing(){const S=2048,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#b9c0c5';x.fillRect(0,0,S,S);let s=9;const R=()=>{s=s*16807%2147483647;return s/2147483647;};for(let i=0;i<700;i++){x.fillStyle=`rgba(${R()>.5?'255,255,255':'30,40,50'},${R()*.05})`;x.fillRect(R()*S,R()*S,20+R()*180,10+R()*120);}x.strokeStyle='rgba(40,50,58,.34)';x.lineWidth=2;for(let i=0;i<44;i++){x.beginPath();const y=R()*S;x.moveTo(0,y);x.lineTo(S/2,y-S*.30);x.moveTo(S,y);x.lineTo(S/2,y-S*.30);x.stroke();}for(let i=0;i<60;i++){const X=i/60*S;x.beginPath();x.moveTo(X,0);x.lineTo(X,S);x.globalAlpha=.4;x.stroke();x.globalAlpha=1;}return tex(c);}
function skinFin(L){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,L.mid);g.addColorStop(1,L.tail);x.fillStyle=g;x.fillRect(0,0,S,S);swirl(x,S*.56,S*.50,S*.34,L.arc);return tex(c);}
let WT=null;
export function makeA380(li=0,q=1){const L=LIVERY[li],J=new THREE.Group();WT=WT||skinWing();
  const paint=new THREE.MeshPhysicalMaterial({map:skinBody(L),color:0xc4c6c7,roughness:.30,metalness:.02,clearcoat:.8,clearcoatRoughness:.12}),wing=new THREE.MeshPhysicalMaterial({map:WT,color:0xb2b5b7,roughness:.42,metalness:.12,clearcoat:.25,clearcoatRoughness:.3}),finM=new THREE.MeshPhysicalMaterial({map:skinFin(L),roughness:.30,clearcoat:.8,clearcoatRoughness:.12}),plain=new THREE.MeshPhysicalMaterial({color:0xb6babc,roughness:.32,clearcoat:.6}),nacM=new THREE.MeshPhysicalMaterial({color:L.nac,roughness:.26,clearcoat:.9,clearcoatRoughness:.08,side:2}),chrome=new THREE.MeshStandardMaterial({color:0xd4d8db,metalness:1,roughness:.16}),dark=new THREE.MeshStandardMaterial({color:0x101214,roughness:.85}),hot=new THREE.MeshStandardMaterial({color:0x54504b,metalness:.9,roughness:.38,side:2}),tyre=new THREE.MeshStandardMaterial({color:0x141414,roughness:.92}),strut=new THREE.MeshStandardMaterial({color:0xc9ced1,metalness:.7,roughness:.32});
  const add=(g,m,p=J)=>{const o=new THREE.Mesh(g,m);p.add(o);return o;};
  add(body(q<1?60:150,q<1?32:72),paint);
  {const f=[];const g=new THREE.SphereGeometry(1,q<1?18:40,q<1?12:24);g.scale(4.25,2.15,15.5);g.translate(0,-2.75,.5);add(g,plain);}
  const uvw=(g,k)=>{const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(k==='fin'){u[i*2]=(z-20)/19;u[i*2+1]=(y-3)/16;}else{u[i*2]=x/84+.5;u[i*2+1]=.5-z/84;}}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g;};
  const ctl=[];const hinge=(g,a,b,mat,kind,side,k='w',par=J)=>{const p=new THREE.Vector3(...a),ax=new THREE.Vector3(...b).sub(p).normalize();uvw(g,k);g.translate(-p.x,-p.y,-p.z);const o=new THREE.Group();o.position.copy(p);par.add(o);const m=add(g,mat,o);ctl.push({o:m,ax,kind,side,p});return m;};
  // wing: [x, y, front z, back z]
  const W=[[2.9,-2.35,-15.2,5.4],[13.6,-1.25,-7.1,6.1],[26.6,.75,2.35,10.4],[38.9,3.15,11.4,15.4]],cor=(i,c)=>{const w=W[i];return[w[0],w[1],w[2]+(w[3]-w[2])*c];};const pt=(i,s,c)=>{const a=cor(i,c),b=cor(i+1,c);return a.map((v,k)=>v+(b[k]-v)*s);};const TH=[2.55,1.35,.72,.30];
  for(const s of[1,-1]){const M=g=>s>0?g:mir(g),X=p=>[p[0]*s,p[1],p[2]];
    for(let i=0;i<3;i++){add(uvw(M(fin(cor(i,0),cor(i+1,0),cor(i+1,1),cor(i,1),TH[i],TH[i+1],0,.74))),wing);}
    const panel=(i,s0,s1,kind,c0=.742,c1=1)=>{const g=M(fin(cor(i,0),cor(i+1,0),cor(i+1,1),cor(i,1),TH[i],TH[i+1],c0,c1,s0,s1));return hinge(g,X(pt(i,s0,c0)),X(pt(i,s1,c0)),wing,kind,s);};
    panel(0,.05,.985,'flap');panel(1,.02,.985,'flap');panel(2,.0,.14,'flap');panel(2,.155,.42,'ail');panel(2,.43,.68,'ail');panel(2,.69,.97,'ail');
    // spoilers lie on top of the wing
    for(const[i,a,b]of[[0,.55,.95],[1,.05,.30],[1,.32,.58],[1,.60,.86],[2,.02,.2],[2,.22,.40]]){const A=pt(i,a,.60),B=pt(i,b,.60),C=pt(i,b,.735),D=pt(i,a,.735),up=(TH[i]*(1-(a+b)/2)+TH[i+1]*(a+b)/2)*.40;for(const v of[A,B,C,D])v[1]+=up;hinge(M(fin(A,B,C,D,.05,.05)),X(A),X(B),wing,'spoil',s);}
    // slats move forward and down
    for(let i=0;i<3;i++)for(let k=0;k<2;k++){const s0=(i===0?.35:.02)+k*(i===0?.33:.49),s1=s0+(i===0?.31:.47);hinge(M(fin(pt(i,s0,-.006),pt(i,s1,-.006),pt(i,s1,.105),pt(i,s0,.105),TH[i]*.62*(1-s0)+TH[i+1]*.62*s0,TH[i]*.62*(1-s1)+TH[i+1]*.62*s1)),X(pt(i,s0,.10)),X(pt(i,s1,.10)),wing,'slat',s);}
    // flap track fairings
    for(const[i,a]of[[0,.42],[0,.86],[1,.42],[1,.9],[2,.10]]){const p=pt(i,a,.80),g=new THREE.SphereGeometry(1,14,10);g.scale(.34,.42,2.5-.35*i);g.translate(p[0]*s,p[1]-.50+.06*i,p[2]);add(uvw(g),wing);}
    // wing tip fence
    {const t=cor(3,0),b=cor(3,1),g=fin([t[0]+.02,t[1]-1.05,b[2]-2.2],[t[0]+.05,t[1]+1.35,b[2]-1.2],[t[0]+.05,t[1]+1.35,b[2]+.4],[t[0]+.02,t[1]-1.05,b[2]+.3],.10,.05);add(uvw(M(g)),wing);}
    // tail planes
    add(uvw(M(fin([1.2,1.75,25.6],[15.2,3.35,36.6],[15.2,3.35,40.4],[1.2,1.75,36.8],1.15,.35,0,.70))),wing);hinge(M(fin([1.2,1.75,25.6],[15.2,3.35,36.6],[15.2,3.35,40.4],[1.2,1.75,36.8],1.15,.35,.705,1,.10,.98)),X([2.6,1.91,34.6]),X([15,3.33,39.2]),wing,'elev',s);}
  add(uvw(fin([0,3.3,19.2],[0,17.6,32.6],[0,17.6,38.3],[0,3.3,34.2],1.35,.45,0,.70),'fin'),finM);{const a=[0,3.3,19.2],b=[0,17.6,32.6],c=[0,17.6,38.3],d=[0,3.3,34.2],p=(s,x)=>[0,1,2].map(i=>(a[i]+(b[i]-a[i])*s)*(1-x)+(d[i]+(c[i]-d[i])*s)*x);for(const[s0,s1]of[[.07,.50],[.51,.97]])hinge(fin(a,b,c,d,1.35,.45,.705,1,s0,s1),p(s0,.705),p(s1,.705),finM,'rud',1,'fin');}
  // engines
  const fans=[],nr=q<1?24:56;const lathe=(p,m)=>{const g=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0],a[1])),nr);g.rotateX(PI/2);return[g,m];};
  const fanTex=(()=>{const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#0a0c0e';x.fillRect(0,0,S,S);x.translate(S/2,S/2);for(let i=0;i<24;i++){x.save();x.rotate(i*PI/12);const g=x.createLinearGradient(-18,0,22,0);g.addColorStop(0,'#1b2025');g.addColorStop(.6,'#8d979e');g.addColorStop(1,'#3a4249');x.fillStyle=g;x.beginPath();x.moveTo(-6,60);x.bezierCurveTo(-24,130,-6,190,-22,250);x.lineTo(20,252);x.bezierCurveTo(28,190,20,130,8,60);x.fill();x.restore();}return tex(c);})();
  for(const[ex,iw,f,out]of[[14.6,1,.077,0],[25.6,1,.923,1]])for(const s of[1,-1]){const le=pt(iw,f,0),E=new THREE.Group();E.position.set(ex*s,le[1]-2.55+out*.15,le[2]-4.6);J.add(E);
    const[g1]=lathe([[1.50,.9],[1.47,.45],[1.52,.12],[1.63,0],[1.74,.10],[1.86,.55],[1.95,1.5],[1.93,2.9],[1.74,4.4],[1.56,5.4],[1.52,5.4],[1.60,4.2],[1.60,2.4]]);add(g1,nacM,E);const[g2]=lathe([[1.485,.62],[1.47,.42],[1.525,.10],[1.635,-.02],[1.75,.09],[1.86,.50]]);add(g2,chrome,E);
    const[g3]=lathe([[1.10,4.6],[1.12,5.5],[.86,6.5],[.80,6.5],[.86,5.6]]);add(g3,hot,E);const cone=new THREE.ConeGeometry(.62,1.7,nr);cone.rotateX(PI/2);cone.translate(0,0,7.0);add(cone,hot,E);const bk=new THREE.CircleGeometry(1.6,nr);bk.translate(0,0,1.75);bk.rotateY(PI);bk.translate(0,0,3.6);add(bk,dark,E);
    const fg=new THREE.CircleGeometry(1.50,nr);fg.rotateY(PI);const fan=add(fg,new THREE.MeshStandardMaterial({map:fanTex,roughness:.45,metalness:.55}),E);fan.position.z=1.05;fans.push(fan);const sp=new THREE.ConeGeometry(.40,.85,28);sp.rotateX(-PI/2);sp.translate(0,0,-.38);add(sp,dark,fan);const sw=new THREE.TorusGeometry(.2,.035,6,20,4.4);sw.translate(0,0,-.40);add(sw,plain,fan);
    // pylon
    const py=fin([0,1.72,.9],[0,2.62-out*.1,3.6],[0,2.62-out*.1,8.4],[0,1.35,6.2],.55,.6);add(uvw(py),wing,E);}
  // landing gear
  const gear=[],wheelG=(()=>{const g=new THREE.CylinderGeometry(.70,.70,.50,q<1?14:28);g.rotateZ(PI/2);return g;})(),hubG=(()=>{const g=new THREE.CylinderGeometry(.34,.34,.52,16);g.rotateZ(PI/2);return g;})(),wheels=[];
  const leg=(x,y,z,h,ax,wd,fold)=>{const G=new THREE.Group();G.position.set(x,y,z);J.add(G);const cy=(r0,r1,a,b)=>{const d=new THREE.Vector3().subVectors(b,a),g=new THREE.CylinderGeometry(r1,r0,d.length(),14);g.translate(0,d.length()/2,0);const m=add(g,strut,G);m.position.copy(a);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());};const V=(a,b,c)=>new THREE.Vector3(a,b,c);cy(.24,.24,V(0,-h*.55,0),V(0,0,0));cy(.15,.15,V(0,-h,0),V(0,-h*.5,0));cy(.09,.09,V(0,-h*.55,0),V(0,-.1,fold==='nose'?-1.9:2.0));const B=new THREE.Group();B.position.set(0,-h,0);G.add(B);const L2=ax.length>1?ax[ax.length-1]-ax[0]:0;if(L2){const g=new THREE.BoxGeometry(.22,.26,L2);const m=add(g,strut,B);}for(const a of ax){const e=new THREE.CylinderGeometry(.08,.08,wd*2,8);e.rotateZ(PI/2);add(e,strut,B).position.z=a;for(const w of[-wd,wd]){const m=add(wheelG,tyre,B);m.position.set(w,0,a);add(hubG,strut,m);wheels.push(m);}}gear.push({G,fold,h,y,B});return G;};
  // the ground is 6.7 m under the origin when the wheels carry the weight
  leg(0,-3.6,-27.6,2.4,[0],.55,'nose');for(const s of[1,-1]){leg(6.2*s,-2.7,1.4,3.3,[-.86,.86],.68,s>0?'inR':'inL');leg(2.75*s,-3.2,4.9,2.8,[-1.65,0,1.65],.76,'back');}
  const door=(x,y,z,w,l,side)=>{const g=new THREE.BoxGeometry(.06,w,l);g.translate(0,-w/2,0);const m=add(g,plain);m.position.set(x,y,z);gear.push({door:m,side});};for(const s of[1,-1]){door(.62*s,-3.95,-27.4,1.0,2.7,s);door(4.5*s,-4.35,3.2,1.9,5.4,s);}
  // lights
  const lamp=(c,p,r=.11)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),new THREE.MeshBasicMaterial({color:c}));m.position.set(...p);J.add(m);return m;};const col=(r,g,b)=>new THREE.Color(r,g,b);J.lights={navR:lamp(col(0,7,1.5),[39,3.2,12.2]),navL:lamp(col(9,.2,.15),[-39,3.2,12.2]),strobe:[lamp(col(20,20,24),[39.05,3.25,15.2]),lamp(col(20,20,24),[-39.05,3.25,15.2]),lamp(col(20,20,24),[0,2.75,39.8])],beacon:[lamp(col(12,.3,.2),[0,4.5,-3],.16),lamp(col(12,.3,.2),[0,-4.95,1],.16)],land:[lamp(col(16,15,13),[4.2,-2.2,-13.6],.2),lamp(col(16,15,13),[-4.2,-2.2,-13.6],.2),lamp(col(14,13,11),[0,-5,-27.9],.13)]};
  J.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)o.castShadow=o.receiveShadow=true;});J.mats=[paint,wing,finM,plain,nacM,chrome,strut];
  const Q=new THREE.Quaternion();
  // f 0..1 flaps, sl slats, sp spoilers, g gear 1 = down, r p y stick, n fan speed
  J.move=({f=0,sp=0,g=1,r=0,p=0,y=0,n=.3,dt=.016,v=0,t=0,ground=false})=>{for(const c of ctl){let a=0;const s=c.side;if(c.kind==='flap')a=-f*.62;else if(c.kind==='ail')a=r*s*.36-f*.12;else if(c.kind==='spoil')a=max(sp,max(0,r*s-.25)*.6)*.85;else if(c.kind==='elev')a=p*.36;else if(c.kind==='rud')a=y*.35;else if(c.kind==='slat')a=0;
      if(c.kind==='slat'){c.o.position.set(0,-.34*f**.5,-.55*f**.5);c.o.quaternion.setFromAxisAngle(c.ax,s*.42*f**.5);}else{const dir=c.kind==='rud'?1:-s;c.o.quaternion.setFromAxisAngle(c.ax,a*dir);if(c.kind==='flap')c.o.position.set(0,-.30*f,1.55*f);}}
    for(const k of gear){if(k.door){k.door.rotation.z=k.side*(g>.02?.12+1.1*(1-min(1,g*1.4))*0:PI/2*0);k.door.visible=g>.03;}else{const u=1-g;k.G.visible=g>.02;k.G.rotation.set(k.fold==='nose'?-u*1.65:k.fold==='back'?u*1.6:0,0,k.fold==='inR'?-u*1.5:k.fold==='inL'?u*1.5:0);}}
    for(const w of wheels)w.rotation.x-=v*dt/.7;for(const q of fans)q.rotation.z+=(.05+n)*46*dt;
    const l=J.lights,b=t%1.2<.09,s2=t%1.1;for(const o of l.beacon)o.visible=b;for(const o of l.strobe)o.visible=s2<.05||s2>.14&&s2<.19;for(const o of l.land)o.visible=g>.5;};
  J.move({});return J;}
