// The section is solid behind the exposed concourse; the viewer-facing face is excavated.
const L={street:.26,hall:-5.6,main:-11.45,rail:-12.34,deep:-18.45,deepRail:-19.32};
const NEAR_Z=9.73,NEAR_SHIFT=NEAR_Z-7.55,GATE_Z=10.32,DEEP_OFFSET=4.75;
const stairs={};const movingEsc=[];const gates=[];
function beam(mat,a,b,w,h,cast=false){const A=v(...a),B=v(...b),mid=A.clone().add(B).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(v(1,0,0),B.clone().sub(A).normalize());const e=new T.Euler().setFromQuaternion(dummy.quaternion);scat(unit.box,mat,mid.x,mid.y,mid.z,A.distanceTo(B),h,w,e.x,e.y,e.z,null,cast);}
function slab(mat,y,x0,x1,z0,z1,thick=.4){box(mat,(x0+x1)/2,y-thick/2,(z0+z1)/2,x1-x0,thick,z1-z0,true);}
function floor(mat,y,x0,x1,z0,z1,thick=.4){slab(M.tileEdge,y-.012,x0,x1,z0,z1,thick);quad(mat,(x0+x1)/2,y,(z0+z1)/2,x1-x0,z1-z0,-PI/2);}
function stripDeck(mat,y,z0,z1,holes,x0=-26.6,x1=26.6,thick=.38){let x=x0;for(const [a,b] of holes){if(a>x)floor(mat,y,x,a,z0,z1,thick);x=b;}if(x<x1)floor(mat,y,x,x1,z0,z1,thick);}
const soilMat=std(0xffffff,.98,.025,{vertexColors:true,map:aggregate(928,256,256,[164,155,143],49),side:T.DoubleSide});
const strataY=[-.20,-1.23,-2.24,-3.93,-5.95,-7.70,-10.13,-12.93,-14.22,-15.4,-17.7,-19.43,-20.85,-21.44];
const strataC=[0x5e5450,0x8c7360,0x68544f,0x795b50,0x665455,0x4d4647,0x6b554e,0x78665d,0x433f45,0x614e49,0x665950,0x453d43,0x585056];
function rockChunk(x0,x1,z0,z1,yTop,yBot,seed){
 const r=rng(seed);let pos=[],col=[],uv=[],idx=[];
 const yy=[yTop,...strataY.filter(n=>n<yTop-.12&&n>yBot+.12),yBot], edges=[[x0,z0,x1,z0,0,-1],[x1,z0,x1,z1,1,0],[x1,z1,x0,z1,0,1],[x0,z1,x0,z0,-1,0]];
 function p(x,z,y,j,k,ex,ez){const wave=(Math.sin(.55*x+1.27*z+y*.32)+.48*Math.sin(1.65*x+.48*z+.9*y)+.54*Math.cos(2.6*x+1.34*z))*.15;
  const along=Math.sin(.34*x+.45*z+seed)*.25+Math.cos(1.46*x+.55*z+seed)*.1+Math.sin(y*1.7+x*1.14+z*.93)*.085;
  const out=(wave+(r()-.5)*.15)*(j?1:.4);return [x+ex*out,y+(j===0||j===yy.length-1?along*.24:along),z+ez*out];}
 for(const [ax,az,bx,bz,ex,ez] of edges){const span=Math.hypot(bx-ax,bz-az),n=Math.max(2,Math.ceil(span/.67));
  for(let j=0;j<yy.length-1;j++){const med=(yy[j]+yy[j+1])/2,si=Math.max(0,strataY.findIndex(y=>y<med)-1),cb=new T.Color(strataC[si]);
   const start=pos.length/3;for(let k=0;k<=n;k++){const ux=k/n,x=mix(ax,bx,ux),z=mix(az,bz,ux);
    for(let vi=0;vi<2;vi++){const y=yy[j+vi],world=p(x,z,y,j+vi,k,ex,ez);pos.push(...world);uv.push(k*.24,Math.abs(y)/2.8);const cc=cb.clone().multiplyScalar(range(.70,1.24,r)*(vi?.81:1.1));col.push(cc.r,cc.g,cc.b);}}
   for(let k=0;k<n;k++){let i=start+k*2;idx.push(i,i+2,i+1,i+1,i+2,i+3);}}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(scene,geo,soilMat,0,0,0,1,1,1,true);
 slab(M.dusty,yTop,x0,x1,z0,z1,.12);slab(M.dusty,yBot+.12,x0,x1,z0,z1,.12);
}
rockChunk(-27.1,27.1,-17.15,-10.2,-.14,-21.25,26);
rockChunk(-27.1,-24.1,-10.3,17.05,-.22,-7.55,27);
rockChunk(24.35,27.1,-10.3,17.05,-.22,-7.44,29);
rockChunk(-27.1,-22.4,-10.35,4.9,-7.42,-15.22,40);
rockChunk(22.6,27.1,-10.35,4.8,-7.42,-15.45,43);
rockChunk(-27.1,-3.6,-10.6,17.05,-14.25,-20.95,94);
rockChunk(13.8,27.1,-10.6,17.05,-14.25,-20.95,101);
rockChunk(-27.1,27.1,-16.95,17.05,-20.65,-21.48,134);
rockChunk(-3.75,13.95,-10.3,2.6,-14.23,-15.1,98);
const rubbleMat=std(0x8b7770,.98,0,{map:tex.soil});
const stoneGeo=new T.DodecahedronGeometry(.5,0);const rr=rng(2276);
for(let i=0;i<340;i++){const hand=i%5,sz=range(.07,.38,rr);let x,z,y;
 if(hand===0){x=range(-27.0,27,rr);z=17.05+range(-.16,.08,rr);y=range(-21.42,-20.68,rr);}
 else if(hand===1||hand===2){x=hand===1?range(-26.95,-24.25,rr):range(24.45,27.05,rr);z=17.05+range(-.10,.10,rr);y=range(-7.28,-.32,rr);}
 else{x=hand===3?range(-26.98,-3.85,rr):range(14.06,26.95,rr);z=17.05+range(-.13,.11,rr);y=range(-20.63,-14.48,rr);}
 scat(stoneGeo,rubbleMat,x,y,z,sz*range(1,2.7,rr),sz*.73,sz,rr(),rr()*TAU,rr(),pick([0x746860,0xb49b78,0x966c59,0x515058],rr));}
const matLining=pbrTile(tex.darkcon,7,3,.99,0x697784,{side:T.DoubleSide});
const alcove=pbrTile(tex.darkcon,6,1,.98,0x8a8d91);
const liningEdge=std(0x7d888e,.85,.10,{map:tex.concrete});
function portal(axis,at,cross,y,r,depth,isCold){const inner=new T.CylinderGeometry(r,r,depth,32,1,true);
 const o=mesh(scene,inner,matLining,axis==='x'?at:y,axis==='x'?y:y,axis==='x'?cross:at);
 if(axis==='x'){o.rotation.z=PI/2;}else{o.position.x=cross;o.rotation.x=PI/2;}
 for(let n=-1;n<=1;n+=2){const face=at+n*depth/2,arc=new T.TorusGeometry(r,.105,6,34);
 const s=mesh(scene,arc,liningEdge,axis==='x'?face:cross,y,axis==='x'?cross:face);if(axis==='x')s.rotation.y=PI/2;}
 for(let j=0;j<5;j++){let d=at-depth*.46+j*depth*.226;for(let k=0;k<8;k++){
 const theta=k*PI/7,y1=y+Math.sin(theta)*r,z1=cross+Math.cos(theta)*r;
 if(axis==='x')cylinder(M.bolt,d,y1*.999,z1,.105,.11,PI/2,0,0);
 else cylinder(M.bolt,z1,y1*.999,d,.105,.11,0,0,PI/2);}}
 const signm=isCold?M.softIce:M.gold;for(const s of [-1,1]){
 if(axis==='x'){box(signm,at,y-.79,cross+s*(r-.19),depth*.56,.07,.07);puddle(isCold?0xaad3e0:0xf2b992,.12,at,cross+s*1.28,depth*.66,1.08,L.rail+.05);}
 else{box(signm,cross+s*(r-.17),y-.79,at,.07,.07,depth*.57);puddle(0xf1a07d,.13,cross+s*1.33,at,1.06,depth*.65,L.deepRail+.04);}}}
portal('x',-24.55,NEAR_Z,-10.31,2.42,4.9,true);portal('x',24.62,NEAR_Z,-10.31,2.42,4.91,true);
portal('x',-24.55,-3.02,-10.30,2.3,4.9,true);portal('x',24.62,-3.02,-10.30,2.3,4.91,true);
portal('z',15.86,4.9,-17.08,2.75,2.28,false);portal('z',-9.35,4.9,-17.08,2.71,5.11,false);
const cutEdgeMat=std(0xa69d90,.89,0,{map:tex.concrete});
function rebar(x,y,z,w,count,axis='x'){
 const r=rng(Math.round(x*100+y*30+z*40));for(let j=0;j<count;j++){let q=(j+.5)*w/count-w/2,tip=range(.10,.37,r);
 if(axis==='x')pipe(M.rust,[x+q,y,z-.24],[x+q+range(-.053,.053,r),y+range(-.057,.057,r),z+tip],.034);
 else pipe(M.rust,[x-.24,y,z+q],[x+tip,y+range(-.057,.057,r),z+q+range(-.059,.059,r)],.034);}}
for(const a of [[-.6,-.23,16.96,52.3,78],[.12,-5.80,16.79,45.3,56],[.12,-11.63,16.34,46.2,67]])rebar(...a);
for(const z of [-8.92,-7.57,-6.96]){pipe(M.rust,[26.9,-4.23,z],[26.9,-11.9,z],.28);pipe(M.bolt,[27.08,-4.23,z],[27.08,-11.9,z],.042);}
for(let k=0;k<8;k++){const z=-8.5+k*.61,y=-2.69-Math.sin(k*.33)*.17;
 const points=[];for(let i=0;i<11;i++)points.push(v(27.09+Math.sin(i*.67)*.038,y-Math.sin(i*.32)*.53,15-i*1.87+z*.13+(k-3.5)*.09));
 const geo=new T.TubeGeometry(new T.CatmullRomCurve3(points),25,.036+(k%3===0?.013:0),5,false);mesh(scene,geo,k%3===0?M.rust:k%2===0?M.paintSteel:M.rubber);}
for(let i=0;i<4;i++){
 const y=-1.03-i*.53;pipe(i===0?M.rust:M.iron,[24.12,y,16.94],[27.01,y,16.94],.23-i*.035);pipe(M.bolt,[26.1,y-.03,16.96],[26.1,y+.07,16.98],.33-i*.04);
 const a=-25.4+i*.26;pipe(i<2?M.rust:M.paintSteel,[a,-6.88,16.98],[a,-1.09,16.98],.105+i*.03);}
function stationPipe(xa,xb,y,z,d,c=M.iron){pipe(c,[xa,y,z],[xb,y,z],d);for(let x=xa+1;x<xb;x+=2.7){cylinder(M.bolt,x,y,z,d*1.36,.085,0,0,PI/2);pipe(M.iron,[x,y+.03,z],[x,y+.56,z],.04);}}
stationPipe(-24,24,-6.72,2.36,.25,M.paintSteel);stationPipe(-24,24,-6.62,1.84,.13,M.rust);
stationPipe(-23,23,-.71,11.95,.21,M.rust);stationPipe(-23,23,-.78,12.25,.11,M.iron);
stationPipe(-23,23,-6.45,12.26,.12,M.iron);
for(let i=0;i<3;i++){const x=-22.1+i*.29;pipe(M.rust,[x,-.45,11.93],[x,-5.32,11.93],.105);}
const floorMain=pbrTile(tex.flr,7,1.5,.64,0xe0e3e4);const floorDeep=pbrTile(tex.flr,1.5,5,.69,0x9b888d);
const hallFloor=(xFactor,zFactor)=>pbrTile(tex.flr,xFactor,zFactor,.56,0xc6d2d0);
floor(hallFloor(6.7,3.35),L.hall,-24.1,24.36,1.1,12.95,.56);
stripDeck(hallFloor(1.5,.75),L.hall,12.95,16.9,[[-12.08,-2.44],[5.63,14.01]],-24.1,24.36,.54);
floor(floorMain,L.main,-23.2,23.2,11.35,16.58,.59);
floor(floorMain,L.main,-22.8,10.60,-.94,7.93,.53);floor(floorMain,L.main,12.18,22.8,-.94,7.93,.53);floor(floorMain,L.main,10.60,12.18,5.47,7.93,.53);
floor(floorMain,L.main,-24.2,24.2,-10.01,-5.14,.56);
floor(floorDeep,L.deep,-2.65,3.15,2.51,16.97,.54);floor(floorDeep,L.deep,6.66,12.88,2.51,16.97,.53);
floor(floorDeep,L.deep,-2.65,3.15,-10.05,2.51,.54);floor(floorDeep,L.deep,6.66,12.88,-10.05,2.51,.53);
const N=23.25;
for(const edge of [7.85,11.47,-.94,-5.19]){
 box(M.warn,0,L.main+.016,edge,N*2,.035,.39);
 for(let x=-N+.2;x<N;x+=.23){cylinder(M.yellow,x,L.main+.04,edge-.105,.053,.024);cylinder(M.yellow,x+.093,L.main+.04,edge+.075,.053,.024);}}
for(const edge of [3.09,6.74]){box(M.warn,edge,L.deep+.02,3.15,.31,.04,27.5);for(let z=-10;z<16.9;z+=.22)cylinder(M.yellow,edge,L.deep+.048,z,.052,.028);}
function rails(axis,cross,base,lo,hi){
 const mid=(lo+hi)/2,S=hi-lo,d=axis==='x';
 const m=pbrTile(tex.grit,d?S/5:1,d?1:S/5,.99,0x666369);
 if(d)floor(m,base-.12,lo,hi,cross-1.75,cross+1.75,.41);else floor(m,base-.12,cross-1.76,cross+1.76,lo,hi,.41);
 for(let p=lo+.1;p<hi;p+=.64){const o=d?[p,base-.03,cross,.205,.16,2.38]:[cross,base-.03,p,2.38,.16,.205];box(M.iron,...o,false,pick([0x4e413f,0x575357,0x6b5e58,0x83817b]));}
 for(let o of [-.75,.75,-1.17]){const rail=o===-1.17?M.iron:M.stainless;
 if(d){box(rail,mid,base+.081,cross+o,S,.115,.092);box(M.bolt,mid,base+.012,cross+o,S,.077,.199);}
 else{box(rail,cross+o,base+.081,mid,.092,.115,S);box(M.bolt,cross+o,base+.012,mid,.199,.077,S);}}
}
rails('x',NEAR_Z,L.rail,-27,27);rails('x',-3.02,L.rail,-27,27);rails('z',4.9,L.deepRail,-14.3,17.05);
const wallTiles=pbrTile(tex.tiled,8,2.7,.65,0x9faeb4);const lowerTiles=pbrTile(tex.tiled,1.5,3.6,.69,0x999baa);
box(alcove,0,-3.06,.99,47.96,4.74,.36,true);skin(wallTiles,0,-3.08,1.191,47.8,4.51);
box(alcove,0,-9.1,-10.14,48.18,5.11,.34,true);skin(wallTiles,0,-9.10,-9.963,48.1,4.43);
box(M.paintSteel,0,-8.43,-9.925,47.92,.263,.038);box(M.paintSteel,0,-3.61,1.209,47.75,.22,.038);
box(alcove,13.05,-16.88,4.33,.3,3.14,21.66,true);skin(lowerTiles,12.883,-16.84,4.25,21.1,2.96,-PI/2);
box(alcove,-2.85,-17.02,4.33,.28,3.17,21.7,true);skin(lowerTiles,-2.694,-16.91,4.25,21.15,2.96,PI/2);
for(const x of [-22.0,-16,-9.8,-3.1,3.1,9.8,16,22.0]){
 for(const z of [2,11.72]){box(cutEdgeMat,x,-2.71,z,.53,5.67,.62,true);box(M.paintSteel,x,-4.96,z,.64,1.19,.725);box(M.iron,x,-.46,z,.91,.27,.89);}
 for(const z of [-8.53,1.68]){box(M.paintSteel,x,-8.88,z,.46,4.97,.50,true);box(M.iron,x,-6.61,z,.81,.30,.84);box(alcove,x,-11.18,z,.69,.45,.71);}
 box(M.iron,x,-6.30,6.52,.34,.51,17.7,true);
 for(const z of [2.8,11.0]){
  box(M.iron,x,-6.47,z,3.22,.137,.27);box(M.ice,x,-6.565,z,3.09,.056,.135);
  puddle(0x9cc7e0,.16,x,z,5.6,3.8,L.main+.022);
 }
 for(const z of [4.14,9.2]){box(M.iron,x,-.39,z,3.36,.146,.27);box(M.softIce,x,-.492,z,3.24,.061,.126);puddle(0xb1d6e6,.18,x,z,5.8,4.1,L.hall+.025);}
}
for(const x of [-16,0,16]){point(0xb8dbff,101,16,x,-7.0,12.72);}
for(const x of [-14,0,14]){point(0xd2e9fa,81,13.5,x,-1.18,8.67);}
point(0xe5b7a9,52,12,10.1,-15.85,10.2);point(0xdbb49c,102,26,8.0,-14.4,25.0);
for(let z=-7;z<16;z+=4.4){box(M.iron,9.9,-15.075,z,.3,.13,2.67);box(M.warm,9.9,-15.183,z,.13,.063,2.47);box(M.iron,-.1,-15.08,z,.28,.12,2.47);box(M.softIce,-.1,-15.181,z,.12,.06,2.37);
 puddle(0xffb58f,.24,10,z,3.8,5.6,L.deep+.022);puddle(0xb6c9eb,.15,-.3,z,3.2,5.5,L.deep+.022);}
function stairRun(name,A,B,width,{esc=false,up=false}={}){
 stairs[name]={A,B,width,esc,up};const dx=B[0]-A[0],dz=B[2]-A[2],len=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),nx=-dz/len,nz=dx/len,N=Math.round(Math.abs(B[1]-A[1])/(esc?.246:.223));
 const at=(u,side=0,h=0)=>[mix(A[0],B[0],u)+nx*side,mix(A[1],B[1],u)+h,mix(A[2],B[2],u)+nz*side];
 const nose=esc?M.warn:M.strip,step=esc?M.iron:M.tileEdge,span=len/N;
 for(const i of [-1,1]){
 const s=i*(width/2+.067);beam(esc?M.stainless:M.iron,at(0,s,-.21),at(1,s,-.21),.17,.41,true);
 beam(esc?M.rubber:M.steel,at(-.015,s,.895),at(1.015,s,.895),.105,.092);
 if(esc){beam(M.stainless,at(0,s,.29),at(1,s,.29),.111,.81);beam(M.paintSteel,at(0,s+.051*i,.50),at(1,s+.051*i,.50),.011,.55);
 for(let k=0;k<4;k++){const p=k/3;pipe(M.iron,at(p,s,-.34),at(p,s,-.78),.12);}}
 else for(let j=0;j<=9;j++){const u=j/9;pipe(M.iron,at(u,s,-.015),at(u,s,.886),.048);pipe(M.bolt,at(u,-s,-.022),at(u,-s,.21),.008);}
 const p0=at(0,s,.91),p1=at(1,s,.91);cylinder(M.steel,p0[0],p0[1]-.16,p0[2],.11,.35);cylinder(M.steel,p1[0],p1[1]-.23,p1[2],.11,.43);}
 if(esc){const entries=[];for(let j=0;j<N;j++){const gg=gAt(scene);const tread=part(gg,step,0,-.105,0,span+.022,.21,width-.064);
 part(gg,nose,span*.433,.009,0,.035,.025,width-.058);
 for(let k=0;k<11;k++)part(gg,M.bolt,0,.009,(k/10-.5)*(width-.12),span*.84,.012,.018);
 gg.rotation.y=yaw;entries.push(gg);}movingEsc.push({A,B,entries,N,up,span,len,name});
 for(const p of [0,1]){let [x,y,z]=at(p,0,.007);box(M.warn,x,y,z,span*.92,.043,width+.11,false,null,yaw);}}
 else for(let j=0;j<N;j++){let p=(j+.5)/N,[x,y,z]=at(p);box(step,x,y-.145,z,span+.015,.285,width,true,null,yaw);
 const [a,b,c]=at(p+(A[1]>B[1]?.435:-.435)/N,0,.012);box(nose,a,b,c,.032,.018,width-.072,false,null,yaw);}
}
stairRun('westStep',[-21.42,L.street,13.98],[-12.28,L.hall,13.98],1.24);
stairRun('westEsc',[-21.42,L.street,15.56],[-12.28,L.hall,15.56],1.24,{esc:true});
stairRun('eastStep',[23.27,L.street,13.98],[14.15,L.hall,13.98],1.24);
stairRun('eastEsc',[23.27,L.street,15.56],[14.15,L.hall,15.56],1.24,{esc:true,up:true});
stairRun('leftMain',[-11.85,L.hall,13.98],[-2.71,L.main,13.98],1.25);
stairRun('leftMainEsc',[-11.85,L.hall,15.65],[-2.71,L.main,15.65],1.29,{esc:true});
stairRun('rightMain',[13.89,L.hall,13.98],[5.91,L.main,13.98],1.25);
stairRun('rightMainEsc',[13.89,L.hall,15.67],[5.91,L.main,15.67],1.25,{esc:true,up:true});
stairRun('transfer',[11.39,L.main,5.48],[11.39,L.deep,-3.69],1.37);
function updateEsc(t){for(const e of movingEsc){const dir=e.up?-1:1;
 // Travel an integral number of lengths every 48 s; phase and step positions close exactly.
 const ph=mod(t/LOOP*4*e.N*dir,e.N);
 for(let i=0;i<e.N;i++){const u=mod(i+.5+ph,e.N)/e.N,o=e.entries[i];o.position.set(mix(e.A[0],e.B[0],u),mix(e.A[1],e.B[1],u),mix(e.A[2],e.B[2],u));const a=Math.min(u,1-u)*e.N;o.scale.y=.34+.66*Math.min(a*1.55,1);}}}
