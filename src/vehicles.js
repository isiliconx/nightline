// Rolling stock and road traffic. Timings are functions of a shared 48 s periodic clock.
const formCache=new Map();
function roundedBlock(w,h,d,r=.12){const key=[w,h,d,r].join();if(formCache.has(key))return formCache.get(key);
 const sh=new T.Shape(),x=w/2-r,z=d/2-r,q=Math.min(r*.5,x*.8,z*.8);
 sh.moveTo(-x+q,-z);sh.lineTo(x-q,-z);sh.quadraticCurveTo(x,-z,x,-z+q);sh.lineTo(x,z-q);sh.quadraticCurveTo(x,z,x-q,z);sh.lineTo(-x+q,z);sh.quadraticCurveTo(-x,z,-x,z-q);sh.lineTo(-x,-z+q);sh.quadraticCurveTo(-x,-z,-x+q,-z);
 const rr=Math.min(r,h*.42);
 const g=new T.ExtrudeGeometry(sh,{depth:Math.max(.019,h-rr*2),curveSegments:4,bevelEnabled:true,bevelThickness:rr,bevelSize:r*.89,bevelSegments:2,steps:1});
 g.rotateX(-PI/2);g.translate(0,-(h-rr*2)*.5,0);g.computeVertexNormals();formCache.set(key,g);return g;}
function blendStatic(root){root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),bins=new Map(),tmp=new T.Vector3(),nor=new T.Matrix3();const children=[];
 for(const o of root.children.slice()){if(!o.isMesh||o.userData.keep||o.geometry.isInstancedBufferGeometry||Array.isArray(o.material))continue;
 const key=o.material.id+'/'+o.castShadow+'/'+o.receiveShadow;if(!bins.has(key))bins.set(key,{m:o.material,c:o.castShadow,r:o.receiveShadow,list:[]});
 bins.get(key).list.push(o);children.push(o);}
 for(const b of bins.values()){if(b.list.length<2)continue;
  let count=0;for(const o of b.list){const g=o.geometry;count+=g.index?g.index.count:g.getAttribute('position').count;}
  const pos=new Float32Array(count*3),normal=new Float32Array(count*3),uv=new Float32Array(count*2);let p=0;
  for(const o of b.list){const mt=inv.clone().multiply(o.matrixWorld);nor.getNormalMatrix(mt);const g=o.geometry,pa=g.getAttribute('position'),na=g.getAttribute('normal'),ua=g.getAttribute('uv'),n=g.index?g.index.count:pa.count;for(let i=0;i<n;i++,p++){
     const q=g.index?g.index.getX(i):i;tmp.fromBufferAttribute(pa,q).applyMatrix4(mt);pos[p*3]=tmp.x;pos[p*3+1]=tmp.y;pos[p*3+2]=tmp.z;
     if(na)tmp.fromBufferAttribute(na,q).applyNormalMatrix(nor);else tmp.set(0,1,0);normal[p*3]=tmp.x;normal[p*3+1]=tmp.y;normal[p*3+2]=tmp.z;
     if(ua){uv[p*2]=ua.getX(q);uv[p*2+1]=ua.getY(q);}
  }o.removeFromParent();}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));mesh(root,g,b.m,0,0,0,1,1,1,b.c).receiveShadow=b.r;}
}
const ROLL={alum:std(0xe2e9f0,.36,.66,{map:tex.brass,envMapIntensity:1.22}),bright:std(0xc6d3dc,.29,.72),roof:std(0x5a626f,.62,.28,{map:tex.brass}),
 blue:std(0x3f748b,.55,.31),blueDark:std(0x243a48,.60,.23),copper:std(0xaf6a4e,.59,.35),copperDark:std(0x593a3d,.56,.25),
 under:std(0x253039,.68,.46),black:std(0x19212a,.54,.25),window:std(0x627179,.16,.25,{transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide}),
 inside:std(0xc3c4b5,.77,.065),seat:std(0x5b777f,.61,.04),seam:std(0x23313b,.73,.40),marker:lit(0xdef0fa,3.42),warmHead:lit(0xffe7bc,3.49),tail:lit(0xf34b40,2.6)};
