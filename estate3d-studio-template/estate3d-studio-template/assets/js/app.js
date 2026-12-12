/* Estate3D Studio — 3D dollhouse engine (Three.js), room panels, floor plan,
   booking calendar and contact forms. All property data comes from config.js;
   map functions live in map.js. No backend is required. */

/* ---------- formatting / units ---------- */
var state={prop:PROPERTIES[0],room:null,floorMode:"all",view:"dollhouse",units:"metric",dims:true,planFloor:null};
function fmtLen(m){if(state.units==="cm")return Math.round(m*100)+" cm";return state.units==="metric"?m.toFixed(2)+" m":(m*3.28084).toFixed(1)+" ft";}
function fmtArea(m2){return state.units==="imperial"?Math.round(m2*10.7639)+" ft²":m2.toFixed(2)+" m²";}
function fmtMoney(n){return "₱"+n.toLocaleString("en-PH");}
function roomArea(r){return r.w*r.d;}
function totalArea(p){return p.rooms.reduce(function(s,r){return s+roomArea(r);},0);}
function floorLabel(p,id){var f=p.floors.filter(function(x){return x.id===id;})[0];return f?f.label:id;}
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var TYPE_COLORS={living:"#cfe0c8",kitchen:"#f0dfC2",bedroom:"#d7e2ee",bath:"#cfe6e4",study:"#e6d9ee",foyer:"#eee3cf",balcony:"#d8ecd2"};

/* ---------- procedural PBR-ish textures ---------- */
function canvasTex(w,h,draw,rx,ry){
  var c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);
  var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function grain(ctx,w,h,base,streak,n,alpha){
  ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
  for(var i=0;i<n;i++){ctx.strokeStyle=streak;ctx.globalAlpha=alpha*(0.4+Math.random()*0.6);
    ctx.lineWidth=1+Math.random()*2;ctx.beginPath();var y=Math.random()*h;
    ctx.moveTo(0,y);ctx.bezierCurveTo(w*0.3,y+6-Math.random()*12,w*0.7,y+6-Math.random()*12,w,y);ctx.stroke();}
  ctx.globalAlpha=1;
}
var TEX={
  oak:canvasTex(512,512,function(c,w,h){grain(c,w,h,"#c9a06b","#a97e4c",90,.35);
    c.strokeStyle="rgba(90,60,30,.55)";c.lineWidth=2;
    for(var y=0;y<=h;y+=64){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    for(var r=0;r<8;r++){var x=((r*197)%w);c.beginPath();c.moveTo(x,r*64);c.lineTo(x,r*64+64);c.stroke();}},1,1),
  tile:canvasTex(512,512,function(c,w,h){grain(c,w,h,"#e8e2d4","#cfc6b2",40,.25);
    c.strokeStyle="rgba(120,110,90,.6)";c.lineWidth=3;
    for(var i=0;i<=w;i+=128){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},1,1),
  marble:canvasTex(512,512,function(c,w,h){grain(c,w,h,"#efece6","#b9b4a8",26,.5);
    c.strokeStyle="rgba(130,125,115,.5)";c.lineWidth=2;
    for(var i=0;i<=w;i+=256){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},1,1),
  stone:canvasTex(512,512,function(c,w,h){c.fillStyle="#8d8578";c.fillRect(0,0,w,h);
    for(var y=0;y<h;y+=64)for(var x=0;x<w;x+=128){var ox=(y/64%2)*64;
      c.fillStyle=["#978d7c","#857c6c","#a1988a"][(x+y)%3];c.fillRect(x+ox-64+3,y+3,122,58);
      grain(c,0,0,"rgba(0,0,0,0)","#6f675a",0,0);}
    c.strokeStyle="rgba(60,55,45,.6)";c.lineWidth=3;
    for(var yy=0;yy<=h;yy+=64){c.beginPath();c.moveTo(0,yy);c.lineTo(w,yy);c.stroke();}},2,1),
  grass:canvasTex(512,512,function(c,w,h){c.fillStyle="#7d9a5c";c.fillRect(0,0,w,h);
    for(var i=0;i<9000;i++){c.fillStyle=["#6d8a4f","#8cab68","#74955a","#9ab877"][i%4];
      c.fillRect(Math.random()*w,Math.random()*h,2,5);}},6,5),
  rug:canvasTex(256,256,function(c,w,h){c.fillStyle="#e3d9c2";c.fillRect(0,0,w,h);
    c.strokeStyle="#9db08e";c.lineWidth=3;
    for(var i=0;i<=w;i+=32){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}
    c.strokeStyle="#b4643f";c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);},1,1),
  roof:canvasTex(512,512,function(c,w,h){c.fillStyle="#5a4a42";c.fillRect(0,0,w,h);
    for(var y=0;y<h;y+=42){c.fillStyle=(y/42%2)?"#64534a":"#52423b";c.fillRect(0,y,w,40);
      c.strokeStyle="rgba(30,22,18,.7)";c.lineWidth=3;c.beginPath();c.moveTo(0,y+40);c.lineTo(w,y+40);c.stroke();
      for(var x=((y/42%2)*42);x<w;x+=84){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+40);c.stroke();}}},4,2),
  leaf:canvasTex(256,256,function(c,w,h){c.fillStyle="#4d6b3f";c.fillRect(0,0,w,h);
    for(var i=0;i<2600;i++){c.fillStyle=["#5d7f4c","#3f5c34","#6d9057","#54744a"][i%4];
      c.beginPath();c.ellipse(Math.random()*w,Math.random()*h,5,2.4,Math.random()*3,0,7);c.fill();}},2,2)
};
function std(o){return new THREE.MeshStandardMaterial(o);}
var M={
  wall:std({color:0xf3eee1,roughness:.92}), wallIn:std({color:0xf7f2e6,roughness:.95}),
  cap:std({color:0x8a6844,roughness:.7}), concrete:std({color:0xb9b2a2,roughness:.95}),
  dark:std({color:0x33302b,roughness:.5,metalness:.35}), brass:std({color:0xb08a4f,roughness:.32,metalness:.85}),
  white:std({color:0xfbfaf6,roughness:.35}), ceramic:std({color:0xffffff,roughness:.18}),
  glass:new THREE.MeshPhysicalMaterial({color:0xbcd4d8,roughness:.06,metalness:0,transparent:true,opacity:.32,side:THREE.DoubleSide}),
  wood:std({map:TEX.oak,roughness:.65}), woodDark:std({color:0x6e4f33,roughness:.62}),
  stone:std({map:TEX.stone,roughness:.9}), roof:std({map:TEX.roof,roughness:.85}),
  grass:std({map:TEX.grass,roughness:1}), leaf:std({map:TEX.leaf,roughness:1}),
  trunk:std({color:0x5d4630,roughness:1}), sage:std({color:0x7d947f,roughness:.95}),
  cream:std({color:0xefe6d2,roughness:.98}), clay:std({color:0xb4643f,roughness:.9}),
  linen:std({color:0xf6f1e4,roughness:1}), blanket:std({color:0xd9c3a5,roughness:1}),
  accent:std({color:0x4f6b55,roughness:.8}), black:std({color:0x1e201d,roughness:.4,metalness:.2}),
  screen:std({color:0x14181c,roughness:.15,metalness:.4,emissive:0x22303a,emissiveIntensity:.5}),
  lamp:std({color:0xfff3d8,roughness:.6,emissive:0xffdf9e,emissiveIntensity:.85})
};
function floorMat(type,w,d){
  var src=type==="bath"?TEX.marble:(type==="kitchen"||type==="foyer")?TEX.tile:TEX.oak;
  var t=src.clone();t.needsUpdate=true;t.repeat.set(Math.max(1,w/2.4),Math.max(1,d/2.4));
  return std({map:t,roughness:type==="bath"?.25:.6});
}
function box(parent,x,y,z,sx,sy,sz,mat,ry){
  var m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);
  m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function cyl(parent,x,y,z,r1,r2,h,mat,seg){
  var m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg||20),mat);
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function sph(parent,x,y,z,r,mat,sx,sy,sz){
  var m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),mat);
  m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}

