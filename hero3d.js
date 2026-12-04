(function(){
"use strict";
var C=[
{name:"Бизнес-седан",wf:-1.45,wr:1.5,r:.36,w:.24,ev:0,st:[{x:-2.42,y:[.26,.36,.56,.63],w:[.42,.58,.54,.36]},{x:-2.22,y:[.2,.31,.63,.73],w:[.62,.78,.74,.58]},{x:-1.92,y:[.16,.28,.73,.83],w:[.74,.9,.86,.74]},{x:-1.4,y:[.16,.28,.82,.91],w:[.8,.94,.9,.8]},{x:-.52,y:[.16,.28,.86,.96],w:[.8,.94,.91,.78]},{x:.18,y:[.16,.28,.88,1.41],w:[.8,.94,.9,.71]},{x:.98,y:[.16,.28,.88,1.41],w:[.8,.94,.9,.71]},{x:1.68,y:[.16,.28,.86,1.33],w:[.78,.92,.88,.69]},{x:2.14,y:[.2,.31,.82,.92],w:[.72,.86,.83,.68]},{x:2.44,y:[.26,.36,.7,.75],w:[.52,.66,.63,.46]}]},
{name:"Универсал / Shooting Brake",wf:-1.48,wr:1.56,r:.37,w:.25,ev:0,st:[{x:-2.45,y:[.26,.36,.56,.63],w:[.42,.58,.54,.36]},{x:-2.25,y:[.2,.31,.63,.73],w:[.62,.78,.74,.58]},{x:-1.95,y:[.16,.28,.73,.83],w:[.74,.9,.86,.74]},{x:-1.4,y:[.16,.28,.82,.91],w:[.8,.94,.9,.8]},{x:-.52,y:[.16,.28,.86,.96],w:[.8,.94,.91,.78]},{x:.18,y:[.16,.28,.88,1.42],w:[.8,.94,.9,.71]},{x:1.1,y:[.16,.28,.88,1.41],w:[.8,.94,.9,.71]},{x:1.88,y:[.16,.28,.86,1.36],w:[.78,.92,.88,.69]},{x:2.32,y:[.2,.31,.83,1.18],w:[.72,.86,.82,.64]},{x:2.55,y:[.26,.36,.72,.82],w:[.54,.68,.64,.48]}]},
{name:"Среднеразмерный кроссовер",wf:-1.42,wr:1.52,r:.41,w:.28,ev:1,st:[{x:-2.38,y:[.32,.44,.66,.74],w:[.45,.62,.58,.4]},{x:-2.18,y:[.26,.38,.74,.86],w:[.66,.84,.8,.62]},{x:-1.88,y:[.22,.35,.85,.96],w:[.78,.96,.92,.78]},{x:-1.38,y:[.22,.35,.94,1.04],w:[.84,1.02,.98,.84]},{x:-.5,y:[.22,.35,.98,1.09],w:[.84,1.02,.98,.82]},{x:.18,y:[.22,.35,1,1.58],w:[.84,1.02,.96,.75]},{x:1.05,y:[.22,.35,1,1.57],w:[.84,1.02,.96,.75]},{x:1.78,y:[.22,.35,.98,1.48],w:[.82,.98,.94,.73]},{x:2.2,y:[.26,.38,.92,1.15],w:[.76,.92,.88,.68]},{x:2.44,y:[.32,.44,.8,.88],w:[.56,.72,.68,.52]}]},
{name:"Рамный внедорожник",wf:-1.46,wr:1.56,r:.44,w:.3,ev:0,st:[{x:-2.42,y:[.38,.52,.76,.85],w:[.54,.72,.68,.54]},{x:-2.25,y:[.32,.46,.84,.98],w:[.74,.92,.88,.76]},{x:-1.95,y:[.28,.42,.96,1.08],w:[.82,1,.96,.84]},{x:-1.4,y:[.28,.42,1.04,1.14],w:[.86,1.04,1,.88]},{x:-.58,y:[.28,.42,1.06,1.16],w:[.86,1.04,1,.88]},{x:-.18,y:[.28,.42,1.08,1.72],w:[.86,1.04,1,.82]},{x:.95,y:[.28,.42,1.08,1.72],w:[.86,1.04,1,.82]},{x:1.95,y:[.28,.42,1.08,1.7],w:[.86,1.04,1,.82]},{x:2.28,y:[.32,.46,1.02,1.56],w:[.82,.98,.94,.78]},{x:2.42,y:[.38,.52,.86,.96],w:[.66,.82,.78,.64]}]},
{name:"Бизнес-минивэн",wf:-1.48,wr:1.62,r:.37,w:.25,ev:1,st:[{x:-2.42,y:[.28,.38,.58,.66],w:[.48,.66,.62,.46]},{x:-2.22,y:[.22,.33,.68,.8],w:[.68,.86,.82,.68]},{x:-1.85,y:[.18,.3,.84,1.02],w:[.8,.98,.94,.8]},{x:-1.35,y:[.18,.3,.92,1.24],w:[.84,1.02,.98,.82]},{x:-.75,y:[.18,.3,.96,1.66],w:[.84,1.02,.98,.78]},{x:.15,y:[.18,.3,.96,1.68],w:[.84,1.02,.98,.78]},{x:1.15,y:[.18,.3,.96,1.68],w:[.84,1.02,.98,.78]},{x:2.05,y:[.18,.3,.95,1.64],w:[.82,1,.96,.76]},{x:2.42,y:[.22,.33,.9,1.42],w:[.76,.92,.88,.7]},{x:2.6,y:[.28,.38,.74,.84],w:[.58,.74,.7,.54]}]}
];
function init(){
var wEl=document.getElementById("car3dContainer"),lbl=document.getElementById("heroBodyLabel"),dots=document.getElementById("heroBodyDots");
if(!wEl||typeof THREE==="undefined")return;
wEl.innerHTML="";wEl.style.position="relative";
var hnt=document.createElement("div");hnt.textContent="360° CAD · вращайте мышью";
hnt.style.cssText="position:absolute;top:12px;right:14px;font-size:11px;font-weight:600;color:#64748b;background:rgba(255,255,255,.88);padding:4px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.35);pointer-events:none;z-index:2;";
wEl.appendChild(hnt);
var W=wEl.clientWidth||520,H=wEl.clientHeight||360,sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,W/H,.1,100);
cam.position.set(-4.6,2.15,4.4);cam.lookAt(0,.72,0);
var ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.setSize(W,H);ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));wEl.appendChild(ren.domElement);
sc.add(new THREE.AmbientLight(0xffffff,.95));
var l1=new THREE.DirectionalLight(0x3b82f6,1.4);l1.position.set(-5,8,6);sc.add(l1);
var l2=new THREE.DirectionalLight(0x0ea5e9,.8);l2.position.set(6,4,-5);sc.add(l2);
var gr=new THREE.GridHelper(8.5,22,0x3b82f6,0xcbd5e1);gr.material.opacity=.4;gr.material.transparent=true;sc.add(gr);
var cg=new THREE.Group();sc.add(cg);
function mesh(c){
var g=new THREE.Group(),st=c.st,pos=[],ix=[],n=8;
for(var i=0;i<st.length;i++){var s=st[i],r=[[s.x,s.y[0],-s.w[0]],[s.x,s.y[1],-s.w[1]],[s.x,s.y[2],-s.w[2]],[s.x,s.y[3],-s.w[3]],[s.x,s.y[3],s.w[3]],[s.x,s.y[2],s.w[2]],[s.x,s.y[1],s.w[1]],[s.x,s.y[0],s.w[0]]];for(var k=0;k<n;k++)pos.push(r[k][0],r[k][1],r[k][2]);}
for(var i=0;i<st.length-1;i++){var r1=i*n,r2=(i+1)*n;for(var k=0;k<n;k++){var nk=(k+1)%n;ix.push(r1+k,r1+nk,r2+nk,r1+k,r2+nk,r2+k);}}
var last=(st.length-1)*n;for(var k=1;k<n-1;k++)ix.push(0,k+1,k,last,last+k,last+k+1);
var geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();
g.add(new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:0x1d4ed8,transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false})));
var em=new THREE.LineBasicMaterial({color:0x1e40af,transparent:true,opacity:.88});
g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,12),em));
g.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x3b82f6,wireframe:true,transparent:true,opacity:.22})));
var sF=st[1],sR=st[st.length-2],sM=st[4];
[-1,1].forEach(function(sd){
var hl=new THREE.Mesh(new THREE.BoxGeometry(.14,.06,.28),new THREE.MeshBasicMaterial({color:0x00d4ff}));hl.position.set(sF.x-.04,sF.y[2]-.03,sd*(sF.w[2]-.16));g.add(hl);
var tl=new THREE.Mesh(new THREE.BoxGeometry(.1,.06,.3),new THREE.MeshBasicMaterial({color:0xef4444}));tl.position.set(sR.x+.04,sR.y[2]-.03,sd*(sR.w[2]-.16));g.add(tl);
var mr=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(.16,.1,.18)),em);mr.position.set(sM.x-.15,sM.y[2]+.05,sd*(sM.w[2]+.09));g.add(mr);
});
var xm=new THREE.MeshPhongMaterial({color:0x0284c7,emissive:0x0369a1,transparent:true,opacity:.55}),xe=new THREE.LineBasicMaterial({color:0x0ea5e9});
var eb=new THREE.BoxGeometry(.68,.44,.54),en=new THREE.Mesh(eb,xm);en.position.set(c.wf+.05,c.r+.18,0);en.add(new THREE.LineSegments(new THREE.EdgesGeometry(eb),xe));g.add(en);
var gb=new THREE.BoxGeometry(.62,.28,.34),gm=new THREE.Mesh(gb,xm);gm.position.set(c.wf+.72,c.r+.06,0);gm.add(new THREE.LineSegments(new THREE.EdgesGeometry(gb),xe));g.add(gm);
var bb=new THREE.BoxGeometry((c.wr-c.wf)*.66,.09,1.08),bm=new THREE.Mesh(bb,new THREE.MeshPhongMaterial({color:c.ev?0x10b981:0x2563eb,emissive:c.ev?0x059669:0x1d4ed8,transparent:true,opacity:.48}));
bm.position.set((c.wf+c.wr)/2+.1,c.r-.08,0);bm.add(new THREE.LineSegments(new THREE.EdgesGeometry(bb),new THREE.LineBasicMaterial({color:c.ev?0x34d399:0x60a5fa})));g.add(bm);
var spn=[],rad=c.r,ww=c.w,tm=new THREE.LineBasicMaterial({color:0x0f172a}),rm=new THREE.LineBasicMaterial({color:0x2563eb});
[{x:c.wf,z:-.88},{x:c.wf,z:.88},{x:c.wr,z:-.88},{x:c.wr,z:.88}].forEach(function(p){
var wh=new THREE.Group();wh.position.set(p.x,rad,p.z);var sp=new THREE.Group();
var tg=new THREE.CylinderGeometry(rad,rad,ww,24);tg.rotateX(Math.PI/2);sp.add(new THREE.LineSegments(new THREE.EdgesGeometry(tg,15),tm));
var rg=new THREE.CylinderGeometry(rad*.68,rad*.68,ww+.01,20,1,true);rg.rotateX(Math.PI/2);sp.add(new THREE.LineSegments(new THREE.EdgesGeometry(rg),rm));
var pts=[],zo=(p.z>0?1:-1)*(ww*.51);for(var s=0;s<5;s++){var a=(s/5)*Math.PI*2;pts.push(new THREE.Vector3(0,0,zo),new THREE.Vector3(Math.cos(a)*rad*.66,Math.sin(a)*rad*.66,zo));}
sp.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),rm));wh.add(sp);spn.push(sp);
var bg=new THREE.CylinderGeometry(rad*.52,rad*.52,.04,18);bg.rotateX(Math.PI/2);wh.add(new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.45})));g.add(wh);
});
g.userData.spn=spn;return g;
}
var idx=0,act=mesh(C[0]);cg.add(act);
function upDots(){if(!dots)return;Array.prototype.forEach.call(dots.children,function(b,i){b.classList.toggle("active",i===idx);});}
function sw(n){idx=n;cg.remove(act);act=mesh(C[n]);cg.add(act);if(lbl)lbl.textContent=C[n].name;upDots();}
if(dots){dots.innerHTML="";C.forEach(function(c,i){var b=document.createElement("button");b.type="button";b.title=c.name;b.addEventListener("click",function(){sw(i);rst();});dots.appendChild(b);});upDots();}
var tmr=null;function rst(){if(tmr)clearInterval(tmr);tmr=setInterval(function(){sw((idx+1)%C.length);},4000);}rst();
var drg=0,px=0,py=0,ry=.35,rx=0,asp=1;
wEl.addEventListener("pointerdown",function(e){drg=1;asp=0;px=e.clientX;py=e.clientY;wEl.style.cursor="grabbing";});
window.addEventListener("pointermove",function(e){if(!drg)return;ry+=(e.clientX-px)*.01;rx=Math.max(-.25,Math.min(.45,rx+(e.clientY-py)*.005));px=e.clientX;py=e.clientY;});
window.addEventListener("pointerup",function(){if(!drg)return;drg=0;wEl.style.cursor="grab";setTimeout(function(){asp=1;},2500);});
(function loop(){requestAnimationFrame(loop);if(asp)ry+=.0045;cg.rotation.y+=(ry-cg.rotation.y)*.1;cg.rotation.x+=(rx-cg.rotation.x)*.1;if(act.userData.spn)act.userData.spn.forEach(function(s){s.rotation.z+=.035;});ren.render(sc,cam);})();
window.addEventListener("resize",function(){var nw=wEl.clientWidth||520,nh=wEl.clientHeight||360;cam.aspect=nw/nh;cam.updateProjectionMatrix();ren.setSize(nw,nh);});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();