function bench(x,y,z,ry=0){const m=std(0x554a44,.73,.13,{map:tex.brass});for(let j=0;j<5;j++)box(m,x,y+.48,z+(j-2)*.102,2.92,.068,.073,false,null,ry);for(let j=0;j<3;j++)box(m,x,y+.75+j*.105,z-.243,2.92,.08,.072,false,null,ry);
 for(let i of [-1,1]){box(M.iron,x+i*1.09,y+.24,z,.07,.47,.52);box(M.iron,x+i*1.1,y+.64,z-.24,.075,.68,.072);}}
bench(-16.27,L.main,14.53);bench(3.75,L.main,15.66);bench(17.67,L.main,12.10);bench(-2.7,L.main,2.86);bench(9.9,L.deep,6.4);
function gate(x,z,i){const y=L.hall;box(M.iron,x,y+.53,z,1.03,1.03,1.48);box(M.stainless,x,y+.64,z,1.045,.80,1.46);box(M.rubber,x,y+1.047,z,.98,.07,1.45);
 box(M.paintSteel,x+.25,y+1.085,z+.45,.26,.04,.31);box(M.green,x+.25,y+1.112,z+.455,.164,.012,.22);
 sign('›',x,y+.75,z+.75,.21,.19,{fg:'#b6ffce',bg:'#233e36',raise:.9});
 if(i<7){const root=gAt(scene,x+.535,y+.70,z+.21);part(root,M.glass,.355,0,0,.72,.57,.044);part(root,M.stainless,.355,.283,0,.72,.036,.043);part(root,M.green,.69,0,0,.032,.31,.066);gates.push({root,i});}}
