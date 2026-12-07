// Rain-polished asphalt: a clipped planar reflection with a procedural broken-water mask.
const vulcan=renderer.getContext().getExtension('EXT_color_buffer_float');
const PIXTYPE=vulcan?T.HalfFloatType:T.UnsignedByteType;
const rt=(w,h,depth=false)=>new T.WebGLRenderTarget(w,h,{type:PIXTYPE,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:depth,stencilBuffer:false,generateMipmaps:false});
const wetOn=quality!=='light'&&!params.has('dry'),wetY=.035;
const wetRT=wetOn?rt(quality==='full'?1024:692,quality==='full'?640:432,true):null;
const reflected=new T.PerspectiveCamera(),texProjection=new T.Matrix4(),mp4=new T.Matrix4();
const reflectNormal=v(0,1,0),reflectWP=v(0,wetY,0);
const reflectView=v(0,0,0),lookTarget=v(0,0,0),rotReflect=new T.Matrix4();
const planeReflect=new T.Plane(),clip4=new T.Vector4(),q4=new T.Vector4();
const wetGroup=gAt(scene);
if(wetOn){
 const wm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{trap:{value:wetRT.texture},tx:{value:texProjection},amount:{value:.45}},
 vertexShader:'varying vec4 pr;varying vec3 world;uniform mat4 tx;void main(){vec4 w=modelMatrix*vec4(position,1.);world=w.xyz;pr=tx*w;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'varying vec4 pr; varying vec3 world;uniform sampler2D trap;uniform float amount;float rnd(vec2 p){return fract(sin(dot(p,vec2(121.4,387.6)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1)),f.x),f.y);}void main(){vec2 uv=pr.xy/pr.w;if(min(uv.x,uv.y)<.001||max(uv.x,uv.y)>.999)discard;vec2 p=world.xz;float q=noise(p*vec2(.76,1.13))*.48+noise(p*vec2(1.9,2.37))*.30+noise(p*vec2(3.9,5.3))*.22;float wet=smoothstep(.42,.67,q);float grain=noise(p*vec2(22.,139.));vec2 warp=vec2((grain-.5)*.0036,(q-.51)*.004);vec3 c=texture2D(trap,uv+warp).rgb*.50;c+=texture2D(trap,uv+warp+vec2(.0018,.006)).rgb*.22;c+=texture2D(trap,uv+warp-vec2(.002,.0048)).rgb*.28;float lum=max(c.r,max(c.g,c.b));float a=min(.72,wet*(.15+lum*.42)*amount);gl_FragColor=vec4(c*vec3(.79,.82,.93),a);}'}); 
 for(const [x,y,z,w,d] of [[0,wetY,8.48,54.16,7.90],[5.32,wetY,-6.27,8.9,21.47],[5.32,wetY,14.78,8.9,4.43]]){
  const o=mesh(wetGroup,unit.plane,wm,x,y,z,w,d,1);o.rotation.x=-PI/2;o.renderOrder=3;
 }
}
function renderReflection(){
 if(!wetOn)return;
 if(camera.position.y<=wetY+.07){wetGroup.visible=false;return;}
 wetGroup.visible=false;
 rotReflect.extractRotation(camera.matrixWorld);
 reflectView.subVectors(reflectWP,camera.position).reflect(reflectNormal).negate().add(reflectWP);
 lookTarget.set(0,0,-1).applyMatrix4(rotReflect).add(camera.position);
 lookTarget.subVectors(reflectWP,lookTarget).reflect(reflectNormal).negate().add(reflectWP);
 reflected.position.copy(reflectView);
 reflected.up.set(0,1,0).applyMatrix4(rotReflect).reflect(reflectNormal);
 reflected.lookAt(lookTarget);reflected.far=camera.far;reflected.updateMatrixWorld();reflected.projectionMatrix.copy(camera.projectionMatrix);
 texProjection.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(reflected.projectionMatrix).multiply(reflected.matrixWorldInverse);
 planeReflect.setFromNormalAndCoplanarPoint(reflectNormal,reflectWP);planeReflect.applyMatrix4(reflected.matrixWorldInverse);
 clip4.set(planeReflect.normal.x,planeReflect.normal.y,planeReflect.normal.z,planeReflect.constant);
 const pr=reflected.projectionMatrix.elements;q4.x=(Math.sign(clip4.x)+pr[8])/pr[0];q4.y=(Math.sign(clip4.y)+pr[9])/pr[5];q4.z=-1;q4.w=(1+pr[10])/pr[14];clip4.multiplyScalar(2/clip4.dot(q4));
 pr[2]=clip4.x;pr[6]=clip4.y;pr[10]=clip4.z+1-.009;pr[14]=clip4.w;
 renderer.setRenderTarget(wetRT);renderer.clear(true,true,true);renderer.render(scene,reflected);wetGroup.visible=true;
}
const mistGround=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,uniforms:{},vertexShader:'varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 U;void main(){vec2 q=(U-.5)*vec2(1.0,1.35);float g=exp(-length(q*q)*16.);float a=1.-smoothstep(.19,.50,length(q));gl_FragColor=vec4(vec3(.016,.025,.044)*g,.49*a);}'});
const stageFloor=mesh(scene,unit.plane,mistGround,0,-23.83,0,111,78,1);stageFloor.rotation.x=-PI/2;
flush();
{const g=new Set();scene.traverse(o=>{if(o.geometry)g.add(o.geometry.id);});ASSET.geometries=g.size;}