/* ---------- furniture, real-world scale, per room type ---------- */
function furnish(g,r,cx,cz){
  var w=r.w,d=r.d;
  function rug(rw,rd,x,z){var m=box(g,x||cx,0.055,z||cz,rw,0.03,rd,std({map:TEX.rug,roughness:1}));m.castShadow=false;return m;}
  function plant(x,z,s){s=s||1;cyl(g,x,0.22*s,z,0.17*s,0.13*s,0.44*s,M.clay);
    sph(g,x,0.72*s,z,0.34*s,M.leaf,1,1.15,1);sph(g,x+0.16*s,0.58*s,z+0.08*s,0.22*s,M.leaf);}
  function lampStand(x,z){cyl(g,x,0.75,z,0.025,0.025,1.5,M.dark);cyl(g,x,1.58,z,0.17,0.22,0.3,M.lamp);}
  function sofa(x,z,ry,len){
    var s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry||0;g.add(s);len=len||2.2;
    box(s,0,0.32,0,len,0.42,0.95,M.sage);box(s,0,0.68,-0.38,len,0.62,0.2,M.sage);
    box(s,-len/2+0.11,0.55,0,0.22,0.55,0.95,M.sage);box(s,len/2-0.11,0.55,0,0.22,0.55,0.95,M.sage);
    var n=Math.max(2,Math.round(len/0.75));
    for(var i=0;i<n;i++){var px=-len/2+ (i+0.5)*(len/n);
      box(s,px,0.56,0.05,len/n-0.06,0.14,0.72,M.cream);
      var p=box(s,px,0.78,-0.26,0.42,0.42,0.13,i%2?M.clay:M.blanket);p.rotation.x=-0.18;}
    return s;
  }
  function chair(x,z,ry,mat){
    var s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry||0;g.add(s);
    box(s,0,0.46,0,0.46,0.07,0.44,mat||M.wood);box(s,0,0.78,-0.2,0.46,0.6,0.06,mat||M.wood);
    [[-0.19,-0.18],[0.19,-0.18],[-0.19,0.18],[0.19,0.18]].forEach(function(p){box(s,p[0],0.22,p[1],0.045,0.45,0.045,M.woodDark);});
    return s;
  }
  function bed(x,z,ry,bw){
    var s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry||0;g.add(s);bw=bw||1.6;
    box(s,0,0.22,0,bw,0.34,2.1,M.woodDark);box(s,0,0.78,-1.08,bw+0.1,1.15,0.1,M.wood);
    box(s,0,0.46,0.02,bw-0.06,0.22,2.0,M.linen);
    box(s,0,0.55,0.42,bw-0.04,0.1,1.25,M.blanket);
    box(s,-bw/4,0.62,-0.78,bw/2-0.12,0.14,0.42,M.white);box(s,bw/4,0.62,-0.78,bw/2-0.12,0.14,0.42,M.white);
    return s;
  }
  function sideTable(x,z){box(g,x,0.28,z,0.44,0.56,0.4,M.wood);cyl(g,x,0.72,z,0.05,0.07,0.3,M.brass);cyl(g,x,0.95,z,0.13,0.17,0.22,M.lamp);}
  function wardrobe(x,z,ry,len){
    var s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry||0;g.add(s);len=len||1.8;
    box(s,0,1.05,0,len,2.1,0.58,M.wood);
    for(var i=1;i<3;i++)box(s,-len/2+i*len/3,1.05,0.3,0.025,1.95,0.02,M.woodDark);
    return s;
  }
  function art(x,y,z,ry,aw){
    var s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=ry||0;g.add(s);
    box(s,0,0,0,aw||1.1,0.72,0.045,M.woodDark);
    var c=box(s,0,0,0.03,(aw||1.1)-0.1,0.62,0.02,std({color:0xa9bfa0,roughness:.9}));c.castShadow=false;
    box(s,-0.15,-0.12,0.045,(aw||1.1)*0.55,0.2,0.012,M.sage).castShadow=false;
    return s;
  }
  var back=cz-d/2, front=cz+d/2, left=cx-w/2, right=cx+w/2;
  if(r.type==="living"){
    rug(Math.min(w-1,3.4),Math.min(d-1.1,2.6),cx,cz+0.15);
    sofa(cx-0.2,cz+0.95,Math.PI,Math.min(2.5,w-1.6));
    box(g,cx-0.2,0.2,cz-0.05,1.15,0.09,0.6,M.wood);box(g,cx-0.2,0.09,cz-0.05,1.0,0.14,0.5,M.woodDark);
    box(g,cx-0.2,0.28,back+0.32,1.9,0.5,0.42,M.wood);
    box(g,cx-0.2,1.15,back+0.2,1.55,0.9,0.06,M.screen);
    chair(right-0.65,cz+0.75,-0.7,M.cream);lampStand(left+0.5,cz+1.15);plant(right-0.5,back+0.55,1.15);
    art(left+0.12,1.55,cz-0.9,Math.PI/2,1.2);
  }else if(r.type==="kitchen"){
    box(g,cx,0.45,back+0.34,w-0.5,0.9,0.66,M.sage);
    box(g,cx,0.93,back+0.34,w-0.42,0.06,0.72,std({map:TEX.marble,roughness:.25}));
    box(g,left+0.75,1.0,back+0.36,0.85,2.0,0.68,M.dark);
    box(g,right-0.75,0.47,back+0.36,0.8,0.94,0.66,M.black);
    for(var i=0;i<4;i++)cyl(g,right-0.95+(i%2)*0.4,0.96,back+0.22+Math.floor(i/2)*0.3,0.11,0.11,0.02,M.dark);
    box(g,cx-0.7,0.45,cz-0.55,2.0,0.9,0.95,M.wood);
    box(g,cx-0.7,0.94,cz-0.55,2.15,0.07,1.05,std({map:TEX.marble,roughness:.25}));
    [-0.65,0,0.65].forEach(function(o){cyl(g,cx-0.7+o,0.33,cz+0.18,0.19,0.19,0.06,M.woodDark);cyl(g,cx-0.7+o,0.16,cz+0.18,0.03,0.03,0.34,M.dark);});
    var tx=cx+1.15,tz=cz+0.95;
    box(g,tx,0.74,tz,1.7,0.07,0.95,M.wood);
    [[-0.75,-0.4],[0.75,-0.4],[-0.75,0.4],[0.75,0.4]].forEach(function(p){box(g,tx+p[0],0.36,tz+p[1],0.07,0.72,0.07,M.woodDark);});
    chair(tx-0.45,tz-0.78,0);chair(tx+0.45,tz-0.78,0);chair(tx-0.45,tz+0.78,Math.PI);chair(tx+0.45,tz+0.78,Math.PI);
    [-0.4,0.4].forEach(function(o){cyl(g,tx+o,1.85,tz,0.02,0.02,0.7,M.dark);cyl(g,tx+o,1.42,tz,0.07,0.19,0.24,M.brass);});
    plant(left+0.45,front-0.45,0.9);
  }else if(r.type==="bedroom"){
    var bw=w>4.6?1.8:1.5;
    rug(bw+1.1,2.5,cx-0.3,cz+0.25);
    bed(cx-0.3,back+1.28,0,bw);
    sideTable(cx-0.3-bw/2-0.38,back+0.45);sideTable(cx-0.3+bw/2+0.38,back+0.45);
    wardrobe(right-0.34,cz+0.5,-Math.PI/2,Math.min(2.0,d-1.6));
    art(cx-0.3,1.95,back+0.1,0,1.25);
    if(w>4.2){chair(left+0.62,front-0.62,2.6,M.cream);lampStand(left+0.45,front-1.25);}
    plant(right-0.5,front-0.5,0.85);
  }else if(r.type==="bath"){
    var tub=cyl(g,cx-0.35,0.3,back+0.75,0.42,0.34,0.58,M.ceramic,28);tub.scale.set(2.05,1,1);
    var water=cyl(g,cx-0.35,0.56,back+0.75,0.37,0.37,0.03,std({color:0xa8c8c4,roughness:.1}),28);water.scale.set(2.0,1,1);
    cyl(g,cx+0.62,0.45,back+0.75,0.03,0.03,0.9,M.brass);
    box(g,right-0.34,0.42,cz+0.35,0.56,0.84,1.7,M.wood);
    box(g,right-0.34,0.88,cz+0.35,0.62,0.06,1.78,std({map:TEX.marble,roughness:.25}));
    cyl(g,right-0.34,0.95,cz-0.05,0.19,0.15,0.1,M.ceramic);cyl(g,right-0.34,0.95,cz+0.75,0.19,0.15,0.1,M.ceramic);
    var mir=cyl(g,right-0.08,1.65,cz+0.35,0.42,0.42,0.04,std({color:0xd7e4e6,roughness:.05,metalness:.6}),28);
    mir.rotation.z=Math.PI/2;
    box(g,left+0.42,0.42,front-0.5,0.62,0.5,0.55,M.ceramic);
    cyl(g,left+0.42,0.72,front-0.62,0.24,0.2,0.22,M.ceramic);
    box(g,left+0.42,0.95,front-0.24,0.62,0.72,0.18,M.ceramic);
    plant(left+0.45,back+0.45,0.8);
    box(g,cx+0.55,0.5,front-0.42,0.85,1.0,0.06,M.cream);
  }else if(r.type==="study"){
    rug(2.3,1.9,cx,cz+0.4);
    box(g,left+0.24,1.05,cz,0.42,2.1,Math.min(2.6,d-0.9),M.woodDark);
    for(var sh=0;sh<4;sh++)for(var bk=0;bk<7;bk++)
      box(g,left+0.47,0.42+sh*0.48,cz-1.0+bk*0.3,0.05,0.34,0.2,
        std({color:[0xb4643f,0x4f6b55,0xd9c3a5,0x5a6b7d,0x8a6844][(sh+bk)%5],roughness:.9}));
    box(g,cx+0.55,0.74,back+0.55,1.6,0.06,0.75,M.wood);
    box(g,cx-0.15,0.37,back+0.55,0.06,0.74,0.7,M.woodDark);box(g,cx+1.25,0.37,back+0.55,0.06,0.74,0.7,M.woodDark);
    box(g,cx+0.55,1.08,back+0.38,0.72,0.46,0.04,M.screen);
    chair(cx+0.55,back+1.25,Math.PI,M.dark);
    sofa(cx+0.35,front-0.62,Math.PI,1.7);
    lampStand(right-0.45,front-0.5);plant(right-0.45,back+0.45,0.9);
  }else if(r.type==="foyer"){
    rug(1.15,d-0.9,cx-0.55,cz);
    var steps=11;
    for(var i=0;i<steps;i++)box(g,right-0.48,0.14+i*0.245,front-0.35-i*0.29,0.92,0.09,0.3,M.wood);
    var rail=box(g,right-0.98,1.55,cz+0.1,0.05,0.05,3.4,M.dark);rail.rotation.x=0.68;
    box(g,left+0.3,0.45,cz-0.7,0.36,0.9,1.3,M.wood);
    cyl(g,left+0.3,1.08,cz-0.95,0.11,0.15,0.36,M.clay);sph(g,left+0.3,1.42,cz-0.95,0.2,M.leaf);
    art(left+0.1,1.7,cz+0.55,Math.PI/2,0.95);
    plant(left+0.45,front-0.45,1.0);
  }else{ rug(w-1.2,d-1.2,cx,cz); sofa(cx,cz+0.6,Math.PI,1.9); plant(left+0.5,back+0.5,1); }
}

