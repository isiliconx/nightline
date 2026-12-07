// Street: sheet asphalt, patched concrete, masonry storefronts, pragmatic furniture.
const ROAD={x:5.32,z:8.48,left:.84,right:9.8,north:4.5,south:12.46};
const roadMat=(x,y)=>pbrTile(tex.asphalt,x,y,.48,0xe1e3ed,{metalness:.07,envMapIntensity:.46});
const walkMat=(x,y)=>pbrTile(tex.sidewalk,x,y,.77,0x85868b);
const curb=pbrTile(tex.concrete,3,1,.91,0xa0a0a3);
floor(roadMat(9.0,1.35),.025,-27.1,27.1,ROAD.north,ROAD.south,.34);
floor(roadMat(1.50,4.5),.025,ROAD.left,ROAD.right,-17.09,ROAD.north,.34);
floor(roadMat(1.50,1.15),.025,ROAD.left,ROAD.right,ROAD.south,17.03,.34);
floor(walkMat(4.9,2.36),L.street,-27.2,ROAD.left,-17.14,ROAD.north-.13,.44);
floor(walkMat(3.8,2.36),L.street,ROAD.right,27.2,-17.14,ROAD.north-.13,.44);
stripDeck(walkMat(2.0,1.24),L.street,ROAD.south+.12,13.18,[[ROAD.left,ROAD.right]],-27.2,27.2,.44);
stripDeck(walkMat(2.0,1.24),L.street,13.18,16.77,[[-21.53,-12.16],[ROAD.left,ROAD.right],[14.03,23.42]],-27.2,27.2,.44);
stripDeck(walkMat(2.1,.2),L.street,16.77,17.06,[[ROAD.left,ROAD.right]],-27.2,27.2,.43);
for(const [x0,x1] of [[-27,-1.86],[12.59,27]]){
 for(let z of [ROAD.north-.072,ROAD.south+.075]){
  box(curb,(x0+x1)/2,.155,z,x1-x0,.22,.164);
  for(let x=x0+.62;x<x1;x+=.68)box(M.black,x,.265,z,.017,.005,.142);}
}
for(const [z0,z1] of [[-17,1.76],[15.14,17.05]])for(let x of [ROAD.left-.068,ROAD.right+.071]){
 box(curb,x,.155,(z0+z1)/2,.161,.226,z1-z0);for(let z=z0+.58;z<z1;z+=.68)box(M.black,x,.268,z,.14,.006,.019);}