for(let i=0;i<8;i++)gate(-9.1+i*2.5,GATE_Z,i);
function ticketMachine(x){const z=3.94,y=L.hall;box(M.iron,x,y+.94,z,.87,1.87,.62);box(M.stainless,x,y+1.36,z+.322,.78,.76,.08);sign('TICKETS',x,y+1.52,z+.37,.61,.32,{bg:'#245261',fg:'#d9f3f1',raise:1.4,sub:'TAP TO BEGIN'});box(M.green,x+.25,y+.82,z+.34,.15,.11,.045);box(M.black,x-.13,y+.80,z+.34,.22,.09,.045);}
for(const x of [-21,-19.79,-18.58,17.65,18.87])ticketMachine(x);
function kiosk(){const y=L.hall;
 box(M.iron,-16,y+.12,6.43,4.13,.24,2.68);box(M.dusty,-16,-3.00,6.43,4.13,.22,2.68,true);
 box(M.iron,-16,y+.95,7.73,4.10,1.35,.17);box(M.glass,-16,y+1.91,7.74,4.03,1.65,.045);
 for(let i=0;i<4;i++)box(M.steel,-17.97+i*1.31,y+1.49,7.75,.068,2.91,.096);
 box(M.iron,-18.03,y+1.49,6.42,.14,2.95,2.65);box(M.glass,-13.97,y+1.73,6.42,.06,2.4,2.67);
 box(M.gold,-16,-3.14,6.55,3.43,.065,.19);sign('TICKETS & INFORMATION',-16,-2.91,7.83,3.79,.33,{bg:'#384147',fg:'#ffdfa2',raise:.68});
 box(M.steel,-15.7,y+1.05,6.99,1.7,.07,.7);box(M.softIce,-16.01,y+1.37,6.83,.53,.36,.059);puddle(0xe6b580,.22,-16,8,5.7,4.5,y+.017);
}
kiosk();
function railSign(x,y,z,w,name,detail,line,deep=false){box(M.iron,x,y,z,w+.11,.70,.08);sign(name,x,y,z+.046,w,.59,{bg:'#1b2730',fg:'#eaf0ed',accent:line,sub:detail,raise:.71});pipe(M.iron,[x-w*.3,y+.32,z],[x-w*.3,y+.77,z],.049);pipe(M.iron,[x+w*.3,y+.32,z],[x+w*.3,y+.77,z],.049);}
railSign(-3.55,-1.21,10.88,6.19,'WREN STREET','FARES  ·  N AND C TRAINS','#e4b56d');
railSign(13,-1.23,10.9,4.91,'PLATFORMS  ↓','LOCAL AND CROSS-CITY','#9fcee1');
railSign(-10.35,-7.05,12.04,5.4,'N  WREN STREET','EASTBOUND  ·  LOCAL','#83bbdc');
railSign(8.17,-7.05,12.05,5.15,'N  EASTBOUND','CHANGE FOR C  ↓','#83bbdc');
railSign(9.52,-15.62,15.3,3.55,'C  UNION LINE','CROSS-CITY','#e68472',true);
for(const x of [-18,-4,10,20]){
 sign('WREN STREET',x,-8.22,-9.916,4.58,.66,{bg:'#202c37',fg:'#e4e4dd',raise:.48,border:'#344752'});
 sign('N     Wren Street     C',x,-2.79,1.22,4.3,.56,{bg:'#1f3945',fg:'#e7ede7',raise:.75});
}
for(const x of [-20.0,1.2,19.1]){
 box(M.iron,x,L.main+.90,16.05,.85,1.82,.17);sign('NIGHT SERVICE',x,L.main+1.23,16.145,.72,.70,{bg:'#315063',fg:'#e8eee9',sub:'WREN STREET    N / C',raise:.46,weight:700});}
for(let i=0;i<21;i++){let x=-23.2+i*2.24;box(M.iron,x,-11.68,16.43,.19,.35,.068);box(M.bolt,x,-11.62,16.476,.053,.05,.035);}
for(let i=0;i<12;i++){let x=-22+i*4;for(let j=0;j<8;j++)box(M.iron,x-.42+j*.12,-13.22,16.42,.065,.51,.053);}