const baseRT=rt(32,32,true),bloomA=rt(16,16),bloomB=rt(16,16);
if(quality!=='light'){baseRT.depthTexture=new T.DepthTexture(32,32,T.UnsignedIntType);}
if(quality!=='light'&&renderer.capabilities.isWebGL2)baseRT.samples=quality==='full'?4:2;
const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
const imageQuad=mesh(screen,new T.PlaneGeometry(2,2),M.black);imageQuad.frustumCulled=false;
const vert='varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}';
const post=(fragmentShader,uniforms)=>new T.ShaderMaterial({vertexShader:vert,fragmentShader,uniforms,depthTest:false,depthWrite:false});
const pickGlow=post('varying vec2 uv0;uniform sampler2D src;uniform vec2 step0;void main(){vec3 c=texture2D(src,uv0).rgb*.40;c+=(texture2D(src,uv0+step0).rgb+texture2D(src,uv0-step0).rgb+texture2D(src,uv0+vec2(-step0.x,step0.y)).rgb+texture2D(src,uv0+vec2(step0.x,-step0.y)).rgb)*.15;float lum=max(max(c.r,c.g),c.b);float weight=smoothstep(.72,1.85,lum);gl_FragColor=vec4(c*weight,1.);}',{src:{value:baseRT.texture},step0:{value:new T.Vector2()}});
const smear=post('varying vec2 uv0;uniform sampler2D src;uniform vec2 dir;void main(){vec3 s=texture2D(src,uv0).rgb*.2941176;s+=(texture2D(src,uv0+dir*1.3846154).rgb+texture2D(src,uv0-dir*1.3846154).rgb)*.2941176;s+=(texture2D(src,uv0+dir*3.2307692).rgb+texture2D(src,uv0-dir*3.2307692).rgb)*.0588235;gl_FragColor=vec4(s,1.);}',{src:{value:bloomA.texture},dir:{value:new T.Vector2()}});
const finalLook=post(
 'varying vec2 uv0;uniform sampler2D src;uniform sampler2D bloom;uniform vec2 dims;uniform float tick;uniform float expo;uniform sampler2D depths;uniform mat4 inverseLens;uniform float useAO;vec3 viewPos(vec2 u,float d){vec4 q=inverseLens*vec4(u*2.-1.,d*2.-1.,1.);return q.xyz/q.w;}float contactAO(vec2 u){if(useAO<.5)return 1.;float d=texture2D(depths,u).r;if(d>=.9998)return 1.;vec3 P=viewPos(u,d);vec2 pix=1./dims;vec3 A=viewPos(u+vec2(pix.x,0.),texture2D(depths,u+vec2(pix.x,0.)).r)-P;vec3 B=viewPos(u+vec2(0.,pix.y),texture2D(depths,u+vec2(0.,pix.y)).r)-P;if(length(A)>.33||length(B)>.33)return 1.;vec3 N=normalize(cross(A,B));float v=0.;float ra=clamp(610./length(P),5.5,23.);for(int i=0;i<8;i++){float a=float(i)*.785398+.16;float rr=ra*(.69+.31*mod(float(i),2.));vec2 z=u+vec2(cos(a),sin(a))*pix*rr;vec3 w=viewPos(z,texture2D(depths,z).r)-P;float l=length(w);v+=max(0.,dot(N,w/max(l,.001))-.12)*(1.-smoothstep(.28,1.32,l));}return 1.-min(.37,v*.086);}vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 conv(vec3 x){return mix(x*12.92,1.055*pow(max(x,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.00313),x));}float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(src,uv0).rgb;vec3 b=texture2D(bloom,uv0).rgb;vec2 q=(uv0-.5)*vec2(1.1,1.);vec3 dark=vec3(.011,.015,.026)*(1.12-length(q)*.53);float v=1.-smoothstep(.31,.79,length(q))* .21;float l=dot(c,vec3(.21,.72,.07));vec3 grade=(mix(vec3(l),c,1.025)*vec3(.994,1.003,1.035)*expo*contactAO(uv0)+b*.137);c=conv(aces(max(grade,vec3(0.))))*v+dark;float g=(hash(gl_FragCoord.xy+tick*.71)-.5)*.018*clamp(l*1.4+.21,.18,.83);gl_FragColor=vec4(clamp(c+g,0.,1.),1.);}',
 {src:{value:baseRT.texture},bloom:{value:bloomA.texture},dims:{value:new T.Vector2()},tick:{value:0},expo:{value:1.11},depths:{value:baseRT.depthTexture},inverseLens:{value:camera.projectionMatrixInverse},useAO:{value:quality==='light'?0:1}});