function ramp(x,z,w,d,rise=.25){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([-w/2,.035,-d/2,w/2,.035,-d/2,-w/2,rise,d/2,w/2,rise,d/2],3));geo.setIndex([0,2,1,1,2,3]);geo.computeVertexNormals();mesh(scene,geo,curb,x,0,z);}
for(const x of [-.87,11.63]){ramp(x,ROAD.north-.16,1.64,.48);ramp(x,ROAD.south+.16,1.64,.46);}
function streetPaint(){
 const white=M.strip, yellow=M.warn,y=.041;
 for(const x of [-.70,11.36])for(let z=ROAD.north+.52;z<ROAD.south-.35;z+=.69)lineMark(x,y,z,1.93,.323);
 for(const z of [2.66,14.29])for(let x=ROAD.left+.5;x<ROAD.right-.31;x+=.68)lineMark(x,y,z,.319,1.78);
 for(const a of [[-2.2,y,10.51,.20,3.66],[12.91,y,6.36,.20,3.48],[3.15,y,1.47,3.65,.19],[7.55,y,15.5,3.52,.18]])lineMark(...a);
 for(const side of [[-27,-3],[13.8,27]])for(let x=side[0]+1;x<side[1];x+=3.68){lineMark(x,y,ROAD.z-.09,1.89,.056,yellow);lineMark(x,y,ROAD.z+.09,1.89,.056,yellow);}
 for(let z=-17+.8;z<1.23;z+=3.65){lineMark(ROAD.x-.075,y,z,.05,1.8,yellow);lineMark(ROAD.x+.075,y,z,.05,1.8,yellow);}
 for(const p of [[-18,6.3],[19,10.6],[3.2,-11],[7.6,-7]]){cylinder(M.iron,p[0],.042,p[1],.68,.034);cylinder(M.bolt,p[0],.064,p[1],.57,.017);
  for(let i=0;i<6;i++)box(M.black,p[0]+(i-2.5)*.075,.077,p[1],.018,.006,.38);}
 for(const p of [[-16,4.78],[15.7,4.77],[6.6,12.15],[20.32,12.17]]){lineMark(p[0],.048,p[1],.60,.47,M.iron);for(let i=0;i<8;i++)lineMark(p[0]+(i-3.5)*.065,.057,p[1],.027,.405,M.black);}
 const tar=std(0x292832,.65,.14);for(let i=0;i<91;i++){const ax=range(-26.9,26.8),az=range(4.77,12.21),len=range(.17,1.18),f=range(.02,.061);box(tar,ax,.039,az,len,.008,f,false,null,range(-1.5,1.5));}
}
streetPaint();
const windows=[];
for(let i=0;i<15;i++){const dark=i<5;const rngW=rng(303+i*19);
 const tx=drawTexture(128,192,(g,w,h)=>{
 const colors=[['#ddd0a6','#72634b'],['#d6a871','#605148'],['#f2d5ac','#78563a'],['#e8bc80','#5d4335'],['#bdc8be','#54595c'],['#cb9564','#57423b'],['#ddd5a5','#4f584b'],['#bb9a78','#654431'],['#a7b2b0','#5a5952'],['#d8a287','#54463f']];
 const chosen=dark?['#303b4a','#192029']:colors[i-5];const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,chosen[0]);gr.addColorStop(.43,chosen[0]);gr.addColorStop(1,chosen[1]);g.fillStyle=gr;g.fillRect(0,0,w,h);
 if(i%3===0||dark){g.fillStyle=dark?'#30445b4c':'#3e302746';for(let j=1;j<12;j++)g.fillRect(0,j*7+i,128,1+rngW()*3);}
 if(i%3===1){g.fillStyle=dark?'#4660755c':'#fff2b249';g.fillRect(8,0,22,h);g.fillRect(104,0,18,h);}
 g.fillStyle=dark?'#0b101b99':'#382a25a3';g.fillRect(9,h*.74,w*.85,6);for(let j=0;j<5;j++)g.fillRect(12+rngW()*106,h*.55+rngW()*24,5+rngW()*8,15+rngW()*13);
 if(!dark){g.fillStyle='#fff8dfad';g.beginPath();g.ellipse(38+i*4%52,h*.37,8,4,0,0,TAU);g.fill();}
 g.fillStyle=dark?'#63727a2c':'#e8eef01a';g.beginPath();g.moveTo(0,35);g.lineTo(w,2);g.lineTo(w,23);g.lineTo(0,56);g.fill();
 g.fillStyle='#1d202476';g.fillRect(0,h-3,w,3);grit(g,w,h,518+i,13,130);
 });windows.push(std(0xffffff,.27,.125,{map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:dark?.31:1.14}));}