/* ---------- three.js scene ---------- */
var renderer,scene,camera,controls,houseGroup,floorGroups={},shellGroup,landscapeGroup,dimGroup,highlightMesh;
var pickMeshes=[],camAnim=null,clock;
function initGL(){
  var el=$("gl");
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);
  scene=new THREE.Scene();scene.fog=new THREE.Fog(0xdfe7d2,42,95);
  camera=new THREE.PerspectiveCamera(42,1,0.1,220);
  camera.position.set(13.5,11.5,16.5);
  controls=new THREE.OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;controls.dampingFactor=0.07;
  controls.maxPolarAngle=1.48;controls.minDistance=3.5;controls.maxDistance=46;
  controls.target.set(0,1.6,0);
  var hemi=new THREE.HemisphereLight(0xeaf2ff,0x8a9a72,0.85);scene.add(hemi);
  var sun=new THREE.DirectionalLight(0xfff1da,2.5);
  sun.position.set(14,20,10);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.left=-17;sun.shadow.camera.right=17;sun.shadow.camera.top=17;sun.shadow.camera.bottom=-17;
  sun.shadow.camera.far=60;sun.shadow.bias=-0.0004;scene.add(sun);
  var fill=new THREE.DirectionalLight(0xdceaff,0.55);fill.position.set(-12,9,-8);scene.add(fill);
  clock=new THREE.Clock();
  resize();window.addEventListener("resize",resize);
  if(window.ResizeObserver)new ResizeObserver(resize).observe(el);
  renderer.domElement.addEventListener("pointerdown",function(ev){
    camAnim=null;downPos={x:ev.clientX,y:ev.clientY};
  });
  renderer.domElement.addEventListener("pointerup",function(ev){
    if(!downPos)return;
    var dx=ev.clientX-downPos.x,dy=ev.clientY-downPos.y;downPos=null;
    if(dx*dx+dy*dy>36)return;
    pickRoom(ev);
  });
  animate();
}
var downPos=null;
function resize(){
  var el=$("gl");if(!el||!renderer)return;
  var w=el.clientWidth||800,h=el.clientHeight||560;
  renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
}
function animate(){
  requestAnimationFrame(animate);
  var t=clock.getElapsedTime();
  if(camAnim){
    var k=Math.min(1,(performance.now()-camAnim.t0)/camAnim.dur);
    var e=k*k*k*(k*(k*6-15)+10);
    camera.position.lerpVectors(camAnim.fromPos,camAnim.toPos,e);
    controls.target.lerpVectors(camAnim.fromTg,camAnim.toTg,e);
    if(k>=1)camAnim=null;
  }
  Object.keys(floorGroups).forEach(function(id){
    var g=floorGroups[id];
    if(g.userData.targetY!==undefined)g.position.y+=(g.userData.targetY-g.position.y)*0.09;
  });
  if(landscapeGroup)landscapeGroup.children.forEach(function(c){
    if(c.userData.sway)c.rotation.z=Math.sin(t*0.7+c.userData.sway)*0.012;
  });
  controls.update();renderer.render(scene,camera);
}
function flyTo(pos,tg,dur){if(!camera||!controls)return;
  if(REDUCED){camera.position.copy(pos);controls.target.copy(tg);camAnim=null;return;}
  camAnim={t0:performance.now(),dur:dur||1250,fromPos:camera.position.clone(),toPos:pos.clone(),
           fromTg:controls.target.clone(),toTg:tg.clone()};
}
function roomCenter(r){
  var p=state.prop;
  return new THREE.Vector3(r.x+r.w/2-p.footprint.w/2,0,r.z+r.d/2-p.footprint.d/2);
}
function floorY(id){
  var g=floorGroups[id];return g?g.position.y:0;
}

