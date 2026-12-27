import * as THREE from 'three';
import {AIRPORT as A} from './world.js';
import {MV,BUILTF} from './glsl.js';
import {makeA380} from './a380.js';
const {sin,cos,PI,abs,floor,max}=Math;
const G=[-1,0,0],wall=[.62,.63,.63],grey=[.36,.37,.38],dk=[.10,.105,.11],roof=[.50,.51,.52],yel=[.72,.47,.05],red=[.62,.06,.04],blu=[.05,.13,.34],wht=[.82,.83,.83];
const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,t=new Float32Array(n*3);for(let i=0;i<n;i++)t.set(c,i*3);g.setAttribute('tint',new THREE.BufferAttribute(t,3));g.deleteAttribute('uv');return g;};
function merge(l){let n=0;for(const g of l)n+=g.attributes.position.count;const o=new THREE.BufferGeometry();for(const k of['position','normal','tint']){const a=new Float32Array(n*3);let i=0;for(const g of l){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length;}o.setAttribute(k,new THREE.BufferAttribute(a,3));}return o;}
// everything here is in the runway's own frame: x right of the runway, y up, z backwards along it
export function buildAirport(E){const l=[],B=(c,u,v,y,L,W,H,ry=0)=>{const g=new THREE.BoxGeometry(W,H,L);if(ry)g.rotateY(ry);g.translate(v,y+H/2,-u);l.push(paint(g,c));},cyl=(c,u,v,y,r0,r1,H,n=24)=>{const g=new THREE.CylinderGeometry(r1,r0,H,n);g.translate(v,y+H/2,-u);l.push(paint(g,c));};
  let sd=5;const R=()=>{sd=sd*16807%2147483647;return sd/2147483647;};
  // terminal: a long glass hall under a curved roof
  {const L=940,n=94;for(let i=0;i<n;i++){const u=-L/2+(i+.5)*L/n,w=1;const g=[];}
    B(G,0,672,0,L,30,16);B(wall,0,672,0,L+1,31,1.1);B(wall,0,672,7.4,L+.6,30.8,.9);B(G,0,712,0,560,52,24);B(wall,0,712,0,561,53,1.2);B(wall,0,712,11.4,561,52.8,1);for(let i=-23;i<=23;i++)B(wht,i*20,656.4,0,.7,.7,17);
    const S=[];const nu=2,nv=26,P=[],I=[];for(let j=0;j<=nv;j++){const t=j/nv,v=648+t*98,y=16.6+10.5*sin(PI*(.08+t*.80))+2.5*t;for(const u of[-L/2-9,L/2+9])for(const o of[0,1.1])P.push(v,y+o,-u);}for(let j=0;j<nv;j++){const a=j*4,b=a+4;I.push(a+1,b+1,a+3,b+1,b+3,a+3,a,a+2,b,b,a+2,b+2,a,b,a+1,b,b+1,a+1,a+2,a+3,b+2,b+2,a+3,b+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const h=g.toNonIndexed();h.computeVertexNormals();l.push(paint(h,roof));
    for(let i=-4;i<=4;i++){const u=i*110;B(wall,u-26,650,4.6,3.4,34,3.6);B(G,u-26,649,5.5,3.5,30,1.7);cyl(grey,u-26,634,0,2.4,2.4,8.6);B(wall,u-20,628,4.4,15,3.4,3.5,.62);cyl(grey,u-23,630,0,.5,.5,4.4,10);cyl(wall,u-13.5,623,4.2,2.2,2.2,4,18);cyl(grey,u-13.5,623,0,.6,.6,4.2,10);B(dk,u-13.5,623,0,2.6,4.4,1.2);}
    B(wht,0,690,28,60,1.2,7);}
  // control tower
  {const u=-640,v=700;cyl(wall,u,v,0,7.5,5.2,52,32);cyl(wall,u,v,52,5.2,10,6,32);cyl(G,u,v,58,9.6,11.2,6.4,32);cyl(wht,u,v,64.4,11.6,11.2,1.3,32);cyl(grey,u,v,65.7,4,3,3,20);cyl(red,u,v,68.7,.3,.12,13,8);B(wall,u,v+22,0,46,36,9);B(G,u,v+22,2.4,46.4,36.4,2.2);}
  // hangars
  for(const[u,c]of[[1210,blu],[1350,wall],[1490,wall]]){B([.55,.56,.57],u,590,0,124,96,30);B(dk,u,541.6,0,104,1,24);for(let k=-3;k<=3;k++)B([.42,.43,.44],u+k*16,541,0,14.6,.6,23);B(c,u,541.2,25,124.4,1,4);const g=new THREE.CylinderGeometry(62,62,97,40,1,false,-.94,1.88);g.scale(1,.42,1);g.rotateX(PI/2);g.rotateY(PI/2);g.translate(590,30-62*cos(.94)*.42,-u);l.push(paint(g,roof));}
  // fuel tanks, fire station, offices, hotel
  for(let i=0;i<6;i++){cyl(wht,-1330+(i%3)*46,560+floor(i/3)*48,0,18,18,15,36);cyl(wall,-1330+(i%3)*46,560+floor(i/3)*48,15,18.2,3,2.4,36);}B(red,-1000,560,0,56,26,10);for(let k=-2;k<=2;k++)B(wht,-1000+k*10,546.8,0,7,.5,7);B(wall,-1000,582,0,8,8,19);
  for(const[u,v,h,L,W]of[[-300,985,42,70,22],[-180,985,30,60,20],[260,990,54,46,30],[420,985,26,80,22],[760,900,17,120,60],[960,900,14,140,60],[-560,900,15,90,60]]){B(G,u,v,0,L,W,h);B(wall,u,v,0,L+.8,W+.8,1.2);for(let y=6;y<h;y+=6)B(wall,u,v,y,L+.5,W+.5,1);B(grey,u,v,h,L*.4,W*.5,3);}
  // cars
  const cc=[[.6,.6,.62],[.07,.07,.08],[.45,.05,.04],[.05,.12,.3],[.78,.78,.77],[.25,.27,.28],[.2,.24,.18]];for(let r=0;r<7;r++)for(let i=0;i<150;i++)if(R()<.72){const u=-418+i*2.8*2,v=838+r*18+(i%2?0:6),c=cc[floor(R()*7)];if(u>415)continue;B(c,u,v,.35,1.8,4.4,.75);B(dk,u,v+.2,1.1,1.6,2.3,.55);}
  // trucks, stairs and carts at the gates
  for(let i=-4;i<=4;i++){const u=i*110;for(const[du,dv,L,W,H,c]of[[24,592,9,2.6,3.2,wht],[30,604,7,2.5,2.9,yel],[-34,585,11,2.7,3.4,wht],[36,570,3.4,2,1.7,yel]]){if(R()<.2)continue;B(c,u+du,dv+R()*8,.7,L,W,H);B(dk,u+du,dv,.0,L*.9,W*.9,.9);B(G,u+du+L*.5,dv,1.7,.4,W*.8,1);}for(let k=0;k<4;k++)B(grey,u+18-k*3.4,612,.5,2.6,1.7,1.5);}
  // light masts, radar, windsock, fence
  for(let i=-5;i<=5;i++){const u=i*180;cyl(grey,u,560+ (abs(i)%2?0:0)+84,0,.45,.25,30,8);B(wht,u,644,30,6,.8,1.4);}B(red,1650,520,0,3,3,24);{const g=new THREE.BoxGeometry(.6,5,17);g.translate(520,27,-1650);l.push(paint(g,red));}
  cyl(wht,-1700,-110,0,.12,.1,7,8);{const g=new THREE.CylinderGeometry(.35,.7,4,12,1,true);g.rotateZ(PI/2-.25);g.translate(-108,6.6,1700);l.push(paint(g,[.85,.28,.04]));}
  for(const s of[-1,1])for(const[u,v]of[[-1600,-75],[1600,75]])B([.7,.25,.04],u,v*s*0+v,0,9,3,3);
  // sea wall and approach light pier
  for(const s of[1,-1])for(let k=1;k<=15;k++){const u=s*(2000+k*60);B(grey,u,0,-14,.6,k%5===0?26:10,13.4+.5);for(const w of[-4,4])cyl(grey,u,w,-60,.35,.35,60,6);}
  const M=new THREE.Mesh(merge(l),new THREE.ShaderMaterial({uniforms:E.W.U,vertexShader:MV,fragmentShader:BUILTF,side:2}));const root=new THREE.Group();root.position.set(A.x,A.y,A.z);root.rotation.y=A.yaw;root.add(M);root.updateMatrixWorld(true);M.frustumCulled=false;const cast=new THREE.Mesh(M.geometry);cast.matrixAutoUpdate=false;cast.matrix.copy(M.matrixWorld);cast.matrixWorld.copy(M.matrixWorld);
  // parked planes
  const parked=[];const m1=makeA380(1,.5),m2=makeA380(2,.5),m0=makeA380(0,.5);for(const m of[m0,m1,m2])m.move({f:0,g:1,n:0});[[-440,1],[-220,0],[-110,2],[110,1],[330,0],[440,2]].forEach(([u,k])=>{const o=[m0,m1,m2][k].clone();o.position.set(591.5,6.7,-u);o.rotation.y=-PI/2;root.add(o);parked.push(o);});{const o=m1.clone();o.position.set(400,6.7,-1350);o.rotation.y=PI*.5;root.add(o);parked.push(o);}
  root.updateMatrixWorld(true);
  // runway lights: small glowing dots that never get smaller than a pixel or so
  const L=[];const li=(u,v,y,c,s=.35,dir=0)=>L.push([v,y,-u,s,...c,dir]);const W=[6,5.6,4.8],Y=[6,3.6,.6],RD=[8,.3,.2],GR=[.3,7,1.6],BL=[.25,.6,7];
  for(let u=-1980;u<=1980;u+=60)for(const s of[-1,1])li(u,31.5*s,.5,abs(u)>1400?Y:W,.32);for(let v=-28;v<=28;v+=4){for(const s of[-1,1]){li(s*2002,v,.4,GR,.32,s);li(s*2000.6,v,.4,RD,.30,-s);}}for(let u=-1970;u<=1970;u+=30)li(u,.9,.15,abs(u)>1700?RD:W,.18);
  for(const s of[-1,1]){for(let k=1;k<=15;k++){const u=s*(2000+k*60);for(const v of k%5===0?[-12,-9,-6,-3,0,3,6,9,12]:[-3,-1.5,0,1.5,3])li(u,v,1.2,W,.42,s);}for(let u=-1980;u<=1980;u+=45)li(u,230+s*13.5,.4,BL,.22);}
  const n=L.length+8,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const aL=new Float32Array(n*4),aC=new Float32Array(n*4);L.forEach((q,i)=>{aL.set(q.slice(0,4),i*4);aC.set(q.slice(4,8),i*4);});
  const papi=[];for(const s of[-1,1])for(let k=0;k<4;k++){const i=L.length+papi.length;const u=s*1262,v=s*(47+k*9);aL.set([v,1.1,-u,.62],i*4);aC.set([8,8,8,s],i*4);papi.push({i,s,k,u,v});for(const e of[0]){}}
  const bL=new THREE.InstancedBufferAttribute(aL,4),bC=new THREE.InstancedBufferAttribute(aC,4);g.setAttribute('aL',bL);g.setAttribute('aC',bC);g.instanceCount=n;
  const glow=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uPx:{value:.001}},vertexShader:`attribute vec4 aL,aC;varying vec2 vU;varying vec3 vC;uniform float uPx;void main(){vU=position.xy;vec4 v=modelViewMatrix*vec4(aL.xyz,1.);float d=-v.z;float k=1.;if(abs(aC.w)>.5){vec3 f=normalize(normalMatrix*vec3(0.,0.,-aC.w));k=smoothstep(-.05,.35,dot(normalize(-v.xyz),f));}float s=max(aL.w,d*uPx*1.5);vC=aC.rgb*k*min(1.,.30+aL.w*aL.w*40./(s*s))*exp(-d/9000.);v.xy+=position.xy*s;v.z+=.6;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec2 vU;varying vec3 vC;void main(){float r=length(vU);gl_FragColor=vec4(vC*pow(max(0.,1.-r),1.6),1.);}`}));glow.frustumCulled=false;glow.renderOrder=18;root.add(glow);
  const ip=new THREE.Vector3();function lights(eye,fov,h){glow.material.uniforms.uPx.value=Math.tan(fov*PI/360)/h*2;ip.copy(eye).sub(root.position);const u=ip.x*A.dx+ip.z*A.dz,v=ip.x*A.rx+ip.z*A.rz;for(const q of papi){const D=(q.u-u)*-q.s>0?abs(q.u-u):1e9;const an=Math.atan2(ip.y-1,D)*180/PI,w=an>2.5+[1.0,.7,.3,0][q.s<0?3-q.k:q.k]-.0;aC.set(w?[9,9,9]:[11,.25,.12],q.i*4);}bC.needsUpdate=true;}
  return{root,cast,lights,parked};}
