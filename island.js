'use strict'
const T=THREE,{sin,cos,hypot,abs,exp,PI,sqrt,min,max,atan2}=Math,clamp=T.MathUtils.clamp;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.08,620),renderer=new T.WebGLRenderer({antialias:true});
document.body.prepend(renderer.domElement);
function resize(){renderer.setPixelRatio(min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
onresize=resize;resize();
scene.background=new T.Color(0xa7e2ee);scene.fog=new T.FogExp2(0xc5e5df,.0057);
scene.add(new T.HemisphereLight(0xfff8f4,0xc7c7de,1.48));
let sun=new T.DirectionalLight(0xffebce,2.35);scene.add(sun,sun.target);sun.position.set(-45,78,33);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-42,right:42,bottom:-42,top:42,near:1,far:190});sun.shadow.normalBias=.045;sun.shadow.bias=-.00025;
let seed=177;const rnd=()=> (seed=seed*16807%2147483647)/2147483647,range=(a,b)=>a+rnd()*(b-a),tau=2*PI;
const river=z=>17+9*sin(z*.051)+4*sin(z*.106),path=z=>4*sin((z-52)*.074),coast=(x,z)=>183+9*sin(atan2(z,x)*7)+6*cos(atan2(z,x)*11)-hypot(x,z);
const trail=(x,z)=>min(abs(x-path(z)),abs(z-19-5*sin(x*.08)),abs(hypot(x,z)-94));
function height(x,z){
let d=abs(x-river(z)),shore=coast(x,z);
let rolling=3.1+1.1*sin(x*.068+z*.021)+1.25*cos(z*.09)+.55*sin(x*.18)*cos(z*.14)+.16*cos(z*.45+x*.31);
for(let [a,b,h,w] of hills){
  let u=x-a,v=z-b,angle=atan2(v,u),r=hypot(u,v)/w;
  if(r<1.15){
    let slope=clamp((1-r)/.81,0,1);
    rolling+=h*slope**2*(.37+.63*min(1,r/.19))*(1+.04*cos(angle*14)+.022*sin(angle*23))
  }
}
let base=min(shore*.23,rolling*(1-exp(-(max(0,d-2)**2)/60))-.42*exp(-d*d/14))
for(let [a,b] of [[-9,22],[10,16]]){let k=clamp((hypot(a-x,b-z)-4)/4,0,1);base=2.7+(base-2.7)*k*k*(3-2*k)}
let level=clamp((hypot(x-57,z-49)-13)/6,0,1);base=3+(base-3)*level*level*(3-2*level);
let blend=clamp((hypot(x+58,z-58)-29)/9,0,1);return 3+(base-3)*blend*blend*(3-2*blend)}
const hills=[[-61,119,20,29],[-15,132,16,22],[50,111,36,42],[115,71,28,37],[105,19,19,25]];
function inFossil(x,z){return abs(x+51)<88&&abs(z+32-(x+51)*.226)<32||abs(x-34)<90&&abs(z+98-(x-34)*.21)<32}
const land=new T.PlaneGeometry(410,410,410,410);land.rotateX(-PI/2);
let pos=land.attributes.position,colors=[],tint=new T.Color();
for(let i=0;i<pos.count;i++){
let x=pos.getX(i),z=pos.getZ(i),y=height(x,z),d=trail(x,z)+range(-.42,.42)+.26*sin(z*.9+x*.8);
pos.setY(i,y);tint.set(y<.75?0xe5cf92:y>22?0x974627:y>14?0xbd6937:y>7?0xefd8b5:inFossil(x,z)?0x706077:d<1.75?0xc5945b:d<2.3?0xb4a45e:0x89ba32);
if(clearing(x,z)){
  let l=hypot((x-57)*.87,z-51)+.6*sin(x*.9)+.64*cos(z*1.2);
  tint.set(l<5?0xbca069:l<6?0xa29654:0x6b973c)
}
tint.multiplyScalar(range(.88,1.09)+.13*sin(x*.3)*cos(z*.27)+.09*sin(z*.7));colors.push(...tint.toArray())}
land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals();
let ground=new T.Mesh(land,new T.MeshLambertMaterial({vertexColors:true}));ground.receiveShadow=true;scene.add(ground);
const sea=ocean();scene.add(sea);
const ball=new T.SphereGeometry(1,16,12),rock=new T.DodecahedronGeometry(1,0),leaf=new T.SphereGeometry(1,7,5),pole=new T.CylinderGeometry(.72,1,1,10),cone=new T.ConeGeometry(1,1,16);
const batches=new Map(),solid=[],V=T.Vector3,up=new V(0,1,0),materials=new Map();
function group(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function piece(parent,geo,c,x,y,z,w,h,d,rot){
let obj;
if(parent){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.9}));obj=new T.Mesh(geo,materials.get(c));parent.add(obj);obj.castShadow=obj.receiveShadow=true}
else obj=new T.Object3D();
obj.position.set(x,y,z);obj.scale.set(w,h,d);if(rot)rot.isQuaternion?obj.quaternion.copy(rot):obj.rotation.set(...rot);
if(!parent){obj.updateMatrix();let id=geo.id+"_"+Math.floor(x/50)+"_"+Math.floor(z/50);if(!batches.has(id))batches.set(id,[geo,[]]);batches.get(id)[1].push([obj.matrix,new T.Color(c)])}return obj}
function tube(g,c,a,b,r,geo=pole){let v=new V(...b).sub(new V(...a)),p=new V(...a).addScaledVector(v,.5);return piece(g,geo,c,...p.toArray(),r,v.length(),r,new T.Quaternion().setFromUnitVectors(up,v.normalize()))}
const add=(...args)=>piece(null,...args),rod=(...args)=>tube(null,...args);
function block(x,z,r,h){solid.push({x,z,r,top:height(x,z)+h})}
const bark=0x62402b,fernColors=[0x257747,0x539432,0x96bf37,0x327449];
function tree(x,z,h){
if(clearing(x,z)){for(let i=0;i<14;i++)rnd();return}
let y=height(x,z),r=h*.061,rigid=trunk(x,y,z,r,h);
rod(bark,[x,y-2,z],[x,y+h,z],r);
for(let j=0;j<7;j++){
let a=j*2.4,l=h*range(.16,.31),u=x+l*sin(a),v=z+l*cos(a),t=y+h*range(.68,1.05);
rigid.roots.push([sin(a)*r*2.1,cos(a)*r*2.1]);
rod(j%2?0x815334:bark,[x,y+r*2.6,z],[x+sin(a)*r*2.1,y-.38,z+cos(a)*r*2.1],r*.43);
rod(bark,[x,y+h*.48,z],[u,t,v],r*.52);
add(leaf,[0x266445,0x348245,0x588f37,0x206645][j%4],u,t,v,h*.225,h*.143,h*.216);
add(leaf,0x77a438,u,t+h*.077,v,h*.176,h*.09,h*.17)}
}
for(let [x,z,h] of [[-8,44,26],[10,43,31],[-19,24,34],[28,18,27],[-36,7,20],[37,-8,21]])tree(x,z,h);
for(let i=0;i<290;i++){
let x=range(-180,180),z=range(-180,180);
if(!inTown(x,z)&&!inFossil(x,z)&&height(x,z)<6&&height(x,z)>1&&trail(x,z)>5&&hypot(x,z-32)>34&&solid.every(o=>hypot(o.x-x,o.z-z)>7))tree(x,z,range(13,32))}
gardenDetails();
function fern(x,z,r){let y=height(x,z);
for(let i=0;i<9;i++){let a=i*2.4,l=r*range(.6,1.2);add(leaf,fernColors[i%4],x+l*.48*sin(a),y+.28*l,z+l*.48*cos(a),l*.15,l*.07,l*.6,[-.2-i*.074,a,0,'YXZ'])}}
for(let j=0;j<2100;j++){
let x=range(-154,154),z=range(-154,154),y=height(x,z);
if(clearing(x,z)||inTown(x,z)||y<.45||y>7||trail(x,z)<2.6)continue;
if(j%4===0)fern(x,z,range(.65,2.7));
else for(let k=0;k<5;k++)add(leaf,fernColors[k%4],x+sin(k)*.29,y+.18,z+cos(k)*.29,.068,range(.2,.55),.065,[.45*cos(k),0,.45*sin(k)])}
for(let j=0;j<280;j++){let z=range(-170,170),x=river(z)+range(-4,4);add(rock,0x797b68,x,height(x,z),z,.42,.32,.53,[0,j,0])}
// Shelter circles and weathered gateways
function camp(x,z){
for(let i=0;i<3;i++){
let u=x+cos(i*2.1)*6,v=z+sin(i*2.1)*6,y=height(u,v);block(u,v,2,4);
add(cone,i%2?0xbf6737:0xe3ad68,u,y+1.55,v,2.3,4.45,2.3);
for(let j=0;j<7;j++){let a=j*tau/7;rod(bark,[u+2.25*sin(a),y-.42,v+2.25*cos(a)],[u-.5*sin(a),y+4.55,v-.5*cos(a)],.088)}
add(cone,0x482b22,u,y+.78,v+1.44,.84,1.85,.62)}
let y=height(x,z);
for(let j=0;j<10;j++){let a=j*tau/10;add(rock,0x554b3f,x+cos(a),y+.14,z+sin(a),.36,.29,.35);rod(bark,[x+.7*cos(a),y,z+.7*sin(a)],[x,y+.77,z],.13)}
for(let j=0;j<5;j++)add(cone,j%2?0xffba28:0xff5822,x+.25*cos(j),y+.68,z+.25*sin(j),.34,1+j*.17,.32);
block(x,z,1,1)}
camp(-14,34);camp(52,29);camp(-64,-13);
function gate(x,z){
let top=max(height(x-4,z),height(x+4,z))+7;
for(let s of [-1,1]){
let a=x+s*4,y=height(a,z);block(a,z,1.35,top-y);
for(let j=0;j<7;j++){let l=(top-y)/7;add(pole,j%2?0x90886b:0xb2a786,a,y+(j+.5)*l,z,1.21,l,1.21,[0,j*.13,0])}
for(let j of [1,2,5])add(pole,0x467368,a,y+(top-y)*j/7,z,1.23,.24,1.23);
add(rock,0x9d9275,a,top,z,1.76,.87,1.6)}
rod(0xa89e83,[x-5.6,top+.5,z],[x+5.6,top+.5,z],1.18);
for(let j=-5;j<=5;j++)add(leaf,0x638334,x+j,top+1.32,z,.92,.47,.88);
add(rock,0xcc983b,x,top+.45,z+1,1.12,1.17,.4)}
for(let z of [4,-8,-23,95,-94])gate(path(z),z);
const sky=skyDome(),fire=flames(town());
ruinDetails();forestCover();
for(let j=0;j<18;j++){
  let a=j*tau/18;
  if(j%4===0)tree(57+16.7*sin(a),49+16.7*cos(a),21+j%7);
  if(cos(a)<.72)for(let k=0;k<3;k++)fern(57+(11+k)*sin(a+.071*k),49+(11+k)*cos(a+.071*k),1.2+k*.46)
}
const branches=treeRoutes();
for(let j=0;j<310;j++){
  let a=j*2.4,r=range(6,13),x=57+sin(a)*r,z=51+cos(a)*r;
  for(let k=0;k<6;k++)add(cone,k%2?0x476d1e:0x83aa31,x+.19*cos(k),height(x,z)+.107,z+.19*sin(k),.036,range(.17,.57),.034,[sin(k)*.56,0,.51*cos(k)])
  if(j%8===0)add(rock,0x928569,x,height(x,z),z,.27,.16,.24)
}
for(let [geo,list] of batches.values()){
let mesh=new T.InstancedMesh(geo,masonry(geo),list.length);
list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});mesh.castShadow=geo!==leaf||list.length<150;mesh.receiveShadow=true;scene.add(mesh)}
batches.clear();
const giants=[person(-9,22,7.8,1,PI+.21),person(10,16,9,2,PI-.23)],hero=person(-58,66,1,0,0),p=hero.root.position;
let yaw=0,pitch=.026,zoom=4.45,keys={},velocity=new V(),phase=0,elapsed=0;
detailHero(hero);
const power=rubberPower(),battle=encounter(),travel=traversal(),weather=atmosphere(),gust=windFX();
const mobs=wildlife(),dinos=dinoHerd();
battle.populate();
const canvas=renderer.domElement,ctx=document.querySelector('#compass').getContext('2d'),zone=document.querySelector('#zone');
const chase=chaseCamera(),costume=animateDetails(hero);
onkeydown=e=>keys[e.code]=1;onkeyup=e=>keys[e.code]=0;onblur=()=>{keys={};velocity.set(0,0,0);battle.pause()};
function map(){
ctx.clearRect(0,0,126,126);ctx.save();ctx.translate(63,63);ctx.rotate(yaw);
ctx.scale(.294,.294);ctx.beginPath();
for(let j=0;j<=128;j++){let a=j*tau/128,r=183+9*sin(a*7)+6*cos(a*11);ctx.lineTo(r*cos(a),r*sin(a))}
ctx.fillStyle='#7caa65';ctx.fill();ctx.clip();
for(let [fn,c,w] of [[river,'#78dfe5',10],[path,'#eed79e',5],[x=>19+5*sin(x*.08),'#eed79e',5]]){
ctx.beginPath();for(let j=-200;j<=200;j+=3)fn===river||fn===path?ctx.lineTo(fn(j),j):ctx.lineTo(j,fn(j));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
for(let g of giants){let a=g.root.position;ctx.fillStyle='#9a3121';ctx.beginPath();ctx.arc(a.x,a.z,9,0,tau);ctx.fill()}
ctx.fillStyle='#f0c989';ctx.beginPath();ctx.arc(-58,58,28,0,tau);ctx.fill();
ctx.fillStyle='#3c2021';ctx.fillRect(-70,39,24,15);
dinos.chart(ctx);ctx.translate(p.x,p.z);ctx.rotate(-yaw);ctx.fillStyle='white';ctx.strokeStyle='#17354a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(-16,16);ctx.lineTo(0,10);ctx.lineTo(16,16);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
zone.textContent=clearing(p.x,p.z)?'Dinosaur Grove':inTown(p.x,p.z)?'Sunset Harbor':coast(p.x,p.z)<20?'Coast':abs(p.x-river(p.z))<5?'River Ford':p.y>10?'Volcanic Hills':hypot(p.x,p.z-22)<21?'Giants’ Clearing':abs(p.z)<24?'Old Gates':'Ancient Forest'}
let airCam=0,hangCam=0;
function step(dt){
elapsed+=dt;
let x=(keys.KeyD||0)-(keys.KeyA||0),z=(keys.KeyS||0)-(keys.KeyW||0),s=sin(yaw),c=cos(yaw),run=keys.ShiftLeft||keys.ShiftRight;
let wish=chase.direction(dt,x,z).multiplyScalar(run?9:2.2);
battle.steer(dt,wish);travel.move(dt,wish);travel.pose(dt);
giants.forEach((g,i)=>{g.body.position.y=.012*sin(elapsed*1.7+i);g.arms[i].rotation.x=.13*sin(elapsed+i)});
let fast=clamp((velocity.length()-3)/8,0,1);
camera.fov+=(54+battle.zoom+fast*8+(travel.attached?7:0)-camera.fov)*(1-exp(-6*dt));camera.updateProjectionMatrix();
airCam+=((travel.airborne?1:0)-airCam)*(1-exp(-dt*7));
hangCam+=((travel.attached?1:0)-hangCam)*(1-exp(-dt*6));
chase.follow(dt,fast,airCam,hangCam);
sun.position.set(p.x-45,p.y+78,p.z+33);sun.target.position.copy(p)}
let overview=false;
function resetView(){
 scene.fog.density=overview?.00085:.0057;
 camera.fov=overview?46:54;camera.far=overview?2300:620;camera.updateProjectionMatrix()
}
resetView();
addEventListener('keydown',e=>{
 if(e.code!=='KeyV'||e.repeat||battle.active)return;
 overview=!overview;keys={};chase.clear();resetView();battle.mapMode(overview)
});
let prev=0;
function frame(ms){
 let dt=battle.clock(min(.16,(ms-prev)/1000));prev=ms;
 if(overview){camera.position.set(144,247,349);camera.lookAt(0,10,0)}
 else if(!battle.active){let remaining=dt;while(remaining>0){let t=min(remaining,1/120);step(t);remaining-=t}}
 gust.update(dt);if(!overview)battle.tick(dt);dinos.shadows();travel.hud();costume(elapsed);sky.position.copy(camera.position);sky.visible=!overview;
 sea.material.uniforms.clock.value=ms*.001;fire(ms*.001);weather(ms*.001,dt);map();renderer.render(scene,camera);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