/* walls: back full height with window openings, sides mid, front cutaway */
function buildWalls(g,p,floorRooms){
  var W=p.footprint.w,D=p.footprint.d,t=0.16;
  // back wall (z=-D/2): sill + lintel + pillars + glass
  box(g,0,0.42,-D/2,W,0.84,t,M.wall);
  box(g,0,2.48,-D/2,W,0.44,t,M.wall);
  var n=Math.max(3,Math.round(W/2.2));
  for(var i=0;i<=n;i++){
    var x=-W/2+i*(W/n);
    box(g,x,1.55,-D/2,0.26,1.42,t,M.wall);
    if(i<n){
      var gx=x+W/n/2,gw=W/n-0.3;
      var pane=box(g,gx,1.55,-D/2,gw,1.38,0.03,M.glass);pane.castShadow=false;
      box(g,gx,1.55,-D/2+0.02,0.05,1.38,0.05,M.dark);
      box(g,gx,2.25,-D/2+0.02,gw,0.06,0.06,M.dark);
      box(g,gx,0.86,-D/2+0.02,gw,0.06,0.06,M.dark);
      // curtains
      box(g,gx-gw/2+0.13,1.55,-D/2+0.14,0.24,1.5,0.05,M.cream).castShadow=false;
      box(g,gx+gw/2-0.13,1.55,-D/2+0.14,0.24,1.5,0.05,M.cream).castShadow=false;
    }
  }
  // side walls, cutaway height with applied windows
  [-W/2,W/2].forEach(function(x){
    box(g,x,0.75,0,t,1.5,D,M.wall);
    box(g,x,1.53,0,t+0.06,0.07,D,M.cap);
    [-D/4,D/4].forEach(function(z){
      var pane=box(g,x+(x<0?0.1:-0.1),1.0,z,0.03,0.85,1.15,M.glass);pane.castShadow=false;
      box(g,x+(x<0?0.11:-0.11),1.0,z,0.03,0.9,0.06,M.dark);
    });
  });
  // front cutaway: low parapet + slim pillars + top beam + faint sliding glass
  box(g,0,0.27,D/2,W,0.54,t,M.wall);
  box(g,0,0.57,D/2,W,0.06,t+0.05,M.cap);
  var np=Math.max(3,Math.round(W/2.5));
  for(var j=0;j<=np;j++)box(g,-W/2+j*(W/np),1.6,D/2,0.15,2.12,0.15,M.woodDark);
  box(g,0,2.7,D/2,W+0.1,0.14,0.2,M.woodDark);
  var fg=box(g,0,1.6,D/2,W-0.2,2.05,0.02,new THREE.MeshPhysicalMaterial(
    {color:0xcfe0e2,roughness:.05,transparent:true,opacity:.1,side:THREE.DoubleSide}));
  fg.castShadow=false;fg.receiveShadow=false;
  // interior partitions: merged intervals so shared edges build once
  var lines={};
  floorRooms.forEach(function(r){
    var x0=r.x-W/2,x1=x0+r.w,z0=r.z-D/2,z1=z0+r.d;
    function add(key,a,b){(lines[key]=lines[key]||[]).push([a,b]);}
    if(r.z>0.01)add("h:"+z0.toFixed(2),x0,x1);
    if(r.z+r.d<D-0.01)add("h:"+z1.toFixed(2),x0,x1);
    if(r.x>0.01)add("v:"+x0.toFixed(2),z0,z1);
    if(r.x+r.w<W-0.01)add("v:"+x1.toFixed(2),z0,z1);
  });
  Object.keys(lines).forEach(function(key){
    var horiz=key[0]==="h",coord=parseFloat(key.slice(2));
    var iv=lines[key].sort(function(a,b){return a[0]-b[0];}),merged=[];
    iv.forEach(function(s){
      var last=merged[merged.length-1];
      if(last&&s[0]<=last[1]+0.02)last[1]=Math.max(last[1],s[1]);else merged.push([s[0],s[1]]);
    });
    merged.forEach(function(s){
      var len=s[1]-s[0],mid=(s[0]+s[1])/2,gap=len>2.1?0.85:0;
      var segs=gap?[[s[0],mid-gap/2],[mid+gap/2,s[1]]]:[[s[0],s[1]]];
      segs.forEach(function(sg){
        var l=sg[1]-sg[0],m=(sg[0]+sg[1])/2;if(l<0.05)return;
        if(horiz){box(g,m,0.52,coord,l,1.04,0.11,M.wallIn);box(g,m,1.07,coord,l,0.05,0.16,M.cap);}
        else{box(g,coord,0.52,m,0.11,1.04,l,M.wallIn);box(g,coord,1.07,m,0.16,0.05,l,M.cap);}
      });
      if(gap){ // door leaf, ajar
        var pivot=new THREE.Group();
        if(horiz)pivot.position.set(mid-gap/2,0,coord);else pivot.position.set(coord,0,mid-gap/2);
        pivot.rotation.y=horiz?-0.65:0.65+Math.PI/2;
        box(pivot,gap/2,0.72,0,gap-0.04,1.44,0.045,M.wood);
        sph(pivot,gap-0.14,0.72,0.06,0.035,M.brass);
        g.add(pivot);
      }
    });
  });
}
function buildFloor(p,floor){
  var g=new THREE.Group();g.userData.floorId=floor.id;
  var W=p.footprint.w,D=p.footprint.d;
  box(g,0,-0.1,0,W+0.34,0.2,D+0.34,M.concrete);
  box(g,0,0.005,0,W+0.34,0.03,D+0.34,M.woodDark).castShadow=false;
  var rooms=p.rooms.filter(function(r){return r.floor===floor.id;});
  rooms.forEach(function(r){
    var c=roomCenter(r);
    var fl=box(g,c.x,0.035,c.z,r.w-0.04,0.05,r.d-0.04,floorMat(r.type,r.w,r.d));
    fl.castShadow=false;fl.userData.roomId=r.id;pickMeshes.push(fl);
    var rg=new THREE.Group();rg.userData.roomId=r.id;g.add(rg);
    furnish(rg,r,c.x,c.z);
    rg.traverse(function(o){if(o.isMesh){o.userData.roomId=r.id;pickMeshes.push(o);}});
  });
  buildWalls(g,p,rooms);
  return g;
}
function buildShell(p){
  var g=new THREE.Group(),W=p.footprint.w,D=p.footprint.d,H=p.floors.length*3.0;
  box(g,0,H/2,-D/2,W,H,0.2,M.wall);
  box(g,-W/2,H/2,0,0.2,H,D,M.wall);box(g,W/2,H/2,0,0.2,H,D,M.wall);
  // front: stone accent volume + white wall with window grid
  box(g,-W/4,H/2,D/2,W/2,H,0.24,M.stone);
  box(g,W/4,H/2,D/2,W/2,H,0.2,M.wall);
  for(var f=0;f<p.floors.length;f++){
    var y=1.55+f*3.0;
    [-W/2+1.3,-W/2+3.4,0.6,2.7,W/2-1.2].forEach(function(x){
      if(Math.abs(x)<W/2-0.7){
        var pane=box(g,x,y,D/2+0.13,1.25,1.5,0.04,M.glass);pane.castShadow=false;
        box(g,x,y+0.78,D/2+0.14,1.37,0.08,0.06,M.dark);box(g,x,y-0.78,D/2+0.14,1.37,0.08,0.06,M.dark);
        box(g,x-0.66,y,D/2+0.14,0.08,1.6,0.06,M.dark);box(g,x+0.66,y,D/2+0.14,0.08,1.6,0.06,M.dark);
        box(g,x,y,D/2+0.15,0.05,1.5,0.04,M.dark);
        box(g,x,y-0.88,D/2+0.2,1.45,0.09,0.24,M.concrete);
      }
    });
    [-D/4,D/4].forEach(function(z){
      [-W/2-0.11,W/2+0.11].forEach(function(x){
        var pane=box(g,x,y,z,0.04,1.4,1.2,M.glass);pane.castShadow=false;
        box(g,x,y,z,0.05,1.44,0.06,M.dark);
      });
    });
  }
  // entrance door + porch
  box(g,-W/2+1.35,1.1,D/2+0.14,1.05,2.2,0.08,M.woodDark);
  sph(g,-W/2+1.72,1.05,D/2+0.22,0.045,M.brass);
  box(g,-W/2+1.35,0.09,D/2+0.95,2.6,0.18,1.7,M.concrete);
  [-1.05,1.05].forEach(function(o){cyl(g,-W/2+1.35+o,1.35,D/2+1.6,0.11,0.13,2.7,M.stone,12);});
  box(g,-W/2+1.35,2.78,D/2+0.95,2.9,0.14,1.95,M.roof);
  // gable roof: two slopes + end triangles + ridge
  var rise=1.55,slopeLen=Math.sqrt(Math.pow(D/2+0.55,2)+rise*rise),ang=Math.atan2(rise,D/2+0.55);
  [1,-1].forEach(function(s){
    var slope=box(g,0,H+rise/2,s*(D/4+0.14),W+1.0,0.13,slopeLen,M.roof);
    slope.rotation.x=s*ang;
  });
  box(g,0,H+rise+0.03,0,W+1.05,0.12,0.3,M.woodDark);
  [-W/2,W/2].forEach(function(x){
    var shape=new THREE.Shape();
    shape.moveTo(-D/2,0);shape.lineTo(D/2,0);shape.lineTo(0,rise);shape.closePath();
    var tri=new THREE.Mesh(new THREE.ShapeGeometry(shape),
      std({color:0xf3eee1,roughness:.92,side:THREE.DoubleSide}));
    tri.position.set(x,H,0);tri.rotation.y=Math.PI/2;tri.castShadow=true;g.add(tri);
  });
  return g;
}
function buildLandscape(p){
  var g=new THREE.Group(),W=p.footprint.w,D=p.footprint.d;
  var lotW=W+7,lotD=D+6.5;
  box(g,0,-0.32,0.6,lotW,0.42,lotD,M.concrete);
  var lawn=box(g,0,-0.09,0.6,lotW-0.3,0.06,lotD-0.3,M.grass);lawn.castShadow=false;
  // stepping-stone path to the door
  for(var i=0;i<6;i++){
    var st=cyl(g,-W/2+1.35+(i%2?0.14:-0.14),-0.03,D/2+2.1+i*0.62,0.42,0.46,0.07,M.stone,9);
    st.scale.z=0.78;
  }
  // driveway slab
  box(g,W/2-1.5,-0.045,D/2+2.4,3.1,0.05,4.4,M.concrete).castShadow=false;
  function tree(x,z,s){
    var t=new THREE.Group();t.position.set(x,-0.06,z);t.userData.sway=Math.random()*6;g.add(t);
    cyl(t,0,0.9*s,0,0.09*s,0.15*s,1.8*s,M.trunk,8);
    sph(t,0,2.35*s,0,1.05*s,M.leaf,1,1.12,1);
    sph(t,0.62*s,1.9*s,0.25*s,0.68*s,M.leaf);sph(t,-0.6*s,2.0*s,-0.2*s,0.72*s,M.leaf);
    sph(t,0.1*s,3.05*s,-0.15*s,0.66*s,M.leaf);
    return t;
  }
  tree(-W/2-2.3,-D/2+0.6,1.25);tree(W/2+2.4,-D/2+1.2,1.1);tree(W/2+2.6,D/2-0.4,0.95);
  tree(-W/2-2.5,D/2+0.8,0.85);tree(-2.5,-D/2-2.2,1.35);tree(3.2,-D/2-2.4,1.2);
  // shrubs along the front + hedge sides
  for(var sx=-W/2+0.4;sx<W/2;sx+=1.15){
    if(Math.abs(sx-(-W/2+1.35))<0.95)continue;
    sph(g,sx,0.22,D/2+0.62,0.34,M.leaf,1.15,0.78,1);
  }
  [-lotW/2+0.55,lotW/2-0.55].forEach(function(x){
    for(var z=-lotD/2+1.2;z<lotD/2-0.4;z+=1.05)sph(g,x,0.34,z+0.6,0.52,M.leaf,0.85,0.8,1);
  });
  // white picket fence across the front
  var fz=0.6+lotD/2-0.35;
  for(var fx=-lotW/2+0.4;fx<lotW/2-0.3;fx+=0.34){
    if(Math.abs(fx-(-W/2+1.35))<0.75)continue;
    box(g,fx,0.32,fz,0.09,0.78,0.035,M.white);
  }
  box(g,0,0.42,fz-0.03,lotW-0.6,0.06,0.03,M.white);
  // distant tree line + soft hills
  for(var i=0;i<14;i++){
    var a=i/14*Math.PI*2,rad=46+((i*37)%10);
    var hill=sph(g,Math.cos(a)*rad,-3.4,Math.sin(a)*rad-8,6+((i*53)%5),
      std({color:0x93ad7e,roughness:1}),1.6,0.34,1);
    hill.castShadow=false;hill.receiveShadow=false;
  }
  return g;
}
function disposeGroup(g){
  if(!g)return;
  g.traverse(function(o){if(o.geometry)o.geometry.dispose();});
  scene.remove(g);
}
function buildProperty(){
  var p=state.prop;
  disposeGroup(houseGroup);disposeGroup(shellGroup);disposeGroup(landscapeGroup);
  pickMeshes=[];floorGroups={};
  houseGroup=new THREE.Group();scene.add(houseGroup);
  p.floors.forEach(function(f){
    var g=buildFloor(p,f);floorGroups[f.id]=g;houseGroup.add(g);
  });
  shellGroup=buildShell(p);shellGroup.visible=false;scene.add(shellGroup);
  landscapeGroup=buildLandscape(p);scene.add(landscapeGroup);
  dimGroup=null;highlightMesh=null;
  applyFloorMode(true);applyView(true);
}

