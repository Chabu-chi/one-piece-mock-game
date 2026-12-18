// Tapered locks follow the scalp at the root and lift away at their tips.
function captainHead(head,skin,ink,form,oval,line){
  head.scale.set(.883,.89,.9);
  form(head,skin,[[-.176,.008,.014,0,-.082],[-.165,.045,.053,0,-.064],[-.136,.086,.084,0,-.046],[-.087,.133,.116,0,-.028],[-.039,.146,.135,0,-.017],[.01,.155,.149],[.069,.155,.148],[.137,.122,.124],[.17,.052,.055]]);
  const hair=group(head),eyes=[],black=0x171723;
  oval(hair,black,0,.092,.036,.173,.159,.169);
  oval(hair,black,0,.037,.089,.149,.143,.113);
  function tuft(a,b,c,w,color){
    let path=new T.QuadraticBezierCurve3(new V(...a),new V(...b),new V(...c));
    let rows=[],guide=new V(...b).normalize();
    for(let j=0;j<12;j++){
      let t=j/11,p=path.getPoint(t),tangent=path.getTangent(t);
      let side=tangent.clone().cross(guide).normalize(),out=side.clone().cross(tangent);
      let width=w*(.74+.34*sin(t*PI))*(1-.997*t**1.43);
      rows.push(Array.from({length:12},(_,k)=>{
        let u=k*PI/6;
        return p.clone().addScaledVector(side,width*cos(u)).addScaledVector(out,width*.55*sin(u)).toArray()
      }))
    }
    piece(hair,skinMesh(rows),color,0,0,0,1,1,1)
  }
  const palette=[0x16141f,0x201e29,0x252434,0x13121c,0x22202b];
  for(let layer=0;layer<3;layer++)for(let i=0;i<23;i++){
    let a=(i+.45*layer+.25*sin(i*3.84))*tau/23,u=sin(a),v=cos(a),t=a+.3+.13*cos(i*7);
    if(layer===0&&v>.57)continue;
    let ear=abs(cos(t))<.25;
    let h=[ear?.036:-.074-.042*sin(i*4),.079+.051*sin(i*2.6),.204+.055*cos(i*3.7)][layer],r=[.179,.204,.179][layer];
    if(ear&&layer===0)continue;
    tuft([u*.084,.094+layer*.036,-v*.081],[.198*u,.135+layer*.061+.016*cos(i*4),-v*.19],
      [r*sin(t),h+.034*v,-r*cos(t)],.05-layer*.002,palette[(i+layer)%5])
  }
  const fringe=[[-.14,-.163,-.029],[-.128,-.096,.039],[-.102,-.135,.016],[-.076,-.048,.076],[-.059,-.007,.027],[-.014,.044,.064],[.032,.018,.103],[.054,.09,.071],[.081,.15,.036],[.126,.139,.018],[.135,.158,-.032]];
  fringe.forEach(([x,tip,y],i)=>{
    let depth=.167-.039*(x/.15)**2;
    tuft([x*.73,.197,-.073],[x,.15,-depth-.044],[tip,y,-depth+.009],.034+i%3*.007,palette[i%5])
  });
  for(let k of [-1,1]){
    oval(head,skin,k*.162,-.019,.006,.032,.052,.026,[0,0,-k*.26]);
    oval(head,0xd07c58,k*.172,-.018,-.013,.016,.033,.008);
    line(head,0xf1a47b,[[k*.164,-.033,-.023],[k*.157,-.009,-.025],[k*.17,.001,-.023]],.005);
    let eye=group(head,k*.065,.006,-.14);eyes.push(eye);eye.rotation.y=-k*.385;
    oval(eye,ink,0,.002,0,.044,.044,.014);
    oval(eye,0xfff8eb,0,0,-.002,.042,.041,.015);
    oval(eye,0x120f17,-k*.003,.003,-.017,.0105,.013,.003);
    oval(eye,0xffffff,-k*.004,.009,-.02,.0032,.003,.001);
    line(head,0x211620,[[k*.015,.047,-.154],[k*.052,.059,-.15],[k*.09,.065,-.13],[k*.122,.06,-.097]],.005);
  }
  // Left cheek stitches, short nose and asymmetric mouth.
  line(head,0x693d35,[[.052,-.045,-.147],[.087,-.054,-.127],[.117,-.049,-.098]],.0027);
  for(let j of [0,1])line(head,0x512e27,[[.08+.017*j,-.06,-.134+.013*j],[.077+.017*j,-.044,-.134+.013*j]],.0023);
  form(head,skin,[[-.048,.008,.008,0,-.15],[-.037,.019,.024,0,-.163],[-.027,.011,.028,0,-.161],[.028,.008,.014,0,-.138]]);
  line(head,0x5a2c25,[[-.058,-.089,-.134],[-.026,-.082,-.143],[.02,-.083,-.145],[.052,-.09,-.136]],.0032);
  return {hair,eyes}
}
function captainCoat(body,skin,red,form,oval,line,gold){
  let jacket=group(body),coatRows=[];
  form(body,skin,[[.899,.116,.095],[1.016,.119,.084],[1.117,.125,.086],[1.208,.15,.099],[1.308,.198,.108],[1.371,.196,.094],[1.4,.145,.081],[1.441,.058,.049]]);
  for(let k of [-1,1]){
    oval(body,skin,k*.076,1.307,-.073,.092,.061,.044);
    for(let j=0;j<3;j++)oval(body,skin,k*.037,1.045+j*.073,-.074,.041,.044,.024);
    line(body,0xaa553e,[[k*.091,1.296,-.119],[k*.061,1.261,-.115],[k*.033,1.243,-.109],[0,1.211,-.104],[-k*.027,1.177,-.099],[-k*.073,1.132,-.078]],.008);
    line(body,0xeec996,[[k*.085,1.423,.015],[k*.13,1.4,-.082],[k*.064,1.337,-.132],[0,1.271,-.132]],.005);
    line(body,0x9b7650,[[0,1.272,-.137],[k*.009,1.232,-.139],[k*.018,1.201,-.136]],.004);
  }
  oval(body,0xdac298,0,1.269,-.135,.011,.014,.011);
  const profile=[[.744,.258,.216,.052,.97],[.796,.242,.19,.05,.94],[.885,.209,.167,.036,.9],[.915,.192,.154,.028,.86],[.992,.166,.128,.01,.774],[1.041,.155,.113,0,.764],[1.132,.17,.118,0,.688],[1.236,.194,.137,0,.66],[1.333,.221,.139,0,.668],[1.393,.218,.112,0,.765],[1.424,.139,.107,0,.77],[1.459,.106,.096,.004,.82]];
  for(let [y,w,d,z,open] of profile){
    let row=[];
    for(let j=0;j<=64;j++){
      let a=open+(tau-open*2)*j/64,tail=clamp((.97-y)*4.7,0,1);
      let fold=.006*sin(12*a+y*3)+.004*sin(19*a-y*5)+.008*tail*cos(a*9);
      row.push([(w+fold)*sin(a),y+tail*.02*sin(a*7),z-(d+fold)*cos(a)])
    }
    coatRows.push(row)
  }
  piece(jacket,skinMesh(coatRows,false),red,0,0,0,1,1,1);
  for(let j of [0,64]){
    line(jacket,0x8d1322,coatRows.map(row=>row[j]),.0055);
    line(jacket,0xf44436,coatRows.map(row=>row[j===0?1:63]),.0021)
  }
  line(jacket,0x94162a,coatRows[0],.005);
  for(let j=0;j<4;j++){
    let [x,y,z]=coatRows[5+j][1];
    oval(jacket,0x824820,x,y,z-.005,.018,.018,.01);
    oval(jacket,gold,x,y+.002,z-.011,.015,.015,.009)
  }
  form(body,0xf3ad1a,[[.878,.205,.181],[.902,.202,.177],[.986,.187,.157],[1.007,.183,.156]]);
  for(let j=0;j<8;j++){
    let a=j*.014;
    oval(body,j%2?0xffc122:0xf9b719,0,.898+a,0,.209-a*.185,.016,.18-a*.197,[.016*cos(j),0,.034*sin(j*.7)])
  }
  return jacket
}
function animateDetails(actor){
  const cloth=actor.jacket.children[0].geometry,verts=cloth.attributes.position,initial=verts.array.slice();
  const tail=actor.sash.children[0].geometry,ribbon=tail.attributes.position,flat=ribbon.array.slice();
  const hem=actor.hair;
  return t=>{
    let moving=clamp(velocity.length()/9,0,1),flap=.17+moving*.83;
    let blink=(t*1.13)%4.7;
    for(let eye of actor.eyes)eye.scale.y=1-.965*exp(-((blink-2.1)**2)/.0019);
    hem.rotation.x=-.065*moving+.02*sin(phase*2)*moving;
    for(let i=0;i<initial.length;i+=3){
      const w=clamp((1.02-initial[i+1])*3.64,0,1),a=initial[i]*16+t*7;
      verts.array[i]=initial[i]+w*.016*sin(a+2)*flap;
      verts.array[i+1]=initial[i+1]+w*(.032*moving+.017*flap*cos(a));
      verts.array[i+2]=initial[i+2]+w*(.126*moving+.028*sin(a)*flap)
    }
    verts.needsUpdate=true;
    for(let i=0;i<flat.length;i+=3){
      const v=-flat[i+1];
      ribbon.array[i]=flat[i]+flap*v*.136*sin(t*11-v*12);
      ribbon.array[i+2]=flat[i+2]+flap*v*.24*sin(t*10-v*17)
    }
    ribbon.needsUpdate=true
  }
}
