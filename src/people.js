// Linked pedestrian journeys and articulated miniature actors.
const routePeople=[];
const personRng=rng(87160);
const COATS=[0x2c3543,0x535351,0x5a4649,0x716357,0x2d494b,0x755440,0x4b5665,0x6b6b5b,0x4b343c,0x7c694c,0x37424c,0x352d35,0x585a64,0x654c51,0x565051,0x7e7373,0x376874,0x736665];
const TROUSERS=[0x363644,0x212630,0x3a3939,0x52535b,0x534b44,0x4a575e,0x302e34];
const FACES=[0xe0ac88,0xc6957a,0x89604f,0xc0886a,0x754e3d,0xeac4aa,0xb99170,0x997b69];
const HAIR=[0x39302b,0x2c2729,0x745b4e,0x584235,0x352b2f,0x534e47,0x80694f];
function actor(route,opts={}){const r=personRng;
 routePeople.push({route,phase:range(0,TAU,r),shade:pick(COATS,r),pants:pick(TROUSERS,r),skin:pick(FACES,r),hair:pick(HAIR,r),shoes:pick([0x232029,0x443533,0x595048,0x29262a],r),
  s:range(.89,1.13,r),jacket:range(.91,1.13,r),bag:range(0,1,r)<.29?(r()<.65?1:2):0,down:r()<.40,cap:r()<.16,scarf:r()<.14,faceYaw:r()*TAU,g:opts.gate??-1,delay:opts.delay??0,umbrella:opts.umbrella===true});
}
const F=(t,x,y,z,kind='walk',yaw=null)=>[t,x,y,z,kind,yaw];
const P=(t,x,z,kind='walk',yaw=null)=>F(t,x,L.street,z,kind,yaw);
const H=(t,x,z,kind='walk',yaw=null)=>F(t,x,L.hall,z,kind,yaw);
const B=(t,x,z,kind='walk',yaw=null)=>F(t,x,L.main,z,kind,yaw);
const D=(t,x,z,kind='walk',yaw=null)=>F(t,x,L.deep,z,kind,yaw);
const E=(t,st,end=false,kind='walk',yaw=null)=>F(t,...stairs[st][end?'B':'A'],kind,yaw);
function sampleRoute(route,t){if(t<route[0][0]&&route.at(-1)[0]>LOOP&&t+LOOP<=route.at(-1)[0])t+=LOOP;if(t<route[0][0]||t>route[route.length-1][0])return null;let i=0;
 while(i<route.length-2&&t>route[i+1][0])i++;
 const a=route[i],b=route[i+1],q=clamp((t-a[0])/(b[0]-a[0]||1)),dx=b[1]-a[1],dz=b[3]-a[3],d=Math.hypot(dx,dz);
 let yaw0=a[5]??(d>.03?Math.atan2(dx,dz):0),yaw1=yaw0;
 if(i>0&&d>.03&&q<.21){const p=route[i-1],dl=Math.hypot(a[1]-p[1],a[3]-p[3]);if(dl>.1)yaw0=p[5]??Math.atan2(a[1]-p[1],a[3]-p[3]);}
 let yaw=yaw0+mod(yaw1-yaw0+PI,TAU)-PI;if(q<.21)yaw=yaw0+(yaw-yaw0)*S(q,0,.21);
 return{x:mix(a[1],b[1],q),y:mix(a[2],b[2],q),z:mix(a[3],b[3],q),yaw,speed:d/(b[0]-a[0]||1),kind:a[4],slope:b[2]-a[2],t};
}
const streetLines=[12.97,3.72,3.58];
for(let n=0;n<17;n++){
 const r=personRng,dir=n%2?-1:1,left=n%4<2,z=streetLines[n%3]+range(-.082,.082,r),edge=left?-27.21:27.21,inner=left?-2.3:11.6,pace=range(1.12,1.54,r),duration=Math.abs(inner-edge)/pace;
 // Non-crossing foot traffic stays on its own side; crossings have signal-controlled route groups below.
 const home=z>6?z+2.16:z-1.29,route=dir===1?[P(0,edge,z),P(duration,inner,z),P(duration+1.82,inner,home)]:[P(0,inner,home),P(1.82,inner,z),P(duration+1.82,edge,z)];
 actor(route,{delay:n*2.81,umbrella:n===3||n===12});
}
for(let cycle=0;cycle<2;cycle++)for(let side=0;side<2;side++){
 const x=side?11.33:-.72, t=cycle*24+12.21;
 for(let n=0;n<7;n++){const dir=(n+side+cycle)%2?-1:1,lane=x+(n-3)*.24,tt=t+n*.24,pace=range(1.32,1.65,personRng);
  const a=dir>0?4.17:12.64,b=dir>0?12.67:4.16,duration=Math.abs(b-a)/pace;
  const px=side?13.62:-2.92;
  actor([P(tt-3.25,px,a+(-dir*.24)),P(tt-1.45,lane,a-dir*.39,'idle',dir>0?0:PI),P(tt,lane,a,'walk'),F(tt+duration*.085,lane,.031,mix(a,b,.085)),F(tt+duration*.915,lane,.031,mix(a,b,.915)),P(tt+duration,lane,b),P(tt+duration+1.75,px+(side?1:-1)*1.09,b+dir*.35)],{umbrella:n===5});
 }
}
for(let cycle=0;cycle<2;cycle++)for(let side=0;side<2;side++){
 const z=side?14.31:2.70,t=cycle*24+.14;
 for(let n=0;n<4;n++){const dir=(n+side+cycle)%2?-1:1,zz=z+(n-1.5)*.31,tt=t+n*.31,pace=range(1.33,1.58,personRng);
  const a=dir>0?.72:9.93,b=dir>0?9.93:.72;
  const duration=Math.abs(b-a)/pace;
  actor([P(tt-2.62,a-dir*1.79,side?13.09:3.74),P(tt,a,zz),F(tt+duration*.076,mix(a,b,.076),.031,zz),F(tt+duration*.924,mix(a,b,.924),.031,zz),P(tt+duration,b,zz),P(tt+duration+2.41,b+dir*2.74,side?13.02:3.78)],{umbrella:side===0&&n===2});
 }
}
for(let i=0;i<13;i++){
 const left=i%2===0,es=i%3!==0 && left,upper=left?(es?'westEsc':'westStep'):'eastStep',lower=left?(es?'leftMainEsc':'leftMain'):'rightMain';
 const g=i%7,cx=-7.85+2.5*g,st=stairs[upper],sl=stairs[lower],side=left?-1:1,approach=left?-11.37:9.55;
 let route=[P(0,side*27.08,12.89),P(2.3,side*24.4,12.98),P(4.1,st.A[0],12.91),
  E(5.1,upper,false,es?'ride:'+upper:'walk'),E(es?17.1:13.75,upper,true)];
 let a=es?17.1:13.75;
 route.push(H(a+1.04,st.B[0]+(left?-.06:.13),12.45),H(a+4.3,cx,11.48),H(a+5.02,cx,11.04,'idle',PI),H(a+5.53,cx,11.04),H(a+7.07,cx,9.52),H(a+9.72,approach,8.41),H(a+11.06,approach,11.82),
 H(a+12.18,sl.A[0]+(left?-.47:.31),12.55),E(a+13.22,lower,false,es?'ride:'+lower:'walk'),E(a+(es?25.22:21.01),lower,true));
 let end=a+(es?25.22:21.01),px=sl.B[0]+range(-2.8,2.8,personRng),pz=12.25+(i%6)*.39,del=i*2.97;
 if(i<=3){const door=left?-mainTrain.carLen*.25:mainTrain.seg-mainTrain.carLen*.25;del=mod(18.7+i*.64-end,LOOP);route.push(B(end+.93,sl.B[0],13.22),B(end+2.02,door,12.52),B(end+3.17,door,NEAR_Z+1.15));}
 else{route.push(B(end+2.74,px,pz,'idle',PI),B(Math.min(47.99,end+4.93),px,pz,'idle',PI));}
 actor(route,{delay:del,gate:g});
}
const mainDoors=[];
for(let c=0;c<3;c++)for(const d of [-1,1])mainDoors.push((c-1)*mainTrain.seg+d*mainTrain.carLen*.25);
for(let i=0;i<14;i++){
 const j=i%6,x=mainDoors[j]+range(-.19,.19,personRng),left=x<0;const c=(i%3)*.19,at=14.9+c+Math.floor(i/6)*1.19;
 const stairName=left?'leftMain':'rightMainEsc',other=left?'westStep':'eastEsc',es=!left,
 sx=stairs[stairName].B[0],hg=stairs[stairName].A[0],og=stairs[other].B[0],gate=left?1:5,gx=-7.85+2.50*gate;
 const find=range(-.51,.51,personRng);
 const leave=at+1.9+Math.abs(sx-x)/3.1,up=leave+(es?12.0:8.08);
 const route=[B(at,x,8.79+NEAR_SHIFT),B(at+.87,x,10.08+NEAR_SHIFT),B(at+1.58,x+find,11.12+NEAR_SHIFT),B(leave-.48,sx,13.10),
  E(leave,stairName,true,es?'ride:'+stairName:'walk'),E(up,stairName,false),H(up+.80,hg+(left?-.55:.30),12.67),
  H(up+2.52,gx,11.20),H(up+3.23,gx,10.30),H(up+4.3,gx,9.34),H(up+7.2,og,11.48),
  E(up+8.29,other,true,es?'ride:'+other:'walk'),E(up+(es?20.29:15.6),other,false)];
 const o=stairs[other].A[0];
 route.push(P(route.at(-1)[0]+1.22,o,12.94),P(route.at(-1)[0]+3.71,left?-27.21:27.21,12.94));
 actor(route,{gate});
}
for(let i=0;i<13;i++){
 const j=i%6,x=mainDoors[j]+range(-.24,.24,personRng),aim=22-(i%4)*.57+(i>=6?.77:0),walk=aim-2.12;
 const startx=x+range(-2.63,2.61,personRng),z=12.5+range(0,.89,personRng),inY=PI;
 const route=[B(0,startx,z,'idle',inY),B(walk-1.52,startx,z),B(walk,x,10.23+NEAR_SHIFT),B(aim,x,8.71+NEAR_SHIFT),B(aim+.43,x,8.60+NEAR_SHIFT)];
 actor(route);
}
for(let i=0;i<9;i++){
 const x=-20.55+i*4.75+range(-.46,.46,personRng),z=14.38+range(-.38,.65,personRng),r=personRng,rest=r()*TAU;
 const route=[B(0,x,z,'idle',rest),B(13+jitter(i),x,z,'walk'),B(20.3+jitter(i),x+1.17*Math.cos(i),z-.56,'idle',r()*TAU),B(34.8,x+1.17*Math.cos(i),z-.56,'walk'),B(39.2,x,z,'idle',rest),B(48,x,z,'idle',rest)];
 actor(route);
}
function jitter(i){return (i%3)*2;}
for(let i=0;i<7;i++){const x=9.25+i%3*1.12,z=1.22+i*1.79;
 actor([D(0,x,z,'idle',-PI/2),D(17+i*.54,x,z),D(20+i*.54,8.64,z+.72,'idle',-PI/2),D(31+i*.52,8.64,z+.72),D(36+i*.52,x,z,'idle',-PI/2),D(48,x,z,'idle',-PI/2)]);
}
for(let i=0;i<8;i++){const ci=i%2,di=i%4<2?-1:1,pz=DEEP_OFFSET+(ci-.5)*deepTrain.seg+di*deepTrain.carLen*.25;
 if(i<4){const q=8.1+i*.36;actor([D(q,6.12,pz),D(q+1.01,7.19,pz),D(q+3.0,9.7,pz+.63,'idle',-PI/2),D(q+6.2,9.7,pz+.63),D(q+11.78,10.8,13.7),D(q+14.0,12.67,14.03)]);}
 else actor([D(0,9.4,pz+.62,'idle',-PI/2),D(14.76+i*.075,9.4,pz+.62),D(16.30+i*.10,7.3,pz),D(17.42+i*.102,6.07,pz)]);
}
for(let i=0;i<4;i++){const t=i*4.03,n=14.2+t;
 actor([B(n-6.1,1.2+i*1.4,4.6),B(n-1.14,10.72,5.13),E(n,'transfer',false),E(n+8.8,'transfer',true),D(n+12.5,10.93,2.29),D(n+17.8,10.3,10.3,'idle',-PI/2),D(Math.min(n+19.9,47.99),10.3,10.3,'idle',-PI/2)]);
}
for(let i=0;i<7;i++){let x=-21.8+i*7.03,z=4.92+range(-.88,.91,personRng);
 actor([H(0,x,z,'idle',.65),H(14+(i%4),x,z),H(20+(i%4),x+1.34,z+1.51,'idle',2.5),H(32+(i%4),x+1.34,z+1.51),H(38+(i%4),x,z,'idle',.65),H(48,x,z,'idle',.65)]);}
