// Local -Z is forward. Scale is applied at the root, including the strike point.
const species=[
  {name:'Compsognathus',size:.52,skin:0x79ae41,mark:0x19623f,hp:70,atk:12,move:'Leaping Bite'},
  {name:'Raptor',size:1.14,skin:0x33999a,mark:0x113952,hp:135,atk:26,move:'Claw Swipe'},
  {name:'Stegosaurus',size:1.68,skin:0x66a862,mark:0xb33b24,hp:206,atk:29,move:'Tail Sweep'},
  {name:'Triceratops',size:1.86,skin:0x4275a1,mark:0x263e6a,hp:240,atk:34,move:'Horn Charge'},
  {name:'T. rex',size:2.52,skin:0xc35a32,mark:0x672335,hp:310,atk:42,move:'Crushing Bite'},
  {name:'Brachiosaurus',size:2.42,skin:0x728bb8,mark:0x383768,hp:285,atk:37,move:'Stomp'},
  {name:'Azure Drake',size:1.96,hp:260,atk:39,move:'Diving Strike'},
  {name:'Carnotaurus',size:2.3,hp:280,atk:40,move:'Horn Rush'}
];
function clearing(x,z){return hypot(x-57,z-49)<16}
function dinosaur(type){
  const info=species[type],{size}=info,wing=type===6,horns=type===7,rex=type===4||horns,plates=type===2,tri=type===3,long=type===5,quad=tri||plates||long;
  const [skin,mark,belly]=[
    [0x82944e,0x334635,0xd7c18c],[0x417676,0x203e4c,0xd1bf90],[0x70834a,0x4e3624,0xbeb17a],[0x567471,0x263d49,0xc6b890],
    [0x9c5e38,0x51352a,0xd7ad76],[0x667785,0x37424e,0xb9ac91],[0x346581,0x18334a,0x9dbeae],[0x9e4140,0x452737,0xe6cda9]
  ][type];
  const {muscle:m,loft,horn}=anatomy(),ivory=0xffedcc,bone=0x695347,black=0x1d171b;
  const root=group(scene),body=group(root),legs=[],wings=[],shins=[];
  const hip=quad?1.04:wing?1.28:1.12,width=quad?.61:wing?.317:rex?.45:.325;
  const base=[[-1.1,.09,.13,.17],[-.82,.026,.75,.415],[-.43,.005,.97,.506],[-.08,0,1,.522],[.29,.047,.98,.49],[.69,.106,.76,.377],[.99,.125,.45,.23]];
  loft(body,skin,base.map(([z,y,w,h])=>[z,y+hip,w*width,h*(quad?1.21:wing?.7:.93)]));
  loft(body,belly,base.map(([z,y,w,h])=>[z,y+hip-h*(quad?.79:wing?.48:.62),w*width*.79,h*(quad?.475:wing?.253:.371)]));
  const tail=group(body,0,hip+.097,.57);
  loft(tail,skin,[[0,0,width*.85,.358],[.28,.042,.275,.274],[.73,.068,.173,.172],[1.32,.024,.109,.128],[1.92,-.083,.066,.076],[2.48,-.16,.035,.04],[2.9,-.093,.004,.003]]);
  tail.scale.z=tri?.5:wing?1.36:1;
  for(let i=0;i<14;i++){
    let t=i/14,r=.068*(1-t)+.024,y=.32*(1-t)-.12*t;
    m(tail,mark,0,y,t*2.36,r,r*.83,r*1.28)
  }
  const head=group(body,0,long?3.64:wing?2.34:quad?1.03:horns?1.43:1.62,long?-1.72:wing?-1.16:quad?-1.37:-1.155);
  const neck=long||wing;
  if(neck){
    let a=long?3.64:2.34,d=long?-1.72:-1.16;
    loft(body,skin,[[hip-.162,-.54,.246,.24],[hip+.19,-.68,.311,.308],[hip+.59,-.805,.209,.229],[a-.251,d+.292,.145,.153],[a,d+.067,.156,.168],[a+.086,d,.104,.138]],true)
  }else{
    loft(body,skin,[[-1.316,head.position.y,.158,.152],[-1.095,head.position.y-.016,.318,.33],[-.804,hip+.23,.34,.435],[-.425,hip+.116,.382,.431]]);
  }
  head.scale.setScalar(horns?1.28:rex?1.17:tri?1.05:plates?.523:long?.52:wing?.86:.718);
  let jaw=group(head,0,-.067,.074),snout=wing?1.54:rex?.98:1;
  head.scale.z*=snout;
  loft(head,skin,[[-.724,-.003,.082,.053],[-.663,.038,.181,.113],[-.516,.058,.224,.145],[-.373,.078,.21,.153],[-.196,.099,.269,.201],[.018,.09,.312,.249],[.18,.063,.229,.188],[.253,.068,.076,.081]]);
  loft(head,mark,[[-.701,.011,.121,.063],[-.579,.126,.139,.051],[-.392,.189,.159,.054],[-.134,.254,.229,.069],[.044,.287,.18,.069],[.192,.187,.093,.049]]);
  loft(jaw,belly,[[-.776,-.041,.069,.029],[-.668,-.047,.172,.058],[-.393,-.059,.194,.079],[-.134,-.108,.229,.107],[.057,-.059,.13,.079]]);
  m(jaw,0x5c1c2a,0,-.006,-.371,.184,.036,.363);
  m(jaw,0xc55f6d,0,.029,-.383,.107,.03,.286);
  for(let s of [-1,1]){
    m(head,mark,s*.246,.142,-.152,.046,.083,.111);
    m(head,black,s*.279,.14,-.164,.02,.044,.047);
    m(head,0xeab444,s*.294,.141,-.164,.015,.033,.032);
    m(head,black,s*.305,.142,-.164,.005,.028,.009);
    m(head,ivory,s*.309,.16,-.177,.004,.006,.005);
    m(head,mark,s*.255,.212,-.145,.052,.051,.151,[-.34,0,0]);
    m(head,black,s*.164,.083,-.638,.019,.023,.049,[-.22,s*.36,0]);
    m(head,belly,s*.237,-.017,-.05,.05,.055,.176,[.048,-s*.21,0]);
    if(!quad){
      for(let j=0;j<12;j++){
        let z=-.669+j*.044,x=s*(.138+.063*sin(j*.236)),l=(j%3?.079:.124)*(wing?.72:1);
        horn(head,ivory,[x,-.029,z],[x,-.068,z],[x*.96,-.042-l,z+.037],.022);
        horn(jaw,ivory,[x*.925,-.016,z-.058],[x*.915,.021,z-.063],[x*.867,.062,z-.047],.016)
      }
      if(horns||wing)horn(head,mark,[s*.218,.209,-.135],[s*.322,.377,-.116],[s*.432,.538,wing?.28:-.192],.103);
    }
    if(tri){
      horn(head,ivory,[s*.198,.202,-.096],[s*.3,.586,-.32],[s*.34,.835,-.88],.104);
    }
  }
  if(tri){
    m(head,mark,0,.25,.26,.694,.731,.15,[.36,0,0]);
    m(head,skin,0,.23,.17,.592,.61,.133,[.36,0,0]);
    for(let i=-6;i<=6;i++){
      let a=i*.283;
      horn(head,bone,[.582*sin(a),.267+.618*cos(a),.27],[.663*sin(a),.25+.73*cos(a),.29],[.739*sin(a),.27+.788*cos(a),.34],.081)
    }
    horn(head,ivory,[0,.13,-.58],[0,.31,-.622],[0,.469,-.71],.095)
  }
  for(let i=0;i<16;i++){
    let z=-.81+i*.103,l=.084+.034*sin(i*2.37),y=hip+.52-(z-.06)**2*.22;
    if(plates){
      let h=.18+.47*sin(i*PI/16);
      m(body,0x9c4425,i%2?.105:-.105,y+h*.42,z,.067,h,.164,[.36,0,0]);
      horn(body,0xdb8243,[0,y,z],[0,y+h*.8,z+.04],[0,y+1.33*h,z+.24],.062)
    }else if(!wing){
      for(let s of [-1,1])m(body,mark,s*.096,y-.077,z,l*.73,l*(horns?1.32:.78),l*.74)
    }
  }
  if(plates)for(let s of [-1,1])for(let z of [2.09,2.38])horn(tail,ivory,[0,-.12,z],[s*.34,.02,z+.15],[s*.55,.28,z+.26],.088);
  if(wing){
    for(let s of [-1,1]){
      let fan=group(body,s*.216,1.42,-.49);wings.push(fan);
      const edges=[[.09,-.47,-.212],[1.2,.324,.34],[1.65,.66,1.33],[1.44,.49,1.96],[.69,.185,1.586],[.075,.02,1.22]];
      const rows=Array.from({length:15},(_,j)=>edges.map(([x,y,z])=>{
        let t=j/14;return [s*x*t,y*t-.099*sin(t*PI),z*t]
      }));
      piece(fan,skinMesh(rows,false),0x88494b,0,0,0,1,1,1);
      for(let [x,y,z] of edges)horn(fan,mark,[0,0,0],[s*x*.56,y*.5-.19,z*.46],[s*x*1.088,y*1.11,z*1.08],.045);
      for(let j=0;j<6;j++)horn(head,0x713740,[s*.132,.098,.061],[s*.34,.44-j*.13,.34],[s*.37,.64-j*.178,.91-.051*j],.112)
    }
  }
  for(let s of [-1,1]){
    for(let j=0;j<(quad?2:1);j++){
      let leg=group(root,s*width*.675,hip,j?-.573:quad?.548:.27),shin=group(leg,0,-hip*.486,-.129);
      legs.push(leg);shins.push(shin);
      const r=quad?.194:rex?.183:.137;
      loft(leg,skin,[[-hip*.615,-.136,r*.55,.076],[-hip*.492,-.129,r*.831,.151],[-hip*.331,-.061,r,.191],[-.07,.019,r*1.29,.273],[.153,.026,r*.93,.177],[.23,.022,.064,.09]],true);
      const h=hip*.514;
      loft(shin,skin,[[-h+.044,-.021,.072,.09],[-h+.14,.012,r*.49,.079],[-h*.51,quad?.073:.189,r*.58,.093],[-h*.28,.115,r*.75,.133],[0,0,r*.843,.118],[.077,.016,.083,.074]],true);
      for(let k=-1;k<=1;k++){
        m(shin,mark,k*.083,-h+.071,-.106,.062,.067,.169,[0,-k*.247,0]);
        horn(shin,bone,[k*.106,-h+.061,-.201],[k*.116,-h+.067,-.281],[k*.131,-h+.012,-.34],.051)
      }
    }
    if(!quad){
      let arm=wing?1.63:rex?.48:.91;
      let a=[s*width*.721,hip+.065,-.654],b=[s*.406,hip-.31*arm,-.537],c=[s*.46,hip-.55*arm,-.538-.331*arm];
      tube(body,skin,a,b,.103);m(body,skin,...b,.08,.096,.086);tube(body,skin,b,c,.069);
      for(let k=-1;k<=1;k++)horn(body,bone,[c[0]+k*.04,c[1],c[2]],[c[0]+k*.06,c[1]-.048,c[2]-.174],[c[0]+k*.065,c[1]-.174,c[2]-.141],.034)
    }
  }
  weld([body,tail,head,jaw,...legs,...shins,...wings]);naturalFinish(root,'reptile',[skin,mark,belly]);
  root.scale.setScalar(size);jaw.rotation.x=quad?-.04:-.29;
  return {root,body,tail,head,jaw,legs,shins,wings,info,type,quad,phase:0,hp:info.hp,barrier:{r:0},cooldown:0}
}
function dinoHerd(){
  const models=new Map(),animals=[];
  const shade=document.createElement('canvas');shade.width=shade.height=96;
  const pen=shade.getContext('2d'),falloff=pen.createRadialGradient(48,48,0,48,48,48);
  falloff.addColorStop(0,'#261606b0');falloff.addColorStop(.52,'#23150b59');falloff.addColorStop(1,'#20170d00');pen.fillStyle=falloff;pen.fillRect(0,0,96,96);
  const darken=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const patch=new T.PlaneGeometry(1,1);patch.rotateX(-PI/2);
  function spawn(type,x,z,angle){
    let a;
    if(!models.has(type)){a=dinosaur(type);models.set(type,a)}
    else {
      const source=models.get(type),root=source.root.clone(),[body,...parts]=root.children;
      scene.add(root);
      a={...source,root,body,head:body.children[1],tail:body.children[0],jaw:body.children[1].children[0],legs:parts,shins:parts.map(l=>l.children[0]),wings:body.children.filter(m=>m.isGroup).slice(2),barrier:{r:0}}
    }
    let radius=a.info.size*.64;
    for(let i=0;i<240;i++){
      let u=x+sqrt(i)*1.45*sin(i*2.4),v=z+sqrt(i)*1.45*cos(i*2.4),h=height(u,v);
      if(h<.6||h>10||inTown(u,v)||inFossil(u,v)||coast(u,v)<7)continue;
      if(solid.some(o=>hypot(o.x-u,o.z-v)<o.r+radius*1.7+.9)||animals.some(b=>hypot(u-b.home.x,v-b.home.z)<radius+b.radius+3))continue;
      a.root.position.set(u,h,v);break
    }
    if(!a.root.position.lengthSq()){scene.remove(a.root);return}
    a.home=a.root.position.clone();a.radius=radius;a.angle=a.goal=angle;a.wait=3;a.pace=0;a.phase=animals.length;
    a.root.rotation.y=angle;
    a.shadow=new T.Mesh(patch,darken);a.shadow.scale.set(2.26*a.info.size,1,3.91*a.info.size);
    scene.add(a.shadow);animals.push(a)
  }
  for(let [i,x,z,a] of [[7,57,47,2.45],[1,50,53,-2.12],[3,65,45,2.7],[0,61,57,1.45],[5,-19,53,1.4],[2,-44,10,2.72],
    [0,-57,18,1],[1,-51,14,-.8],[3,-26,70,2],[2,22,63,-2],[5,88,11,.3],[4,-92,19,1],[2,-111,69,1],[5,23,-20,-2],
    [1,-12,24,.3],[0,30,45,1],[3,69,-17,1],[1,84,76,1],[0,-81,86,1],[2,104,-51,.7],[0,5,70,-1],[1,-52,96,-2],[6,46,45,-2.3],[6,-34,37,1.6],[7,78,-51,1.91],[4,44,72,2.3]])spawn(i,x,z,a);
  function animate(a,dt){
      a.phase+=dt*min(a.pace,3.4)*(a.quad?3.7:5.5)/sqrt(a.info.size);
      a.legs.forEach((leg,i)=>{
        let phase=a.phase+(i===0||i===3?0:PI),move=min(1,a.pace);
        leg.rotation.x=.338*sin(phase)*move;
        a.shins[i].rotation.x=-.53*max(0,cos(phase))**2*move
      });
      a.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.28+.24*sin(elapsed*2.4)));
      a.tail.rotation.y=.27*sin(elapsed*1.6+a.phase*.47);
      a.body.position.y=.027*sin(elapsed*2.1+a.type)+min(a.pace,2)*.032*abs(sin(a.phase));
      a.head.rotation.y=.144*sin(elapsed*1.6+a.type);a.head.rotation.x=.063*sin(a.phase*2)-(a.idle?.16:0);
      a.jaw.rotation.x=-.113-.089*sin(elapsed*3.1+a.phase)
  }
  function shadows(){
    for(let a of animals){
      let q=a.root.position,m=a.shadow;
      m.visible=a.root.visible&&!overview;if(!m.visible)continue;
      m.position.set(q.x,height(q.x,q.z)+.027,q.z);
      m.rotation.set(Math.atan2(height(q.x,q.z-.22)-height(q.x,q.z+.22),.44),a.root.rotation.y,Math.atan2(height(q.x+.22,q.z)-height(q.x-.22,q.z),.44),'XZY')
    }
  }
  function chart(ctx){
    for(let a of animals)if(a.cooldown<=0){
      let q=a.root.position;
      ctx.beginPath();ctx.arc(q.x,q.z,a.info.size>2?8.6:6.6,0,tau);ctx.fillStyle=a.target===hero?'#ff2e2e':a.predator?'#ff9625':'#ecdf98';ctx.fill();ctx.strokeStyle='#572020';ctx.lineWidth=2.6;ctx.stroke()
    }
  }
  return {animals,shadows,animate,chart}
}