const shopWindows=[];
for(let style=0;style<7;style++)for(let j=0;j<4;j++){
 const r=rng(601+style*21+j*11),pals=[['#b59a79','#654b41'],['#d0b18d','#684a41'],['#d0ae89','#795949'],['#afc9af','#5e7064'],['#c7bdd1','#62546e'],['#c5a277','#6e4b3c'],['#d0a299','#73504c']],p=pals[style];
 const tx=drawTexture(152,216,(g,w,h)=>{
 const grad=g.createLinearGradient(0,0,w*.18,h);grad.addColorStop(0,p[0]);grad.addColorStop(.61,p[0]);grad.addColorStop(1,p[1]);g.fillStyle=grad;g.fillRect(0,0,w,h);
 g.fillStyle=p[1];g.fillRect(0,h*.69,w,h*.31);for(let k=0;k<5;k++){
  const xx=k*w*.22-5;g.strokeStyle='#2b27262b';g.beginPath();g.moveTo(w*.5,h*.65);g.lineTo(xx,h);g.stroke();}
 g.fillStyle='#433931';g.fillRect(5,h*.25,w-10,4);
 for(let k=0;k<3;k++){const y=h*(.35+.137*k);g.fillStyle='#695243';g.fillRect(9,y,w-15,5);
  for(let n=0;n<10;n++){let x=13+n*12+r()*3,hh=6+r()*17;g.fillStyle=['#b09a6b','#c3a080','#827357','#d2c4a1','#725a56','#8b7768'][Math.floor(r()*6)];g.fillRect(x,y-hh,5+r()*6,hh);}}
 if(style===1||style===5){g.fillStyle='#ba9266';g.fillRect(0,h*.71,w*.76,6);
   for(let k=0;k<3;k++){let x=17+k*27;g.fillStyle='#66534c';g.fillRect(x,h*.83,16,6);g.fillRect(x+7,h*.86,3,h*.12);}}
 for(let k=0;k<2;k++){const x=22+k*(55+j*5);g.fillStyle='#73604f';g.fillRect(x,0,2,22+k*5);g.fillStyle=j%2?'#e6c39c':'#f1e7be';g.beginPath();g.ellipse(x+1,24+k*5,8,4,0,0,TAU);g.fill();}
 g.fillStyle='#27293366';g.fillRect(0,0,8,h);g.fillRect(w-8,0,8,h);
 g.fillStyle='#dde2ea34';g.beginPath();g.moveTo(0,43);g.lineTo(w,5);g.lineTo(w,21);g.lineTo(0,58);g.fill();grit(g,w,h,889+j,13,140);
 });
 shopWindows.push(std(0xffffff,.41,.07,{map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:1.02}));
}
const frameWindow=std(0x353637,.58,.23), warmFrame=std(0x5f554d,.69,.20);
const terra=std(0xb5a795,.86,.01,{map:tex.concrete});
const rooftar=pbrTile(tex.darkcon,3.0,3.0,.92,0x767a85);
function facePoint(x,z,u,ry,d=0){return [x+Math.cos(ry)*u+Math.sin(ry)*d,z-Math.sin(ry)*u+Math.cos(ry)*d];}
function facadeBox(m,x,y,z,w,h,d,ry=0,u=0,out=0,cast=false){const [a,b]=facePoint(x,z,u,ry,out);box(m,a,y,b,w,h,d,cast,null,ry);}
function windowAt(x,y,z,w,h,ry,index,trim=false){
 facadeBox(trim?terra:frameWindow,x,y,z,w+.15,h+.145,.08,ry,0,.005);const [a,b]=facePoint(x,z,0,ry,.05);
 skin(windows[index],a,y,b,w,h,ry);
 facadeBox(frameWindow,x,y,z,.041,h,.063,ry,0,.065);facadeBox(frameWindow,x,y+h*.26,z,w,.041,.048,ry,0,.074);
 facadeBox(trim?terra:M.iron,x,y-h/2-.077,z,w+.26,.117,.20,ry,0,.069,true);
}
function shop(x,z,w,style){
 const styles=[
 ['ORION HOTEL','ROOMS  ·  RECEPTION','#24323b','#e4cb9b',0x5d4b43,0xffb16f],
 ['BLUE HOUR','DINER  ·  OPEN LATE','#23303a','#f6dcb4',0x294448,0xffbe78],
 ['WREN NEWS','PAPERS  ·  MAGAZINES','#592f2f','#fae8c1',0x704340,0xffc080],
 ['APOTHECARY','DISPENSARY  ·  24 HRS','#283c39','#d2ebd1',0x394a45,0xcde7bc],
 ['NORTH STAR','LAUNDRY  ·  ALTERATIONS','#2e3a59','#e0ddee',0x353b4e,0xc7a5e9],
 ['LITTLE MOTH','BOOKS & COFFEE','#433a33','#eed4b0',0x70533e,0xffba73],
 ['CINEMA  |  LUMEN','TONIGHT  ·  11:45','#472b36','#f9c7bb',0x503137,0xf3ab98],
 ];
 const [name,sub,bg,fg,mcol,lcol]=styles[style], frame=std(mcol,.51,.22), wall=std(new T.Color(mcol).multiplyScalar(.64),.73);const out=z+.073;
 facadeBox(wall,x,1.83,z,w,3.10,.131,0,0,.024);
 const n=Math.floor(w/1.13),gw=(w-.42)/n;
 for(let j=0;j<n;j++){
 let u=-w/2+.21+gw*(j+.5),door=(style%2===0?j===Math.floor(n/2):j===n-1);
 const m=shopWindows[style*4+(j%4)];skin(m,x+u,1.44,out+.036,gw-.062,door?2.35:1.86);
 facadeBox(frame,x,1.44,z,.055,2.42,.17,0,u+gw*.484,.064);
 if(!door)facadeBox(frame,x,.48,z,gw-.028,.56,.18,0,u,.058);
 else facadeBox(M.bolt,x,1.25,z,.092,.054,.17,0,u+gw*.24,.17);
 if(j<n-1){facadeBox(frame,x,1.38,z,gw-.081,.057,.125,0,u,.131);facadeBox(M.gold,x,2.35,z,.11,.08,.10,0,u,.109);}}
 facadeBox(frame,x,2.65,z,w,.19,.18,0,0,.12);
 facadeBox(M.iron,x,3.06,z,w,.74,.21,0,0,.09);
 sign(name,x,3.06,z+.206,w-.3,.52,{bg,fg,sub,raise:.94,font:style===0?'Georgia':'Arial',border:'#b9aa864a'});
 if(style===0||style===1||style===6||style===5){
 const aw=std(mcol,.82,.05,{map:tex.brass});beam(aw,[x-w/2,2.87,z+.17],[x+w/2,2.87,z+.17],.12,.13);
 for(let j=0;j<9;j++){let a=x-w/2+(j+.5)*w/9;box(aw,a,2.63,z+.49,w/9-.018,.039,.89);box(j%2?frame:terra,a,2.57,z+.91,w/9-.023,.101,.075);}
 box(M.warm,x,2.52,z+.82,w*.84,.052,.09);if(style===6){for(let j=0;j<12;j++)cylinder(M.warm,x-w*.43+j*w*.078,2.54,z+.93,.075,.062,PI/2);}}
 puddle(lcol,.18,x,z+1.05,w+1.5,2.3,.276);
 puddle(lcol,.09,x,z+3.8,w*.87,5.0,.052);
 for(let j=0;j<4;j++)puddle(lcol,.076,x+(j-1.5)*w*.21,z+4.9,.49+(j%2)*.34,6.0-((j+2)%3),.052);
}
function buildBuilding(cfg){const {x,z,w,d,h,tp,store,seed,name}=cfg;const rb=rng(seed);
 const facade=[tex.brick,tex.ochre,tex.taupe][tp];const wall=std(tp===0?0x695254:tp===1?0x7d766d:0x666b72,.87,.025);
 const front=pbrTile(facade,w/2.15,h/1.60,.89,0xffffff),side=pbrTile(facade,d/2.15,h/1.60,.89,0xe8e4e5);
 const roof=tp===1?terra:M.iron;
 box(wall,x,h/2,z,w,h,d,true);skin(front,x,h/2,z+d/2+.012,w,h);skin(front,x,h/2,z-d/2-.012,w,h,PI);
 skin(side,x+w/2+.014,h/2,z,d,h,PI/2);skin(side,x-w/2-.014,h/2,z,d,h,-PI/2);
 box(roof,x,h-.29,z,w+.47,.21,d+.5,true);box(M.dusty,x,h-.02,z,w+.18,.20,d+.21,true);quad(rooftar,x,h+.092,z,w-.21,d-.29,-PI/2);
 for(let i=0;i<2;i++){
  box(roof,x,h+.26+i*.19,z+d/2,w+.39,.21-i*.05,.21);box(roof,x,h+.25+i*.19,z-d/2,w+.39,.19,.22);
  box(roof,x+w/2,h+.25+i*.19,z,.23,.19,d);box(roof,x-w/2,h+.25+i*.19,z,.22,.18,d);}
 const F=[{xx:x,zz:z+d/2,l:w,r:0},{xx:x+w/2,zz:z,l:d,r:PI/2},{xx:x,zz:z-d/2,l:w,r:PI},{xx:x-w/2,zz:z,l:d,r:-PI/2}];
 const levels=Math.round((h-4)/2.07),start=4.14,pitch=(h-4.13)/levels;
 for(const f of F){const cnt=Math.max(2,Math.floor(f.l/(tp===2?1.52:1.33)));
  for(let lev=0;lev<levels;lev++){const yc=start+pitch*(lev+.44);
    if(lev===0||lev===levels-1||tp===1)facadeBox(roof,f.xx,yc-pitch*.48,f.zz,f.l+.05,.098,.15,f.r,0,.05,true);
    for(let j=0;j<cnt;j++){let u=(j+.5)*f.l/cnt-f.l/2;const [px,pz]=facePoint(f.xx,f.zz,u,f.r);
     if(j===Math.ceil(cnt/2)&&lev===0&&f.r===PI&&rb()>.5)continue;
     windowAt(px,yc,pz,Math.min(.94,f.l/cnt-.29),pitch*(tp===2?.61:.62),f.r,rb()<.43?Math.floor(rb()*5):5+Math.floor(rb()*10),tp===1);
   }}
  for(const u of [-f.l/2+.23,f.l/2-.23])facadeBox(tp===1?terra:wall,f.xx,h*.527,f.zz,.31,h*.866,.13,f.r,u,.04);
 }
 if(store!==null&&store!==undefined)shop(x,z+d/2,w-.18,store);
 if(tp===1){box(terra,x,3.73,z+d/2,w+.23,.23,.29,true);for(let f=1;f<6;f++){const pp=x+(f-3)*w*.178;box(terra,pp,(h+4.12)/2,z+d/2+.047,.094,h-4.38,.11,true);}for(let j=0;j<11;j++)facadeBox(terra,x,3.64,z+d/2,.24,.12,.27,0,(j/10-.5)*(w-.1),.12);}
 const equipment=std(0x72787d,.76,.33,{map:tex.brass});
 for(let i=0;i<3;i++){const xx=x+range(-w*.32,w*.32,rb),zz=z+range(-d*.33,d*.33,rb);box(equipment,xx,h+.43,zz,.81,.65,.71,true);box(M.iron,xx,h+.79,zz,.86,.082,.75);for(let j=0;j<6;j++)box(M.iron,xx-.33+j*.131,h+.42,zz+.362,.038,.47,.038);}
 if(cfg.head){const t=cfg.head;box(wall,x,h+.95,z,w*.55,1.7,d*.46,true);box(roof,x,h+1.82,z,w*.6,.14,d*.51);for(const si of [-1,1]){box(roof,x+si*w*.22,h+1.01,z+d*.235,.13,1.59,.23);box(M.iron,x+si*w*.14,h+2.11,z-.37,.09,.55,.09);}pipe(M.iron,[x-w*.18,h+2.24,z-.37],[x+w*.2,h+2.24,z-.37],.055);sign(t,x,h+1.43,z+d*.232,w*.49,.53,{fg:'#f6ddb2',bg:'#3b3534',raise:.66,font:'Georgia'});}
 if(cfg.tank){const xx=x+1.05,zz=z-.74,yy=h+1.44;for(const sx of [-1,1])for(const sz of [-1,1]){box(M.iron,xx+sx*.71,h+.54,zz+sz*.71,.093,.99,.085,true);beam(M.iron,[xx+sx*.71,h+.19,zz-sz*.71],[xx+sx*.71,h+.95,zz+sz*.71],.046,.044);}
 cylinder(std(0x646264,.78,.25,{map:tex.brass}),xx,yy,zz,2.13,1.7,0,0,0,true);
 const taper=new T.ConeGeometry(1.18,.42,20);mesh(scene,taper,M.iron,xx,yy+1.037,zz,1,1,1,true);
 for(let dy of [-.64,.17,.63])cylinder(M.iron,xx,yy+dy,zz,2.16,.06);}
 if(cfg.escape){
   const p=x+w*.26,zz=z+d/2+.85;
   const platform=(y)=>{box(M.iron,p,y,zz,2.08,.089,1.36,true);box(M.rubber,p,y+.12,zz+.65,2.12,.047,.052);
    for(let k=0;k<9;k++)pipe(M.iron,[p-1+k*.25,y,zz+.67],[p-1+k*.25,y+.78,zz+.67],.036);
    pipe(M.iron,[p-1.05,y+.79,zz+.67],[p+1.05,y+.79,zz+.67],.052);};
   for(let y=4.40;y<h-.51;y+=2.07){platform(y);
    const j=Math.round((y-4.40)/2.07),d=j%2?-1:1;if(y+2.07<h-.51){const a=[p-d*1.04,y,zz+.51],b=[p+d*.98,y+2.07,zz+.51];
    beam(M.iron,a,b,.08,.08);beam(M.iron,[a[0],a[1],zz-.01],[b[0],b[1],zz-.01],.08,.08);
    for(let n=0;n<11;n++)box(M.iron,mix(a[0],b[0],n/10),mix(y,y+2.07,n/10),zz+.25,.14,.056,.57);}}
   for(let dz of [-.19,.19])pipe(M.iron,[p-1.05,1.1,zz+dz],[p-1.05,4.45,zz+dz],.048);
   for(let y=1.21;y<4.4;y+=.28)pipe(M.iron,[p-1.05,y,zz-.20],[p-1.05,y,zz+.2],.041);
 }
}
const BUILDINGS=[
 {x:-22.51,z:-2.94,w:8.11,d:12.3,h:15.15,tp:1,store:0,seed:166,head:'ORION'},
 {x:-14.66,z:-2.11,w:7.33,d:10.69,h:11.05,tp:0,store:1,seed:173,tank:true},
 {x:-7.35,z:-2.51,w:7.0,d:11.5,h:13.08,tp:0,store:2,seed:177,escape:true},
 {x:-2.03,z:-4.04,w:3.39,d:14.35,h:10.18,tp:1,store:5,seed:193},
 {x:13.47,z:-3.20,w:6.72,d:12.71,h:14.72,tp:2,store:3,seed:183,head:'NORTH'},
 {x:20.27,z:-2.94,w:6.53,d:12.50,h:12.15,tp:1,store:6,seed:188,escape:true},
 {x:25.25,z:-4.15,w:3.17,d:14.63,h:9.6,tp:0,store:4,seed:186},
 {x:-17.8,z:-13.08,w:8.78,d:7.6,h:11.4,tp:0,store:null,seed:191},
 {x:-7.14,z:-13.08,w:11.40,d:7.6,h:12.03,tp:2,store:null,seed:193},
 {x:17.20,z:-13.28,w:14.25,d:6.64,h:12.67,tp:1,store:null,seed:194}
];
BUILDINGS.forEach(buildBuilding);
point(0xffc188,83,16,-15.2,3.14,6.92);
point(0xffcc91,79,15,16.6,3.20,6.10);
point(0xf1a371,53,15,21.3,5.01,0.4);
point(0xf2cdac,56,14,-4.62,4.08,3.73);
const lightPoles=[];
function lamp(x,z,side=1,height=4.68){const pole=std(0x444d4a,.69,.42),y=L.street;
 cylinder(M.iron,x,y+.13,z,.42,.22);cylinder(pole,x,y+height/2,z,.132,height,0,0,0,true);
 const points=[v(x,y+height-.54,z),v(x,y+height+.07,z+side*.035),v(x,y+height+.26,z+side*.45),v(x,y+height+.22,z+side*.91),v(x,y+height+.1,z+side*1.03)];
 mesh(scene,new T.TubeGeometry(new T.CatmullRomCurve3(points),18,.054,7,false),pole);
 box(M.iron,x,y+height+.069,z+side*1.02,.31,.10,.58);box(M.gold,x,y+height+.006,z+side*1.02,.23,.038,.48);
 sprite(scene,0xffbe73,x,y+height+.019,z+side*1.02,1.73,1.15,.16);
 for(const [a,b,c] of [[.39,3.8,5.92],[.22,2.04,3.42]])puddle(0xffb367,a*.78,x,z+side*c*.50,b,c,.048);
 puddle(0xffc783,.15,x,z,2.33,2.51,L.street+.02);lightPoles.push([x,z]);}
