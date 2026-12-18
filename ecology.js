// Shared movement and combat simulation for the animals and harbor patrol.
function ecology(guards,playerHit,impact){
  const herd=mobs.herd,pack=dinos.animals,actors=[...guards,...pack,...herd];
  const fixed=solid.filter(o=>!guards.some(f=>f.barrier===o));
  const grid=new Map(),bucket=(x,z)=>Math.floor(x/10)*1000+Math.floor(z/10);
  for(const o of fixed){
    const margin=o.r*(o.roots?2:1)+3;
    for(let x=Math.floor((o.x-margin)/10);x<=Math.floor((o.x+margin)/10);x++)
      for(let z=Math.floor((o.z-margin)/10);z<=Math.floor((o.z+margin)/10);z++){
        const k=x*1000+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o)
      }
  }
  const dist=(a,b)=>a.root.position.distanceTo(b.root.position);
  function clear(a,b){
    let dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);
    for(let i=.44;i<d-.32;i+=.5){
      let u=i/d,x=a.x+dx*u,z=a.z+dz*u,y=a.y+1+(b.y-a.y)*u;
      for(let o of grid.get(bucket(x,z))||[]){
        if(y<o.top&&hypot(x-o.x,z-o.z)<o.r*.93)return false
      }
    }
    return true
  }
  for(let [i,a] of actors.entries()){
    a.guard=i<2;a.domestic=!!a.kind;
    if(a.guard){
      a.info={name:'Toy Soldier '+(i+1),hp:115,atk:22,size:1.5,move:'Saber Slash'};
      a.home=a.root.position.clone();a.angle=a.goal=a.root.rotation.y;a.radius=.59
    }
    if(a.domestic){
      a.radius=a.pig?.67:.31;a.hp=a.pig?43:17;a.info={hp:a.hp,size:a.pig?.85:.39,name:a.kind}
    }
    a.predator=!a.guard&&!a.domestic&&!a.quad;
    a.speed=a.guard?3.8:a.domestic?(a.pig?4:3.1):[5.8,7.25,3.7,4.9,6.2,3.5,7.7,6.7][a.type];
    a.range=a.guard?2.8:1.43*a.info.size+.82;
    a.attackTime=a.guard?.7:a.info.size>1.8?.94:.57;
    Object.assign(a,{target:null,threat:null,anger:0,alert:0,phase:0,wait:1.3+i%4,pace:0,cooldown:0,rest:false,
      retry:.4,wind:0,recover:0,scan:(i%10)*.021,feeding:0,stamina:9,blocked:0});
    if(!a.domestic){
      a.warn=new T.Mesh(new T.RingGeometry(.9,1,48),new T.MeshBasicMaterial({color:0xff4218,transparent:true,opacity:.88,side:T.DoubleSide,depthWrite:false}));
      a.warn.rotation.x=-PI/2;a.warn.visible=false;scene.add(a.warn)
    }
  }
  function choose(a){
    const q=a.root.position,near=dist(a,hero),home=q.distanceTo(a.home);
    const aware=(b,r)=>{
      let pos=b.root.position,dx=pos.x-q.x,dz=pos.z-q.z,d=hypot(dx,dz);
      return d<r&&(d<5||-dx*sin(a.angle)-dz*cos(a.angle)>-.24*d||b===a.target||b===hero&&velocity.length()>4)&&clear(q,pos)
    };
    if(a.target?.cooldown>0)a.target=null;
    if(a.threat?.cooldown>0)a.threat=null;
    if(a.domestic){
      let predator=pack.filter(b=>!b.cooldown&&b.predator&&(b.target===a||dist(a,b)<6)).sort((b,c)=>dist(a,b)-dist(a,c))[0];
      a.threat=predator&&dist(a,predator)<13?predator:near<2.6?hero:null;
      return
    }
    if(a.anger>0&&near<30&&home<38&&(!a.predator||!inTown(p.x,p.z))){a.target=hero;a.threat=null;return}
    if(a.guard){
      a.target=home<18&&near<(a.target?15:6.8)&&clear(q,p)?hero:null;return
    }
    if(!a.predator){
      const hunter=pack.find(b=>!b.cooldown&&b.predator&&b.target===a&&dist(a,b)<12);
      a.target=hunter&&dist(a,hunter)<5?hunter:null;
      a.threat=a.target?null:hunter;return
    }
    if(home>35||a.stamina<=0){a.target=null;a.feeding=3;return}
    if(a.feeding>0){a.target=null;return}
    let best=null,score=Infinity;
    function consider(b,r,bias){
      let d=dist(a,b);
      if(d>=r||!aware(b,r))return;
      let rank=d*bias*(b===a.target?.64:1);
      if(rank<score){score=rank;best=b}
    }
    if(!inTown(p.x,p.z)&&!travel.perched&&abs(q.y-p.y)<5.2){
      let others=pack.filter(b=>b!==a&&b.target===hero).length;
      consider(hero,a.target===hero?25:a.type===0?5.5:16,others>=2?2.7:1)
    }
    for(let b of herd)if(!b.cooldown&&!inTown(b.root.position.x,b.root.position.z)&&(!b.pig||a.type!==0))consider(b,20,.86);
    for(let b of pack)if(b!==a&&!b.cooldown&&(b.quad||b.type===0)&&a.info.size>b.info.size*1.08)consider(b,15,1.05);
    if(best){a.target=best;a.alert=1.75}
    else if(a.alert<=0||!a.target||a.target===hero&&(inTown(p.x,p.z)||travel.perched))a.target=null
  }
  function reachable(a,x,z){
    let q=a.root.position,y=height(x,z);
    if(y<.08||abs(y-q.y)>.64||!a.guard&&!a.domestic&&(inTown(x,z)||inFossil(x,z)))return false;
    for(let o of grid.get(bucket(x,z))||[]){
      let r=o.r*(o.roots?1.82:1)+a.radius;
      if(hypot(x-o.x,z-o.z)<r&&hypot(x-o.x,z-o.z)<hypot(q.x-o.x,q.z-o.z))return false
    }
    for(let b of actors){
      if(a===b||b.cooldown>0)continue;
      const pos=b.root.position;
      if(abs(pos.x-x)>4||abs(pos.z-z)>4)continue;
      if(hypot(pos.x-x,pos.z-z)<a.radius+b.radius+.17&&hypot(pos.x-x,pos.z-z)<hypot(pos.x-q.x,pos.z-q.z))return false
    }
    return true
  }
  function walk(a,dt){
    const q=a.root.position,prey=a.target,threat=a.threat;
    let speed=0,d=q.distanceTo(a.home);
    if(a.wind||a.recover>0||a.feeding>0){a.pace=0;return}
    if(prey||threat){
      let goal=(prey||threat).root.position;
      a.goal=atan2(q.x-goal.x,q.z-goal.z)+(threat?PI:0);
      let angle=atan2(sin(a.goal-a.angle),cos(a.goal-a.angle));
      if(prey&&dist(a,prey)<a.range&&abs(angle)<.51&&a.retry<=0&&clear(q,goal)){
        a.wind=a.attackTime;a.aim=goal.clone();a.victim=prey;a.pace=0;
        if(prey!==hero){
          const lead=min(3.4,prey.pace*a.attackTime*.91);
          a.aim.x-=sin(prey.angle)*lead;a.aim.z-=cos(prey.angle)*lead
        }
        a.attackFrom=q.clone();
        a.lunge=a.aim.clone().sub(q);a.lunge.y=0;
        a.lunge.setLength(clamp(a.lunge.length()-.84*a.info.size,0,prey===hero?1.15:3.85));
        a.warn.position.set(goal.x,height(goal.x,goal.z)+.085,goal.z);
        a.strikeRadius=1.18+.39*a.info.size;
        a.warn.scale.setScalar(a.strikeRadius);a.warn.visible=prey===hero;
        return
      }
      speed=prey&&dist(a,prey)<a.range*.83?0:a.speed*max(.08,cos(angle));
    }else{
      a.wait-=dt;
      if(a.wait<0){
        a.rest=!a.rest;a.wait=a.rest?range(.8,2.3):range(2,4);
        a.goal=a.angle+range(-2,2)
      }
      if(d>(a.guard?2.2:6.6)){a.goal=atan2(q.x-a.home.x,q.z-a.home.z);a.rest=false}
      speed=a.rest||a.guard&&d<1.3?0:a.domestic?.73:a.guard?1.7:a.type===1?1.57:.96
    }
    if(a.blocked>0){a.goal=a.detour;speed=max(speed,1.22)}
    let delta=atan2(sin(a.goal-a.angle),cos(a.goal-a.angle));
    a.angle+=delta*(1-exp(-dt*(a.info.size>1.9?3.7:7)));
    a.pace+=(speed-a.pace)*(1-exp(-dt*7));
    let x=q.x-sin(a.angle)*a.pace*dt,z=q.z-cos(a.angle)*a.pace*dt;
    if(a.pace>.012&&reachable(a,x,z)){
      q.set(x,height(x,z)+.016,z);
      if(a.guard){a.barrier.x=x;a.barrier.z=z;a.barrier.top=q.y+4}
    }else if(a.pace>.012){
      if(a.blocked<=0){a.detour=a.angle+(sin(a.phase)>0?1.76:-1.76);a.blocked=.59}
      a.pace=0
    }
    a.root.rotation.y=a.angle
  }
  function kill(a){
    a.cooldown=a.domestic?26:42;
    a.fall=a.domestic?0:.66;a.root.visible=!!a.fall;a.target=a.threat=null;
    a.wind=a.anger=a.recover=0;
    if(a.warn)a.warn.visible=false;
    if(a.guard)a.barrier.r=-1
  }
  function hit(a,n,heavy){
    if(a.cooldown>0)return;
    a.hp=max(0,a.hp-n);a.anger=8;a.target=hero;a.threat=null;a.feeding=0;
    a.flinch=heavy?.38:.21;
    a.stagger=heavy?1:.43;
    a.recoil=a.root.position.clone().sub(p);a.recoil.y=0;
    a.recoil.normalize().multiplyScalar((heavy?5.3:1.26)/sqrt(a.info.size));
    if(heavy){
      a.wind=0;a.recover=.48;a.retry=.94;a.warn.visible=false;
      a.root.rotation.y=a.angle
    }
    if(!a.hp)kill(a)
  }
  function strike(a,dt){
    a.wind=max(0,a.wind-dt);
    const u=1-a.wind/a.attackTime;
    a.warn.material.opacity=.44+.53*u;
    creaturePose(a,u);
    if(a.type!==2&&a.type!==5){
      const l=clamp((u-.52)/.48,0,1),to=a.attackFrom.clone().addScaledVector(a.lunge,l*l*(3-2*l));
      if(reachable(a,to.x,to.z)){
        a.root.position.set(to.x,height(to.x,to.z)+.016,to.z);
        if(a.guard){a.barrier.x=to.x;a.barrier.z=to.z}
      }
    }
    if(a.wind>0)return;
    a.warn.visible=false;a.recover=.54;a.retry=a.guard?1.86:2.33;
    let b=a.victim,v=b.root.position;
    if(b.cooldown>0||hypot(v.x-a.aim.x,v.z-a.aim.z)>a.strikeRadius||
       abs(v.y-a.root.position.y)>max(1.3,a.info.size*1.15)||dist(a,b)>a.range+1.6||!clear(a.root.position,v))return;
    if(b===hero){playerHit(a);return}
    b.hp=max(0,b.hp-a.info.atk*1.7);impact(v,b.info.size);
    if(!b.hp){
      kill(b);a.target=null;a.feeding=7;a.stamina=9
    }else if(!b.domestic){b.target=a;b.alert=4}
  }
  function tick(dt){
    for(let a of actors){
      if(a.cooldown>0){
        a.cooldown=max(0,a.cooldown-dt);
        if(a.fall>0){
          a.fall=max(0,a.fall-dt);
          const t=1-a.fall/.66;
          a.root.rotation.z=1.31*ramp(t,.08,.86);
          a.root.rotation.x=-.32*sin(t*PI);
          a.root.position.y=height(a.root.position.x,a.root.position.z)-a.info.size*.7*ramp(t,.54,1);
          a.root.visible=a.fall>0
        }
        if(!a.cooldown){
          a.root.position.copy(a.home);a.root.rotation.set(0,a.angle,0);a.hp=a.info.hp;a.stamina=9;a.feeding=0;a.retry=1;a.pace=0;
          if(a.guard)Object.assign(a.barrier,{x:a.home.x,z:a.home.z,r:.61})
        }else continue
      }
      let d=dist(a,hero);
      a.root.visible=d<(a.domestic?64:93);
      if(!a.root.visible){if(a.warn)a.warn.visible=false;a.target=null;a.wind=0;continue}
      for(let k of ['scan','retry','recover','anger','alert','feeding','blocked'])a[k]=max(0,a[k]-dt);
      if(a.predator)a.stamina=clamp(a.stamina+dt*(a.target?-1:2),0,9);
      if(a.scan===0&&!a.wind){choose(a);a.scan=.21}
      if(a.target?.cooldown>0)a.target=null;
      if(a.target===hero&&travel.perched)a.target=null;
      if(!a.target&&!a.domestic&&a.anger<=0&&d>20&&a.hp<a.info.hp)a.hp=min(a.info.hp,a.hp+dt*5);
      walk(a,dt);a.idle=a.rest&&!a.target||a.feeding>0;
      if(a.guard){
        a.phase+=dt*a.pace*2.8;a.body.position.y=.043*sin(elapsed*2);
        a.legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*.35*sin(a.phase)*min(1,a.pace));
        a.arms[0].rotation.x=a.recover>0?.92:0
      }else if(a.domestic)mobs.animate(a,dt);
      else{
        dinos.animate(a,dt);
        if(a.feeding>0)a.head.rotation.x=-.61+.17*sin(elapsed*5)
      }
      if(a.wind>0)strike(a,dt);
      else if(!a.domestic){
        a.body.rotation.set(0,0,0);
        if(a.recover>0)creaturePose(a,1+.55*(1-a.recover/.54))
      }
      if(a.flinch>0){
        a.flinch=max(0,a.flinch-dt);
        const q=a.root.position,x=q.x+a.recoil.x*dt,z=q.z+a.recoil.z*dt;
        if(reachable(a,x,z)){
          q.set(x,height(x,z)+.016,z);
          if(a.guard){a.barrier.x=x;a.barrier.z=z}
        }
        a.recoil.multiplyScalar(exp(-6*dt));
        let kick=sin(PI*a.flinch/(a.stagger===1?.38:.21))*a.stagger;
        a.body.rotation.x-=.29*kick;
        if(!a.guard){a.head.rotation.x+=.52*kick;a.jaw.rotation.x-=.24*kick}
      }
    }
  }
  return {tick,hit,actors,enemies:[...guards,...pack],clear}
}
