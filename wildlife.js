// Branch surfaces and their grip points share the same dimensions.
function treeRoutes(){
  const limbs=[];
  tree(-48.8,61.5,17);tree(-67.2,71,18);
  const ring=new T.CylinderGeometry(1,1,1,14);
  for(const treeBody of solid){
    if(!treeBody.roots?.length)continue;
    const {x,z,base,r,top}=treeBody,port=inTown(x,z),h=top-base;
    let a=port?(x>-58?-PI/2:PI/2):x*3.7+z;
    for(let j=0;j<(port?1:2);j++){
      let dir=a+j*2.8,dx=sin(dir),dz=cos(dir),start=r*.8,end=start+4.95;
      let y=base+min(11,h*(.345+.117*j)),width=.88;
      let q=(d,up=0)=>[x+d*dx,y+up,z+d*dz];
      let target=new V(...q(end-1.28));
      if(solid.some(o=>o!==treeBody&&o.top>y-.4&&hypot(target.x-o.x,target.z-o.z)<o.r+1.5))continue;
      rod(0x603624,q(0,-2.5),q(3.5,-.69),.71);
      rod(0x754128,q(.03,-.79),q(end,-.79),width,ring);
      for(let k=0;k<4;k++){
        let t=k*PI/2+.32;
        rod(k%2?0x8a532d:0x592d1c,q(.24,-.79+.8*cos(t)).map((n,i)=>n+[dz*.32,0,-dx*.32][i]),q(end-.06,-.79+.82*cos(t)),.069)
      }
      rod(0xd19450,q(end,-.79),q(end+.055,-.79),.77,ring);
      for(let k of [0,.17,.34])rod(0xe8b24f,q(end-.53+k,-.79),q(end-.44+k,-.79),.905,ring);
      for(let side of [-1,1]){
        let tip=q(end-.87,-.88);tip[0]+=dz*side*1.78;tip[2]-=dx*side*1.78;
        rod(0x784624,q(end-2,-1),tip,.21);
        for(let k=0;k<5;k++)add(leaf,k%2?0x679832:0x43863a,tip[0]+.47*cos(k),tip[1]+.14*sin(k),tip[2]+.47*sin(k),.75,.37,.67)
      }
      limbs.push({x,z,y:y+.09,dx,dz,start,end,target:target.setY(y+.09),treeBody})
    }
  }
  return limbs
}
function branchSurface(point,ceiling){
  let best=null;
  for(let b of branches){
    if(b.y>ceiling||b.y<point.y-1||abs(b.x-point.x)>8||abs(b.z-point.z)>8)continue;
    let u=point.x-b.x,v=point.z-b.z,t=u*b.dx+v*b.dz;
    if(t<b.start||t>b.end+.08||abs(u*b.dz-v*b.dx)>.76)continue;
    if(!best||b.y>best.y)best=b
  }
  return best
}
function branchAim(){
  let best=null,score=-Infinity;
  for(let b of branches){
    let v=b.target.clone().sub(p),d=hypot(v.x,v.z);
    if(d>24||d<1.6||v.y>16||v.y< -5||abs(v.y)<.1&&branchSurface(p,p.y+.1)===b)continue;
    let align=-(v.x*sin(yaw)+v.z*cos(yaw))/d;
    let value=align*9-d-.28*abs(v.y);
    if(value<score)continue;
    let blocked=solid.some(o=>{
      if(o.r<=0||o===b.treeBody&&d<2)return false;
      let t=clamp(((o.x-p.x)*v.x+(o.z-p.z)*v.z)/(d*d),0,1);
      return t>.025&&o.top>p.y+v.y*t+sin(t*PI)*2.4&&hypot(p.x+v.x*t-o.x,p.z+v.z*t-o.z)<o.r+.19
    });
    if(!blocked){best=b;score=value}
  }
  return best
}
function wildlife(){
  const locations=[[-61.9,62],[-54.75,63.4],[-54.3,64.3],[-61.2,55.3],[-57,45],[-60,47],[-2,41],[2,40],[3,42],[-4,12],[-2,13],[0,14],[39,23],[38,22],[40,21],[-14,76],[-13,75],[-16,77],[56,-31],[55,-32],[54,-30]];
  const kinds=['pig','rooster','chicken','cow','sheep','goat','llama','goose','duck','horse','donkey','turkey','pig','chicken','rooster','sheep','goat','cow','horse','duck','goose'];
  locations.push([-65,64],[-54,70],[-62,73],[-55,75],[-52,68],[-63,68],[-58,74]);
  kinds.push('turkey','goat','sheep','horse','donkey','llama','cow');
  locations.push([48,55],[68,46],[44,43],[75,69],[-42,31],[-78,82],[93,72],[28,-12]);
  kinds.push('goat','sheep','chicken','pig','llama','duck','sheep','goose');
  const herd=locations.map(([x,z],i)=>pastureAnimal(kinds[i],x,z,i+1));
  for(let a of herd){
    const r=a.pig?.85:.44;
    for(let i=0;i<150;i++){
      let angle=i*2.4,dist=.57*sqrt(i),x=a.home.x+cos(angle)*dist,z=a.home.z+sin(angle)*dist,y=height(x,z);
      if(y<.36||solid.some(o=>o.r>0&&hypot(o.x-x,o.z-z)<o.r*(o.roots?2.22:1)+r+.28))continue;
      if(herd.some(b=>b!==a&&hypot(b.home.x-x,b.home.z-z)<r+(b.pig?.86:.44)))continue;
      a.home.set(x,y,z);a.root.position.copy(a.home);break
    }
  }
  function animate(a,dt){
      const pos=a.root.position;
      let moving=min(1,a.pace*1.7);a.phase+=dt*(a.pig?8:13)*min(2,a.pace);
      a.legs.forEach((l,i)=>l.rotation.x=(i===0||i===3?1:-1)*sin(a.phase)*moving*.49);
      a.body.position.y=.025*moving*abs(cos(a.phase));
      let eat=a.rest?.5+.5*sin(elapsed*(a.pig?4:9)+a.phase):0;
      a.head.position.y=a.hip+a.neck-eat*(a.pig?.113:a.neck*.77+.047);
      a.tail.rotation.y=.2*sin(elapsed*3+a.phase);
      a.body.rotation.x=-eat*(a.pig?.235:.29);
      a.head.rotation.x=-eat*.67+.088*sin(a.phase);
      a.head.rotation.y=.19*sin(elapsed*2+a.phase*.2)
  }
  return {animate,herd}
}