for(const x of [-24.2,-10.41,1.6,14.05,25.4])if(x>9.95||x<.7)lamp(x,4.1,1);
for(const x of [-25.0,-7.5,12.65,25.1])lamp(x,12.97,-1,4.26);
for(const [x,z] of [[.43,-12.3],[10.25,-8.12],[.48,-4.24]])lamp(x,z,x<1?1:-1,4.2);
const signals=[];
const signalPost=std(0x3e4a4b,.57,.43);
function signal(x,z,face,axis){const y=L.street;
 cylinder(M.iron,x,y+.15,z,.33,.26);cylinder(signalPost,x,y+1.65,z,.133,3.29,0,0,0,true);
 const root=gAt(scene,x,y+3.17,z);root.rotation.y=face;
 part(root,M.iron,0,0,0,.445,1.01,.31);
 for(let k=0;k<3;k++){
  const yy=.315-k*.315;const visor=mesh(root,unit.cyl,M.iron,0,yy,.195,.255,.18,.255);visor.rotation.x=PI/2;
  const m=[M.red,M.signalYellow,M.green][k].clone();const bul=mesh(root,unit.sphere,m,0,yy,.282,.185,.188,.067);signals.push({m,raw:[0xf55743,0xffc34f,0x67eb9a][k],axis,k});
 }
 const q=gAt(root,.17,-1.02,.03);part(q,M.black,0,0,0,.25,.26,.132);const m=M.softIce.clone();mesh(q,unit.box,m,0,0,.072,.118,.126,.019);signals.push({m,raw:0xc5edea,axis:axis==='x'?'z':'x',k:2,ped:true});}
