// Sections are [position along spine, centre height, half width, half depth].
function anatomy(){
  const unit=new T.SphereGeometry(1,20,14);
  const muscle=(g,c,...v)=>piece(g,unit,c,...v);
  function loft(g,c,profile,vertical=false,offset=0){
    const curves=[0,1,2,3].map(j=>profile.map(row=>row[j]));
    let rows=[],last=profile.length-1;
    for(let i=0;i<=last*3;i++){
      const n=min(last-1,Math.floor(i/3)),u=i/3-n;
      let [d,b,w,h]=curves.map(arr=>{
        const a=arr[max(0,n-1)],b=arr[n],c=arr[n+1],d=arr[min(last,n+2)];
        return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a)))
      });
      rows.push(Array.from({length:20},(_,j)=>{
        const a=tau*j/20,x=max(.001,w)*cos(a)+offset,y=b+max(.001,h)*sin(a);
        return vertical?[x,d,y]:[x,y,d]
      }))
    }
    return piece(g,skinMesh(rows),c,0,0,0,1,1,1)
  }
  function horn(g,c,start,bend,end,r,tip=.002,flat=1){
    const path=new T.QuadraticBezierCurve3(new V(...start),new V(...bend),new V(...end));
    const axes=path.computeFrenetFrames(9,false);
    let rows=Array.from({length:10},(_,i)=>{
      const t=i/9,w=r*(1-t)+tip*t,centre=path.getPointAt(t);
      return Array.from({length:10},(_,j)=>{
        const a=tau*j/10;
        return centre.clone().addScaledVector(axes.normals[i],w*cos(a)).addScaledVector(axes.binormals[i],flat*w*sin(a)).toArray()
      })
    });
    piece(g,skinMesh(rows),c,0,0,0,1,1,1)
  }
  return {loft,horn,muscle}
}
function naturalFinish(root,kind,hideColors){
  const samples=hideColors.map(c=>new T.Color(c));
  const hide=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78});
  hide.customProgramCacheKey=()=>kind;
  hide.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float coat; varying float hideMask; varying vec3 localPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      hideMask=coat; localPoint=position;`);
    shader.fragmentShader=`varying float hideMask; varying vec3 localPoint;
    float hash3(vec3 v){v=fract(v*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
    float mottling(vec3 p){
      vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(hash3(a),hash3(a+vec3(1,0,0)),f.x),mix(hash3(a+vec3(0,1,0)),hash3(a+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash3(a+vec3(0,0,1)),hash3(a+vec3(1,0,1)),f.x),mix(hash3(a+vec3(0,1,1)),hash3(a+vec3(1,1,1)),f.x),f.y),f.z);
    }
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 q=localPoint;
      float spots=mottling(q*6.2),grain=mottling(q*26.);
      float surface=0.;
      ${kind==='reptile'?`
        vec3 sc=q*44.+spots;
        float cells=length(fract(sc)-.5);
        float ridge=smoothstep(.38,.62,cells);
        float bars=smoothstep(.64,.88,sin(q.z*16.+spots*3.4+q.y*3.)*.5+.5)*smoothstep(.05,.63,spots);
        surface=(.39*spots+.22*grain-.22*ridge-.43*bars-.15);
      `:kind==='bristle'?`
        surface=.27*spots-.19+.16*mottling(vec3(q.x*201.,(q.y-.35*q.z)*156.,q.z*34.));
      `:`
        float feather=sin(q.y*426.+q.z*241.+spots*12.);
        surface=.26*spots+.13*grain-.21+feather*.085;
      `}
      diffuseColor.rgb*=1.+surface*hideMask;
    `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=clamp(.66-.21*surface,.38,.94);`)
  };
  root.traverse(m=>{
    if(!m.isMesh)return;
    const c=m.geometry.attributes.color,mask=new Float32Array(c.count);
    for(let i=0;i<c.count;i++){
      if(samples.some(v=>abs(v.r-c.getX(i))+abs(v.g-c.getY(i))+abs(v.b-c.getZ(i))<.002))mask[i]=1
    }
    m.geometry.setAttribute('coat',new T.BufferAttribute(mask,1));m.material=hide
  })
}
function pastureAnimal(kind,x,z,seed){
  const {muscle:m,loft,horn}=anatomy();
  const root=group(scene,x,height(x,z),z),body=group(root),legs=[],tail=group(body);
  const [skin,trim,size,hip,neck]={
    cow:[0xf1e7d6,0x302b28,1.36,.896,.29],pig:[0xe29a87,0x934c43,1.04,.51,.04],
    sheep:[0xe0d4b7,0x40352e,1.07,.67,.18],goat:[0xccaa7f,0x594238,.99,.755,.33],
    llama:[0xb58b60,0x59382b,1.21,.833,.79],donkey:[0x80796e,0x393331,1.27,.92,.47],
    horse:[0x99512d,0x3b201b,1.49,.97,.482],turkey:[0x55362f,0x9a5638,1.32,.367,.264],
    rooster:[0xb24822,0x163b39,1.24,.344,.226],chicken:[0xf7edde,0xbc8458,1.04,.325,.168],
    goose:[0xece9da,0xd5c8b4,1.48,.315,.48],duck:[0x755843,0x18564c,1.16,.29,.165]
  }[kind];
  const pig=kind==='pig',horse=kind==='horse',equid=horse||kind==='donkey',sheep=kind==='sheep',cow=kind==='cow',llama=kind==='llama',goat=kind==='goat',bird=hip<.5;
  const ink=0x211b1b,cream=0xe6d8b9,beak=0xe89726,red=0xba221c;
  const head=group(body,0,hip+neck,bird?-.22:pig?-.604:equid?-1.015:-.797);
  function eyes(s,u,y,v,r){
    m(head,ink,u*s,y,v,r*.64,r,r);
    m(head,0xfff1d3,(u+r*.552)*s,y+r*.29,v-r*.23,r*.14,r*.17,r*.15)
  }
  if(!bird){
    const width=pig?.337:equid?.289:.364;
    const color=sheep?trim:skin;
    loft(body,skin,[[-.673,hip,.072,.175],[-.49,hip,width*.93,.341],[-.251,hip-.035,width,.358],[.031,hip-.042,width,.371],[.293,hip-.017,width*.98,.339],[.488,hip,width,.339],[.66,hip,.113,.182]]);
    loft(body,skin,[[head.position.z-.035,hip+neck,.104,.132],[head.position.z+.11,hip+neck*.889,.145,.177],[-.52,hip+.121,.209,.272],[-.27,hip+.015,.218,.301]]);
    const len=pig?.408:llama?.272:equid?.451:.357;
    const w=pig?.221:cow?.202:.154;
    loft(head,color,[[-len,-.132,.087,.074],[-len*.83,-.114,w*.735,.103],[-len*.52,-.043,w*.753,.137],[-.072,.023,w,.187],[.026,.036,w*.96,.176],[.153,0,.057,.097]]);
    m(head,pig?0xbc685f:equid||llama?0x503d32:goat?0x544637:cow?0xc28579:trim,0,-.123,-len,w*.657,.085,.061);
    for(let s of [-1,1]){
      eyes(s,w*.873,.047,-.135,.024);
      m(head,ink,s*w*.31,-.107,-len-.052,.014,.022,.01);
      let ear=kind==='donkey'?.338:pig?.145:.187;
      m(head,color,s*w*.844,.168,.017,.064,ear*.714,.042,[.22,0,-s*(cow||sheep?1.13:.51)]);
      m(head,pig?0xa2514a:trim,s*w*.897,.174,-.016,.037,ear*.562,.017,[.22,0,-s*(cow||sheep?1.13:.51)]);
      if(goat||cow)horn(head,0x88725a,[s*.09,.153,-.02],[s*.165,.391,.022],[s*.229,goat?.425:.36,goat?.29:.021],.049);
      for(let j=0;j<2;j++){
        let leg=group(root,s*width*.655,hip,j?-.416:.412);legs.push(leg);
        const k=j?-1:1;
        loft(leg,skin,[[-hip+.06,.002,.048,.054],[-hip*.76,.018,.04,.041],[-hip*.52,.076*k,.061,.069],[-hip*.32,-.042*k,.089,.109],[-hip*.141,-.043*k,.126,.169],[.082,0,.12,.156],[.177,0,.069,.106]],true);
        m(leg,ink,0,-hip+.047,-.016,.061,.046,.082)
      }
      if(cow){
        for(let j=0;j<6;j++)m(body,trim,s*(width-.035),hip+.094*sin(j*4),-.46+j*.177,.071,.121+.075*abs(cos(j)),.119,[j,0,0]);
        m(body,0xe2a89b,s*.067,hip-.29,.251,.115,.14,.131)
      }
    }
    if(goat)horn(head,trim,[0,-.176,-.265],[0,-.253,-.23],[0,-.39,-.191],.048);
    if(sheep||llama)for(let i=0;i<58;i++){
      let a=i*2.4,l=i%8/7;
      m(body,skin,width*.857*sin(a),hip+.29*cos(a),l-.5,.119,.137,.146)
    }
    if(equid)for(let i=0;i<13;i++)m(body,trim,.008*sin(i*2),hip+.287+neck*i/15,-.425-.036*i,.042,.117,.074,[.62,0,0]);
    tail.position.set(0,hip+.139,.594);
    if(pig){
      let pts=Array.from({length:27},(_,j)=>new V(.048*cos(j*.42),.047*sin(j*.42),j*.007));
      piece(tail,new T.TubeGeometry(new T.CatmullRomCurve3(pts),30,.014,6,false),skin,0,0,0,1,1,1)
    }else horn(tail,equid?trim:skin,[0,0,0],[0,.045,.185],[0,goat||llama?.196:-hip*.874,.232],equid?.105:.041,.019)
  }else{
    let water=kind==='goose'||kind==='duck',turkey=kind==='turkey',rooster=kind==='rooster';
    const neckColor=kind==='duck'?trim:turkey?0x8b5f6a:rooster?0xd47b22:skin;
    loft(body,skin,[[-.243,hip,.036,.062],[-.161,hip,.163,.171],[.04,hip-.021,.191,.195],[.239,hip+.018,.117,.138],[.325,hip+.087,.022,.027]]);
    loft(body,neckColor,[[hip-.074,-.134,.132,.133],[hip+.067,-.164,.108,.105],[hip+neck*.68+.046,-.17,.064,.069],[hip+neck+.071,-.219,.051,.077]],true);
    m(head,neckColor,0,.049,-.011,.084,.092,.114);
    if(water)m(head,beak,0,.026,-.154,.064,.026,.098);
    else{
      horn(head,beak,[0,.043,-.092],[0,.025,-.148],[0,.006,-.189],.044);
      m(head,red,0,-.034,-.093,.029,turkey?.098:.052,.026);
      for(let j=0;j<5;j++)m(head,red,0,.143-.006*abs(j-2),.021*j-.066,.015,rooster?.062:.031,.021)
    }
    for(let s of [-1,1]){
      eyes(s,.074,.064,-.054,.015);
      let leg=group(root,s*.068,hip-.033,0);legs.push(leg);
      tube(leg,beak,[0,0,0],[0,-hip+.053,.016],.015);
      for(let k=-1;k<=1;k++)tube(leg,beak,[0,-hip+.051,.016],[k*.047,-hip+.039,-.101],.011);
      if(water)m(leg,beak,0,-hip+.048,-.031,.049,.012,.072);
      for(let j=0;j<9;j++)m(body,j%4===0?trim:skin,s*(.152+.011*sin(j)),hip+.085-.02*j,.058+.013*j,.031,.048,.161,[-.23+j*.021,0,0])
    }
    tail.position.set(0,hip+.057,.191);
    for(let j=-6;j<=6;j++){
      let a=j*.142,l=turkey?.272:rooster?.243:.102;
      m(tail,j%2?trim:skin,sin(a)*l,l*cos(a)*.86,.107,.046,l,.033,[turkey?.28:.95,0,-a,'ZXY'])
    }
  }
  weld([body,head,tail,...legs]);naturalFinish(root,bird?'feathers':'bristle',[skin,trim]);root.scale.setScalar(size);
  return {root,body,head,legs,tail,kind,pig:!bird,hip,neck,home:root.position.clone(),angle:seed*2.4,goal:seed*2.4,phase:seed,wait:1+seed%4,pace:0}
}