let screenW=0,screenH=0,pixW=0,pixH=0,sceneTriangles=0,sceneCalls=0;
function resize(){screenW=Math.max(320,innerWidth);screenH=Math.max(220,innerHeight);
 const dpr=Number(params.get('dpr'))||Math.min(devicePixelRatio,quality==='full'?1.65:1.20);
 renderer.setPixelRatio(dpr);renderer.setSize(screenW,screenH,false);
 const w=Math.max(2,Math.round(screenW*dpr)),h=Math.max(2,Math.round(screenH*dpr));
 pixW=w;pixH=h;camera.aspect=screenW/screenH;camera.updateProjectionMatrix();
 baseRT.setSize(w,h);bloomA.setSize(Math.ceil(w*.38),Math.ceil(h*.38));bloomB.setSize(bloomA.width,bloomA.height);
 pickGlow.uniforms.step0.value.set(1/w,1/h);finalLook.uniforms.dims.value.set(w,h);
 if(wetRT)wetRT.setSize(Math.max(288,Math.min(quality==='full'?1152:694,Math.round(w*.58))),Math.max(176,Math.min(quality==='full'?754:442,Math.round(h*.58))));
}
function pp(mat,target){imageQuad.material=mat;renderer.setRenderTarget(target);renderer.render(screen,ortho);}
const views={
 all:{theta:.49,elev:.252,r:99.4,x:0,y:-6.0,z:.6},
 street:{theta:.48,elev:.48,r:49.5,x:1.2,y:4.82,z:1.2},
 main:{theta:.34,elev:.145,r:53.5,x:0,y:-7.95,z:10.4},
 deep:{theta:.30,elev:.175,r:30.2,x:5.65,y:-17.15,z:10.8}
};
const orb={...views.all},goal={...views.all};const viewportFocus=v(0,0,0);
const fingers=new Map(),media=matchMedia('(prefers-reduced-motion: reduce)');
let pause=media.matches||params.has('capture')||params.has('still'),selected='all',lastInput=-Infinity,autoSpeed=0,t0=17.25,previous=performance.now(),frameNumber=0,raf=0,lastRender=0,lastSample=null;
if(params.has('t')){const T0=Number(params.get('t'));if(Number.isFinite(T0))t0=mod(T0,LOOP);}
let dragMoved=false,prevPinch=0,useAuto=!params.has('noorbit'),fps=0,pv=-1;
const pauseBtn=document.getElementById('pause'),resetBtn=document.getElementById('reset');
const svgPause='<svg viewBox="0 0 24 24"><path d="M9 5v14m6-14v14"/></svg>',svgPlay='<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';
function pauseUI(){pauseBtn.setAttribute('aria-label',pause?'Play motion':'Pause motion');pauseBtn.title=pause?'Play motion':'Pause motion';pauseBtn.setAttribute('aria-pressed',String(pause));pauseBtn.innerHTML=pause?svgPlay:svgPause;}
function setPaused(p){pause=p;previous=performance.now();pauseUI();invalidate();}
function hintInteraction(){lastInput=performance.now();autoSpeed=0;}
function bindView(which,immediate=false){const q=views[which];if(!q)return;selected=which;hintInteraction();for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===which));
 Object.assign(goal,q);goal.theta=orb.theta+mod(q.theta-orb.theta+PI,TAU)-PI;if(immediate)Object.assign(orb,goal);invalidate();}