function trainSet(line,axis,cross,power,carCount,carLen){
 const deep=line==='C',clr=deep?ROLL.copper:ROLL.blue,base=deep?L.deepRail:L.rail,clip=axis==='x'?xClips:zClips;
 const root=gAt(scene,0,base+.14,0);root.rotation.y=axis==='x'?0:-PI/2;
 const mp=m=>clipped(m,clip),seg=carLen+.37,doors=[];
 const shell=roundedBlock(carLen,.21,2.73,.12),flr=roundedBlock(carLen-.17,.165,2.69,.084);
 for(let ci=0;ci<carCount;ci++){
  const center=(ci-(carCount-1)/2)*seg,car=gAt(root,center,0,0),last=ci===carCount-1;
  mesh(car,flr,mp(ROLL.alum),0,.69,0);
  mesh(car,shell,mp(ROLL.roof),0,3.06,0);
  part(car,mp(ROLL.alum),0,2.917,0,carLen-.12,.25,2.67);
  part(car,mp(ROLL.under),0,.46,0,carLen-.36,.37,2.29);
  for(let r of [-.65,-.47,.48,.66])part(car,mp(ROLL.bright),0,3.179,r,carLen*.91,.045,.043);
  for(const d of [-2.15,2.15]){part(car,mp(ROLL.roof),d,3.24,0,1.42,.15,1.82);for(let i=0;i<9;i++)part(car,mp(ROLL.black),d+(i-4)*.139,3.325,0,.041,.024,1.38);}
  for(const xx of [-(carLen*.34),carLen*.34]){
   part(car,mp(ROLL.under),xx,.33,0,1.44,.32,2.22);
   for(const x of [xx-.43,xx+.43])for(const z of [-1.035,1.035]){
    const wh=mesh(car,unit.cyl,mp(M.rubber),x,.18,z,.60,.18,.60);wh.rotation.x=PI/2;
    const cap=mesh(car,unit.cyl,mp(M.bolt),x,.18,z+(z>0?.102:-.102),.4,.044,.4);cap.rotation.x=PI/2;
    part(car,mp(ROLL.under),xx,.49,z,.62,.227,.29);}
  }
  const gapHalf=.68,ends=[-carLen/2,-carLen*.25-gapHalf,-carLen*.25+gapHalf,carLen*.25-gapHalf,carLen*.25+gapHalf,carLen/2];
  for(const side of [-1,1]){
   const z=side*1.345;
   const ds=[-carLen*.25,carLen*.25];
   for(let s=0;s<3;s++){
    const a=ends[s*2],b=ends[s*2+1],w=b-a,mid=(a+b)/2;
    part(car,mp(ROLL.alum),mid,1.055,z,w,.57,.12);part(car,mp(clr),mid,1.393,z+side*.023,w,.124,.139);
    for(let l=0;l<4;l++)part(car,mp(l%2?ROLL.roof:ROLL.bright),mid,.819+l*.104,z+side*.073,w,.019,.04);
    part(car,mp(ROLL.alum),mid,2.708,z,w,.375,.137);part(car,mp(ROLL.bright),mid,2.547,z+side*.057,w,.039,.035);
    for(const x of [a+.067,b-.067])part(car,mp(ROLL.alum),x,1.916,z,.135,1.38,.115);
    const windowSlot=s===1?2:1,ww=(w-.30)/windowSlot;
    for(let j=0;j<windowSlot;j++){const x=a+.15+(j+.5)*ww;
     part(car,mp(ROLL.black),x,2.01,z+side*.065,ww+.014,.92,.051);
     part(car,mp(ROLL.window),x,2.01,z+side*.096,ww-.12,.798,.017);
     part(car,mp(ROLL.inside),x,1.998,z-side*.227,ww-.16,.778,.032);
     part(car,mp(windows[9+(ci+j+s)%5]),x,2.09,z+side*.096,ww-.17,.64,.022);
     part(car,mp(ROLL.seam),x,2.02,z+side*.116,.058,.818,.045);
    }
   }
   for(const d of ds){
    for(const a of [-1,1])part(car,mp(ROLL.bright),d+a*(gapHalf+.024),1.76,z,.075,2.02,.157);
    for(const b of [.773,2.77])part(car,mp(ROLL.black),d,b,z,1.42,.073,.227);
    part(car,mp(ROLL.inside),d,1.79,z-side*.50,1.34,2.05,.062);
    part(car,mp(ROLL.seat),d,1.02,z-side*.46,1.31,.43,.13);
    part(car,mp(M.warm),d,2.724,z-side*.20,1.22,.039,.14);
    for(const leaf of [-1,1]){
     const slab=gAt(car,d+leaf*.338,0,z+side*.10);
     part(slab,mp(ROLL.alum),0,1.734,0,.666,1.94,.133);
     part(slab,mp(clr),0,1.372,side*.069,.666,.101,.045);
     part(slab,mp(ROLL.seam),-leaf*.31,1.73,side*.040,.045,1.89,.109);
     part(slab,mp(ROLL.seam),0,2.122,side*.079,.430,.724,.054);
     part(slab,mp(windows[7+ci%6]),0,2.122,side*.112,.347,.630,.023);
     part(slab,mp(ROLL.bright),leaf*.24,1.813,side*.089,.032,.276,.026);
     blendStatic(slab);doors.push({slab,at:d+leaf*.338,leaf});
    }
   }
   part(car,mp(M.warm),0,2.833,side*.72,carLen-.4,.043,.065);
   part(car,mp(ROLL.seat),0,.882,side*.92,carLen*.31,.18,.36);
   for(let x=-carLen*.45;x<carLen*.46;x+=1.59){const grab=mesh(car,unit.cyl,mp(ROLL.bright),x,1.811,side*.79,.037,2.04,.037);}
   const placard=mp(signMat(line+'   '+(deep?'UNION':'WREN STREET'),{fg:'#d6e5df',bg:deep?'#392c31':'#243641',ratio:8,raise:.6}));
   const p=mesh(car,unit.plane,placard,0,2.758,z+side*.075,1.28,.16,1);if(side<0)p.rotation.y=PI;
  }
  for(const dir of [-1,1]){
   const end=dir*carLen*.497;part(car,mp(ROLL.alum),end,1.769,0,.22,2.51,2.51);
   part(car,mp(ROLL.black),end+dir*.133,2.142,0,.05,1.35,2.32);
   const visor=mp(signMat(line+'  '+(deep?'UNION TERMINAL':'WREN STREET'),{fg:deep?'#fac69a':'#d4f2ee',bg:'#151c21',ratio:8,raise:1.15}));
   const m=mesh(car,unit.plane,visor,end+dir*.178,2.678,0,1.82,.21,1);m.rotation.y=dir*PI/2;
   for(const z of [-.57,.57])part(car,mp(windows[5+(ci+2)%10]),end+dir*.175,2.104,z,.033,.72,1.016);
   part(car,mp(clr),end+dir*.133,1.408,0,.104,.204,2.52);
   part(car,mp(ROLL.under),end+dir*.12,.607,0,.33,.24,1.39);part(car,mp(M.iron),end+dir*.26,.46,0,.52,.13,.42);
   for(const z of [-.864,.864]){
    part(car,mp(M.iron),end+dir*.178,1.104,z,.101,.248,.389);
    part(car,mp(dir===1?deep?ROLL.warmHead:ROLL.marker:ROLL.tail),end+dir*.234,1.106,z,.039,.175,.274);
   }
  }
  blendStatic(car);
 }
 const front=(carCount-1)*seg/2+carLen*.5;
 const beamGroup=gAt(root,front+.25,1.10,0);
 const length=deep?7.9:9.6;
 const fogTex=drawTexture(384,128,(g,w,h)=>{const r=rng(line==='C'?1886:1872),a=g.createLinearGradient(0,0,w,0);a.addColorStop(0,'#ffffff2d');a.addColorStop(.46,'#ffffff17');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=r()*w,y=r()*h;g.fillStyle='rgba(255,255,255,'+(.015+r()*.025)+')';g.fillRect(x,y,1,1);}});
 const coneMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,clipping:true,clippingPlanes:clip,
 uniforms:{ink:{value:new T.Color(deep?0xffd7af:0xc8e8ff)},amount:{value:power}},vertexShader:
 '#include <clipping_planes_pars_vertex>\nvarying vec2 vu;varying vec3 Nv;varying vec3 Vv; void main(){vu=uv; vec4 mvPosition=modelViewMatrix*vec4(position,1.);Nv=normalize(normalMatrix*normal);Vv=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}',
 fragmentShader:'#include <clipping_planes_pars_fragment>\nvarying vec2 vu;varying vec3 Nv;varying vec3 Vv;uniform vec3 ink;uniform float amount;void main(){\n#include <clipping_planes_fragment>\n float s=sin(vu.x*26.0+vu.y*37.0)*0.021;float rim=pow(abs(dot(normalize(Nv),normalize(Vv))),.63);float a=pow(vu.y,1.55)*(0.087+s)*amount*rim;gl_FragColor=vec4(ink,a);}'}); 
 for(const z of [-.865,.865]){const cone=new T.CylinderGeometry(.046,deep?1.28:1.46,length,23,1,true);const o=mesh(beamGroup,cone,coneMat,length/2,0,z);o.rotation.z=PI/2;
 const gl=sprite(beamGroup,deep?0xffd7af:0xc4e5ff,.027,0,z,1.28,1.06,.22);gl.material.clippingPlanes=clip;}
 const patch=mesh(root,unit.plane,mp(glowMat(deep?0xffd2a5:0xaedfff,.42)),front+4.22,-.105,0,8.86,3.17,1);patch.rotation.x=-PI/2;
 return{root,doors,axis,cross,front,beamGroup,coneMat,patch,line,carCount,carLen,seg};
}
const mainTrain=trainSet('N','x',NEAR_Z,1,3,8.46),deepTrain=trainSet('C','z',4.90,.76,2,6.74);
function trainState(t,deep=false){
 const k=mod(t+(deep?8.0:0),LOOP),leave=deep?28.6:26.7,serve=deep?14.5:13.1,out=deep?42.5:42,far=deep?35:47;
 let pos=-far;if(k<serve){const a=k/serve;pos=-far+far*(1-Math.pow(1-a,2.16));}
 else if(k<leave)pos=0;else if(k<out)pos=far*Math.pow((k-leave)/(out-leave),2.1);else pos=far;
 const open=S(k,serve+.58,serve+1.67)*(1-S(k,leave-2.05,leave-.87));
 const speed=k<serve?far*(2.16/serve)*Math.pow(1-k/serve,1.16):k>leave&&k<out?far*(2.1/(out-leave))*Math.pow((k-leave)/(out-leave),1.1):0;
 return{k,pos,open,speed};
}
function updateTrain(set,t,deep=false){
 const st=trainState(t,deep);
 if(set.axis==='x')set.root.position.set(st.pos,L.rail+.14,set.cross);else set.root.position.set(set.cross,L.deepRail+.14,st.pos+DEEP_OFFSET);
 set.root.visible=st.pos>-47.01&&st.pos<46.98&&(!deep||Math.abs(st.pos)<34.96);
 set.beamGroup.visible=set.root.visible&&(deep?st.pos+set.front<16.9:st.pos+set.front<27.0);
 set.coneMat.uniforms.amount.value=(deep?.70:.91)+st.speed*.064;
 for(const d of set.doors)d.slab.position.x=d.at+d.leaf*.645*st.open;
 return st;
}
const roadAllClip=[...xClips,...zClips];
const carPaints=[std(0x354a64,.26,.33),std(0x7c2f36,.27,.33),std(0x7d8992,.25,.44),std(0x252f3c,.23,.41),std(0xb89d77,.35,.22),std(0xc69741,.25,.32),std(0x5c675b,.26,.47),std(0x405957,.27,.37)];
const wind=std(0x263845,.18,.42,{envMapIntensity:1.20});const busWind=std(0x517781,.33,.16,{emissive:0x25404b,emissiveIntensity:.23});
const lightAuto=lit(0xf2f4e4,3.75),rearAuto=lit(0xf54f39,2.25);
function cabinGeo(back,front,width,yTop,bevel=.27){const a=[
 [-back,0,-width], [front,0,-width],[front,0,width],[-back,0,width],
 [-back+bevel,yTop,-width*.88],[front-bevel*1.72,yTop,-width*.88],[front-bevel*1.72,yTop,width*.88],[-back+bevel,yTop,width*.88]];
 const faces=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]],p=[],n=[];
 for(const [a0,b,c,d] of faces)for(const i of [a0,d,b,b,d,c])p.push(...a[i]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;}
