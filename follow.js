// The trees are immovable compound bodies. The upright player capsule slides on impact.
function trunk(x,y,z,r,h){
  const body={x,z,r,base:y,top:y+h,invMass:0,friction:.18,roots:[]};
  solid.push(body);return body
}
function treeContact(o,next){
  if(next.y+1.8<o.base-1||next.y>o.top||abs(next.x-o.x)>o.r*3+.45||abs(next.z-o.z)>o.r*3+.45)return;
  const y=max(0,next.y-o.base);
  function project(x,z,r){
    let a=next.x-x,b=next.z-z,d=hypot(a,b),limit=.296+r;
    if(d>=limit)return;
    if(d<1e-6){a=1;b=0;d=1}
    a/=d;b/=d;
    next.x=x+a*limit;next.z=z+b*limit;
    let vn=velocity.x*a+velocity.z*b;
    if(vn<0){
      const impulse=-vn/(1+o.invMass),vt=velocity.z*a-velocity.x*b,
        tangent=clamp(vt,-o.friction*impulse,o.friction*impulse);
      velocity.x+=a*impulse+b*tangent;velocity.z+=b*impulse-a*tangent
    }
  }
  project(o.x,o.z,o.r*(1-.28*y/(o.top-o.base)));
  for(let [dx,dz] of o.roots){
    let end=clamp(1-(y+.16)/(2.6*o.r+.38),0,1);
    if(end<=0)continue;
    let t=clamp(((next.x-o.x)*dx+(next.z-o.z)*dz)/(dx*dx+dz*dz),0,end);
    project(o.x+dx*t,o.z+dz*t,o.r*(.424-.118*t))
  }
}
function chaseCamera(){
  let prevX=0,prevZ=0,heading=yaw,look=yaw,tilt=pitch,mouseTime=-10,held=false,mouseMode=false,active=false,reach=zoom;
  const origin=p.clone().add(new V(0,1.23,0));
  const wrap=a=>atan2(sin(a),cos(a));
  const locked=()=>document.pointerLockElement===canvas;
  function clear(){
    mouseTime=-10;heading=look=yaw;tilt=pitch;active=false;arc=0;held=mouseMode=false;origin.copy(p);origin.y+=1.23;
    if(locked())document.exitPointerLock()
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||battle.active||overview)return;
    held=true;mouseMode=true;
    if(e.pointerType==='mouse'&&canvas.requestPointerLock){
      const task=canvas.requestPointerLock();task?.catch(()=>{})
    }else canvas.setPointerCapture(e.pointerId)
  };
  addEventListener('pointerup',()=>held=false);
  addEventListener('blur',()=>{held=mouseMode=false});
  addEventListener('keydown',e=>{if(e.code==='Escape')held=mouseMode=false});
  document.addEventListener('pointerlockchange',()=>{held=false;mouseMode=locked();mouseTime=elapsed});
  const rotate=(x,y)=>{
    if(battle.active||overview||!Number.isFinite(x+y))return;
    look-=clamp(x,-220,220)*.0038;
    tilt=clamp(tilt+y*.00345,-.45,1.14);
    mouseTime=elapsed
  };
  document.addEventListener('mousemove',e=>{if(mouseMode||locked()||held)rotate(e.movementX,e.movementY)});
  canvas.onpointermove=e=>{if(e.pointerType!=='mouse'&&held)rotate(e.movementX,e.movementY)};
  canvas.onwheel=e=>{if(!battle.active)zoom=clamp(zoom+e.deltaY*.006,2.15,10)};
  let combatMix=0,focusLift=0,arc=0,arcYaw=0,sideView=1;
  function direction(dt,x,z){
    const foe=battle.tracking;
    combatMix+=((foe?1:0)-combatMix)*(1-exp(-dt*7));
    if(foe){
      const q=foe.root.position;
      look=atan2(p.x-q.x,p.z-q.z);
      yaw+=wrap(look-yaw)*(1-exp(-dt*10));
      heading=yaw;active=false;
      const h=(foe.guard?2.27:foe.info.size*1.28)+q.y-p.y;
      focusLift+=(clamp((h-1.22)*.42,-.25,1.32)-focusLift)*(1-exp(-dt*6));
      pitch+=(.19-pitch)*(1-exp(-dt*6));
      return new V(x*cos(yaw)+z*sin(yaw),0,z*cos(yaw)-x*sin(yaw)).normalize()
    }
    let moving=!!(x||z),manual=held||elapsed-mouseTime<.95;
    if(!active||manual||(z<0&&prevZ>=0&&prevX!==0&&abs(wrap(yaw-heading))>.6))heading=yaw;
    prevX=x;prevZ=z;
    active=moving;
    if(!manual&&velocity.lengthSq()>.5&&(moving||travel.airborne)){
      let delta=wrap(atan2(-velocity.x,-velocity.z)-look);
      look+=delta*(1-exp(-dt*(travel.attached?3.6:2.55)))
    }
    yaw+=wrap(look-yaw)*(1-exp(-dt*(manual?31:13)));
    pitch+=(tilt-pitch)*(1-exp(-dt*27));
    if(manual)heading=yaw;
    return new V(x*cos(heading)+z*sin(heading),0,z*cos(heading)-x*sin(heading)).normalize()
  }
  function follow(dt,fast,air,hang){
    const subject=battle.cinematic;
    arc+=((subject?1:0)-arc)*(1-exp(-dt*(subject?8:4.7)));
    if(subject){
      const q=subject.root.position,angle=atan2(p.x-q.x,p.z-q.z);
      sideView=battle.wideHand?-1:1;
      arcYaw=angle+sideView*clamp(1.08-p.distanceTo(q)*.04,.57,.97)
    }
    const orbit=yaw+wrap(arcYaw-yaw)*arc,s=sin(orbit),c=cos(orbit);
    let target=p.clone().addScaledVector(velocity,.064);target.y+=1.225+hang*.29+combatMix*focusLift;
    if(target.distanceToSquared(origin)>100)origin.copy(target);
    origin.x+=(target.x-origin.x)*(1-exp(-dt*15));origin.z+=(target.z-origin.z)*(1-exp(-dt*15));
    origin.y+=(target.y-origin.y)*(1-exp(-dt*(air>.25?10:7)));
    let angle=pitch+air*max(0,.135-pitch),wanted=zoom+fast*.81+hang*1.25+combatMix*(.6+max(0,focusLift)*1.48);
    wanted+=arc*1.46;
    let axis=new V(s*cos(angle),sin(angle),c*cos(angle));
    let offset=(.62+combatMix*.63)*min(1,camera.aspect*.78)*(1-.65*hang);
    let focus=origin.clone().add(new V(c*offset,0,-s*offset));
    for(let o of solid){
      let dx=o.x-focus.x,dz=o.z-focus.z,d=dx*s+dz*c,w=abs(dx*c-dz*s),r=o.r+.22;
      if(o.r<=0||d<=0||d>wanted+r||w>=r||o.top<focus.y+d*Math.tan(angle))continue;
      wanted=min(wanted,max(.78,(d-sqrt(r*r-w*w))/cos(angle)))
    }
    reach=min(wanted,reach+(wanted-reach)*(1-exp(-dt*7)));
    camera.position.copy(focus).addScaledVector(axis,reach);
    camera.position.y=max(camera.position.y,height(camera.position.x,camera.position.z)+.31);
    const lead=.84*combatMix-arc*(sideView===1?1.88:.12);
    focus.x-=c*lead;focus.z+=s*lead;
    focus.y+=.47*combatMix;
    camera.lookAt(focus)
  }
  return {direction,follow,clear}
}