const shadowRing=new T.CircleGeometry(.5,12);shadowRing.rotateX(-PI/2);
const umbrellaGeo=new T.SphereGeometry(.5,12,7,0,TAU,0,PI*.49);
const matSkin=std(0xffffff,.85),matCloth=std(0xffffff,.91),matEyes=std(0x504c49,.94),matLeather=std(0xffffff,.61,.04);
const shadowHumanMat=flat(0x0a0d17,{transparent:true,opacity:.18,depthWrite:false});
const peopleBatches={
 torso:[unit.crowdSphere,matCloth,2],skin:[unit.crowdSphere,matSkin,5],hair:[unit.crowdSphere,matCloth,2],
 limb:[unit.cyl,matCloth,8],shoe:[unit.crowdSphere,matLeather,2],bag:[unit.box,matLeather,2],shade:[shadowRing,shadowHumanMat,1],umbrella:[umbrellaGeo,matCloth,1]
};
for(const [key,[geo,mat,max]] of Object.entries(peopleBatches)){
 const o=new T.InstancedMesh(geo,mat,routePeople.length*max);o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.receiveShadow=key==='torso'||key==='skin'||key==='hair';scene.add(o);peopleBatches[key]={o,n:0};
}
const upDir=v(0,1,0),aB=v(0,0,0),bB=v(0,0,0),dirB=v(0,0,0);
function put(key,x,y,z,sx,sy,sz,yaw,col){const b=peopleBatches[key];dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();b.o.setMatrixAt(b.n,dummy.matrix);if(col!==null)b.o.setColorAt(b.n,colorScratch.set(col));b.n++;}
function bone(key,A,B,width,col){const a=peopleBatches[key];aB.set(...A);bB.set(...B);dirB.copy(bB).sub(aB);dummy.position.copy(aB).add(bB).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(upDir,dirB.clone().normalize());dummy.scale.set(width,dirB.length()+.05,width);dummy.updateMatrix();a.o.setMatrixAt(a.n,dummy.matrix);a.o.setColorAt(a.n,colorScratch.set(col));a.n++;}
function poseActor(o,b,t){
 const {x,y,z,yaw,speed,kind}=b,s=o.s,cy=Math.cos(yaw),sy=Math.sin(yaw),walk=kind==='walk'?clamp(speed/1.40):0;
 const wobble=Math.sin(t*TAU*17/LOOP+o.phase)*.010;
 const ph=t*TAU*(speed>.27?Math.min(62,Math.round(44+speed*6)):37)/LOOP+o.phase;
 const bounce=walk*(.019-.023*Math.cos(ph*2))+wobble,h=.866+bounce;
 const vec=(x1,y1,z1)=>[x+s*(x1*cy+z1*sy),y+s*y1,z+s*(-x1*sy+z1*cy)];
 const ell=(key,x1,y1,z1,a,c,d,col,yw=yaw)=>{const p=vec(x1,y1,z1);put(key,...p,a*s,c*s,d*s,yw,col);};
 ell('shade',0,.012,0,.70,.02,.51,null);
 ell('torso',0,h+.258,.022,.392*o.jacket,.552,.247,o.shade);
 ell('torso',0,h+.029,-.006,.308,.26,.20,o.pants);
 ell('skin',0,h+.487,.009,.126,.160,.119,o.skin);
 const drift=kind==='idle'?Math.sin(t*TAU*6/LOOP+o.phase)*.025:0;
 ell('skin',drift,h+.661,.036,.216,.292,.215,o.skin);
 ell('skin',drift,h+.624,.142,.072,.096,.066,o.skin);
 ell('hair',drift,h+.718,.011,.226,o.cap?.175:.141,.222,o.hair);
 if(o.cap)ell('hair',drift,h+.731,.127,.199,.039,.164,o.shade);
 for(const side of [-1,1]){
  const phase=ph+side*PI*.5,swing=Math.sin(phase)*.216*walk,lift=Math.max(0,Math.cos(phase))*.121*walk;
  const hip=vec(side*.090,h-.024,-.013),knee=vec(side*.10,.476+lift*.54,.038+swing*.63),ankle=vec(side*.10,.118+lift,swing);
  bone('limb',hip,knee,.150*s,o.pants);bone('limb',knee,ankle,.127*s,o.pants);
  ell('shoe',side*.102,.070+lift,swing+.050,.140,.133,.246,o.shoes);
  const sw=-swing*.85;
  const shoulder=vec(side*.183,h+.410,.016),elbow=vec(side*.237,h+.148,sw*.67-.007),wrist=vec(side*.224,h-.067,sw+(o.bag===2&&side===1?.116:.035));
  bone('limb',shoulder,elbow,.127*s,o.shade);bone('limb',elbow,wrist,.107*s,o.shade);
  put('skin',...wrist,.086*s,.133*s,.083*s,yaw,o.skin);
 }
 if(o.bag===1){ell('bag',0,h+.257,-.181,.234,.339,.154,0x383e45);ell('bag',0,h+.193,-.263,.202,.161,.034,0x4d5053);}
 if(o.bag===2)ell('bag',.289,h-.061,.060,.158,.260,.195,0x49413a);
 if(o.umbrella)ell('umbrella',.109,h+1.021,.035,1.09,.43,1.06,o.down?0x354253:0x584852);
}
function updatePeople(t){for(const b of Object.values(peopleBatches))b.n=0;
 const gateContact=new Float32Array(gates.length);let count=0,rideCount=0;
 for(const o of routePeople){const k=mod(t-o.delay,LOOP);const p=sampleRoute(o.route,k);if(!p)continue;
  if(Math.abs(p.x)>27.2||Math.abs(p.z)>17.1)continue;
  if(p.kind.startsWith('ride:')){
   const name=p.kind.slice(5),e=movingEsc.find(x=>x.name===name);
   if(e){const a=e.A[0],b=e.B[0],u=clamp((p.x-a)/(b-a)),phase=mod(t/LOOP*4*e.N*(e.up?-1:1),e.N);
    const close=(Math.round(u*e.N-phase-.5)+phase+.5)/e.N;
    if(close>0&&close<1){const balance=S(u,0,.095)*(1-S(u,.905,1));p.x=mix(p.x,mix(a,b,close),balance);p.y=mix(p.y,mix(e.A[1],e.B[1],close),balance);}
   }
   rideCount++;
  }
  poseActor(o,p,k);count++;
  if(o.g>=0&&Math.abs(p.x-(-7.85+o.g*2.5))<.67&&Math.abs(p.z-GATE_Z)<1.42&&Math.abs(p.y-L.hall)<.14){
   gateContact[o.g]=Math.max(gateContact[o.g],1-S(Math.abs(p.z-GATE_Z),.36,1.42));
  }
 }
 for(const b of Object.values(peopleBatches)){b.o.count=b.n;b.o.instanceMatrix.needsUpdate=true;if(b.o.instanceColor)b.o.instanceColor.needsUpdate=true;}
 for(let j=0;j<gates.length;j++){gates[j].root.rotation.y=-gateContact[j]*1.36;}
 return{count,rideCount};
}
// The moving treads are instanced by part/material. Each physical step keeps a stable index.
const treadBins=new Map();
for(const esc of movingEsc)for(const step of esc.entries){
 for(const m of step.children.slice()){const k=m.material.id+'/'+m.geometry.id;if(!treadBins.has(k))treadBins.set(k,{list:[],mat:m.material,geo:m.geometry});
 m.updateMatrix();treadBins.get(k).list.push([step,m.matrix.clone()]);m.removeFromParent();}}
for(const b of treadBins.values()){b.inst=new T.InstancedMesh(b.geo,b.mat,b.list.length);b.inst.frustumCulled=false;b.inst.instanceMatrix.setUsage(T.DynamicDrawUsage);b.inst.receiveShadow=true;scene.add(b.inst);}
const treadMatrix=new T.Matrix4();
function commitEsc(){for(const b of treadBins.values()){for(let i=0;i<b.list.length;i++){const [o,m]=b.list[i];o.updateMatrix();treadMatrix.multiplyMatrices(o.matrix,m);b.inst.setMatrixAt(i,treadMatrix);}b.inst.instanceMatrix.needsUpdate=true;}}

