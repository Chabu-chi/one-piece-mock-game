const combos=[
  {name:'Snap Jab',duration:.36,damage:31,hand:0},
  {name:'Cross',duration:.425,damage:43,hand:1},
  {name:'Rising Hammer',duration:.66,damage:72,hand:0,heavy:true},
  {name:'Barrage',duration:1.07,damage:19,hits:5}
];
function ramp(t,a,b){
  const x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)
}
function contactPoint(a){
  if(a.guard)return a.root.position.clone().add(new V(0,2.19,0));
  const q=a.body.localToWorld(new V(0,1.19,-.46));
  const toPlayer=p.clone().sub(q);toPlayer.y=0;
  const extent=min(a.radius*.8,toPlayer.length()*.42);
  q.addScaledVector(toPlayer.normalize(),extent);
  if(a.type!==5&&a.type!==6){
    const cheek=a.head.localToWorld(new V(0,0,-.32));
    if(cheek.distanceTo(p)<q.distanceTo(p)&&cheek.distanceTo(p)>1.15){
      cheek.addScaledVector(toPlayer,.24*a.info.size);return cheek
    }
  }
  return q
}
function fightStance(foe,weight){
  const delta=atan2(p.x-foe.root.position.x,p.z-foe.root.position.z)-hero.root.rotation.y;
  hero.root.rotation.y+=atan2(sin(delta),cos(delta))*weight;
  let kneeBend=.33*max(0,1-velocity.length()/4);
  hero.legs.forEach((leg,i)=>{
    const side=i?1:-1;
    leg.rotation.x+=weight*kneeBend*(.58+side*.81);
    hero.knees[i].rotation.x-=weight*kneeBend*1.16;
    hero.ankles[i].rotation.x+=weight*kneeBend*(.54-side*.81);
    leg.rotation.z+=side*kneeBend*.28*weight;
    leg.position.y-=weight*kneeBend*.14;
    hero.arms[i].rotation.set(.76+.18*side+.064*sin(elapsed*4+side),0,side*.22);
    hero.lower[i].elbow.rotation.x=1.41-side*.09
  });
  hero.body.position.y-=kneeBend*.14;
  hero.body.rotation.y+=.22;hero.head.rotation.y-=.22
}
function punchPose(b,u,index,point){
  const flurry=b.move.hits,heavy=b.move.heavy||flurry&&index===flurry-1;
  const hand=flurry?index%2:b.move.hand,side=hand?1:-1;
  const load=sin(PI*clamp(u/.48,0,1)),drive=ramp(u,.225,.49)*(1-ramp(u,.55,1));
  const extend=ramp(u,.24,.485)*(1-ramp(u,.53,.925));
  const coil=side*(load*.66-drive*.79)*(flurry?.79:1),lean=(heavy?.42:.26)*drive-.17*load;
  const sink=(heavy?.17:.065)*load;
  hero.body.rotation.set(lean,coil,side*(.1*load-.16*drive),'YXZ');
  const pivot=new V(0,.89,0).applyQuaternion(hero.body.quaternion);
  hero.body.position.set(-pivot.x,.89-pivot.y-sink,-pivot.z-.22*drive+.082*load);
  hero.head.rotation.set(-lean*.75,-coil*.83,side*drive*.065);
  hero.hat.rotation.x+=.26*load-.11*drive;
  hero.sash.rotation.x-=.56*drive;
  hero.legs.forEach((leg,i)=>{
    leg.position.y-=sink;
    leg.rotation.x+=sink*2.2+(i===hand?-.25:.29)*drive;
    hero.knees[i].rotation.x-=sink*4.3+(i===hand?.08:.43)*drive
  });
  hero.arms[1-hand].rotation.x=1.12-1.94*drive;
  hero.lower[1-hand].elbow.rotation.x=1.05+.54*drive;
  hero.arms[hand].rotation.x=.78-1.74*load;
  hero.lower[hand].elbow.rotation.x=1.29;
  if(u>.23&&u<.94){
    let aim=point.clone(),curve=sin(PI*extend);
    aim.x+=cos(hero.root.rotation.y)*side*curve*(heavy?.36:.66);
    aim.z-=sin(hero.root.rotation.y)*side*curve*(heavy?.36:.66);
    aim.y+=curve*(heavy?-1.22:.15)*(u<.5?1:-.52);
    power.reach(hand,aim,extend,1+extend*(heavy?3:1.53));
    gust.punch(hero.arms[hand].getWorldPosition(new V()),aim,extend)
  }
}

