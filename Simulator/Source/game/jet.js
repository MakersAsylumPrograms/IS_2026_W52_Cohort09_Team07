import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const {sin,cos,PI,abs,pow,sign,max,min,sqrt}=Math;
export const cat=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
// turns a list of cross sections [z, half width, top, bottom, middle height, sharpness, x shift] into a smooth body
function loft(S,nz=70,nr=40,capB=false){const P=[],I=[];for(let i=0;i<=nz;i++){const u=i/nz*(S.length-1),k=min(S.length-2,u|0),t=u-k,g=q=>cat(S[max(0,k-1)][q],S[k][q],S[k+1][q],S[min(S.length-1,k+2)][q],t);const z=g(0),w=max(.005,g(1)),tp=max(.005,g(2)),bt=max(.005,g(3)),y=g(4),e=g(5),xs=g(6);for(let j=0;j<nr;j++){const a=j/nr*2*PI,c=cos(a),s=sin(a);P.push(xs+w*sign(c)*pow(abs(c),2/e),y+(s>0?tp:bt)*sign(s)*pow(abs(s),2/e),z);}}
  for(let i=0;i<nz;i++)for(let j=0;j<nr;j++){const a=i*nr+j,b=i*nr+(j+1)%nr,c=a+nr,d=b+nr;I.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;}
// flat surface like a wing. corners: root front, tip front, tip back, root back as [x,y,z]; c0..c1 is the part of the chord used
export function fin(A,B,C,D,t0,t1,c0=0,c1=1,s0=0,s1=1){const ns=10,nc=16,P=[],I=[],V=a=>new THREE.Vector3(...a),a=V(A),b=V(B),c=V(C),d=V(D),n=b.clone().sub(a).cross(d.clone().sub(a)).normalize(),th=x=>1.9*sqrt(x+.0006)*(1-x)*(1-.35*x)+.05;
  for(const sd of[1,-1])for(let i=0;i<=ns;i++)for(let j=0;j<=nc;j++){const s=s0+(s1-s0)*i/ns,q=j/nc,x=c0+(c1-c0)*(c0?q:q*q*.55+q*.45),L=a.clone().lerp(b,s),T=d.clone().lerp(c,s),p=L.lerp(T,x);let h=(t0+(t1-t0)*s)*.5*th(x);if(j===0&&c0===0||j===nc)h*=.12;p.addScaledVector(n,sd*h);P.push(p.x,p.y,p.z);}
  const m=(ns+1)*(nc+1);for(let k=0;k<2;k++)for(let i=0;i<ns;i++)for(let j=0;j<nc;j++){const a=k*m+i*(nc+1)+j,b=a+1,c=a+nc+1,d=c+1;k?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d);}
  const edge=(f,fl)=>{for(let j=0;j<nc;j++){const a=f+j,b=a+1,c=a+m,d=b+m;fl?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d);}};edge(0,false);edge(ns*(nc+1),true);for(let i=0;i<ns;i++){for(const[j,f]of[[0,1],[nc,0]]){const a=i*(nc+1)+j,b=a+nc+1,c=a+m,d=b+m;f?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c);}}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();
  // smooth over the skin, keep edges sharp
  const p=g.attributes.position,nn=g.attributes.normal,map=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();(map.get(k)||map.set(k,[]).get(k)).push(i);}const O=nn.array.slice();for(const l of map.values())for(const i of l){let x=0,y=0,z=0;for(const j of l){const dt=O[i*3]*O[j*3]+O[i*3+1]*O[j*3+1]+O[i*3+2]*O[j*3+2];if(dt>.75){x+=O[j*3];y+=O[j*3+1];z+=O[j*3+2];}}const q=Math.hypot(x,y,z)||1;nn.setXYZ(i,x/q,y/q,z/q);}
  return g;}