signal(-2.04,12.92,-PI/2,'x');signal(13.13,4.10,PI/2,'x');signal(.45,1.28,PI,'z');signal(10.23,15.2,0,'z');
function signalPhase(t){const k=mod(t,24);return{k,x:k<9.4?2:k<10.7?1:0,z:k>=12&&k<21.4?2:k>=21.4&&k<22.68?1:0};}
function updateSignals(t){const p=signalPhase(t);for(const l of signals){const on=p[l.axis]===l.k;l.m.color.set(on?l.raw:0x2b2528);l.m.emissive.set(l.raw);l.m.emissiveIntensity=on?(l.ped?1.48:3.5):.008;}}
function subwaySign(x,z,dir,names){
 const y=L.street;for(const dx of [-.75,.75]){cylinder(M.paintSteel,x+dx,y+.82,z,.109,1.65);mesh(scene,unit.sphere,M.green,x+dx,y+1.68,z,.17,.17,.17);}
 box(M.iron,x,y+1.26,z,1.45,.54,.134);
 sign(names,x,y+1.27,z+.073,1.41,.49,{bg:'#233431',fg:'#e6ede4',sub:'SUBWAY  ·  WREN ST',raise:1.12});
 for(let i=0;i<10;i++){const X=x+dir*(.8+i*.53);cylinder(M.paintSteel,X,y+.37,z+.35,.068,.73);}
}
subwaySign(-23.13,15.9,1,'N  C');subwaySign(24.49,15.9,-1,'N  C');
for(const [x,z,dx] of [[-16.8,16.49,9.74],[18.73,16.49,9.31]]){for(let i=0;i<13;i++)cylinder(M.paintSteel,x+(i/12-.5)*dx,.69,z,.055,.88);
 pipe(M.paintSteel,[x-dx/2,1.13,z],[x+dx/2,1.13,z],.07);pipe(M.paintSteel,[x-dx/2,.68,z],[x+dx/2,.68,z],.042);}