for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>bindView(b.dataset.view));
resetBtn.addEventListener('click',()=>bindView('all'));
pauseBtn.addEventListener('click',()=>setPaused(!pause));
const fs=document.getElementById('fullscreen');
if(!document.fullscreenEnabled)fs.hidden=true;else fs.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}});
media.addEventListener?.('change',e=>{if(e.matches)setPaused(true);});
function zoom(a){hintInteraction();goal.r=clamp(goal.r*a,15.6,159);invalidate();}
function gestureXY(event){return[event.clientX,event.clientY];}
function pinchLen(){const [a,b]=[...fingers.values()];return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0;}
canvas.addEventListener('pointerdown',e=>{hintInteraction();if(e.pointerType==='mouse'&&e.button!==0)return;dragMoved=false;
 fingers.set(e.pointerId,gestureXY(e));try{canvas.setPointerCapture(e.pointerId);}catch{}if(e.pointerType==='mouse')canvas.focus({preventScroll:true});
 canvas.classList.add('grabbing');prevPinch=pinchLen();e.preventDefault();},{passive:false});
canvas.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;hintInteraction();const p=fingers.get(e.pointerId);
 fingers.set(e.pointerId,gestureXY(e));if(fingers.size>=2){const dp=pinchLen();if(prevPinch>4&&dp>4)goal.r=clamp(goal.r*prevPinch/dp,15.6,159);prevPinch=dp;}
 else{const dx=e.clientX-p[0],dy=e.clientY-p[1];dragMoved=dragMoved||Math.abs(dx)+Math.abs(dy)>3;goal.theta-=dx*.0079;goal.elev=clamp(goal.elev+dy*.0053,-.17,1.31);}
 e.preventDefault();invalidate();},{passive:false});
function release(e){if(!fingers.has(e.pointerId))return;fingers.delete(e.pointerId);try{if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);}catch{}prevPinch=pinchLen();hintInteraction();if(!fingers.size)canvas.classList.remove('grabbing');}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?17:e.deltaMode===2?300:1),-430,430)*.00114));},{passive:false});
canvas.addEventListener('keydown',e=>{let ok=true;switch(e.key){
 case 'ArrowLeft':goal.theta+=.22;break;case 'ArrowRight':goal.theta-=.22;break;case 'ArrowDown':goal.elev=clamp(goal.elev-.10,-.17,1.31);break;case 'ArrowUp':goal.elev=clamp(goal.elev+.10,-.17,1.31);break;
 case '+':case '=':zoom(.88);break;case '-':zoom(1.14);break;case ' ':setPaused(!pause);break;case 'Home':bindView('all');break;default:ok=false;}if(ok){e.preventDefault();hintInteraction();invalidate();}});
const prog=document.querySelector('#progress b');
function cameraFit(){
 const portrait=clamp((1.33-camera.aspect)/.60,0,1),base=selected==='all'?1.0:selected==='street'?.83:.70;
 // Solve portrait horizontal field of view without cropping the cut edges.
 const widen=camera.aspect<1.17?mix(1,1.0+portrait*.74,base):1;
 const fov=35+(camera.aspect<.88?clamp((.88-camera.aspect)/.40,0,1)*13:0);
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
 return widen;
}
function prepareCamera(){const rr=orb.r*cameraFit(),a=orb.theta,b=orb.elev;
 viewportFocus.set(orb.x,orb.y,orb.z);camera.position.set(orb.x+Math.sin(a)*Math.cos(b)*rr,orb.y+Math.sin(b)*rr,orb.z+Math.cos(a)*Math.cos(b)*rr);camera.lookAt(viewportFocus);camera.updateMatrixWorld();}
function sample(t){const k=mod(t,LOOP);const upper=updateTrain(mainTrain,k),lower=updateTrain(deepTrain,k,true);updateEsc(k);commitEsc();updateRoad(k);updateSignals(k);const ppl=updatePeople(k);
 return{t:k,upper,lower,signal:signalPhase(k),crowd:ppl.count,riders:ppl.rideCount,vehicles:TRAFFIC.filter(x=>x.root.visible).length};}