// A strike and its recovery use the same trajectory, with contact at t = 1.
function creaturePose(a,t){
  const load=sin(PI*clamp(t/.69,0,1)),drive=ramp(t,.53,.995)*(1-ramp(t,1,1.55));
  const ease=1-ramp(t,1.05,1.55);
  if(a.guard){
    a.body.rotation.set(-.22*load+.29*drive,-.63*load+.55*drive,0);
    a.arms[0].rotation.x=2.84*load+.77*drive;
    a.arms[1].rotation.x=-.82*drive;
    return
  }
  const small=a.type<2,tail=a.type===2,charge=a.type===3||a.type===7,stomp=a.type===5,wing=a.type===6;
  const leap=sin(PI*clamp((t-.32)/.72,0,1));
  a.body.position.y+=-.137*load+(small?.61:wing?.96:0)*leap;
  a.body.rotation.x=-.19*load+.31*drive;
  a.head.rotation.x=.17*load-.41*drive;
  a.head.rotation.y=0;
  a.jaw.rotation.x=a.quad?-.04:-.11-.78*ramp(t,.22,.71)*(1-ramp(t,.87,1.025));
  a.tail.rotation.y=-.36*load+.31*drive;
  if(charge){
    a.head.rotation.x=-.52*load+.17*drive;
    a.body.rotation.x=.1*load+.16*drive;
    a.body.position.y-=.12*drive
  }
  if(tail){
    a.root.rotation.y=a.angle+tau*ramp(t,.45,1.51);
    a.tail.rotation.y=.65*load-.47*drive
  }
  if(stomp){
    a.body.rotation.x=-.53*load+.16*drive;
    a.body.position.y+=.33*load-.12*drive
  }
  if(wing)a.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.98*load-.72*drive));
  a.legs.forEach((l,i)=>{
    const side=i===0||i===3?1:-1;
    l.rotation.x=side*(.24*load-.52*drive)+.36*leap+(stomp&&i%2?.67*load:0);
    a.shins[i].rotation.x=-.46*load-.31*leap
  });
  if(t>1)a.jaw.rotation.x-=.15*sin((t-1)*6)*ease
}
function impactPool(){
  let cursor=0;
  const ray=new T.ConeGeometry(1,1,5),arc=new T.TorusGeometry(1,.028,6,50,PI*1.69);
  const pool=Array.from({length:6},()=>{
    const root=group(scene),text=document.createElement('span');
    text.className='hitText';ui('hud').append(text);text.hidden=true;root.visible=false;
    const mats=[0xfff7ce,0xff8e13,0xfffbeb].map(color=>new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide}));
    for(let i=0;i<23;i++){
      const m=new T.Mesh(i<21?ray:arc,mats[i%3]);m.renderOrder=12;root.add(m)
    }
    return {root,text,mats,time:1}
  });
  function spawn(point,loss,heavy){
    const f=pool[cursor++%pool.length];
    f.time=0;f.heavy=heavy;f.root.position.copy(point);
    const front=camera.position.clone().sub(point);
    f.root.position.addScaledVector(front.normalize(),.35);f.root.visible=true;
    f.text.textContent=String(loss);f.text.classList.toggle('critical',heavy);f.text.hidden=false;
    f.side=cursor%2?1:-1
  }
  function tick(dt){
    camera.updateMatrixWorld();
    for(let f of pool){
      if(f.time>=.64)continue;
      f.time+=dt;
      let t=clamp(f.time/(f.heavy?.375:.262),0,1);
      f.root.quaternion.copy(camera.quaternion);f.root.visible=t<1;
      f.mats.forEach(m=>m.opacity=1-t*t);
      let radius=(f.heavy?1.32:.843)*(1-(1-t)**3);
      f.root.children.forEach((m,i)=>{
        let a=i*2.4+f.side*.6;
        if(i<21){
          const r=radius*(.61+.44*sin(i*3.1));
          m.position.set(-sin(a)*r,cos(a)*r,.39+.31*sin(2*i));
          m.rotation.z=a;m.scale.set(.07*(1-t),(.37+.37*(i%3))*sin(PI*sqrt(t)),.046)
        }else{
          m.position.z=.38;m.rotation.z=a+t*4;
          m.scale.setScalar(radius*(i===21?.58:1))
        }
      });
      let screen=f.root.position.clone().project(camera);
      f.text.hidden=f.time>=.64||screen.z>1;
      f.text.style.left=((screen.x+1)*innerWidth*.5+f.side*74*f.time)+'px';
      f.text.style.top=((1-screen.y)*innerHeight*.5-90*sqrt(f.time))+'px';
      f.text.style.opacity=1-ramp(f.time,.33,.64)
    }
  }
  return {tick,spawn}
}
