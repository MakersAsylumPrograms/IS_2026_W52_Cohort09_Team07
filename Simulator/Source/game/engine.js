import * as THREE from 'three';
import {loadWorld} from './world.js';
import {QV,DOWN,UPS,OUT,CLOUDV,CLOUDF} from './glsl.js';
export async function makeEngine(host,step){
  const ren=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});ren.setPixelRatio(1);ren.toneMapping=THREE.NoToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.info.autoReset=false;host.prepend(ren.domElement);
  if(!ren.capabilities.isWebGL2)throw new Error('This browser is too old for the game.');
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,1.5,70000);const W=await loadWorld(step);scene.add(W.land,W.trees,W.sky);
  await step('Polishing the jet',.88);
  const sun=new THREE.DirectionalLight(new THREE.Color(1,.83,.62),3.5*Math.PI);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-13;sc.right=sc.top=13;sc.near=1;sc.far=120;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
  const es=new THREE.Scene();es.add(W.env);W.U.uEye.value.set(0,900,0);W.U.uCl.value=null;const pm=new THREE.PMREMGenerator(ren),envT=pm.fromScene(es,0,.1,10).texture;scene.environment=envT;
  // things that throw shadows on the ground: bridges, arches
  const SM=2048,smT=new THREE.WebGLRenderTarget(SM,SM,{depthTexture:new THREE.DepthTexture(SM,SM,THREE.UnsignedIntType)}),smC=new THREE.OrthographicCamera(-1500,1500,1500,-1500,10,9000),smM=new THREE.Matrix4(),casters=new THREE.Scene(),flat=new THREE.MeshBasicMaterial({side:2});casters.overrideMaterial=flat;W.U.uSM.value=smT.depthTexture;W.U.uSMm.value=smM;
  const q=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),null),qs=new THREE.Scene(),qc=new THREE.Camera();q.frustumCulled=false;qs.add(q);
  const M=(f,u)=>new THREE.ShaderMaterial({vertexShader:QV,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false}),v=x=>({value:x});
  const mD=M(DOWN,{uA:v(),uP:v(new THREE.Vector2()),uFirst:v(0)}),mU=M(UPS,{uA:v(),uB2:v(),uP:v(new THREE.Vector2())}),mO=M(OUT,{uA:v(),uB2:v(),uBoost:v(0),uHurt:v(0),uTime:v(0),uFade:v(1),uS:v(new THREE.Vector2())});
  const mC=new THREE.ShaderMaterial({vertexShader:CLOUDV,fragmentShader:CLOUDF,uniforms:{...W.U,uInv:v(new THREE.Matrix4())},depthTest:false,depthWrite:false});let cl;
  let main,dn=[],up=[],w=0,h=0,scale=1;const rt=(a,b,o={})=>new THREE.WebGLRenderTarget(Math.max(1,a),Math.max(1,b),{type:THREE.HalfFloatType,depthBuffer:false,...o});
  function size(){const cw=host.clientWidth,ch=host.clientHeight,nw=Math.max(2,Math.round(cw*scale)),nh=Math.max(2,Math.round(ch*scale));if(nw===w&&nh===h)return;w=nw;h=nh;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();[main,cl,...dn,...up].forEach(t=>t&&t.dispose());main=rt(w,h,{samples:4,depthBuffer:true});cl=rt(w>>1,h>>1);W.U.uCl.value=cl.texture;W.U.uRes.value.set(w,h);dn=[];up=[];for(let i=1;i<=6;i++){dn.push(rt(w>>i,h>>i));up.push(rt(w>>i,h>>i));}mO.uniforms.uS.value.set(w,h);}
  const pass=(m,t)=>{q.material=m;ren.setRenderTarget(t);ren.render(qs,qc);};
  function shadowPass(c){const s=W.U.uSun.value,g=1500*2/SM,x=Math.round(c.x/g/8)*g*8,z=Math.round(c.z/g/8)*g*8;smC.position.set(x+s.x*4500,s.y*4500,z+s.z*4500);smC.lookAt(x,0,z);smC.updateMatrixWorld();ren.setRenderTarget(smT);ren.clear();ren.render(casters,smC);smM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(smC.projectionMatrix).multiply(smC.matrixWorldInverse);}
  function render(t,focus){size();cam.updateMatrixWorld();W.U.uT.value=t;const n=W.update(cam);const s=W.U.uSun.value;sun.target.position.copy(focus);sun.position.copy(focus).addScaledVector(s,60);if(casters.children.length)shadowPass(focus);
    mC.uniforms.uInv.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();pass(mC,cl);
    ren.setRenderTarget(main);ren.clear();ren.render(scene,cam);let src=main,sw=w,sh=h;dn.forEach((d,i)=>{mD.uniforms.uA.value=src.texture;mD.uniforms.uP.value.set(1/sw,1/sh);mD.uniforms.uFirst.value=i?0:1;pass(mD,d);src=d;sw=d.width;sh=d.height;});
    let a=dn[5];for(let i=4;i>=0;i--){mU.uniforms.uA.value=a.texture;mU.uniforms.uB2.value=dn[i].texture;mU.uniforms.uP.value.set(1/a.width,1/a.height);pass(mU,up[i]);a=up[i];}
    mO.uniforms.uA.value=main.texture;mO.uniforms.uB2.value=a.texture;mO.uniforms.uTime.value=t%7;pass(mO,null);return n;}
  function silhouette(jet,W2=24){const s=new THREE.Scene(),p=jet.parent,m=new THREE.MeshBasicMaterial({color:0xffffff,side:2});s.overrideMaterial=m;s.background=new THREE.Color(0);const hid=[];jet.traverse(o=>{if(o.material&&o.material.transparent&&o.visible){o.visible=false;hid.push(o);}});s.add(jet);const po=jet.position.clone(),qo=jet.quaternion.clone();jet.position.set(0,0,0);jet.quaternion.identity();const c=new THREE.OrthographicCamera(-W2/2,W2/2,-W2/2,W2/2,1,160);c.position.set(0,80,0);c.up.set(0,0,-1);c.lookAt(0,0,0);const t=new THREE.WebGLRenderTarget(512,512,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});ren.setRenderTarget(t);ren.clear();ren.render(s,c);hid.forEach(o=>o.visible=true);jet.position.copy(po);jet.quaternion.copy(qo);p.add(jet);return{tex:t.texture,w:W2};}
  function shadowSize(r){sc.left=sc.bottom=-r;sc.right=sc.top=r;sc.far=60+r*6;sc.updateProjectionMatrix();}
  return{ren,scene,cam,W,sun,casters,render,silhouette,shadowSize,out:mO.uniforms,setScale(x){scale=x;},get scale(){return scale;}};
}