function renderAt(t,force=false){
 lastSample=sample(t);prepareCamera();
 if(renderer.shadowMap.enabled&&(frameNumber===0||quality==='full'&&frameNumber%28===0))renderer.shadowMap.needsUpdate=true;
 if(wetOn&&(force||quality==='full'||frameNumber%2===0))renderReflection();
 renderer.setRenderTarget(baseRT);renderer.clear();renderer.render(scene,camera);sceneTriangles=renderer.info.render.triangles;sceneCalls=renderer.info.render.calls;
 pp(pickGlow,bloomA);smear.uniforms.src.value=bloomA.texture;smear.uniforms.dir.value.set(1.34/bloomA.width,0);pp(smear,bloomB);
 smear.uniforms.src.value=bloomB.texture;smear.uniforms.dir.value.set(0,1.34/bloomA.height);pp(smear,bloomA);
 finalLook.uniforms.tick.value=Math.floor(mod(t,LOOP)*24);pp(finalLook,null);
 if(Math.abs(t-pv)>.02){prog.style.transform='scaleX('+(mod(t,LOOP)/LOOP)+')';pv=t;}
 frameNumber++;
}
function invalidate(){if(!raf)raf=requestAnimationFrame(loop);}
function loop(now){raf=0;const dt=clamp((now-previous)/1000,0,.32);previous=now;
 if(!pause)t0=mod(t0+dt,LOOP);
 const live=useAuto&&!params.has('capture')&&!pause&&fingers.size===0&&now-lastInput>4200;
 const idleV=selected==='all'?.034:.023;autoSpeed=mix(autoSpeed,live?idleV:0,1-Math.exp(-dt*2.6));goal.theta+=autoSpeed*dt;
 const ease=1-Math.exp(-dt*9.7);for(const k of Object.keys(goal))orb[k]=mix(orb[k],goal[k],ease);
 const moved=Object.keys(goal).some(k=>Math.abs(goal[k]-orb[k])>.0014);
 if(!pause||moved||now-lastRender>250){const a=performance.now();renderAt(t0);lastRender=now;fps=.90*fps+.10*1000/Math.max(performance.now()-a,.5);}
 if(!params.has('capture')&&(!pause||moved))invalidate();
}
resize();renderAt(t0,true);pauseUI();document.getElementById('status').textContent='';
let resizeTimer=0;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{resize();renderAt(t0,true);},40);});
if(!params.has('capture'))invalidate();
window.nightline={
 seek(s,view){if(view)bindView(view,true);t0=mod(s,LOOP);renderAt(t0,true);return this.state();},
 frame(s,q={}){for(const k of Object.keys(goal))if(Number.isFinite(q[k]))orb[k]=goal[k]=q[k];t0=mod(s,LOOP);renderAt(t0,true);return this.state();},
 setCamera(q){for(const k of Object.keys(goal))if(Number.isFinite(q[k]))orb[k]=goal[k]=q[k];renderAt(t0,true);return this.state();},
 state(){return{...lastSample,camera:{...orb},goal:{...goal},size:[pixW,pixH],triangles:sceneTriangles,drawCalls:sceneCalls,quality,paused:pause,orbit:useAuto,msFPS:fps,view:selected,actors:routePeople.length,vendor:'Three.js '+T.REVISION,reflections:wetOn};},
 check(){let peakPeople=0,maxRide=0,moving=0,minGap=100,doorRange=[1,0],deepRange=[1,0];for(let s=0;s<LOOP;s+=.073){
   const u=trainState(s),l=trainState(s,true);doorRange=[Math.min(doorRange[0],u.open),Math.max(doorRange[1],u.open)];deepRange=[Math.min(deepRange[0],l.open),Math.max(deepRange[1],l.open)];
   let ped=0,ride=0;for(const p of routePeople){const v=sampleRoute(p.route,mod(s-p.delay,LOOP));if(v){ped++;if(v.kind.startsWith('ride:'))ride++;}}
   peakPeople=Math.max(ped,peakPeople);maxRide=Math.max(ride,maxRide);
   for(let i=0;i<TRAFFIC.length;i++){const a=TRAFFIC[i],v=trafficState(a,s);if(v.speed>.1)moving++;
    const center=a.axis==='x'?ROAD.x+v.p*a.dir:ROAD.z+v.p*a.dir,inScene=Math.abs(center)<(a.axis==='x'?27:17);
    if(i>0&&a.i>0&&inScene){const b=TRAFFIC[i-1],w=trafficState(b,s);if(Math.abs(w.p-v.p)<30&&Math.abs((a.axis==='x'?ROAD.x:ROAD.z)+w.p*a.dir)<(a.axis==='x'?27:17))minGap=Math.min(minGap,Math.abs(w.p-v.p)-(a.len+b.len)*.5);}
   }}
  return{loop:LOOP,stairs:Object.keys(stairs).length,escalators:movingEsc.length,gates:gates.length,doorRange,deepRange,actorRoutes:routePeople.length,peakPeople,maxRide,minGap,dynamicSamples:moving,motionBoundary:JSON.stringify(trainState(0))===JSON.stringify(trainState(LOOP)),...ASSET};
 },
 pause:setPaused
};

