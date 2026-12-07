'use strict';
// Shared coordinate system: x is east, z is south, y is elevation. All lengths in metres.
const T=THREE, PI=Math.PI, TAU=2*PI, LOOP=48;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,1,.12,300);
const stage=document.getElementById('stage'), params=new URLSearchParams(location.search);
if(params.has('clean'))document.body.classList.add('clean');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, mod=(x,n)=>(x%n+n)%n;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const S=(x,a,b)=>smooth((x-a)/(b-a));
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd=rng(9331), range=(a,b,r=rnd)=>mix(a,b,r()), pick=(a,r=rnd)=>a[Math.floor(r()*a.length)];
const v=(x,y,z)=>new T.Vector3(x,y,z);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:params.has('capture')});
renderer.setClearColor(0x080a11,1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.localClippingEnabled=true;
const software=/swiftshader|llvmpipe|software/i.test((()=>{const g=renderer.getContext(),ext=g.getExtension('WEBGL_debug_renderer_info');return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):''})());
const quality=params.get('quality') || ((software||matchMedia('(pointer: coarse)').matches)?'balanced':'full');
renderer.shadowMap.enabled=quality!=='light';
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
stage.append(renderer.domElement);
const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','City cutaway. Arrow keys orbit, plus and minus zoom, space pauses.');
const ASSET={textures:0,geometries:0};
function drawTexture(w,h,painter,repeatX=1,repeatY=1){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');painter(g,w,h);
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(repeatX,repeatY);ASSET.textures++;return tx;}
function grit(g,w,h,seed,strength=16,spots=0){const r=rng(seed),im=g.getImageData(0,0,w,h),d=im.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=(y*w+x)*4;const j=(r()-.5)*strength+3*Math.sin(x*.075+y*.047)+2*Math.cos(x*.17-y*.16);
 d[i]+=j;d[i+1]+=j;d[i+2]+=j}g.putImageData(im,0,0);
 for(let i=0;i<spots;i++){let x=r()*w,y=r()*h,s=r()*1.8+.3;g.fillStyle=r()<.56?'rgba(8,9,12,.24)':'rgba(230,230,224,.18)';g.fillRect(x,y,s,s*.7);}
}
function aggregate(seed,w=256,h=256,base=[122,125,129],rough=21){return drawTexture(w,h,(g,W,H)=>{const r=rng(seed);g.fillStyle='rgb('+base.join(',')+')';g.fillRect(0,0,W,H);for(let k=0;k<34;k++){let x=r()*W,y=r()*H,s=10+r()*90;const a=g.createRadialGradient(x,y,0,x,y,s);a.addColorStop(0,r()<.5?'#14161b2f':'#ffffff21');a.addColorStop(1,'#40414500');g.fillStyle=a;g.fillRect(x-s,y-s,s*2,s*2)}grit(g,W,H,seed+1,rough,W*H/10);});}
function brickTexture(seed,base,rows=12,c=8){return drawTexture(512,512,(g,w,h)=>{const r=rng(seed),bw=w/c,bh=h/rows;g.fillStyle='rgb('+base.map(n=>n*.57).join(',')+')';g.fillRect(0,0,w,h);
for(let y=0;y<rows;y++)for(let x=-1;x<c;x++){const xx=(x+(y%2)*.5)*bw,yy=y*bh,d=(r()-.5)*31,col=base.map(n=>Math.round(n+d));g.fillStyle='rgb('+col.join(',')+')';g.fillRect(xx+1.5,yy+1.1,bw-3.2,bh-2.2);
g.fillStyle='#ffffff26';g.fillRect(xx+2,yy+1.6,bw-4,1.4);g.fillStyle='#05030536';g.fillRect(xx+2,yy+bh-3,bw-3,1.7);if(r()<.15){g.fillStyle='#39252360';g.fillRect(xx+3,yy+r()*bh,bw*.58,2);}}
grit(g,w,h,seed+6,28,4400);});}
function tileTexture(seed,base,cols=10,rows=6){return drawTexture(384,256,(g,w,h)=>{const r=rng(seed),cw=w/cols,ch=h/rows;g.fillStyle='rgb('+base.map(n=>Math.round(n*.56)).join(',')+')';g.fillRect(0,0,w,h);
for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let d=(r()-.5)*22,xx=x*cw,yy=y*ch;g.fillStyle='rgb('+base.map(n=>Math.round(n+d)).join(',')+')';g.fillRect(xx+1,yy+1,cw-2,ch-2);g.fillStyle='#ffffff2a';g.fillRect(xx+1,yy+1,cw-2,1);}
grit(g,w,h,seed+5,17,1800);});}
function panelTexture(seed){return drawTexture(256,256,(g,w,h)=>{g.fillStyle='#777d86';g.fillRect(0,0,w,h);const r=rng(seed);for(let y=0;y<h;y++){g.strokeStyle=r()>.48?'#e9eaf322':'#17192125';g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}grit(g,w,h,seed+4,15,1000);});}
function repeated(tx,x,y){let t=tx.clone();t.repeat.set(x,y);t.needsUpdate=true;return t;}
const unit={box:new T.BoxGeometry(1,1,1),plane:new T.PlaneGeometry(1,1),cyl:new T.CylinderGeometry(.5,.5,1,12),bolt:new T.CylinderGeometry(.5,.5,1,6),sphere:new T.SphereGeometry(.5,10,8),crowdSphere:new T.SphereGeometry(.5,8,6)};
const dummy=new T.Object3D(), colorScratch=new T.Color(), BATCH=new Map(), M={};
const std=(color,roughness=.82,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
const lit=(color,intensity=1,other={})=>std(color,.38,0,{emissive:color,emissiveIntensity:intensity,...other});
const flat=(color,more={})=>new T.MeshBasicMaterial({color,...more});
const pbrTile=(tx,x,y,rough=.82,tint=0xffffff,more={})=>std(tint,rough,0,{map:repeated(tx,x,y),...more});
function scat(geo,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,tint=null,cast=false,receive=true){
 const key=geo.id+'/'+mat.id+'/'+Number(cast)+'/'+Number(receive);
 if(!BATCH.has(key))BATCH.set(key,{geo,mat,items:[],cast,receive});
 BATCH.get(key).items.push([x,y,z,sx,sy,sz,rx,ry,rz,tint]);
}
const box=(mat,x,y,z,w,h,d,cast=false,tint=null,ry=0)=>scat(unit.box,mat,x,y,z,w,h,d,0,ry,0,tint,cast);
const quad=(mat,x,y,z,w,h,rx=0,ry=0,rz=0,tint=null)=>scat(unit.plane,mat,x,y,z,w,h,1,rx,ry,rz,tint);
function cylinder(mat,x,y,z,diameter,height,rx=0,ry=0,rz=0,cast=false,tint=null){scat(unit.cyl,mat,x,y,z,diameter,height,diameter,rx,ry,rz,tint,cast)}
function pipe(mat,a,b,d,cast=false){const A=v(...a),B=v(...b),mid=A.clone().add(B).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(v(0,1,0),B.clone().sub(A).normalize());const e=new T.Euler().setFromQuaternion(dummy.quaternion);cylinder(mat,mid.x,mid.y,mid.z,d,A.distanceTo(B),e.x,e.y,e.z,cast);}
function mesh(parent,geo,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1,cast=false){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;}
const part=(p,m,x,y,z,a,b,c,shadow=false)=>mesh(p,unit.box,m,x,y,z,a,b,c,shadow);
const gAt=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;};
function flush(){for(const item of BATCH.values()){const{geo,mat,items,cast,receive}=item,inst=new T.InstancedMesh(geo,mat,items.length);inst.castShadow=cast;inst.receiveShadow=receive;
 for(let i=0;i<items.length;i++){const[x,y,z,sx,sy,sz,rx,ry,rz,t]=items[i];dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);if(t!=null)inst.setColorAt(i,colorScratch.set(t));}inst.computeBoundingSphere();scene.add(inst);}BATCH.clear();}