/* ---------- dimension lines (aligned to room geometry) ---------- */
function labelSprite(text){
  var c=document.createElement("canvas");c.width=320;c.height=88;
  var x=c.getContext("2d");
  x.fillStyle="rgba(251,248,241,0.96)";
  x.strokeStyle="rgba(56,80,63,0.85)";x.lineWidth=3;
  var r=40;x.beginPath();
  x.moveTo(6+r,6);x.lineTo(314-r,6);x.arc(314-r,44,r-2,-Math.PI/2,Math.PI/2);
  x.lineTo(6+r,82);x.arc(6+r,44,r-2,Math.PI/2,Math.PI*1.5);x.closePath();x.fill();x.stroke();
  x.fillStyle="#2c3a2e";x.font="700 40px system-ui, sans-serif";
  x.textAlign="center";x.textBaseline="middle";x.fillText(text,160,46);
  var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));
  sp.scale.set(1.28,0.35,1);sp.renderOrder=20;return sp;
}
function drawDimensions(){
  if(dimGroup&&dimGroup.parent)dimGroup.parent.remove(dimGroup);
  dimGroup=null;
  if(highlightMesh&&highlightMesh.parent)highlightMesh.parent.remove(highlightMesh);
  highlightMesh=null;
  var r=state.room;if(!r)return;
  var p=state.prop,parent=floorGroups[r.floor];if(!parent)return;
  var c=roomCenter(r);
  highlightMesh=new THREE.Group();
  var hl=new THREE.Mesh(new THREE.PlaneGeometry(r.w-0.06,r.d-0.06),
    new THREE.MeshBasicMaterial({color:0xb4643f,transparent:true,opacity:0.16,depthWrite:false}));
  hl.rotation.x=-Math.PI/2;hl.position.set(c.x,0.075,c.z);hl.renderOrder=3;
  highlightMesh.add(hl);
  var bw=0.045,bm=new THREE.MeshBasicMaterial({color:0xb4643f});
  [[c.x,c.z-r.d/2+0.05,r.w,0],[c.x,c.z+r.d/2-0.05,r.w,0],
   [c.x-r.w/2+0.05,c.z,r.d,1],[c.x+r.w/2-0.05,c.z,r.d,1]].forEach(function(s){
    var b=new THREE.Mesh(new THREE.BoxGeometry(s[3]?bw:s[2],0.02,s[3]?s[2]:bw),bm);
    b.position.set(s[0],0.085,s[1]);highlightMesh.add(b);
  });
  parent.add(highlightMesh);
  if(!state.dims)return;
  dimGroup=new THREE.Group();
  var lineMat=new THREE.MeshBasicMaterial({color:0x38503f});
  var y=0.14,inset=0.3;
  var x0=c.x-r.w/2+0.06,x1=c.x+r.w/2-0.06,z0=c.z-r.d/2+0.06,z1=c.z+r.d/2-0.06;
  // width line (front, inside the room)
  var wz=z1-inset;
  var wl=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,0.022,0.022),lineMat);
  wl.position.set(c.x,y,wz);dimGroup.add(wl);
  [x0,x1].forEach(function(x){
    var tick=new THREE.Mesh(new THREE.BoxGeometry(0.022,0.022,0.3),lineMat);
    tick.position.set(x,y,wz);dimGroup.add(tick);
    var ext=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.012,inset),
      new THREE.MeshBasicMaterial({color:0x38503f,transparent:true,opacity:0.45}));
    ext.position.set(x,y,wz+inset/2);dimGroup.add(ext);
  });
  var wlab=labelSprite(fmtLen(r.w));wlab.position.set(c.x,y+0.3,wz);dimGroup.add(wlab);
  // length line (left side, inside the room)
  var lx=x0+inset;
  var ll=new THREE.Mesh(new THREE.BoxGeometry(0.022,0.022,z1-z0),lineMat);
  ll.position.set(lx,y,c.z);dimGroup.add(ll);
  [z0,z1].forEach(function(z){
    var tick=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.022,0.022),lineMat);
    tick.position.set(lx,y,z);dimGroup.add(tick);
    var ext=new THREE.Mesh(new THREE.BoxGeometry(inset,0.012,0.012),
      new THREE.MeshBasicMaterial({color:0x38503f,transparent:true,opacity:0.45}));
    ext.position.set(lx-inset/2,y,z);dimGroup.add(ext);
  });
  var llab=labelSprite(fmtLen(r.d));llab.position.set(lx,y+0.3,c.z);dimGroup.add(llab);
  parent.add(dimGroup);
}