function tree(x,z,seed,sz=1){const r=rng(seed);const trunk=std(0x62534a,.92,0,{map:tex.soil}),y=L.street;
 const dirt=std(0x3b3030,.94);box(dirt,x,.266,z,1.19,.055,1.2);for(let n=0;n<5;n++){lineMark(x+(n-2)*.21,.299,z,.036,1.22,M.iron);lineMark(x,.299,z+(n-2)*.21,1.2,.036,M.iron);}
 const A=[x,y,z],B=[x-.10,y+2.05*sz,z+.10];pipe(trunk,A,B,.177*sz,true);
 const leaf=std(0xb09563,.91,.0);
 for(let i=0;i<11;i++){const ang=i*2.398+rr(),l=range(.57,1.44,r)*sz,m=[B[0]+Math.cos(ang)*l*.61,B[1]+range(.44,1.32,r)*sz,B[2]+Math.sin(ang)*l*.61],a=[x-.07,y+range(1.36,2.15,r)*sz,z+.08];
 const end=[m[0]+Math.cos(ang)*l*.64,m[1]+range(.32,.77,r)*sz,m[2]+Math.sin(ang)*l*.60];
 pipe(trunk,a,m,range(.049,.103,r)*sz,true);pipe(trunk,m,end,range(.019,.052,r)*sz);
 for(let k=0;k<4;k++){const m2=[mix(m[0],end[0],k/4),mix(m[1],end[1],k/4),mix(m[2],end[2],k/4)],a2=ang+(k%2===0?1.11:-1.11);
  const e=[m2[0]+Math.cos(a2)*range(.3,.63,r)*sz,m2[1]+range(.2,.48,r)*sz,m2[2]+Math.sin(a2)*range(.3,.63,r)*sz];pipe(trunk,m2,e,.023*sz);
  for(let j=0;j<7;j++){const t=r();scat(unit.plane,leaf,mix(m2[0],e[0],t)+range(-.16,.16,r),mix(m2[1],e[1],t)+range(-.11,.21,r),mix(m2[2],e[2],t)+range(-.16,.16,r),range(.085,.16,r),range(.07,.11,r),1,r()*TAU,r()*TAU,r()*TAU,pick([0x8d7657,0xd0954c,0x6f7050,0x957444],r));}
 }}}