const tex={
 asphalt:aggregate(104,512,512,[44,48,58],22), sidewalk:tileTexture(15,[119,120,123],8,8),
 concrete:aggregate(17,256,256,[124,126,132],34), darkcon:aggregate(12,256,256,[70,72,79],27),
 brass:panelTexture(31), flr:tileTexture(42,[98,115,124],10,10),
 tiled:tileTexture(72,[156,175,177],16,8), brick:brickTexture(163,[123,73,62]),
 ochre:brickTexture(146,[137,112,92]), taupe:brickTexture(197,[105,104,103]),
 soil:aggregate(705,256,256,[100,87,74],42),
 grit:aggregate(182,256,256,[106,106,107],65)
};
M.black=std(0x15171d,.61,.12);M.rubber=std(0x1a1d22,.89);M.bolt=std(0x535c62,.31,.63);
M.steel=std(0x818b97,.4,.72);M.stainless=std(0xb5c3cc,.29,.73,{map:tex.brass});
M.iron=std(0x34363e,.51,.72);M.paintSteel=std(0x3d6463,.55,.37);M.rust=std(0x794838,.88,.12);
M.tileEdge=pbrTile(tex.concrete,4,2,.89,0xc0c5c8);M.roadPlain=std(0x2c3039,.62,.04);
M.strip=std(0xcdc8b1,.67,0,{map:aggregate(99,128,32,[226,225,216],38)});
M.warn=std(0xc99b46,.75);M.yellow=std(0xe9b34a,.66);
M.ice=lit(0xc5e8fa,2.75);M.softIce=lit(0xb8dfeb,1.2);M.gold=lit(0xffca7d,2.6);
M.warm=lit(0xffe0af,2.2);M.red=lit(0xf45643,2.3);M.green=lit(0x5df79a,2.05);M.signalYellow=lit(0xffbe57,2.4);
M.glass=std(0x6e8791,.15,.24,{transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide});
M.dusty=std(0x90807a,.89,.06,{map:tex.soil});
const glowTex=drawTexture(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,255,255,.97)');gr.addColorStop(.15,'rgba(255,255,255,.55)');gr.addColorStop(.38,'rgba(255,255,255,.22)');gr.addColorStop(.75,'rgba(255,255,255,.048)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
const GLOWS=new Map();
function glowMat(color,opacity){const key=color+'/'+opacity;if(!GLOWS.has(key))GLOWS.set(key,flat(color,{map:glowTex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity,side:T.DoubleSide}));return GLOWS.get(key);}
const puddle=(color,opacity,x,z,w,d,y=.057,angle=0)=>quad(glowMat(color,opacity),x,y,z,w,d,-PI/2,0,angle);
function sprite(parent,color,x,y,z,sx,sy,opacity=.35){const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,opacity,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));s.position.set(x,y,z);s.scale.set(sx,sy,1);parent.add(s);return s;}
function point(color,intensity,distance,x,y,z){const l=new T.PointLight(color,intensity,distance,2);l.position.set(x,y,z);scene.add(l);return l;}
const signCache=new Map();
function signMat(msg,{fg='#eaf0f3',bg='#142129',align='center',weight=600,ratio=5,border='',accent='',sub='',raise=.65,font='Arial'}={}){const key=[msg,fg,bg,align,weight,ratio,border,accent,sub,raise,font].join('|');
 if(!signCache.has(key)){const tx=drawTexture(512,Math.max(34,Math.round(512/ratio)),(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);if(border){g.strokeStyle=border;g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);}
 if(accent){g.fillStyle=accent;g.fillRect(0,0,11,h);}g.textAlign=align;g.textBaseline='middle';g.fillStyle=fg;g.font=weight+' '+Math.floor(h*(sub?.39:.56))+'px '+font;
 const xx=align==='left'?25:w/2;g.fillText(msg,xx,h*(sub?.38:.53),w-36);if(sub){g.globalAlpha=.76;g.font='500 '+Math.floor(h*.23)+'px '+font;g.fillText(sub,xx,h*.75,w-35);}});
 signCache.set(key,std(0xffffff,.48,.03,{map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:raise,side:T.DoubleSide}));}
 return signCache.get(key);}