export const mir=g=>{const m=g.clone();m.scale(-1,1,1);if(m.index){const a=m.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t;}}else for(const k in m.attributes){const at=m.attributes[k],s=at.itemSize;for(let i=0;i<at.count;i+=3)for(let q=0;q<s;q++){const t=at.array[i*s+q];at.array[i*s+q]=at.array[(i+1)*s+q];at.array[(i+1)*s+q]=t;}}if(m.attributes.normal){const n=m.attributes.normal;/* scale() already turned them */}return m;};
function uv(g,mode){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(mode==='side'){u[i*2]=.5+(y)/14*(1);u[i*2+1]=.5-z/21;}else{const s=abs(n.getX(i))>.8&&mode!=='top'?y*.6:0;u[i*2]=.5+(x+s)/14.5;u[i*2+1]=.5-z/21;}}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g;}
function skin(c1,c2,mark,seed){let s=seed;const R=()=>{s=(s*16807)%2147483647;return s/2147483647;},S=2048,mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c;},A=mk(),B=mk(),a=A.getContext('2d'),b=B.getContext('2d');
  a.fillStyle=c1;a.fillRect(0,0,S,S);b.fillStyle='#808080';b.fillRect(0,0,S,S);
  // two tone paint with soft edges
  a.filter='blur(14px)';a.fillStyle=c2;for(let i=0;i<13;i++){a.beginPath();const x=R()*S,y=R()*S,r=130+R()*230;for(let k=0;k<9;k++){const t=k/9*6.283,q=r*(.6+R()*.6);a.lineTo(x+cos(t)*q,y+sin(t)*q*1.5);}a.fill();a.save();a.translate(S,0);a.scale(-1,1);a.fill();a.restore();}a.filter='none';
  for(let i=0;i<2600;i++){a.fillStyle=`rgba(${R()>.5?'255,255,255':'0,0,0'},${R()*.028})`;const w=8+R()*90,h=8+R()*150;a.fillRect(R()*S,R()*S,w,h);}
  // panels, drawn the same on both sides
  const line=(x1,y1,x2,y2,w=2.2)=>{for(const m of[0,1]){const q=x=>m?S-x:x;a.strokeStyle='rgba(18,22,26,.62)';a.lineWidth=w;a.beginPath();a.moveTo(q(x1),y1);a.lineTo(q(x2),y2);a.stroke();a.strokeStyle='rgba(255,255,255,.13)';a.lineWidth=1.4;a.beginPath();a.moveTo(q(x1)+2.2,y1+2.2);a.lineTo(q(x2)+2.2,y2+2.2);a.stroke();b.strokeStyle='#1c1c1c';b.lineWidth=w+1;b.beginPath();b.moveTo(q(x1),y1);b.lineTo(q(x2),y2);b.stroke();}};
  const saw=(x,y,w,h)=>{const n=3,t=h*.12;let px=x,py=y;for(let i=1;i<=n*2;i++){const nx=x+w*i/(n*2),ny=y+(i&1?-t:0);line(px,py,nx,ny);px=nx;py=ny;}line(x+w,y,x+w,y+h);px=x;py=y+h;for(let i=1;i<=n*2;i++){const nx=x+w*i/(n*2),ny=y+h+(i&1?t:0);line(px,py,nx,ny);px=nx;py=ny;}line(x,y,x,y+h);};
  for(let i=0;i<26;i++)saw(1040+R()*900,60+R()*1850,40+R()*130,50+R()*170);
  for(const y of[330,520,700,905,1090,1270,1480,1660,1830])line(1024,y,1024+190+R()*60,y+(R()-.5)*30);for(const x of[1110,1190])line(x,300,x+30,1880);for(const k of[0,1,2,3])line(1290+k*170,980+k*105,1290+k*170+20,1500+k*25);line(1230,1390,1960,1470);line(1230,1050,1960,1360);
  a.fillStyle='rgba(20,22,24,.5)';for(let i=0;i<900;i++){const x=1040+R()*930,y=60+R()*1900;a.fillRect(x,y,2,2);a.fillRect(S-x,y,2,2);}
  // soot near the engines, worn front edges
  const g=a.createLinearGradient(0,1700,0,1960);g.addColorStop(0,'rgba(20,18,16,0)');g.addColorStop(1,'rgba(20,18,16,.6)');a.fillStyle=g;a.fillRect(780,1700,488,300);
  if(mark){a.fillStyle='rgba(28,32,36,.75)';a.font='700 74px Arial Narrow,Arial';a.textAlign='center';a.fillText('07',1650,1400);a.fillText('07',400,1400);}
  const T=c=>{const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.wrapS=t.wrapT=1000;return t;},m=T(A);m.colorSpace=THREE.SRGBColorSpace;return{map:m,bumpMap:T(B)};}
