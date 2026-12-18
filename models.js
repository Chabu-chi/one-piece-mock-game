// Irregular cross-sections shared by cliffs, cloth and forged metal.
function skinMesh(rows,closed=true){
  let n=rows[0].length,idx=[],geo=new THREE.BufferGeometry();
  for(let i=1;i<rows.length;i++)for(let j=0;j<n-(closed?0:1);j++){
    let a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
    idx.push(a,a+n,b,b,a+n,b+n)
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(rows.flat(2),3));
  geo.setIndex(idx);geo.computeVertexNormals();return geo
}
function fossilRange(cx,cz,length,h,tilt){
  const point=(t,a,dr=0)=>{
    let x=cx+t*length,z=cz+tilt*t+3*sin(4*t),shape=sqrt(max(.015,1-t*t));
    let r=shape*(1+.035*sin(22*t)+.025*cos(11*a+t*14));
    return [x,1+(h*r+dr)*sin(a),z+(27*r+dr)*cos(a)]
  };
  const span=(i,n)=>7*i/n-3.5;
  let rows=[],inside=[];
  for(let i=0;i<=84;i++){
    let t=span(i,84)/3.5,row=[],inner=[];
    for(let j=0;j<=32;j++){
      let a=j/32*PI;
      row.push(point(t,.77+.13*sin(t*25)+a*.76,0));
      inner.push(point(t,1.03+a*.67,-2.1))
    }
    rows.push(row);inside.push(inner)
  }
  function surface(grid,color){
    let m=new T.Mesh(skinMesh(grid,false),new T.MeshLambertMaterial({color,side:T.DoubleSide}));
    m.castShadow=m.receiveShadow=true;scene.add(m)
  }
  surface(rows,0xf2ecda);surface(inside,0x382752);
  for(let j=0;j<9;j++){
    let t=-.98+j*.245,curve=[];
    for(let i=0;i<=22;i++){
      let a=i*PI/22,q=point(t+.044*sin(2*a+j)*sin(a),a,1);
      q[1]-=4*cos(a)**8;curve.push(new V(...q))
    }
    let line=new T.CatmullRomCurve3(curve);
    let rib=new T.Mesh(new T.TubeGeometry(line,42,2.35,10,false),new T.MeshStandardMaterial({color:0xfff9e8}));
    rib.castShadow=rib.receiveShadow=true;scene.add(rib);
    for(let k of [0,1]){
      let q=curve[k*22];block(q.x,q.z,3.5,h*.5);
      add(rock,0xe9e5d3,q.x,3,q.z,4,7,4);
      for(let l=0;l<5;l++)add(rock,0xe8e3d8,q.x+range(-4,4),2,q.z+range(-4,4),2,3,2)
    }
  }
  for(let i=0;i<580;i++){
    let t=range(-.99,.99),a=range(.82,2.99),q=point(t,a,1.7);
    add(leaf,[0x78c928,0x459d25,0x94da22,0x56af26][i%4],...q,range(3,7),range(2,4),range(3,6));
    if(i%7===0)add(rock,0xe8e5d2,...point(t,.8+.13*sin(t*25)),2.8,range(2,5),2)
  }
  for(let j=-length;j<=length;j+=4){
    let q=point(j/length,PI);block(q[0],q[2],3.1,h)
  }
}
function gardenDetails(){
  fossilRange(-51,-32,84,54,19);fossilRange(34,-98,86,63,18);
  for(let [x,z,h,w] of hills){
    let lip=height(x+w*.19,z);
    for(let i=0;i<30;i++){
      let a=i*tau/30,r=w*.19;
      add(rock,i%2?0x773d27:0x9c542d,x+r*cos(a),height(x+r*cos(a),z+r*sin(a)),z+r*sin(a),1.1,range(.75,1.6),1.15)
    }
    let vapor=new T.MeshBasicMaterial({color:0xfff5da,transparent:true,opacity:.115,depthWrite:false});
    for(let j=0;j<11;j++){
      let puff=new T.Mesh(leaf,vapor);puff.position.set(x+.09*j*j,lip+j*1.9,z+sin(j*.4));
      puff.scale.setScalar(1.4+.28*j);scene.add(puff)
    }
  }
  for(let i=0;i<1900;i++){
    let x=range(-190,190),z=range(-190,190),y=height(x,z);
    if(clearing(x,z)||inTown(x,z)||y<1.1||y>7||trail(x,z)<4||hypot(x,z-32)<36||inFossil(x,z))continue;
    let r=range(2,5);
    add(leaf,[0x429329,0x63b82f,0x91c92c][i%3],x,y+r*1.75,z,r*1.6,r,r*1.5);
    rod(0x634228,[x,y-.6,z],[x,y+r*1.7,z],.44);trunk(x,y,z,.44,r*1.7)
  }
}
function person(x,z,size,style,angle){
  let root=group(scene,x,height(x,z),z),body=group(root),legs=[],arms=[],knees=[],lower=[];let hat,sash,jacket,hairRig;const ankles=[];
  root.rotation.y=angle;root.scale.setScalar(size);
  const big=style!==0,axe=style===1,s=axe?-1:1;
  const flesh=[0xffb07b,0xf49a69,0xffb57d][style],ink=0x211c2b,red=0xd20d24,
    hair=axe?0xe6b54a:ink,bronze=0xbd782b,gold=0xffcd52,steel=0xbad1d5,
    leather=0x653421,white=0xfff6dd,blue=0x20519f;
  function oval(g,c,x,y,z,w,h,d,r){return piece(g,ball,c,x,y,z,w,h,d,r)}
  function form(g,c,rows,opening=0){
    let grid=rows.map(([y,w,d,cx=0,cz=0])=>Array.from({length:33},(_,i)=>{
      let a=opening+(tau-2*opening)*i/32;return [cx+w*sin(a),y,cz-d*cos(a)]
    }));
    let m=piece(g,skinMesh(grid,false),c,0,0,0,1,1,1);m.material.side=T.DoubleSide;return m
  }
  function line(g,c,pts,r){
    let curve=new T.CatmullRomCurve3(pts.map(q=>new V(...q)));
    return piece(g,new T.TubeGeometry(curve,pts.length*3,r,7,false),c,0,0,0,1,1,1)
  }
  function spike(g,c,a,b,r){tube(g,c,a,b,r,cone)}
  const waist=axe?.45:big?.235:.129,shoulder=axe?.46:big?.37:.204;
  for(let k of [-1,1]){
    let leg=group(root,k*(axe?.211:big?.142:.085),.88);legs.push(leg);
    let w=big?.137:.067;
    if(big){
      leg.rotation.z=k*.13;
      form(leg,leather,[[-.81,w*.84,w],[-.59,w,w],[-.42,w*1.14,w*1.12]]);
      oval(leg,0x43261e,0,-.791,-.069,w*1.1,.096,w*1.76);
      oval(leg,bronze,0,-.53,-w*.7,w*.94,.21,.072);
      oval(leg,gold,0,-.424,-w*1.1,.062,.066,.03);
      oval(leg,0x42272a,0,-.23,0,w*1.12,.32,w*1.1)
    }else{
      let knee=group(leg,0,-.439,0);knees.push(knee);
      form(knee,flesh,[[-.396,.033,.039],[-.325,.032,.041],[-.242,.04,.046,0,.009],[-.154,.055,.061,0,.012],[-.095,.057,.055],[-.038,.048,.056],[.062,.055,.055]]);
      const ankle=group(knee,0,-.372,0);ankles.push(ankle);
      oval(ankle,0x59351c,0,-.044,-.038,.064,.021,.139);
      oval(ankle,flesh,0,-.016,-.04,.055,.032,.13);
      for(let j of [-1,1])tube(ankle,0x432317,[0,.014,-.115],[j*.05,-.014,-.009],.011);
      form(leg,blue,[[-.435,.106,.114],[-.412,.103,.121],[-.387,.098,.099],[-.362,.104,.111],[-.306,.097,.106],[-.293,.103,.117],[-.235,.096,.107],[-.176,.106,.121],[-.157,.103,.112],[-.091,.101,.12],[-.052,.095,.111],[.006,.077,.095]]);
      oval(leg,white,0,-.432,0,.11,.040,.117);
      for(let j=0;j<23;j++)oval(leg,white,.094*sin(j*tau/23),-.434+.004*cos(j*4),.105*cos(j*tau/23),.017,.021,.017);
      line(leg,0x3664b0,[[k*.098,-.399,0],[k*.103,-.29,-.016],[k*.101,-.201,-.01],[k*.098,-.094,.011]],.002)
    }
  }
  if(!big){
    oval(body,blue,0,.865,0,.177,.098,.115);
    jacket=captainCoat(body,flesh,red,form,oval,line,gold);
    sash=group(body,.183,.948,.031);
    for(let k of [0,1]){
      let rows=Array.from({length:19},(_,i)=>{
        let t=i/18;
        return Array.from({length:8},(_,j)=>[.043*t+.015*sin(j*.88+t*6),-t*(.42-.13*k)+.008*cos(j),.012*j+.09*t+.05*k])
      });
      piece(sash,skinMesh(rows,false),k?0xffb01a:0xffce36,0,0,0,1,1,1)
    }
    oval(body,0xffbc1f,.18,.95,.04,.052,.062,.063)
  }else{
    block(x,z,waist*size+.5,2*size);
    let cape=group(body,0,1.41,.04);
    let grid=Array.from({length:14},(_,j)=>Array.from({length:37},(_,i)=>{
      let t=j/13,a=(i/36-.5)*3.7;
      return [(shoulder+.31*t)*sin(a),.081-t*1.18-.09*abs(sin(a))+.035*cos(a*16)*t,(.24+t*.38)*cos(a)+.037*cos(a*16)+t*.26]
    }));
    let cloak=piece(cape,skinMesh(grid,false),axe?0x322055:0x142e58,0,0,0,1,1,1);cloak.material.side=T.DoubleSide;
    form(body,axe?0xa8212d:flesh,[[.67,waist,.244],[.88,waist*1.08,axe?.42:.217],[1.09,waist*1.07,axe?.43:.208],[1.33,shoulder,.27],[1.44,shoulder*.91,.204],[1.51,.118,.113]]);
    if(axe){
      for(let j=0;j<39;j++){let a=j*tau/39;oval(body,white,.48*sin(a),.777+.019*cos(6*a),.362*cos(a),.055,.052,.05)}
      for(let j=0;j<24;j++){let a=j*tau/24;oval(body,white,.42*sin(a),1.39,.24*cos(a),.061,.052,.065)}
    }else{
      for(let k of [-1,1])oval(body,flesh,k*.154,1.317,-.151,.178,.12,.126);
      line(body,leather,[[-.29,1.437,-.11],[-.1,1.22,-.249],[.221,.939,-.122]],.044)
    }
    let depth=axe?.449:.25;
    form(body,leather,[[.857,waist*1.13,depth],[.974,waist*1.12,depth]]);
    oval(body,gold,0,.909,-depth,.097,.078,.022);
    oval(body,leather,0,.909,-depth-.019,.056,.044,.012);
    for(let k of [-1,1]){
      oval(body,bronze,k*shoulder*.85,1.402,-.175,.084,.083,.044);
      oval(body,gold,k*shoulder*.85,1.402,-.209,.054,.055,.024)
    }
  }
  oval(body,flesh,0,1.461,0,.075,.115,.078);
  const head=group(body,0,big?1.64:1.617,-.017);
  if(big){
    head.scale.setScalar(axe?1.09:.95);
    oval(head,flesh,0,0,0,.154,.18,.146);
  oval(head,hair,0,.063,.036,.175,.156,.155);
  for(let k of [-1,1]){
    oval(head,flesh,k*.152,-.015,0,.032,.046,.025);
    if(big)oval(head,white,k*.066,.016,-.131,.043,big?.021:.036,.012);
    if(big)oval(head,ink,k*.062,.016,-.143,.011,.014,.006);
    line(head,ink,[[k*.021,.045,-.146],[k*.069,.061,-.14],[k*.11,.055,-.105]],.006)
  }
  }else hairRig=captainHead(head,flesh,ink,form,oval,line);
  if(!big){
    hat=group(body,0,1.294,.167);
    hat.rotation.x=1.31;
    form(hat,0xd88c27,[[.01,.22,.219],[.147,.187,.179],[.189,.12,.11],[.2,0,0]]);
    form(hat,0xf2b54a,[[-.026,0,0],[-.019,.373,.362],[.013,.38,.363],[.019,0,0]]);
    form(hat,0xab1625,[[.012,.225,.223],[.082,.212,.21]]);
    for(let j=0;j<9;j++){
      let r=.236+j*.016;
      piece(hat,new T.TorusGeometry(r,.0028,4,52),0xc78221,0,.019,0,1,.966,1,[PI/2,0,0])
    }
    hat.scale.setScalar(.906);
  }else{
    for(let j=-6;j<=6;j++){
      let u=j/6;
      let tip=axe?-.232+.058*u*u:-.579+.23*u*u;
      let side=.177*u;
      oval(head,hair,side,(-.06+tip)/2,-.121+.093*u*u,.054,(-tip-.018)/2,.079);
      spike(head,hair,[side,-.133,-.107+.073*u*u],[side*1.07,tip-.041,-.165+.08*u*u],.049)
    }
    oval(head,flesh,0,-.013,-.151,.033,.039,.046);
    let metal=axe?0x91aeb7:0x5a9598;
    form(head,metal,[[.047,.19,.182],[.15,.187,.175],[.242,.124,.121],[.268,0,0]]);
    form(head,steel,[[.054,.205,.193],[.095,.2,.19]]);
    for(let j=-4;j<=4;j++)oval(head,0x455768,.197*sin(j*.35),.073,-.193*cos(j*.35),.009,.009,.009);
    for(let k of [-1,1]){
      if(axe)spike(head,white,[k*.135,.176,.01],[k*.333,.421,.045],.08);
      else line(head,steel,[[0,.041,-.2],[k*.1,.105,-.172],[k*.21,.14,-.051]],.022)
    }
    if(!axe)line(head,steel,[[0,.012,-.187],[0,.211,-.155],[0,.272,.005],[0,.179,.156]],.021)
  }
  if(big){
  oval(head,ink,0,-.075,-.15,.114,.052,.022);
  for(let j=-4;j<=4;j++){
    let t=j/4;oval(head,white,t*.022*4,-.078+.014*t*t,-.171+.014*t*t,.0127,.036-.012*t*t,.006)
  }
  }
  for(let k of [-1,1]){
    let arm=group(body,k*shoulder,1.336,0);arms.push(arm);
    if(!big){lower.push(rigArm(arm,k,flesh,red,form,oval,line));continue}
    let raised=k===s,r=.105;
    let elbow=raised?[k*.163,.221,-.193]:[k*.055,-.294,.011];
    let hand=raised?[k*.242,.469,-.417]:[k*(big?.163:.07),-.589,big?-.066:-.132];
    tube(arm,flesh,[0,.048,0],elbow,r*1.11);
    oval(arm,flesh,0,.008,0,r*1.22,r*1.29,r*1.18);
    oval(arm,flesh,...elbow,r*.92,r*.95,r*.94);
    tube(arm,flesh,elbow,hand,r*.99);
    oval(arm,flesh,...hand,r*1.12,r*1.28,r*1.02);
    if(big){
      const between=t=>elbow.map((v,i)=>v+(hand[i]-v)*t);
      tube(arm,leather,between(.4),between(.78),r*1.03);
      for(let t of [.41,.68])tube(arm,gold,between(t),between(t+.056),r*1.085);
      for(let j=-1;j<=1;j++)oval(arm,flesh,hand[0],hand[1]+j*.055,hand[2]-.071,.099,.036,.056)
    }
    if(!raised)continue;
    let weapon=group(arm,...hand);
    weapon.rotation.z=axe?.29:-.28;
    tube(weapon,leather,[0,-.34,0],[0,axe?1.08:.31,0],.048);
    for(let j=-5;j<=4;j++)tube(weapon,j%2?0x9e4730:0xde9d62,[0,j*.056,0],[0,j*.056+.021,0],.052);
    if(axe){
      let shape=new T.Shape();
      shape.moveTo(0,.66);shape.quadraticCurveTo(.28,.65,.4,.345);
      shape.bezierCurveTo(.54,.66,.54,1.02,.37,1.333);
      shape.quadraticCurveTo(.31,.972,0,.94);shape.closePath();
      piece(weapon,new T.ExtrudeGeometry(shape,{depth:.062,bevelThickness:.022,bevelSize:.02,bevelSegments:3}),steel,0,0,-.031,1,1,1);
      line(weapon,white,[[.4,.345,0],[.494,.81,0],[.37,1.333,0]],.014);
      oval(weapon,0x516473,0,.81,0,.14,.148,.114);
      oval(weapon,steel,0,.81,-.099,.066,.071,.04)
    }else{
      form(weapon,steel,[[.24,.109,.038],[1.49,.084,.025],[1.76,0,0]]);
      spike(weapon,white,[0,.236,-.041],[0,1.74,-.003],.021);
      line(weapon,bronze,[[-.304,.28,0],[0,.236,0],[.304,.28,0]],.036);
      for(let side of [-1,1])oval(weapon,gold,.306*side,.28,0,.066,.075,.063);
      oval(weapon,gold,0,-.33,0,.062,.074,.063)
    }
  }
  weld([head,...arms,...legs,...knees,...ankles,...lower.flatMap(a=>[a.elbow,a.fist]),...(big?[]:[hat,sash,jacket,hairRig.hair,...hairRig.eyes]),body]);
  return {root,body,legs,arms,head,knees,lower,hat,sash,jacket,ankles,...hairRig}
}
function weld(groups){
  // Batch rigid parts while keeping the limb pivots independent.
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide});
  for(let g of groups){
    let vertices=[],normals=[],colors=[];
    for(let part of [...g.children]){
      if(!part.isMesh)continue;
      part.updateMatrix();
      let geo=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone();
      geo.applyMatrix4(part.matrix);
      let attr=geo.attributes;
      for(let i=0;i<attr.position.count;i++){
        vertices.push(attr.position.getX(i),attr.position.getY(i),attr.position.getZ(i));
        normals.push(attr.normal.getX(i),attr.normal.getY(i),attr.normal.getZ(i));
        colors.push(...part.material.color.toArray())
      }
      g.remove(part);geo.dispose()
    }
    let geom=new T.BufferGeometry();
    for(let [name,data] of [['position',vertices],['normal',normals],['color',colors]])geom.setAttribute(name,new T.Float32BufferAttribute(data,3));
    let mesh=new T.Mesh(geom,paint);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh)
  }
}
function guard(x,z,alternate){
  let root=group(scene,x,3.03,z),body=group(root),arms=[],legs=[];
  root.rotation.y=PI+(alternate?-.29:.16);
  root.scale.setScalar(alternate?1.04:.96);
  const gold=0xffbd27,beard=0xe8a131,coat=alternate?0x202555:0x182e65,
        black=0x161227,chin=0xd39372,red=0xe72836,ivory=0xfff3d6;
  const cylinder=new T.CylinderGeometry(1,1,1,32);
  function bulb(g,c,...a){piece(g,ball,c,...a)}
  function ring(c,y,r,h,d=r){piece(body,cylinder,c,0,y,0,r,h,d)}
  function cord(c,pts,r){piece(body,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new V(...q))),18,r,7,false),c,0,0,0,1,1,1)}
  for(let s of [-1,1]){
    let leg=group(root,s*.19,1.29);legs.push(leg);leg.rotation.z=s*.117;
    tube(leg,black,[0,-1.24,0],[0,.03,0],.058);
    bulb(leg,black,0,-1.191,-.066,.123,.117,.228);
    let arm=group(body,s*.434,2.34);arms.push(arm);
    tube(arm,coat,[0,0,0],[s*.152,-.525,0],.077);
    tube(arm,coat,[s*.152,-.525,0],[s*.363,-.716,-.178],.069);
    bulb(arm,gold,0,-.026,0,.17,.087,.164);
    for(let j=0;j<12;j++)piece(arm,cylinder,gold,.128*sin(j*.524),-.113,.128*cos(j*.524),.023,.178,.024);
    bulb(arm,ivory,s*.382,-.77,-.19,.117,.174,.116,[0,0,s*.46]);
    bulb(arm,ivory,s*.31,-.747,-.269,.061,.085,.047);
    if(s===(alternate?1:-1)){
      tube(arm,0x89482a,[s*.25,-.951,-.22],[s*.86,-.193,-.26],.055);
      bulb(arm,gold,s*.8,-.269,-.269,.15,.12,.11);
      tube(arm,0xcfe4eb,[s*.841,-.22,-.27],[s*1.47,.896,-.33],.092,cone)
    }
  }
  piece(body,new T.CylinderGeometry(.428,.49,1.28,36),coat,0,1.84,0,1,1,.88);
  for(let y of [1.26,1.34])ring(gold,y,.495,.029,.443);
  for(let i=0;i<3;i++){
    let y=1.64+i*.244;
    cord(red,[[-.337,y,-.287],[0,y-.096,-.429],[.337,y,-.287]],.027);
    for(let s of [-1,1])bulb(body,gold,s*.337,y,-.287,.044,.044,.044)
  }
  ring(chin,2.798,.45,.723,.414);
  for(let i=0;i<26;i++){
    let a=i*tau/26;
    tube(body,beard,[.4*sin(a),2.75,.35*cos(a)],[.786*sin(a),2.36+.14*cos(i*4),.66*cos(a)],.164,cone)
  }
  for(let j=-4;j<=4;j++)tube(body,beard,[j*.094,2.59,-.37],[j*.115,2.05+.079*abs(j),-.532],.114,cone);
  bulb(body,chin,0,2.543,-.385,.462,.108,.144);
  bulb(body,black,0,2.71,-.411,.39,.145,.102);
  for(let j=-3;j<=3;j++)for(let s of [-1,1])bulb(body,ivory,j*.097,2.71+s*.078,-.492+.005*j*j,.057,.041,.023);
  for(let s of [-1,1]){
    bulb(body,ivory,s*.17,2.984,-.412,.124,.065,.038);
    bulb(body,black,s*.144,2.979,-.45,.038,.052,.022);
    tube(body,black,[s*.065,2.859,-.45],[s*.76,3.019,-.471],.105,cone);
    tube(body,black,[s*.031,3.004,-.418],[s*.355,3.093,-.348],.061,cone)
  }
  bulb(body,chin,0,2.902,-.451,.098,.085,.092);
  piece(body,new T.CylinderGeometry(.555,.467,.94,36),coat,0,3.572,0,1,1,1);
  bulb(body,coat,0,4.03,0,.555,.093,.555);
  ring(ivory,3.14,.491,.077);ring(red,3.44,.512,.057);
  bulb(body,black,0,3.11,-.41,.44,.038,.28,[-.07,0,0]);
  let badge=new T.Shape();
  for(let j=0;j<10;j++){let a=j*PI/5,r=j%2?.097:.194;badge[j?'lineTo':'moveTo'](r*sin(a),r*cos(a))}
  badge.closePath();piece(body,new T.ExtrudeGeometry(badge,{depth:.04,bevelEnabled:false}),red,0,3.763,-.568,1,1,1);
  for(let s of [-1,1])bulb(body,gold,s*.39,3.44,-.326,.05,.05,.05);
  weld([body,...arms,...legs]);block(x,z,.61,4.2);
  return {root,body,arms,legs,barrier:solid.at(-1),hp:115}
}
