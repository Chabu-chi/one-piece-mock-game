const ui=id=>document.getElementById(id);
function inTown(x,z){return Math.hypot(x+58,z-58)<33}
function encounter(){
  const guards=[guard(-58.1,56,false),guard(-53.9,57.4,true)],actions=[...ui('actions').children];
  let world,locked=null,attack=null,paused=false,down=0,hp=240,tp=40,guarding=false;
  let cooldown=0,dash=0,rollTime=0,grace=0,quiet=0,shake=0,notice=0,view=0;
  const rollDir=new V();
  const damage=new T.Mesh(new T.RingGeometry(.88,1,18),new T.MeshBasicMaterial({color:0xffdd77,transparent:true,side:T.DoubleSide}));
  scene.add(damage);damage.visible=false;
  const sparks=Array.from({length:22},(_,i)=>{
    let m=new T.Mesh(cone,new T.MeshBasicMaterial({color:i%2?0xffcf2e:0xfffdec}));
    damage.add(m);m.rotation.z=i*2.4;m.position.set(-sin(i*2.4),cos(i*2.4),0).multiplyScalar(1.15);m.scale.set(.052,.4+.05*(i%6),.04);return m
  });
  let burst=0;
  function hit(v,n){
    damage.position.copy(v);damage.position.y+=n;burst=.29;shake=.13
  }
  function message(s,time=1.4){
    ui('log').textContent=s;notice=time
  }
  function reachable(a){
    const q=a.root.position;
    return !a.cooldown&&p.distanceTo(q)<13+a.radius&&world.clear(p,q)
  }
  function options(){
    return world.enemies.filter(reachable).map(a=>{
      let v=a.root.position.clone().sub(p),d=v.length();
      let facing=-(v.x*sin(yaw)+v.z*cos(yaw))/max(.1,d);
      return {a,rank:d-6*facing-(a.target===hero?2:0)}
    }).sort((a,b)=>a.rank-b.rank).map(x=>x.a)
  }
  function focus(){
    if(locked&&!reachable(locked))locked=null;
    return locked||options()[0]
  }
  function cancel(){
    if(attack)power.relax();
    attack=null;dash=0;guarding=false
  }
  function arrive(forest){
    cancel();travel.reset();overview=false;resetView();
    p.set(...(forest?[56,3,56]:[-58,3.02,66]));
    yaw=0;pitch=forest?.115:.04;velocity.set(0,0,0);keys={};chase.clear();locked=null;grace=1.5;
    hero.root.rotation.y=0;mapMode(false)
  }
  function takeHit(a){
    if(grace>0||down>0||dash>0||travel.perched)return;
    const loss=guarding?Math.ceil(a.info.atk*.19):a.info.atk;
    hp=max(0,hp-loss);quiet=0;grace=.59;
    if(guarding)tp=min(100,tp+10);
    hit(p,1.13);message((guarding?'Blocked • ':'')+a.info.name+'  −'+loss+' HP',.85);
    if(!hp){
      ui('flash').style.opacity=0;cancel();down=2.6;chase.clear();keys={};ui('banner').textContent='KNOCKED OUT';
      message('Recovering at Sunset Harbor…',2.6)
    }
  }
  function strike(barrage){
    if(overview||paused||down||attack||cooldown>0||dash||travel.attached)return;
    let foe=focus();
    if(!foe){message('No enemy in reach',.74);return}
    if(barrage&&tp<40){message('Barrage needs 40 TP');return}
    if(barrage)tp-=40;
    attack={foe,t:0,hits:0,count:barrage?4:1,length:barrage?.91:.395};
    cooldown=attack.length+(barrage?.69:.125);quiet=0
  }
  function evade(){
    if(overview||paused||down||rollTime>0||travel.airborne)return;
    cancel();dash=.236;rollTime=1.33;
    let x=(keys.KeyD||0)-(keys.KeyA||0),z=(keys.KeyS||0)-(keys.KeyW||0);
    if(!x&&!z)z=1;
    rollDir.set(x*cos(yaw)+z*sin(yaw),0,z*cos(yaw)-x*sin(yaw)).normalize().multiplyScalar(16)
  }
  function pause(){
    if(down||overview)return;
    paused=true;keys={};chase.clear();ui('banner').textContent='PAUSED';ui('banner').hidden=false;
    ui('log').textContent='Press P to resume';ui('log').hidden=false
  }
  function mapMode(open){
    for(let name of ['actions','help','stats'])ui(name).hidden=open;
    ui('target').hidden=true;ui('log').hidden=true
  }
  addEventListener('keydown',e=>{
    if(e.code==='Tab')e.preventDefault();
    if(e.repeat)return;
    if(e.code==='KeyP'){
      if(paused){paused=false;keys={};notice=0;ui('banner').hidden=true}else pause();
      return
    }
    if(paused||down)return;
    if(e.code==='KeyH'||e.code==='KeyB'){arrive(e.code==='KeyB');return}
    if(overview)return;
    if(e.code==='Tab'){
      const list=options(),i=list.indexOf(focus());
      locked=list.length?list[(i+1)%list.length]:null
    }
    if(e.code==='KeyE'||e.code==='Digit1')strike(false);
    if(e.code==='Digit2'||e.code==='KeyQ')strike(true);
    if(e.code==='Digit4'||e.code==='KeyX')evade()
  });
  const bind=(i,fn)=>actions[i].onpointerdown=e=>{e.preventDefault();fn()};
  bind(0,()=>strike(false));bind(1,()=>strike(true));bind(2,()=>{keys.Digit3=1});bind(3,evade);
  addEventListener('pointerup',()=>{keys.MouseGuard=0;keys.MousePunch=0;if(!physicalGuard)keys.Digit3=0});
  let physicalGuard=false;
  addEventListener('keydown',e=>{if(e.code==='Digit3')physicalGuard=true});
  addEventListener('keyup',e=>{if(e.code==='Digit3')physicalGuard=false});
  renderer.domElement.oncontextmenu=e=>e.preventDefault();
  renderer.domElement.addEventListener('pointerdown',e=>{
    if(paused||down||overview||e.pointerType!=='mouse')return;
    if(e.button===0){keys.MousePunch=1;strike(false)}
    if(e.button===2)keys.MouseGuard=1
  });
  function steer(dt,wish){
    if(dash>0)wish.copy(rollDir);
    else if(guarding)wish.multiplyScalar(.37)
  }
  function swing(dt){
    const b=attack;
    if(!b)return;
    if(b.foe.cooldown||travel.attached){cancel();return}
    b.t+=dt;
    let a=b.foe,q=a.root.position,progress=clamp(b.t/b.length,0,1)*b.count;
    let index=min(b.count-1,Math.floor(progress)),u=progress-index,hand=1-index%2;
    power.relax();
    const angle=atan2(p.x-q.x,p.z-q.z);
    hero.root.rotation.y=angle;
    let stretch=sin(PI*clamp((u-.12)/.76,0,1))**1.8;
    hero.body.rotation.y=(hand?1:-1)*(.46*stretch-.19);
    hero.head.rotation.y=-hero.body.rotation.y;
    let point=q.clone();point.y+=a.guard?2.19:a.info.size*1.16;
    if(u>.1&&u<.91){
      power.reach(hand,point,stretch,1+stretch*1.75);
      gust.punch(hero.arms[hand].getWorldPosition(new V()),point,stretch)
    }
    while(b.hits<b.count&&progress>=b.hits+.48){
      b.hits++;
      if(!reachable(a))break;
      let loss=min(Math.ceil(a.hp),b.count===1?43:24);
      world.hit(a,loss);hit(q,point.y-q.y);
      if(b.count===1)tp=min(100,tp+20);
      message(a.info.name+(a.hp?'  −'+loss:' defeated'),a.hp?.46:2);
      if(!a.hp){locked=null;break}
    }
    if(progress>=b.count||!a.hp){power.relax();attack=null}
  }
  function hud(){
    ui('hp').style.width=hp/2.4+'%';ui('hv').textContent=Math.ceil(hp);
    ui('tp').style.width=tp+'%';ui('tv').textContent=tp;
    ui('banner').hidden=!down;
    let threat=world.enemies.find(a=>a.wind&&a.victim===hero);
    if(threat&&!down)message('Dodge!  '+threat.info.move,.14);
    ui('log').hidden=notice<=0;ui('log').classList.toggle('danger',!!threat);
    const a=attack?.foe||focus();
    ui('target').hidden=!a||!!down;
    if(a){
      const mark=a.root.position.clone();mark.y+=a.guard?4.4:a.info.size*(a.type===5?2.7:2.22);
      camera.updateMatrixWorld();mark.project(camera);
      const rear=mark.z>1;
      ui('target').textContent=(rear?'Behind • ':'')+a.info.name+'  '+Math.ceil(max(0,a.hp))+' / '+a.info.hp;
      ui('target').style.left=clamp((1+mark.x)*50,16,84)+'%';
      ui('target').style.top=(rear?68:clamp((1-mark.y)*50,21,69))+'%';
    }
    actions[0].disabled=cooldown>.02;actions[1].disabled=tp<40||cooldown>.02;
    actions[2].classList.toggle('blocking',guarding);
    actions[3].disabled=rollTime>0;
    actions[3].querySelector('small').textContent=rollTime>0?rollTime.toFixed(1)+' s':'X · Ready'
  }
  function tick(dt){
    if(paused)return;
    if(down){
      down=max(0,down-dt);hero.body.rotation.z=1.18;
      if(!down){hp=240;tp=40;arrive(false);message('Recovered',1)}
      hud();return
    }
    notice=max(0,notice-dt);
    cooldown=max(0,cooldown-dt);rollTime=max(0,rollTime-dt);dash=max(0,dash-dt);
    grace=max(0,grace-dt);quiet+=dt;
    view+=((world.enemies.some(a=>a.target===hero&&a.info.size>1.75)?10:0)-view)*(1-exp(-dt*3));
    guarding=!!(keys.MouseGuard||keys.Digit3||keys.KeyC)&&!attack&&!dash&&!travel.attached;
    if(!guarding&&(keys.MousePunch||keys.Digit1||keys.KeyE))strike(false);
    if(guarding){
      hero.arms.forEach((arm,i)=>{arm.rotation.set(1.06,0,i?.17:-.17);hero.lower[i].elbow.rotation.x=1.83});
      hero.body.position.y-=.067
    }
    if(dash)hero.body.rotation.z=.24;
    let left=dt;
    while(left>0&&!down){const step=min(1/30,left);world.tick(step);left-=step}
    if(quiet>7&&hp>0)hp=min(240,hp+dt*12);
    swing(dt);burst-=dt;shake=max(0,shake-dt);
    damage.visible=burst>0;
    if(burst>0){damage.quaternion.copy(camera.quaternion);damage.scale.setScalar((.31-burst)*3.7);damage.material.opacity=burst*3}
    camera.position.x+=shake*.41*sin(elapsed*146);
    ui('flash').style.opacity=shake*1.6;hud()
  }
  return {populate(){world=ecology(guards,takeHit,hit)},tick,steer,cancel,pause,mapMode,foes:guards,
    get zoom(){return view},get active(){return paused||down>0},get dashing(){return dash>0}}
}