/* ---------- floor / view modes ---------- */
function applyFloorMode(snap){
  var p=state.prop;
  p.floors.forEach(function(f,i){
    var g=floorGroups[f.id];if(!g)return;
    if(state.floorMode==="all"||state.floorMode==="exploded"){
      g.visible=true;g.userData.targetY=i*(state.floorMode==="exploded"?4.45:3.0);
    }else if(state.floorMode===f.id){
      g.visible=true;g.userData.targetY=0;
    }else g.visible=false;
    if(snap&&g.visible)g.position.y=g.userData.targetY;
  });
  document.querySelectorAll("#floorSeg button").forEach(function(b){
    b.setAttribute("aria-pressed",b.dataset.floor===state.floorMode?"true":"false");
  });
}
function wholeHouseCam(){
  var p=state.prop,W=p.footprint.w,D=p.footprint.d;
  var top=(state.floorMode==="all"||state.floorMode==="exploded")?(p.floors.length-1)*(state.floorMode==="exploded"?4.45:3.0)+2.6:2.8;
  var dist=Math.max(W,D)*1.85+4;
  var aspect=camera.aspect||1.4;
  if(aspect<1)dist*=1.35;
  if(state.view==="exterior")return{pos:new THREE.Vector3(dist*0.62,p.floors.length*1.9+2.5,dist*0.85),
                                    tg:new THREE.Vector3(0,p.floors.length*1.35,0)};
  return{pos:new THREE.Vector3(dist*0.66,top+dist*(state.floorMode==="all"?0.42:0.62),dist*0.8),
         tg:new THREE.Vector3(0,top*0.42,0)};
}
function applyView(snap){if(!camera){document.querySelectorAll('#viewSeg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.view===state.view?'true':'false');});return;}
  var ext=state.view==="exterior";
  if(shellGroup)shellGroup.visible=ext;
  if(houseGroup)houseGroup.visible=!ext;
  document.querySelectorAll("#viewSeg button").forEach(function(b){
    b.setAttribute("aria-pressed",b.dataset.view===state.view?"true":"false");
  });
  if(state.view==="top"){topView();return;}
  var c=wholeHouseCam();
  if(snap){camera.position.copy(c.pos);controls.target.copy(c.tg);}
  else flyTo(c.pos,c.tg,1300);
}
function topView(){if(!camera)return;
  var p=state.prop;
  if(state.room){
    var c=roomCenter(state.room),y=floorY(state.room.floor);
    var dist=Math.max(state.room.w,state.room.d)*1.55+2.5;
    flyTo(new THREE.Vector3(c.x+0.01,y+dist,c.z+0.6),new THREE.Vector3(c.x,y,c.z),1200);
  }else{
    var top=(state.floorMode==="all"||state.floorMode==="exploded")?(p.floors.length-1)*(state.floorMode==="exploded"?4.45:3.0):0;
    flyTo(new THREE.Vector3(0.01,top+Math.max(p.footprint.w,p.footprint.d)*1.9,1.2),
          new THREE.Vector3(0,top,0),1200);
  }
}
function focusRoom(r){if(!camera)return;
  var c=roomCenter(r);
  var y=floorGroups[r.floor]?floorGroups[r.floor].userData.targetY:0;
  var dist=Math.max(r.w,r.d)*1.7+3.4;
  if(camera.aspect<1)dist*=1.3;
  var dir=new THREE.Vector3(0.62,0.78,0.85).normalize();
  flyTo(new THREE.Vector3(c.x+dir.x*dist,y+dir.y*dist,c.z+dir.z*dist),
        new THREE.Vector3(c.x,y+0.35,c.z),1250);
}
function pickRoom(ev){
  if(state.view==="exterior")return;
  var rect=renderer.domElement.getBoundingClientRect();
  var mouse=new THREE.Vector2(((ev.clientX-rect.left)/rect.width)*2-1,
                              -((ev.clientY-rect.top)/rect.height)*2+1);
  var ray=new THREE.Raycaster();ray.setFromCamera(mouse,camera);
  var visible=pickMeshes.filter(function(m){
    var o=m;while(o){if(!o.visible)return false;o=o.parent;}return true;
  });
  var hits=ray.intersectObjects(visible,false);
  if(hits.length&&hits[0].object.userData.roomId){
    var r=state.prop.rooms.filter(function(x){return x.id===hits[0].object.userData.roomId;})[0];
    if(r)selectRoom(r,true);
  }
}

/* ---------- panel + lists ---------- */
function roomsListHTML(){
  var p=state.prop,html='<div class="rooms-list">';
  p.floors.forEach(function(f){
    html+="<h3>"+esc(f.label)+"</h3>";
    p.rooms.filter(function(r){return r.floor===f.id;}).forEach(function(r){
      html+='<button class="room-chip" data-room="'+r.id+'" aria-pressed="'+
        (state.room&&state.room.id===r.id)+'"><span class="dot" style="background:'+
        (TYPE_COLORS[r.type]||"#ddd")+'"></span><b>'+esc(r.name)+'</b>'+
        '<span class="meta">'+fmtLen(r.w)+" × "+fmtLen(r.d)+" · "+fmtArea(roomArea(r))+"</span></button>";
    });
  });
  return html+"</div>";
}
function renderPanel(){
  var p=state.prop,r=state.room,panel=$("panel");
  if(!r){
    panel.innerHTML=
      '<img class="photo" src="'+p.exteriorPhoto+'" alt="'+esc(p.name)+' exterior">'+
      '<p class="photo-cap">Exterior render — drag the model to walk around it.</p>'+
      '<div class="eyebrow">'+esc(p.type)+" · "+esc(p.location)+"</div>"+
      "<h2>"+esc(p.name)+"</h2>"+
      '<p class="desc">'+esc(p.description)+"</p>"+
      '<div class="facts"><span>'+fmtMoney(p.price)+"</span>"+
      (p.rent?"<span>or "+fmtMoney(p.rent)+"/month rent</span>":"")+
      "<span>"+p.bedrooms+" bedrooms</span><span>"+p.bathrooms+" bathrooms</span>"+
      "<span>"+fmtArea(totalArea(p))+" floor area</span>"+
      (p.lotArea?"<span>"+fmtArea(p.lotArea)+" lot</span>":"")+
      "<span>"+p.parking+" parking</span></div>"+
      '<div class="panel-actions"><a class="btn" href="#book">Book Now</a>'+
      '<a class="btn ghost" href="tel:+639171234567">☎ Call Now</a>'+
      '<button class="btn ghost" id="copyBtn">Copy listing details</button></div>'+
      roomsListHTML();
  }else{
    var idx=p.rooms.indexOf(r);
    panel.innerHTML=
      '<img class="photo" src="'+r.photo+'" alt="'+esc(r.name)+' interior render">'+
      '<p class="photo-cap">Interior render of the '+esc(r.name.toLowerCase())+".</p>"+
      '<div class="eyebrow">'+esc(floorLabel(p,r.floor))+" · Room "+(idx+1)+" of "+p.rooms.length+"</div>"+
      "<h2>"+esc(r.name)+"</h2>"+
      '<p class="desc">'+esc(r.description)+"</p>"+
      '<div class="dim-grid">'+
        "<div><small>Width</small><b>"+fmtLen(r.w)+"</b></div>"+
        "<div><small>Length</small><b>"+fmtLen(r.d)+"</b></div>"+
        "<div><small>Floor area</small><b>"+fmtArea(roomArea(r))+"</b></div>"+
      "</div>"+
      '<ul class="features">'+r.features.map(function(f){return "<li>"+esc(f)+"</li>";}).join("")+"</ul>"+
      '<div class="panel-actions"><button class="btn" id="topRoomBtn">Top view with dimensions</button>'+
      '<button class="btn ghost" id="wholeBtn">Whole house</button></div>'+
      '<div class="room-nav"><button id="prevRoom">← Prev room</button>'+
      "<span>"+(idx+1)+" / "+p.rooms.length+'</span><button id="nextRoom">Next room →</button></div>'+
      roomsListHTML();
    $("prevRoom").onclick=function(){selectRoom(p.rooms[(idx-1+p.rooms.length)%p.rooms.length],true);};
    $("nextRoom").onclick=function(){selectRoom(p.rooms[(idx+1)%p.rooms.length],true);};
    $("wholeBtn").onclick=function(){selectRoom(null,false);};
    $("topRoomBtn").onclick=function(){state.view="top";applyView(false);};
  }
  var copy=$("copyBtn");
  if(copy)copy.onclick=function(){
    var text=p.name+" — "+p.location+"\n"+fmtMoney(p.price)+" · "+p.bedrooms+" bed / "+
      p.bathrooms+" bath · "+fmtArea(totalArea(p))+" floor area"+
      (p.lotArea?" · "+fmtArea(p.lotArea)+" lot":"")+
      "\nPin: "+p.coords.lat.toFixed(5)+", "+p.coords.lng.toFixed(5);
    if(navigator.clipboard)navigator.clipboard.writeText(text);
    copy.textContent="Copied ✓";setTimeout(function(){copy.textContent="Copy listing details";},1800);
  };
  panel.querySelectorAll("[data-room]").forEach(function(b){
    b.onclick=function(){
      var room=p.rooms.filter(function(x){return x.id===b.dataset.room;})[0];
      if(room)selectRoom(room,true);
    };
  });
}
function selectRoom(r,fly){
  state.room=r;
  if(r){
    if(state.view==="exterior")state.view="dollhouse";
    // keep floor selector in sync: isolate the room's floor when needed
    if(state.floorMode!=="all"&&state.floorMode!=="exploded"&&state.floorMode!==r.floor)state.floorMode=r.floor;
    state.planFloor=r.floor;
    applyFloorMode(false);
    document.querySelectorAll("#viewSeg button").forEach(function(b){
      b.setAttribute("aria-pressed",b.dataset.view===state.view?"true":"false");
    });
    if(shellGroup)shellGroup.visible=false;
    if(houseGroup)houseGroup.visible=true;
    drawDimensions();
    if(fly){if(state.view==="top")topView();else focusRoom(r);}
  }else{
    drawDimensions();
    state.view="dollhouse";applyView(false);
  }
  renderPanel();renderPlan();
}

/* ---------- floor plan (generated from config) ---------- */
function renderPlan(){
  var p=state.prop;
  if(!state.planFloor||!p.floors.some(function(f){return f.id===state.planFloor;}))
    state.planFloor=p.floors[0].id;
  $("planSeg").innerHTML=p.floors.map(function(f){
    return '<button data-planfloor="'+f.id+'" aria-pressed="'+(f.id===state.planFloor)+'">'+esc(f.label)+"</button>";
  }).join("");
  $("planSeg").querySelectorAll("button").forEach(function(b){
    b.onclick=function(){state.planFloor=b.dataset.planfloor;renderPlan();};
  });
  var W=p.footprint.w,D=p.footprint.d,S=46,pad=44;
  var vw=W*S+pad*2,vh=D*S+pad*2+26;
  var rooms=p.rooms.filter(function(r){return r.floor===state.planFloor;});
  var svg='<svg viewBox="0 0 '+vw+" "+vh+'" role="group" aria-label="Floor plan, '+esc(floorLabel(p,state.planFloor))+'">';
  // overall dimension lines
  svg+='<g stroke="#8a846e" stroke-width="1"><line x1="'+pad+'" y1="'+(pad-16)+'" x2="'+(pad+W*S)+'" y2="'+(pad-16)+'"/>'+
    '<line x1="'+pad+'" y1="'+(pad-22)+'" x2="'+pad+'" y2="'+(pad-10)+'"/>'+
    '<line x1="'+(pad+W*S)+'" y1="'+(pad-22)+'" x2="'+(pad+W*S)+'" y2="'+(pad-10)+'"/>'+
    '<line x1="'+(pad-16)+'" y1="'+pad+'" x2="'+(pad-16)+'" y2="'+(pad+D*S)+'"/>'+
    '<line x1="'+(pad-22)+'" y1="'+pad+'" x2="'+(pad-10)+'" y2="'+pad+'"/>'+
    '<line x1="'+(pad-22)+'" y1="'+(pad+D*S)+'" x2="'+(pad-10)+'" y2="'+(pad+D*S)+'"/></g>';
  svg+='<text x="'+(pad+W*S/2)+'" y="'+(pad-22)+'" text-anchor="middle" font-size="12" fill="currentColor">'+fmtLen(W)+"</text>";
  svg+='<text x="'+(pad-24)+'" y="'+(pad+D*S/2)+'" text-anchor="middle" font-size="12" fill="currentColor" transform="rotate(-90 '+(pad-24)+" "+(pad+D*S/2)+')">'+fmtLen(D)+"</text>";
  rooms.forEach(function(r){
    var x=pad+r.x*S,y=pad+r.z*S,w=r.w*S,h=r.d*S;
    var sel=state.room&&state.room.id===r.id;
    svg+='<g class="plan-room" data-planroom="'+r.id+'" tabindex="0" role="button" aria-label="'+esc(r.name)+'">'+
      '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(TYPE_COLORS[r.type]||"#eee")+
      '" '+(sel?'stroke="#b4643f" stroke-width="3"':"")+'/>'+
      '<text x="'+(x+w/2)+'" y="'+(y+h/2-8)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#2c3a2e">'+esc(r.name)+"</text>"+
      (r.w<3.3
        ? '<text x="'+(x+w/2)+'" y="'+(y+h/2+11)+'" text-anchor="middle" font-size="11" fill="#4a4f42">'+
          fmtLen(r.w)+" × "+fmtLen(r.d)+"</text>"+
          '<text x="'+(x+w/2)+'" y="'+(y+h/2+26)+'" text-anchor="middle" font-size="11" fill="#4a4f42">'+
          fmtArea(roomArea(r))+"</text>"
        : '<text x="'+(x+w/2)+'" y="'+(y+h/2+12)+'" text-anchor="middle" font-size="11.5" fill="#4a4f42">'+
          fmtLen(r.w)+" × "+fmtLen(r.d)+" · "+fmtArea(roomArea(r))+"</text>")+"</g>";
  });
  // scale bar + north
  var sy=pad+D*S+30;
  svg+='<g font-size="11" fill="currentColor"><rect x="'+pad+'" y="'+sy+'" width="'+S+'" height="5" fill="currentColor"/>'+
    '<rect x="'+(pad+S)+'" y="'+sy+'" width="'+S+'" height="5" fill="none" stroke="currentColor"/>'+
    '<text x="'+pad+'" y="'+(sy+20)+'">0</text><text x="'+(pad+S-4)+'" y="'+(sy+20)+'">1</text>'+
    '<text x="'+(pad+2*S-10)+'" y="'+(sy+20)+'">'+(state.units==="metric"?"2 m":"2 m")+"</text>"+
    '<text x="'+(pad+W*S-6)+'" y="'+(sy+8)+'" text-anchor="end" font-weight="700">N ↑</text></g>';
  svg+="</svg>";
  $("planBox").innerHTML=svg;
  $("planBox").querySelectorAll("[data-planroom]").forEach(function(g){
    function go(){
      var room=p.rooms.filter(function(x){return x.id===g.dataset.planroom;})[0];
      if(room){selectRoom(room,true);$("stage").scrollIntoView({behavior:REDUCED?"auto":"smooth"});}
    }
    g.addEventListener("click",go);
    g.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}});
  });
}
function renderStats(){
  var p=state.prop;
  $("detailsTitle").textContent=p.name+" — details";
  $("detailsSub").textContent=p.type+" · "+p.location+" · Pin "+p.coords.lat.toFixed(5)+"° N, "+
    p.coords.lng.toFixed(5)+"° E. Every figure below is computed from the property configuration.";
  var stats=[
    [fmtMoney(p.price),"Asking price"],
    [fmtArea(totalArea(p)),"Total floor area"],
    [p.lotArea?fmtArea(p.lotArea):"—","Lot area"],
    [p.bedrooms+" / "+p.bathrooms,"Bedrooms / baths"],
    [String(p.floors.length),p.floors.length>1?"Floors":"Floor / level"],
    [String(p.parking),"Parking spaces"],
    [fmtLen(p.footprint.w)+" × "+fmtLen(p.footprint.d),"Footprint"],
    [fmtMoney(Math.round(p.price/totalArea(p))),"Per "+(state.units==="metric"?"m²":"m²")]
  ];
  $("statRow").innerHTML=stats.map(function(s){
    return '<div class="stat"><b>'+esc(s[0])+"</b><small>"+esc(s[1])+"</small></div>";
  }).join("");
  $("footNote").textContent="Sample listing website by Estate3D Studio — location, nearby places and travel times are real; "+
    "price, photos and contact details are illustrative and should be replaced with the seller's before publishing.";
}
function renderHeader(){
  var p=state.prop;
  $("stageName").textContent=p.name;
  $("stageLoc").textContent=p.location;
  $("stageTag").textContent=p.tagline;
}
function buildFloorSeg(){
  var p=state.prop;
  $("floorSeg").innerHTML='<span class="seg-label">Floor</span>'+
    '<button data-floor="all" aria-pressed="true">All floors</button>'+
    (p.floors.length>1?'<button data-floor="exploded" aria-pressed="false">Exploded</button>':"")+
    p.floors.map(function(f){
      return '<button data-floor="'+f.id+'" aria-pressed="false">'+esc(f.label.replace(" floor",""))+"</button>";
    }).join("");
  $("floorSeg").querySelectorAll("button").forEach(function(b){
    b.onclick=function(){
      state.floorMode=b.dataset.floor;
      if(state.view==="exterior")state.view="dollhouse";
      applyFloorMode(false);
      if(shellGroup)shellGroup.visible=false;
      if(houseGroup)houseGroup.visible=true;
      document.querySelectorAll("#viewSeg button").forEach(function(x){
        x.setAttribute("aria-pressed",x.dataset.view===state.view?"true":"false");
      });
      var c=wholeHouseCam();flyTo(c.pos,c.tg,1200);
    };
  });
}

