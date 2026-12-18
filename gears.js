// Attack clips share a normalized contact time with the combat hit test.
const gearMoves={
  giant:{name:'Gear 3 • Giant Pistol',hand:1,damage:168,duration:1.52,heavy:true,giant:true},
  dive:{name:'Sky Hammer',hand:1,damage:74,duration:.58,heavy:true,aerial:true},
  sling:{name:'Slingshot Smash',hand:0,damage:105,duration:1.16,heavy:true,sling:true}
};
function gearEffects(){
  const fog=document.createElement('canvas');fog.width=fog.height=128;
  let ctx=fog.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  for(let [r,v] of [[0,.95],[.35,.62],[.71,.13],[1,0]])gradient.addColorStop(r,'rgba(255,255,255,'+v+')');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const map=new T.CanvasTexture(fog);
  let pool=Array.from({length:78},()=>{
    const node=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,transparent:true}));
    node.visible=false;scene.add(node);
    return {node,v:new V(),age:1,life:0}
  });
  let cursor=0,emit=0,shock=0,scale=1;
  const ring=new T.Mesh(new T.RingGeometry(.93,1,72),new T.MeshBasicMaterial({color:0xffedbe,side:T.DoubleSide,transparent:true,depthWrite:false}));
  ring.rotation.x=-PI/2;ring.visible=false;scene.add(ring);
  let chips=Array.from({length:29},(_,i)=>{
    let node=new T.Mesh(rock,new T.MeshLambertMaterial({color:[0x876445,0x604932,0xb59766][i%3]}));
    node.visible=false;scene.add(node);return {node,v:new V()}
  });
  function puff(start,v,life,size,color,opacity){
    let particle=pool[cursor++%pool.length];
    particle.node.position.copy(start);particle.node.material.color.setHex(color);
    particle.v.copy(v);Object.assign(particle,{age:0,life,size,opacity})
  }
  function blast(q,large){
    scale=large?1.65:1;
    let floor=height(q.x,q.z);
    shock=.61;ring.position.set(q.x,floor+.115,q.z);
    for(let i=0;i<chips.length;i++){
      let a=i*2.3999,s=(2+i%5)*scale,dir=new V(cos(a),0,sin(a));
      const {node,v}=chips[i];
      node.position.copy(ring.position).addScaledVector(dir,.42);
      v.copy(dir).multiplyScalar(s);v.y=2.7+(i%6)*.96;
      puff(node.position,dir.multiplyScalar(s*1.82).setY(1.1+i%3),.72,.76*scale,0xffce92,.68)
    }
  }
  const heat=new T.PointLight(0xff4354,0,2.7);scene.add(heat);
  const skin=hero.head.children.find(o=>o.isMesh).material;
  const wind=new T.Group();scene.add(wind);
  const windMat=new T.MeshBasicMaterial({color:0xfff5d9,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  for(let i=0;i<5;i++)wind.add(new T.Mesh(new T.TorusGeometry(1,.018,6,50,4.24),windMat));
  function pressure(origin,target,t,size){
    const axis=target.clone().sub(origin);
    wind.visible=true;wind.position.copy(origin);
    wind.quaternion.setFromUnitVectors(new V(0,0,1),axis.clone().normalize());
    windMat.opacity=.82*sin(PI*t);
    wind.children.forEach((m,i)=>{
      const f=(i*.184+t*.82)%1;
      m.position.z=axis.length()*f*t;m.scale.setScalar(size*(.24+.84*f));m.rotation.z=t*6+i*2
    })
  }
  function tick(dt,jet,charging){
    if(jet){
      emit+=dt;
      while(emit>.016){
        emit-=.016;
        let a=cursor*2.4,h=.34+(cursor%9)*.133;
        let start=p.clone().add(new V(.27*cos(a),h,.24*sin(a)));
        let flow=new V(.97*cos(a),1.3+sin(a*2)*.46,.89*sin(a));
        puff(start,flow,.64,.48,0xffffff,.68);
      }
    }
    skin.emissive.setHex(0xff1632);skin.emissiveIntensity=jet?.14+.035*sin(elapsed*13):0;
    heat.position.copy(p).add(new V(0,1,.14));heat.intensity=jet?1.47+.43*sin(elapsed*16):0;
    for(let f of pool){
      if(f.age>=f.life)continue;
      f.age+=dt;let u=min(1,f.age/f.life),m=f.node;
      m.visible=u<1;m.position.addScaledVector(f.v,dt);f.v.multiplyScalar(exp(-dt*1.34));
      f.v.y+=dt*.98;m.material.opacity=f.opacity*sin(PI*sqrt(u));m.material.rotation+=dt*.88;
      m.scale.set(f.size*(.49+u),f.size*(.86+u),1)
    }
    if(shock>0){
      shock=max(0,shock-dt);let t=1-shock/.61;
      ring.visible=shock>0;ring.scale.setScalar((1-(1-t)**3)*3.35*scale);ring.material.opacity=.76*(1-t)**2;
      chips.forEach(({node,v},i)=>{
        node.position.addScaledVector(v,dt);v.y-=26*dt;
        node.rotation.set(i+t*8,t*12,i);
        node.scale.setScalar((.042+i%6*.014)*scale*(1-t*t));
        node.visible=shock>0&&node.position.y>ring.position.y-.1
      })
    }
    if(charging>0){
      const pump=sin(PI*charging/.46);
      hero.body.position.y-=pump*.26;
      hero.body.rotation.x+=pump*.28;hero.body.position.z-=pump*.33;
      hero.legs.forEach((l,i)=>{l.position.y-=pump*.24;l.rotation.x+=pump*.75;hero.knees[i].rotation.x-=pump*1.55});
      hero.arms[1].rotation.x=.35;hero.lower[1].elbow.rotation.x=.024;
      hero.arms[0].rotation.x=-.94*pump
    }
  }
  return {tick,blast,pressure,clear(){wind.visible=false}}
}
function specialPose(b,u,hit,fx){
  const giant=b.move.giant,sling=b.move.sling;
  const face=atan2(p.x-hit.x,p.z-hit.z),side=sling?-1:1;
  hero.root.rotation.y=face;
  const windup=ramp(u,0,.27)*(1-ramp(u,.27,.48)),thrust=ramp(u,.27,.48)*(1-ramp(u,.57,.95));
  let stretch=ramp(u,giant?.317:.265,.487)*(1-ramp(u,.536,giant?.865:.834));
  const r=new V(cos(face),0,-sin(face)),forward=new V(-sin(face),0,-cos(face));
  let pivot=clamp(.78*windup-.89*thrust,-1,1)*side;
  hero.body.rotation.set(-.24*windup+.39*thrust,pivot,side*(.16*windup-.245*thrust),'YXZ');
  const hip=new V(0,.89,0).applyQuaternion(hero.body.quaternion);
  hero.body.position.set(-hip.x,.89-hip.y-(giant?.17*windup:0),-hip.z-.18*thrust);
  hero.head.rotation.set(.18*windup-.29*thrust,-.82*pivot,.099*side*thrust);
  hero.sash.rotation.x=-.6-1.03*thrust;hero.hat.rotation.x=1.21+.34*windup-.16*thrust;
  hero.legs.forEach((leg,i)=>{
    let back=i===b.move.hand;
    if(giant&&!travel.airborne){
      leg.rotation.x+=(back?-.29:.35)*thrust+windup*.48;
      leg.position.y-=windup*.17;hero.knees[i].rotation.x-=.95*windup;
      leg.rotation.z+=(i?1:-1)*.165*sin(PI*u)
    }else{
      leg.rotation.x=back?-.81+.35*windup:.98-.57*thrust;
      hero.knees[i].rotation.x=back?-.77:-1.38;
      leg.rotation.z=(i?1:-1)*.24
    }
  });
  hero.arms[1-b.move.hand].rotation.x=1.35-2.18*thrust;
  hero.lower[1-b.move.hand].elbow.rotation.x=.72;
  const socket=hero.arms[b.move.hand].getWorldPosition(new V());
  if(giant){
    const inflate=ramp(u,.06,.3)*(1-ramp(u,.64,.96));
    const fist=socket.clone().addScaledVector(r,.32+1.26*inflate).addScaledVector(forward,.52-1.47*inflate);
    fist.y+=.08+1.04*inflate;
    let aim=fist.lerp(hit,stretch);
    aim.y+=.81*sin(PI*stretch);
    const axis=aim.clone().sub(socket).normalize();
    const radius=1+12.5*inflate;
    aim.addScaledVector(axis,-min(radius*.081,socket.distanceTo(aim)*.42));
    power.reach(1,aim,1,radius,1+inflate*6);
    if(stretch>0)fx.pressure(socket,hit,stretch,1.08)
  }else{
    if(sling&&u<.52){
      let latch=hit.clone().addScaledVector(r,.17);
      power.reach(1,latch,ramp(u,0,.117)*(1-ramp(u,.36,.52)),1.43)
    }
    hero.arms[b.move.hand].rotation.x=-1.36*windup;
    hero.lower[b.move.hand].elbow.rotation.x=1.35;
    if(u>.25&&u<.85){
      const aim=hit.clone().addScaledVector(r,side*.46*sin(PI*stretch));
      aim.y+=1.28*sin(PI*stretch);
      power.reach(b.move.hand,aim,stretch,1.3+stretch*3.2);
      fx.pressure(socket,hit,stretch,.66)
    }
  }
}
function giantGlove(){
  const g=group(scene),skin=0xffac77,light=0xffbb8d,shade=0xe18b62;
  const ballAt=(c,...v)=>piece(g,ball,c,...v);
  // Wrist points down local -Y. The four curled fingers wrap around the palm.
  ballAt(skin,0,-.033,0,.051,.057,.054);
  ballAt(skin,0,-.066,0,.05,.04,.061);
  for(let j=0;j<4;j++){
    let z=(j-1.5)*.031,l=.098-.006*abs(j-1.3);
    ballAt(skin,.022,-l+.011,z,.029,.033,.0185,[0,0,-.25]);
    ballAt(light,.005,-l-.008,z,.028,.021,.0175);
    ballAt(skin,-.022,-l+.004,z,.024,.023,.016);
    ballAt(shade,-.038,-l+.017,z,.005,.009,.011);
    tube(g,0xffbb89,[.045,-l+.016,z*.96],[.032,-.017,z*.51],.0037);
    if(j<3)tube(g,shade,[-.031,-l-.009,z+.015],[.023,-l-.022,z+.015],.0013)
  }
  ballAt(skin,-.025,-.036,-.036,.032,.04,.028,[0,0,-.22]);
  ballAt(light,-.047,-.055,-.018,.019,.019,.041,[.24,0,0]);
  ballAt(0xffcca0,-.063,-.059,.004,.004,.011,.014,[.24,0,0]);
  weld([g]);g.visible=false;return g
}