function sign(msg,x,y,z,w,h,opt={},ry=0){const m=signMat(msg,{ratio:w/h,...opt});quad(m,x,y,z,w,h,0,ry,0);return m;}
function lineMark(x,y,z,w,d,mat=M.strip){box(mat,x,y,z,w,.011,d);}
function skyEnvironment(){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');const a=g.createLinearGradient(0,0,0,256);a.addColorStop(0,'#1d293c');a.addColorStop(.44,'#6c7890');a.addColorStop(.56,'#2b3140');a.addColorStop(1,'#0b111c');g.fillStyle=a;g.fillRect(0,0,512,256);g.fillStyle='#ccc5ae';g.fillRect(27,66,91,8);g.fillStyle='#aabdd2';g.fillRect(265,48,56,13);
 const texture=new T.CanvasTexture(c);texture.mapping=T.EquirectangularReflectionMapping;texture.colorSpace=T.SRGBColorSpace;
 const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(texture).texture;pmrem.dispose();texture.dispose();}
skyEnvironment();
scene.add(new T.HemisphereLight(0xbecee6,0x3d2d2b,1.08));
const skyKey=new T.DirectionalLight(0xb7c7ef,1.58);skyKey.position.set(-16,37,19);skyKey.target.position.set(0,-4,0);scene.add(skyKey,skyKey.target);skyKey.castShadow=renderer.shadowMap.enabled;
skyKey.shadow.camera.left=-42;skyKey.shadow.camera.right=42;skyKey.shadow.camera.top=37;skyKey.shadow.camera.bottom=-37;skyKey.shadow.camera.near=2;skyKey.shadow.camera.far=105;
skyKey.shadow.mapSize.set(quality==='full'?2048:1024,quality==='full'?2048:1024);skyKey.shadow.bias=-.00029;skyKey.shadow.normalBias=.032;
const rim=new T.DirectionalLight(0x788ab8,.8);rim.position.set(17,8,-38);scene.add(rim);
const underFill=new T.DirectionalLight(0x718baa,.75);underFill.position.set(7,-6,38);scene.add(underFill);
const xClips=[new T.Plane(v(1,0,0),27.25),new T.Plane(v(-1,0,0),27.25)];
const zClips=[new T.Plane(v(0,0,1),17.1),new T.Plane(v(0,0,-1),17.1)];
const cutCache=new Map();
function clipped(m,clip){const key=m.id+'/'+(clip===xClips?'x':clip===zClips?'z':'all');if(!cutCache.has(key)){const c=m.clone();c.clippingPlanes=clip;cutCache.set(key,c);}return cutCache.get(key);}
function skin(mat,x,y,z,w,h,ry=0){quad(mat,x,y,z,w,h,0,ry);}