export function makeJet({c1='#7d868d',c2='#5e676f',mark=true,seed=5,glow=0xff8a3a}={}){
  const J=new THREE.Group(),sk=skin(c1,c2,mark,seed),body=new THREE.MeshPhysicalMaterial({...sk,bumpScale:1.2,metalness:.32,roughness:.46,clearcoat:.12,clearcoatRoughness:.5}),dark=new THREE.MeshStandardMaterial({color:0x090a0b,roughness:.9}),metal=new THREE.MeshStandardMaterial({color:0x5a5148,metalness:.95,roughness:.34,side:2}),glass=new THREE.MeshPhysicalMaterial({color:0x140f06,metalness:.55,roughness:.05,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.7});
  const parts=[],add=(g,m='top')=>{parts.push(uv(g.index?g.toNonIndexed():g,m));};
  add(loft([[-10.1,.02,.02,.02,-.16,1.7,0],[-9.3,.22,.17,.15,-.15,1.7,0],[-8.1,.50,.36,.30,-.10,1.65,0],[-6.6,.80,.56,.46,-.03,1.62,0],[-5,.98,.70,.58,.04,1.65,0],[-3.3,1.10,.80,.68,.08,1.8,0],[-1.2,1.35,.84,.74,.10,2.1,0],[1.5,1.62,.80,.74,.10,2.3,0],[4.2,1.66,.68,.68,.08,2.4,0],[6.4,1.56,.54,.56,.06,2.5,0],[7.6,1.42,.44,.46,.04,2.6,0]],110,48));
  // intake boxes beside the body
  const duct=loft([[-3.9,.40,.50,.62,-.12,5,1.42],[-3.2,.47,.56,.68,-.10,5,1.50],[-1,.60,.60,.70,-.05,4,1.50],[1.8,.66,.58,.66,0,3,1.40],[4.6,.62,.50,.56,.02,2.6,1.15],[7.2,.56,.44,.48,.03,2.4,.95]],46,36);add(duct);add(mir(duct));
  // spine behind the cockpit
  add(loft([[-3.9,.03,.03,.03,.66,2,0],[-3.1,.40,.44,.3,.62,2,0],[-1.6,.46,.46,.3,.62,2,0],[1.5,.40,.34,.3,.58,2,0],[5,.22,.16,.2,.50,2,0],[7,.05,.03,.05,.42,2,0]],36,24));
  const both=(...a)=>{const g=fin(...a);add(g);add(mir(g));};
  both([.7,.02,-6.4],[1.95,.02,-2.6],[1.95,.02,1],[.7,.02,1],.20,.10);              // front edge strakes
  const wr=[1.5,.04,-2.3],wt=[6.75,-.06,2.75],wb=[6.75,-.06,4.0],wd=[1.5,.04,4.6];both(wr,wt,wb,wd,.30,.085,0,.79);
  const flapG=(s0,s1)=>fin(wr,wt,wb,wd,.30,.085,.797,1,s0,s1);
  const hull=mergeGeometries(parts.map(g=>{for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g;}));const H=new THREE.Mesh(hull,body);J.add(H);
  const ctl={},hinge=(name,g,p,ax,md)=>{g.translate(-p[0],-p[1],-p[2]);const q=g.clone();q.translate(...p);uv(q,md);g.setAttribute('uv',q.attributes.uv);const o=new THREE.Group();o.position.set(...p);const m=new THREE.Mesh(g,body);const h=new THREE.Group();h.add(m);o.add(h);J.add(o);ctl[name]={h,ax:new THREE.Vector3(...ax).normalize()};};
  const at=(s,x)=>{const L=wr.map((v,i)=>v+(wt[i]-v)*s),T=wd.map((v,i)=>v+(wb[i]-v)*s);return L.map((v,i)=>v+(T[i]-v)*x);};
  for(const s of[1,-1]){const M=g=>s>0?g:mir(g),X=p=>[p[0]*s,p[1],p[2]];
    const h0=at(.06,.797),h1=at(.97,.797),ax=h1.map((v,i)=>v-h0[i]);hinge('flap'+s,M(flapG(.06,.5)),X(h0),[ax[0],ax[1]*s,ax[2]*s]);hinge('ail'+s,M(flapG(.515,.97)),X(at(.515,.797)),[ax[0],ax[1]*s,ax[2]*s]);
    hinge('stab'+s,M(fin([1.55,.02,5.1],[4.35,.02,7.15],[4.35,.02,8.15],[1.55,.02,8.55],.17,.06)),X([1.6,.02,6.9]),[1,0,0]);
    const c=27*PI/180,tp=(y,z)=>[1.28+y*sin(c),.42+y*cos(c),z],a=tp(0,3.3),b=tp(3.05,6.15),d=tp(3.05,7.35),e=tp(0,7.0);const v=M(fin(a,b,d,e,.19,.07,0,.70));uv(v,'side');J.add(new THREE.Mesh(v,body));
    const r0=[0,1,2].map(i=>a[i]+(e[i]-a[i])*.71),r1=[0,1,2].map(i=>b[i]+(d[i]-b[i])*.71);hinge('rud'+s,M(fin(a,b,d,e,.19,.07,.71,1,.06,.94)),X(r0),[(r1[0]-r0[0])*s,r1[1]-r0[1],r1[2]-r0[2]],'side');
    // intake mouth
    const w=new THREE.Mesh(new THREE.PlaneGeometry(.86,1.10,1,1),dark);w.position.set(1.42*s,-.18,-3.93);w.rotation.set(0,PI,0);J.add(w);const lip=new THREE.Mesh(new THREE.BoxGeometry(.05,1.2,1.1),body);lip.position.set(1.02*s,-.16,-4.1);lip.rotation.y=.05*s;J.add(lip);
    // nozzle
    const pts=[[.70,0],[.72,.25],[.66,.8],[.55,1.35],[.52,1.36],[.60,.8],[.62,.2],[.40,.1]].map(p=>new THREE.Vector2(p[0],p[1]));const nz=new THREE.LatheGeometry(pts,30);{const p=nz.attributes.position;for(let i=0;i<p.count;i++){const an=Math.atan2(p.getZ(i),p.getX(i)),k=1+.028*(Math.round(an/(2*PI)*30)%2);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}nz.computeVertexNormals();}
    const N=new THREE.Mesh(nz,metal);N.rotation.x=PI/2;N.position.set(.74*s,.03,7.15);N.scale.set(.86,1,.86);J.add(N);
    const core=new THREE.Mesh(new THREE.CircleGeometry(.46,24),new THREE.MeshBasicMaterial({color:new THREE.Color(glow).multiplyScalar(5)}));core.position.set(.74*s,.03,7.5);J.add(core);(J.cores=J.cores||[]).push(core);
    const fl=new THREE.Mesh(new THREE.CylinderGeometry(.08,.44,1,20,12,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2,uniforms:{uT:{value:0},uP:{value:1}},vertexShader:`varying vec2 vU;varying float vF;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 vU;varying float vF;uniform float uT,uP;void main(){float y=clamp(vU.y,0.,1.);float d=.62+.38*sin(y*34.-uT*22.);float f=pow(1.-y,1.6);vec3 c=mix(vec3(1.2,.42,.10),vec3(.45,.60,1.6),smoothstep(.55,.0,y));gl_FragColor=vec4(c*f*(.35+d*.9)*vF*vF*3.4*uP,1.);}`}));
    fl.geometry.translate(0,.5,0);fl.rotation.x=PI/2;fl.position.set(.74*s,.03,8.4);J.add(fl);(J.flames=J.flames||[]).push(fl);
    const nav=new THREE.Mesh(new THREE.SphereGeometry(.06,8,8),new THREE.MeshBasicMaterial({color:s>0?new THREE.Color(0,6,1.2):new THREE.Color(8,.3,.2)}));nav.position.set(6.75*s,-.06,3.1);J.add(nav);}
  const can=new THREE.Mesh(loft([[-7.35,.02,.02,.1,.34,2,0],[-6.8,.30,.26,.1,.40,2,0],[-5.9,.47,.50,.1,.46,2,0],[-4.9,.52,.60,.1,.52,2,0],[-3.9,.46,.52,.1,.56,2,0],[-3.1,.36,.42,.1,.60,2,0]],40,36),glass);J.add(can);
  const fr=new THREE.Mesh(new THREE.TorusGeometry(.5,.028,6,30,PI),dark);fr.position.set(0,.5,-5.75);fr.scale.set(.97,1.02,1);J.add(fr);
  const pit=new THREE.Mesh(new THREE.CylinderGeometry(.012,.03,1,8),metal);pit.rotation.x=-PI/2;pit.position.set(0,-.17,-10.5);J.add(pit);
  J.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!(o.material.isMeshBasicMaterial)){o.castShadow=o.receiveShadow=true;}});
  J.ctl=ctl;J.mats=[body,metal,glass,dark];
  J.move=(r,p,y,th,t)=>{const q=(n,a)=>ctl[n].h.quaternion.setFromAxisAngle(ctl[n].ax,a);q('ail1',-r*.42);q('ail-1',r*.42);q('flap1',-r*.15-p*.12);q('flap-1',r*.15-p*.12);q('stab1',p*.34-r*.14);q('stab-1',p*.34+r*.14);q('rud1',-y*.35);q('rud-1',-y*.35);for(const f of J.flames){f.scale.set(1,1.2+th*4.6+.25*sin(t*61)*th,1);f.material.uniforms.uT.value=t;f.material.uniforms.uP.value=.25+th;}for(const c of J.cores)c.material.color.setHex(glow).multiplyScalar(1.5+th*5);};
  return J;}
