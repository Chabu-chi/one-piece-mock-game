// Upper arm, forearm and hand remain separate so an extended arm keeps a human-sized fist.
function rigArm(arm,k,skin,red,form,oval,line){
  const elbow=group(arm,k*.023,-.316,0),fist=group(elbow,0,-.283,0);
  form(arm,red,[[-.344,.095,.099,k*.023],[-.331,.098,.102,k*.023],[-.314,.087,.095,k*.023],[-.293,.091,.09,k*.023],[-.279,.073,.078,k*.022],[-.227,.068,.072,k*.018],[-.171,.076,.079,k*.017],[-.086,.079,.084,k*.014],[.009,.093,.089],[.048,.083,.075],[.08,.059,.058],[.096,.013,.016]]);
  oval(arm,0x9e0d24,k*.023,-.332,0,.094,.024,.093);
  for(let i=0;i<6;i++){
    let a=i*1.047;
    line(arm,0xae1028,[[.023*k+.086*sin(a),-.318,.091*cos(a)],[.022*k+.084*sin(a+.13),-.292,.085*cos(a+.13)],[.02*k+.067*sin(a+.28),-.247,.068*cos(a+.28)]],.003)
  }
  form(elbow,skin,[[-.302,.032,.036],[-.228,.031,.037],[-.155,.038,.044],[-.093,.046,.052],[-.05,.047,.047],[.018,.042,.043]]);
  oval(fist,skin,0,-.042,0,.046,.073,.059);
  for(let i=0;i<4;i++){
    let z=(i-1.5)*.027;
    oval(fist,skin,k*.016,-.075,z,.039,.03,.017);
    oval(fist,skin,k*-.019,-.059,z,.019,.032,.016)
  }
  oval(fist,skin,-k*.028,-.031,-.042,.021,.044,.022,[.25,0,k*.48]);
  return {elbow,fist}
}
function rubberPower(){
  const giant=giantGlove();
  const down=new V(0,-1,0),unitY=new V(0,1,0);
  const casts=hero.arms.map((arm,i)=>{
    const mesh=new T.Mesh(new T.CylinderGeometry(.045,.034,1,18),new T.MeshStandardMaterial({color:0xffb07b,roughness:.67}));
    mesh.castShadow=true;scene.add(mesh);mesh.visible=false;
    return {arm,mesh,...hero.lower[i]}
  });
  function relax(){
    giant.visible=false;
    for(let {mesh,elbow,fist} of casts){
      fist.visible=true;
      mesh.visible=false;elbow.visible=true;
      if(fist.parent!==elbow){elbow.add(fist);fist.position.set(0,-.283,0);fist.rotation.set(0,0,0);fist.scale.setScalar(1)}
    }
  }
  function reach(i,goal,fraction,force=1,girth=1){
    let {arm,mesh,elbow,fist}=casts[i];
    let a=arm.getWorldPosition(new V()),delta=goal.clone().sub(a),length=max(.64,delta.length());
    let dir=delta.normalize(),b=a.clone().addScaledVector(dir,.595+(length-.595)*fraction);
    let local=dir.clone().applyQuaternion(arm.parent.getWorldQuaternion(new T.Quaternion()).invert());
    arm.quaternion.setFromUnitVectors(down,local);
    let start=elbow.getWorldPosition(new V());
    mesh.visible=true;elbow.visible=false;scene.add(fist);
    mesh.position.lerpVectors(start,b,.5);mesh.scale.set(girth,start.distanceTo(b)+.025,girth);
    mesh.quaternion.setFromUnitVectors(unitY,b.clone().sub(start).normalize());
    fist.position.copy(b);fist.quaternion.setFromUnitVectors(down,dir);fist.scale.setScalar(force);
    if(girth>1.01){
      giant.visible=true;fist.visible=false;giant.position.copy(b);
      giant.quaternion.copy(fist.quaternion);giant.rotateY(.59);
      giant.scale.setScalar(force);
    }
  }
  return {reach,relax}
}
function traversal(){
  let climb=null,perch=null;
  function ascend(){
    let to=branchAim();
    if(!to||climb)return;
    release(false);power.relax();retract=0;air=true;grace=buffer=vy=age=0;
    velocity.set(0,0,0);perch=null;
    climb={to,start:p.clone(),duration:.55+p.distanceTo(to.target)/29};
  }
  function pullUp(dt){
    age+=dt;
    let {to,start,duration}=climb,t=clamp((age-.15)/duration,0,1),u=t*t*(3-2*t);
    let next=start.clone().lerp(to.target,u);
    next.y+=2.4*sin(PI*u);
    velocity.copy(next).sub(p).multiplyScalar(1/dt);vy=velocity.y;velocity.y=0;
    p.copy(next);
    if(t>=1){
      perch=to;climb=null;air=false;land=.72;vy=0;velocity.set(0,0,0);power.relax()
    }
  }
  let swingMix=0,lean=0,pace=0,retract=0,oldGrip=null,airborneMix=0,vy=0,air=false,hang=null,age=0,length=0,land=0,buffer=0,grace=0,candidate=null,wasHeld=false;
  const anchors=[],cord=new T.MeshStandardMaterial({color:0x74401f}),ring=new T.TorusGeometry(.32,.079,12,32);
  const addPoint=(x,y,z)=>anchors.push(new V(x,y,z));
  for(let z of [43,55,72]){
    let h=z===55?14:12.5;
    const cable=new T.CatmullRomCurve3([new V(-76,h+3,z),new V(-58,h,z),new V(-40,h+3,z)]);
    scene.add(new T.Mesh(new T.TubeGeometry(cable,38,.046,8,false),cord));
    for(let x of [-66,-58,-50]){
      let q=cable.getPoint((x+76)/36);
      let m=new T.Mesh(ring,new T.MeshStandardMaterial({color:0xffbe34,metalness:.45,roughness:.32}));
      m.position.copy(q);m.position.y-=.28;scene.add(m);addPoint(q.x,q.y-.53,q.z)
    }
  }
  for(let o of solid){
    let h=o.top-height(o.x,o.z);
    if(!inTown(o.x,o.z)&&h>7&&o.r<2.8)addPoint(o.x,o.top-.92,o.z)
  }
  for(let z of [4,-8,-23,95,-94])addPoint(path(z),height(path(z),z)+7.6,z);
  function aim(){
    let top=-Infinity,q=null;
    for(let point of anchors){
      let dx=point.x-p.x,dz=point.z-p.z,d=hypot(dx,dz),dy=point.y-p.y;
      if(d<3||d>25||dy<2.7||dy>32)continue;
      let dot=-(dx*sin(yaw)+dz*cos(yaw))/d;
      if(dot<.56)continue;
      let score=dot*23-abs(d-12)*.31-abs(dy-11)*.17;
      if(score>top){top=score;q=point}
    }
    return q
  }
  function release(boost){
    if(!hang)return;
    if(boost){vy=clamp(vy+3.4,3.8,11);velocity.multiplyScalar(1.055)}
    oldGrip=hang.clone();retract=.19;hang=null;candidate=null
  }
  function latch(){
    if(hang||climb||!candidate)return;perch=null;
    retract=0;hang=candidate;age=0;air=true;buffer=0;grace=0;
    let axis=hang.clone().sub(p);axis.y=0;axis.normalize();
    velocity.lerp(axis.multiplyScalar(max(7,velocity.length())),.68);
    vy=max(vy,6.65);length=max(3,hang.y-height(hang.x,hang.z)-3.8)
  }
  function reset(){
    climb=perch=null;release(false);pace=lean=swingMix=airborneMix=retract=buffer=grace=vy=age=land=0;air=false;wasHeld=false;power.relax()
  }
  addEventListener('keydown',e=>{
    if(battle.active||overview||e.repeat)return;
    if(e.code==='KeyR'){battle.cancel();ascend();return}
    if(climb)return;
    if(e.code==='Space'){
      e.preventDefault();
      if(hang)release(true);else buffer=.14
    }
    if(e.code==='KeyF'){battle.cancel();wasHeld=true;candidate=aim();latch()}
  });
  addEventListener('keyup',e=>{if(e.code==='KeyF'){wasHeld=false;release(true)}});
  addEventListener('blur',()=>{wasHeld=false;release(false)});
  function launch(goal){
    hang=null;perch=null;candidate=null;retract=0;wasHeld=false;buffer=grace=0;air=true;
    vy=clamp(5.5+(goal.y-p.y-1)*.72,3,10.9);
    velocity.multiplyScalar(.28);power.relax()
  }
  function move(dt,wish){
    if(climb){pullUp(dt);return}
    land=max(0,land-dt*4.8);grace=air?max(0,grace-dt):.1;
    if(buffer>0&&grace>0){perch=null;vy=8.85;air=true;buffer=grace=0}
    buffer=max(0,buffer-dt);
    if(hang){
      age+=dt;
      let axis=hang.clone().sub(p),dist=axis.length();axis.normalize();
      let pull=min(48,max(0,(dist-length)*6.8))*clamp(age/.16,0,1);
      let boost=age<.31?26*(1-age/.31):0;
      velocity.x+=(axis.x*(pull+boost)+wish.x*1.75)*dt;velocity.z+=(axis.z*(pull+boost)+wish.z*1.75)*dt;
      velocity.clampLength(0,21);
      vy+=(axis.y*pull-19)*dt;
      if(age>2.15||dist>36)release(true)
    }else if(battle.pulling){
      air=true;vy=battle.pull(dt,vy);
    }else if(air){
      vy-=23*dt;
      if(wish.lengthSq())velocity.lerp(wish,1-exp(-dt*(velocity.length()>10?1.15:3.85)))
    }else if(battle.dashing)velocity.copy(wish);else velocity.lerp(wish,1-exp(-dt*13));
    let step=velocity.clone().multiplyScalar(dt);step.y=vy*dt;
    let next=p.clone().add(step);
    if(hang&&age>.16){
      let axis=next.clone().sub(hang),dist=axis.length();
      axis.normalize();
      let limit=max(length,hang.distanceTo(p)-dt*4.6);
      if(dist>limit){
        next.copy(hang).addScaledVector(axis,limit);
        let radial=max(0,velocity.dot(axis)+vy*axis.y);
        velocity.addScaledVector(axis,-radial);velocity.y=0;vy-=radial*axis.y
      }
    }
    for(let o of solid){
      if(o.roots){treeContact(o,next);continue}
      if(o.r<=0||next.y>o.top+.12)continue;
      let dx=next.x-o.x,dz=next.z-o.z,d=hypot(dx,dz),r=o.r+.3;
      if(d>=r||d<.0001)continue;
      next.x=o.x+dx*r/d;next.z=o.z+dz*r/d;
      const dot=min(0,(velocity.x*dx+velocity.z*dz)/d);
      velocity.x-=dot*dx/d;velocity.z-=dot*dz/d
    }
    const branch=vy<=0?branchSurface(next,p.y+.11):null;
    let ground=branch?branch.y:height(next.x,next.z);
    perch=branch&&next.y<=ground+.11?branch:null;
    if(coast(next.x,next.z)<1||ground-next.y>max(.34,step.length()*1.27)){
      next.x=p.x;next.z=p.z;ground=perch?perch.y:height(p.x,p.z);velocity.multiplyScalar(.4)
    }
    if(!air&&next.y-ground>.28)air=true;
    if(!air||next.y<=ground&&vy<=0){
      if(air){land=clamp(-vy/10,.32,1);release(false)}
      next.y=ground;vy=0;air=false
    }
    p.copy(next)
  }
  function pose(dt){
    const mix=(a,b,u)=>a+(b-a)*u;
    const blend=(a,b,k)=>mix(a,b,1-exp(-k*dt));
    const speed=velocity.length(),turn=hero.root.rotation;
    pace=blend(pace,min(9,speed),13);
    let delta=speed>.13?atan2(-velocity.x,-velocity.z)-turn.y:0;
    delta=atan2(sin(delta),cos(delta));
    turn.y+=delta*(1-exp(-dt*(hang?8:14)));
    lean=blend(lean,clamp(delta,-.61,.61)*pace*.048,8);
    airborneMix=blend(airborneMix,air?1:0,air?13:19);
    swingMix=blend(swingMix,(hang||climb)?1:0,10);
    let gait=clamp(pace/1.7,0,1),run=clamp((pace-2.2)/6.8,0,1);
    let cycle=mix(.697,.365,run);
    phase+=tau*dt*gait/cycle*(1-.76*airborneMix);
    let contact=mix(.58,.277,run),span=min(.454,pace*cycle*contact*.5);
    let wave=-sin(phase-PI*contact),drive=gait*wave;
    let bodyLift=gait*(.019+.036*run)*cos(phase*2-tau*contact+PI);
    let heightOffset=(1-airborneMix)*(bodyLift-.064*gait-.034*run)-land*.125;
    let hipY=.88+heightOffset;
    const swingAngle=hang?atan2((hang.x-p.x)*-sin(turn.y)+(hang.z-p.z)*-cos(turn.y),max(.7,hang.y-p.y)):0;
    let flight=clamp(vy/10,-1,1);
    for(let i=0;i<2;i++){
      let side=i?1:-1;
      let t=(phase/tau+i*.5)%1,footZ,footY=.066;
      if(t<contact){
        footZ=span*(2*t/contact-1)
      }else{
        const u=(t-contact)/(1-contact),push=sin(u*PI);
        footZ=span*(cos(u*PI)+.24*sin(u*tau));
        footY+=gait*push*push*(.139+.307*run)*(1+.49*cos(u*PI))
      }
      let fall=hipY-footY;
      let d=clamp(hypot(footZ,fall),.13,.8108);
      let knee=Math.acos(clamp((d*d-.439**2-.372**2)/(2*.439*.372),-1,1));
      let hip=atan2(-footZ,fall)+atan2(.372*sin(knee),.439+.372*cos(knee));
      let bend=.117+gait*(.33+.93*run)+.22*side*drive;
      let arm=side*drive*(.59+.59*run)-.55*run+.06;
      const suspend=mix(side*.59+.45+flight*.25,-.3+.47*side+.28*sin(age*5+side)-swingAngle*.47,swingMix);
      hip=mix(hip,suspend,airborneMix);
      knee=mix(knee,.95+.38*side+.26*flight+swingMix*.16,airborneMix);
      arm=mix(arm,mix(1.14+side*.82+flight*.51,-.84+.47*cos(age*4),swingMix),airborneMix);
      bend=mix(bend,.6+.32*swingMix,airborneMix);
      let leg=hero.legs[i];
      leg.position.y=hipY+side*.013*drive;
      leg.rotation.set(hip,0,side*(.042+.072*land+.15*swingMix));
      hero.knees[i].rotation.x=-knee;
      hero.ankles[i].rotation.x=blend(hero.ankles[i].rotation.x,clamp(knee-hip,-.56,.8)-.39*airborneMix,34);
      let joint=hero.arms[i];
      joint.rotation.set(blend(joint.rotation.x,arm,32),0,side*(.11+.088*run+.48*airborneMix));
      hero.lower[i].elbow.rotation.x=blend(hero.lower[i].elbow.rotation.x,bend,25)
    }
    let pitchBody=.064*gait+.228*run*(1-airborneMix)+.21*land+.44*swingMix*swingAngle;
    const roll=lean+.055*drive-.224*swingMix;
    hero.body.rotation.set(pitchBody,-drive*(.148+.17*run),roll,'YXZ');
    const pivot=new V(0,.89,0).applyQuaternion(hero.body.quaternion);
    hero.body.position.set(-pivot.x,.89+heightOffset-pivot.y+.005*sin(elapsed*3),-pivot.z);
    hero.head.rotation.set(-pitchBody*.76+.031*sin(phase*2)*gait-.19*swingMix,.18*drive+.19*delta,-roll*.6);
    hero.hat.rotation.x=1.29+.063*gait*sin(phase*2-.6)+.166*flight;
    hero.hat.rotation.z=lean*.7-.096*drive;
    hero.sash.rotation.x=-.12-.88*run+.13*sin(elapsed*9);
    if(climb){
      let distance=p.distanceTo(climb.to.target);
      power.reach(1,climb.to.target,min(1,age/.15,distance/1.5),1.2)
    }else if(hang)power.reach(1,hang,1-(1-min(1,age/.163))**2,1.22);
    else if(retract>0){
      retract-=dt;
      if(retract>0)power.reach(1,oldGrip,(retract/.19)**2,1.1);
      else power.relax()
    }
  }
  function hud(){
    let tag=ui('hook'),marker=ui('reticle');marker.hidden=true;tag.hidden=battle.active||overview;
    if(tag.hidden)return;
    let branch=climb?.to||branchAim();
    const label=ui('climb');
    label.textContent=climb?'Climbing':perch?'On branch':branch?'R Climb':'R Find tree';
    label.classList.toggle('ready',!!branch||!!perch);
    candidate=climb?null:hang||aim();
    tag.textContent=hang?'Release F to launch':candidate?'Hold F to swing':'F Swing';
    tag.classList.toggle('ready',!!candidate);
    if(candidate&&!hang&&!battle.tracking){
      camera.updateMatrixWorld();
      let projected=candidate.clone().project(camera);
      if(projected.z<1&&abs(projected.x)<1){
        marker.hidden=false;
        marker.classList.toggle('above',projected.y>.93);
        marker.style.left=(projected.x+1)*50+'%';marker.style.top=clamp((1-projected.y)*50,4,90)+'%'
      }
    }
    if(!wasHeld&&hang)release(true)
  }
  return {move,pose,reset,hud,launch,get climbing(){return !!climb},get swinging(){return !!hang},get jumping(){return air||buffer>0},get airborne(){return air},get attached(){return !!hang||!!climb},get perched(){return !!perch}}
}
function detailHero(actor){
  let mat=actor.head.children.find(m=>m.isMesh).material;
  mat.roughness=.67;
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 fabricPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfabricPos=position;');
    shader.fragmentShader='varying vec3 fabricPos;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 dye=diffuseColor.rgb;
      float denim=step(dye.r*2.,dye.b)*step(.11,dye.b);
      float cotton=step(dye.g*6.,dye.r)*step(.3,dye.r);
      float fiber=sin(1842.*fabricPos.y+sin(fabricPos.z*335.))*sin(1340.*(fabricPos.x+fabricPos.z));
      float fold=sin(124.*fabricPos.y+sin(fabricPos.x*46.)+fabricPos.z*32.);
      diffuseColor.rgb*=1.+(fiber*.1+fold*.053)*(cotton+denim);`)
    .replace('#include <opaque_fragment>',`float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=rim*vec3(.096,.074,.053)+diffuseColor.rgb*.065;
      #include <opaque_fragment>`)
  }
  const hat=actor.hat,braid=group(hat);
  for(let j=0;j<27;j++){
    let y=.079+j*.0041,r=.209-(y-.079)*.44-.048*max(0,(y-.147)/.043);
    piece(braid,new T.TorusGeometry(r,.00145,4,56),j%2?0x9f6119:0xffcb6b,0,y,0,1,.96,1,[PI/2,0,0])
  }
  for(let j=0;j<86;j++){
    let a=tau*j/86;
    tube(braid,0xb88232,[.207*sin(a),.019,.2*cos(a)],[.374*sin(a+.047),.015,.359*cos(a+.047)],.0014)
  }
  weld([braid])
}
function windFX(){
  const streaks=new T.Group();scene.add(streaks);
  const mat=new T.MeshBasicMaterial({color:0xfffbe0,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending});
  const shots=new T.Group();scene.add(shots);
  const ringGeometry=new T.TorusGeometry(1,.024,6,56,4.85);
  for(let i=0;i<14;i++){
    const ray=new T.Mesh(cone,mat);ray.rotation.x=PI/2;streaks.add(ray);
    const flash=new T.Mesh(cone,mat);flash.rotation.x=PI/2;shots.add(flash)
  }
  for(let i=0;i<3;i++)shots.add(new T.Mesh(ringGeometry,mat));
  let show=0;
  function punch(from,to,stretch){
    const axis=to.clone().sub(from),d=axis.length();
    shots.position.copy(from);shots.quaternion.setFromUnitVectors(new V(0,0,1),axis.normalize());
    shots.children.forEach((m,i)=>{
      let a=i*2.4+elapsed*.9,r=.16+.1*cos(i*5.85);
      if(i<14){
        m.position.set(r*cos(a),r*sin(a),d*stretch*(.64+.22*sin(13*i)));
        m.scale.set(.013,stretch*(1.3+.74*cos(i)),.013)
      }else{
        let u=(stretch+(i-14)*.33)%1;
        m.rotation.z=i+elapsed*7;m.position.z=d*stretch*(.37+.53*u);
        m.scale.setScalar(.12+.28*(1-u))
      }
    });
    show=stretch>.28?.056:0
  }
  function update(dt){
    show-=dt;shots.visible=show>0;
    let fast=clamp((velocity.length()-7.2)/11,0,1);
    streaks.visible=fast>.015&&!overview&&!battle.active;
    if(!streaks.visible)return;
    streaks.position.copy(p);streaks.position.y+=.95;
    streaks.quaternion.setFromUnitVectors(new V(0,0,1),velocity.clone().normalize());
    streaks.children.forEach((ray,i)=>{
      let a=i*2.4,l=(i*.457+elapsed*1.36)%1,r=1.03+.58*cos(i);
      ray.position.set(r*sin(a),r*cos(a),1.65-l*4);
      ray.scale.set(.009*fast,fast*sin(l*PI)*2.9,.009*fast)
    })
  }
  return {update,punch}
}