tree(-10.86,4,217,.93);tree(23.45,4.01,218,1.01);tree(-6.75,14.45,219,.79);
function streetRack(x,z){const y=L.street;for(let k=0;k<3;k++){let a=x+k*.57;pipe(M.iron,[a,y,z],[a,y+.51,z],.058);pipe(M.iron,[a,y+.51,z],[a,y+.62,z-.30],.056);pipe(M.iron,[a,y+.62,z-.30],[a,y,z-.36],.055);}
 const bike=std(0x6a8d91,.42,.40);
 const ring=new T.TorusGeometry(.31,.022,6,16);for(let j=0;j<2;j++){let a=x+.34+j*.79;mesh(scene,ring,M.rubber,a,y+.31,z+.06);mesh(scene,ring,M.bolt,a,y+.31,z+.06,.86,.86,.75);}
 const pts=[[x+.34,y+.31,z+.06],[x+.66,y+.74,z+.06],[x+1.02,y+.69,z+.06],[x+1.13,y+.31,z+.06],[x+.72,y+.37,z+.06]];
 for(const [i,j] of [[0,1],[0,4],[1,4],[1,2],[2,4],[2,3]])pipe(bike,pts[i],pts[j],.029);}
streetRack(-6.47,4.19);streetRack(10.84,13.56);
function busStop(x,z){const y=L.street;
 for(const a of [-1.65,1.65])for(const b of [-.49,.55])pipe(M.paintSteel,[x+a,y,z+b],[x+a,y+2.31,z+b],.074);
 box(M.paintSteel,x,y+2.36,z,3.62,.095,1.30,true);box(M.softIce,x,y+2.24,z,3.22,.032,.06);
 box(M.glass,x,y+1.19,z-.51,3.44,2.14,.037);box(M.glass,x-1.66,y+1.18,z,.037,2.13,1.07);
 box(M.steel,x,y+.53,z-.20,2.94,.093,.39);sign('NIGHT BUS',x,y+2.07,z+.59,2.6,.23,{bg:'#243938',fg:'#e2ebe4',raise:.7});
 puddle(0xc6dede,.15,x,z+.73,4.31,2.53,y+.018);}
busStop(14.37,3.76);
for(const [x,z] of [[-24.65,4],[-9,13.0],[10.75,4.1],[19.1,4.1],[24.6,13.15]]){
 cylinder(M.paintSteel,x,.70,z,.43,.86,0,0,0,true);cylinder(M.iron,x,1.15,z,.50,.09);for(let i=0;i<10;i++){const a=i*TAU/10;cylinder(M.iron,x+.219*Math.sin(a),.704,z+.219*Math.cos(a),.021,.77);}}
for(const x of [-25.2,-22.25,-8.35,15.62,24.4])for(let k=0;k<3;k++){cylinder(M.iron,x+k*.28,.57,12.83,.081,.59);cylinder(M.warn,x+k*.28,.847,12.83,.089,.052);}
for(const [x,z] of [[-21.6,3.8],[16.7,3.7],[-3.3,3.65]]){const y=L.street;box(M.iron,x,y+.64,z,.50,1.28,.27);sign('NIGHT EDITION',x,y+.91,z+.143,.44,.52,{bg:'#695446',fg:'#efdfca',sub:'CITY / LATE',raise:.46});}