/* ---------- location & routes: real map, numbered pins, route lines ---------- */
var locSel=0, locMap=null, locPlaces=[];





/* ---------- controls wiring ---------- */
document.querySelectorAll("#viewSeg button").forEach(function(b){
  b.onclick=function(){state.view=b.dataset.view;applyView(false);};
});
$("unitBtn").onclick=function(){
  state.units=state.units==="metric"?"cm":state.units==="cm"?"imperial":"metric";
  this.textContent=state.units==="metric"?"Units: m":state.units==="cm"?"Units: cm":"Units: ft";
  this.setAttribute("aria-pressed",state.units==="metric"?"false":"true");
  drawDimensions();renderPanel();renderPlan();renderStats();renderRoomStops();
};
$("dimBtn").onclick=function(){
  state.dims=!state.dims;
  this.setAttribute("aria-pressed",state.dims?"true":"false");
  drawDimensions();
};
$("resetBtn").onclick=function(){selectRoom(null,false);};


/* ---------- room-by-room scroll sections (from config) ---------- */
function renderRoomStops(){
  var p=state.prop,box=$("roomStops");if(!box)return;
  box.innerHTML=p.rooms.map(function(r,i){
    return '<article class="room-stop'+(i%2?" flip":"")+'" id="room-'+r.id+'">'+
      '<figure class="room-photo"><img src="'+r.photo+'" alt="'+esc(r.name)+' at '+esc(p.name)+'" loading="lazy">'+
      '<figcaption>'+esc(r.name)+" · "+esc(floorLabel(p,r.floor))+"</figcaption></figure>"+
      '<div class="room-copy"><div class="num">Part '+(i+1)+" of "+p.rooms.length+" · "+esc(floorLabel(p,r.floor))+"</div>"+
      "<h3>"+esc(r.name)+"</h3><p>"+esc(r.description)+"</p>"+
      '<p class="dimline">'+fmtLen(r.w)+" wide × "+fmtLen(r.d)+" long · "+fmtArea(roomArea(r))+"</p>"+
      '<ul class="features">'+r.features.map(function(f){return "<li>"+esc(f)+"</li>";}).join("")+"</ul>"+
      '<div class="row"><button class="btn" data-view3d="'+r.id+'">View in 3D</button>'+
      '<a class="btn ghost" href="#book">Book a Viewing</a></div></div></article>';
  }).join("");
  box.querySelectorAll("[data-view3d]").forEach(function(b){
    b.onclick=function(){
      var room=p.rooms.filter(function(x){return x.id===b.dataset.view3d;})[0];
      if(room){selectRoom(room,true);$("tour").scrollIntoView({behavior:REDUCED?"auto":"smooth"});}
    };
  });
}