function carShell(len,wid,van){const station=[[-.5,.78,.565],[-.47,.91,.635],[-.40,.991,.694],[-.30,1,.729],[-.12,1,.766],[.09,.997,.779],[.28,.985,.737],[.40,.93,.681],[.46,.85,.621],[.501,.71,.541]],shape=[[-.80,.26],[-.94,.33],[-1,.53],[-.94,.82],[-.79,.96],[-.56,1],[.56,1],[.79,.96],[.94,.82],[1,.53],[.94,.33],[.80,.26]],p=[],ix=[],uv=[];
 for(let n=0;n<station.length;n++){const [a,b,c]=station[n];for(let j=0;j<shape.length;j++){const [z,ratio]=shape[j];p.push(a*len,.24+((c-.24)*ratio)*(van?1.55:1),z*b*wid*.503);uv.push(n/(station.length-1),j/(shape.length-1));}}
 const C=shape.length;
 for(let nr=0;nr<station.length-1;nr++)for(let n=0;n<C;n++){const a=nr*C+n,b=nr*C+(n+1)%C,c=(nr+1)*C+n,d=(nr+1)*C+(n+1)%C;ix.push(a,c,b,b,c,d);}
 for(let n=1;n<C-1;n++){ix.push(0,n,n+1);const end=(station.length-1)*C;ix.push(end,end+n+1,end+n);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 if(g.getAttribute('normal').getY(6)<0){for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a;}g.setIndex(ix);g.computeVertexNormals();}
 return g;
}
function makeRoadVehicle(kind,paint,seed){
 const mp=m=>clipped(m,roadAllClip),root=gAt(scene),bus=kind==='bus',taxi=kind==='taxi',van=kind==='van';
 const len=bus?6.92:van?4.12:taxi?3.90:range(3.48,3.94,rng(seed)),wid=bus?2.22:van?1.87:1.69;
 const h=bus?2.79:van?1.83:1.34;
 const mat=carPaints[paint],prem=mp(mat);
 if(bus){mesh(root,roundedBlock(len,2.24,wid,.137),prem,0,1.52,0);
  part(root,mp(ROLL.under),0,.51,0,len-.18,.36,wid-.08);
  part(root,mp(M.softIce),0,2.57,0,len-.46,.083,wid-.23);
  for(const side of [-1,1]){
   part(root,mp(M.black),0,1.90,side*wid*.489,len-.32,.90,.022);
   for(let k=0;k<6;k++){const xx=-len*.41+k*len*.162;part(root,mp((k%3===0)?windows[9]:busWind),xx,1.929,side*wid*.50,len*.155,.705,.028);}
   part(root,mp(carPaints[2]),0,1.412,side*wid*.50,len-.18,.077,.027);
   part(root,mp(carPaints[2]),0,.91,side*wid*.504,len-.18,.145,.027);
   part(root,mp(M.black),1.59,1.133,side*wid*.505,1.19,1.8,.037);
   for(let i of [-1,1]){part(root,mp(busWind),1.59+i*.275,1.43,side*wid*.526,.48,1.08,.04);
    part(root,mp(ROLL.bright),1.59+i*.231,1.29,side*wid*.55,.027,.33,.025);}
  }
  for(let dir of [-1,1]){
   part(root,mp(M.iron),dir*len/2,1.88,0,.055,1.16,wid-.19);part(root,mp(busWind),dir*(len/2+.035),1.91,0,.046,.79,wid-.28);
   const s=mesh(root,unit.plane,mp(signMat('07 WREN STREET',{fg:'#ffc475',bg:'#28343a',ratio:7,raise:1.28})),dir*(len/2+.063),2.48,0,wid-.41,.275,1);s.rotation.y=dir*PI/2;}
 }else{
  mesh(root,carShell(len,wid,van),prem);
  const cg=cabinGeo(van?1.70:1.19,van?1.31:1.01,wid*.45,van?.78:.52,van?.128:.32);mesh(root,cg,mp(wind),-.17,van?1.04:.759,0);
  mesh(root,roundedBlock(van?2.64:1.32,.077,wid*.80,.056),prem,-.33,van?1.824:1.295,0);
  for(const sides of [-1,1]){const z=sides*wid*.504;
    const bPillar=part(root,prem,-.306,van?1.423:1.032,sides*wid*.423,.080,van?.66:.47,.047);bPillar.rotation.x=sides*.19;
    part(root,mp(M.black),-.025,.605,z,.025,.467,.019);
    part(root,mp(M.iron),-.42,.67,z,.18,.035,.044);
    part(root,mp(M.iron),.73,.908,sides*wid*.512,.13,.092,.175);
    part(root,mp(ROLL.bright),0,.411,sides*wid*.506,len*.75,.031,.032);}
  if(taxi){const taxiLight=mp(lit(0xffd698,1.58));part(root,mp(M.iron),-.12,1.351,0,.61,.042,.34);mesh(root,roundedBlock(.57,.17,.24,.041),taxiLight,-.12,1.438,0);
   for(const side of [-1,1]){const s=mesh(root,unit.plane,mp(signMat('TAXI',{fg:'#e8c078',bg:'#332f2a',ratio:4,raise:.35})),.05,.595,side*wid*.52,.63,.14,1);if(side<0)s.rotation.y=PI;}}
 }
 for(const x of [-len*.312,len*.312])for(const z of [-wid*.48,wid*.48]){
  const d=bus?.68:van?.61:.568;const o=mesh(root,unit.cyl,mp(M.rubber),x,d*.52,z,d,.204,d);o.rotation.x=PI/2;
  const rs=mesh(root,unit.cyl,mp(M.bolt),x,d*.52,z+Math.sign(z)*.112,d*.65,.042,d*.65);rs.rotation.x=PI/2;
  for(let k=0;k<6;k++){const a=k*TAU/6;const t=mesh(root,unit.cyl,mp(M.iron),x+d*.21*Math.cos(a),d*.52+d*.21*Math.sin(a),z+Math.sign(z)*.140,.058,.028,.058);t.rotation.x=PI/2;}
 }
 const rear=mp(rearAuto).clone();const edge=out=>out*(len*.498+.015),y0=bus?.79:van?.70:.596;
 for(const s of [-1,1]){
  const z=s*wid*.378;
  part(root,mp(M.black),edge(1),y0,z,.055,.188,.374);
  part(root,mp(lightAuto),edge(1)+.031,y0+.009,z,.035,.119,.294);
  part(root,mp(M.black),edge(-1),y0,z,.052,.167,.394);
  part(root,rear,edge(-1)-.027,y0,z,.036,.098,.303);
  if(!bus)part(root,mp(M.iron),edge(1),y0-.18,0,.047,.136,wid*.46);
  const patch=mesh(root,unit.plane,mp(glowMat(0xffe8b9,.30)),len*.65+1.6,.04,z*.64,5.3,1.25,1);patch.rotation.set(-PI/2,0,0);
  const backPatch=mesh(root,unit.plane,mp(glowMat(0xe04436,.235)),-len*.71,.041,z*.72,2.52,.66,1);backPatch.rotation.set(-PI/2,0,0);
 }
 blendStatic(root);return{root,rear,len,wid,kind};
}
const TRAFFIC=[];
const trafficLanes=[
 {axis:'x',dir:1,lane:10.49,queue:9.65,list:[['taxi',5],['bus',7],['car',1],['car',2]]},
 {axis:'x',dir:-1,lane:6.52,queue:10.04,list:[['car',3],['taxi',5],['car',0],['van',4]]},
 {axis:'z',dir:1,lane:3.11,queue:10.32,list:[['car',1],['van',2],['taxi',5],['car',3]]},
 {axis:'z',dir:-1,lane:7.42,queue:10.36,list:[['bus',0],['taxi',5],['car',6],['car',4]]}
];
for(let k=0;k<trafficLanes.length;k++){const l=trafficLanes[k];let b=0,past=0;for(let i=0;i<l.list.length;i++){
 const [kind,paint]=l.list[i], car=makeRoadVehicle(kind,paint,324+i*129+k*69);
 b=i?b+(past+car.len)*.5+1.16:l.queue+(car.len-3.75)*.5;past=car.len;
 TRAFFIC.push({...car,axis:l.axis,dir:l.dir,lane:l.lane,id:k+'.'+i,i,queue:-b,phase:l.axis==='z'?12:0,delay:i*.72+(k%2)*.08});
}}
const parked=[makeRoadVehicle('car',6,422),makeRoadVehicle('taxi',5,431),makeRoadVehicle('van',2,443)];
[[21.7,.024,12.16,PI],[-23.51,.024,4.88,0],[9.26,.024,-7.31,PI/2]].forEach((p,i)=>{const o=parked[i];o.root.position.set(...p.slice(0,3));o.root.rotation.y=p[3];o.root.scale.setScalar(.84);});
function trafficState(q,t){const u=mod(t-q.phase,24),runTime=u-q.delay,vmax=q.axis==='x'?7.02:5.95,accel=2.80;
 if(u<14.7){let dist=0,vel=0;if(runTime>0){const a=vmax/accel;if(runTime<a){dist=.5*accel*runTime*runTime;vel=accel*runTime;}else{dist=vmax*(runTime-.5*a);vel=vmax;}}
  return{p:q.queue+dist,speed:vel,brake:vel<.05};}
 if(u<23.8){const d=1-clamp((u-14.7)/9.1),far=q.axis==='x'?71:55;
  return{p:q.queue-far*d*d,speed:2*far*d/9.1,brake:d<.26};}
 return{p:q.queue,speed:0,brake:true};
}
function updateRoad(t){for(const q of TRAFFIC){const s=trafficState(q,t),px=q.axis==='x'?ROAD.x+q.dir*s.p:q.lane,pz=q.axis==='z'?ROAD.z+q.dir*s.p:q.lane;
 const qmax=q.len*.5+1.4;q.root.visible=Math.abs(px)<27.4+qmax&&Math.abs(pz)<17.1+qmax;
 if(q.root.visible){q.root.position.set(px,.027+Math.sin(s.p*.6)*.009,pz);q.root.rotation.y=q.axis==='x'?(q.dir===1?0:PI):(q.dir===1?-PI/2:PI/2);q.rear.emissiveIntensity=s.brake?3:.8;}
 }}