/* ---------- formal nav: solid on scroll + mobile menu ---------- */
(function(){
  var nav=$("siteNav");
  function onScroll(){if(nav)nav.classList.toggle("scrolled",window.scrollY>40);}
  window.addEventListener("scroll",onScroll,{passive:true});onScroll();
  var mb=$("menuBtn"),links=$("navLinks");
  if(mb&&links){
    mb.onclick=function(){
      var open=links.classList.toggle("open");
      mb.setAttribute("aria-expanded",open?"true":"false");
    };
    links.querySelectorAll("a").forEach(function(a){
      a.addEventListener("click",function(){links.classList.remove("open");mb.setAttribute("aria-expanded","false");});
    });
  }
})();

/* ---------- booking calendar ---------- */
var bk={monthOffset:0,date:null,time:null};
var BK_TIMES=["9:00 AM","10:00 AM","11:00 AM","1:00 PM","2:00 PM","3:00 PM","4:00 PM"];
function bkMonthDate(){var n=new Date();return new Date(n.getFullYear(),n.getMonth()+bk.monthOffset,1);}
function bkDateLabel(d){
  return d.toLocaleDateString("en-PH",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
}
function renderCalendar(){
  var first=bkMonthDate(),today=new Date();today.setHours(0,0,0,0);
  var max=new Date(today.getFullYear(),today.getMonth()+3,1);
  $("calTitle").textContent=first.toLocaleDateString("en-PH",{month:"long",year:"numeric"});
  $("calPrev").disabled=bk.monthOffset<=0;
  $("calPrev").style.opacity=bk.monthOffset<=0?".35":"1";
  $("calNext").disabled=first>=max;
  $("calNext").style.opacity=first>=max?".35":"1";
  var html=["Su","Mo","Tu","We","Th","Fr","Sa"].map(function(d){return '<div class="dow">'+d+"</div>";}).join("");
  for(var i=0;i<first.getDay();i++)html+='<div class="cal-empty"></div>';
  var days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
  for(var d=1;d<=days;d++){
    var dt=new Date(first.getFullYear(),first.getMonth(),d);
    var past=dt<today,sel=bk.date&&dt.getTime()===bk.date.getTime();
    html+='<button class="cal-day'+(dt.getTime()===today.getTime()?" today":"")+(sel?" sel":"")+
      '" data-day="'+d+'" '+(past?"disabled":"")+' aria-pressed="'+!!sel+'">'+d+"</button>";
  }
  $("calGrid").innerHTML=html;
  $("calGrid").querySelectorAll("[data-day]").forEach(function(b){
    b.onclick=function(){
      bk.date=new Date(first.getFullYear(),first.getMonth(),parseInt(b.dataset.day,10));
      renderCalendar();renderBookSummary();
    };
  });
  $("slotRow").innerHTML=BK_TIMES.map(function(t){
    return '<button class="slot" data-time="'+t+'" aria-pressed="'+(bk.time===t)+'">'+t+"</button>";
  }).join("");
  $("slotRow").querySelectorAll("[data-time]").forEach(function(b){
    b.onclick=function(){bk.time=b.dataset.time;renderCalendar();renderBookSummary();};
  });
}
function bkDetails(){
  return {name:$("bkName").value.trim(),phone:$("bkPhone").value.trim(),
    email:$("bkEmail").value.trim(),type:$("bkType").value,msg:$("bkMsg").value.trim()};
}
function renderBookSummary(){
  var el=$("bookSummary");if(!el)return;
  if(bk.date&&bk.time)
    el.innerHTML="Your viewing: <b>"+bkDateLabel(bk.date)+"</b> at <b>"+bk.time+"</b> — Casa Mandalagan, Tapulanga Street, Mandalagan, Bacolod City.";
  else if(bk.date)
    el.innerHTML="Date picked: <b>"+bkDateLabel(bk.date)+"</b> — now choose a viewing time.";
  else
    el.innerHTML="Pick a <b>date</b> and <b>time</b> for your private viewing of Casa Mandalagan.";
}
function openMail(href){var a=document.createElement("a");a.href=href;document.body.appendChild(a);a.click();a.remove();}
function bkReady(){
  if(bk.date&&bk.time)return true;
  $("bkNote").innerHTML="<b>Please pick a date and a viewing time first</b> — then confirm by email, save to calendar, or call "+
    '<a href="tel:+639171234567">+63 917 123 4567</a>.';
  $("book").scrollIntoView({behavior:REDUCED?"auto":"smooth"});
  return false;
}
function bkText(){
  var d=bkDetails();
  return "Hello Casa Mandalagan,\n\nI would like to book: "+d.type+
    "\nDate: "+bkDateLabel(bk.date)+"\nTime: "+bk.time+
    "\nProperty: Casa Mandalagan, Tapulanga Street, Brgy. Mandalagan, Bacolod City 6100"+
    "\nName: "+(d.name||"—")+"\nMobile: "+(d.phone||"—")+"\nEmail: "+(d.email||"—")+
    (d.msg?"\nMessage: "+d.msg:"")+"\n\nPlease confirm. Thank you.";
}
function initBooking(){
  if(!$("calGrid"))return;
  $("calPrev").onclick=function(){if(bk.monthOffset>0){bk.monthOffset--;renderCalendar();}};
  $("calNext").onclick=function(){bk.monthOffset++;renderCalendar();};
  renderCalendar();renderBookSummary();
  $("bkEmailBtn").onclick=function(){
    if(!bkReady())return;
    openMail("mailto:hello@casa-mandalagan.example?subject="+
      encodeURIComponent("Viewing booking — Casa Mandalagan, "+bkDateLabel(bk.date)+" "+bk.time)+
      "&body="+encodeURIComponent(bkText()));
  };
  $("bkIcsBtn").onclick=function(){
    if(!bkReady())return;
    var m=bk.time.match(/(\d+):(\d+)\s(AM|PM)/),hh=parseInt(m[1],10)%12+(m[3]==="PM"?12:0);
    var start=new Date(bk.date.getFullYear(),bk.date.getMonth(),bk.date.getDate(),hh,parseInt(m[2],10));
    var end=new Date(start.getTime()+60*60*1000);
    function stamp(x){return x.toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";}
    var ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Estate3D Studio//Casa Mandalagan//EN",
      "BEGIN:VEVENT","UID:casa-mandalagan-"+start.getTime()+"@estate3d.studio",
      "DTSTAMP:"+stamp(new Date()),"DTSTART:"+stamp(start),"DTEND:"+stamp(end),
      "SUMMARY:Casa Mandalagan viewing",
      "LOCATION:Tapulanga Street\\, Brgy. Mandalagan\\, Bacolod City 6100",
      "DESCRIPTION:"+bkText().replace(/\n/g,"\\n"),"END:VEVENT","END:VCALENDAR"].join("\r\n");
    var a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));
    a.download="casa-mandalagan-viewing.ics";document.body.appendChild(a);a.click();a.remove();
    $("bkNote").innerHTML="Calendar file downloaded for <b>"+bkDateLabel(bk.date)+" at "+bk.time+
      "</b>. Please also confirm by email or call so we can reserve your slot.";
  };
  var send=$("ctSendBtn");
  if(send)send.onclick=function(){
    var name=$("ctName").value.trim(),reach=$("ctPhone").value.trim(),
        topic=$("ctTopic").value,msg=$("ctMsg").value.trim();
    openMail("mailto:hello@casa-mandalagan.example?subject="+
      encodeURIComponent(topic+" — Casa Mandalagan")+"&body="+
      encodeURIComponent("Hello Casa Mandalagan,\n\n"+(msg||"I would like to ask about Casa Mandalagan.")+
        "\n\nName: "+(name||"—")+"\nReach me at: "+(reach||"—")));
  };
}

/* ---------- boot: paint UI first, start WebGL after load ---------- */
buildFloorSeg();renderHeader();renderPanel();renderPlan();renderStats();renderLocation();renderRoomStops();initBooking();
function bootGL(){
  try{initGL();buildProperty();if(state.room)drawDimensions();}
  catch(e){
    var b=$("errBox");b.style.display="block";
    b.textContent="The 3D viewer could not start on this device ("+e.message+"). Room details, dimensions and the floor plan below still work.";
  }
}
if(document.readyState==="complete")setTimeout(bootGL,30);
else window.addEventListener("load",function(){setTimeout(bootGL,30);});
