function surfaceWear(ctx){
  const noise=document.createElement('canvas');noise.width=noise.height=256;
  const n=noise.getContext('2d');
  let tex=n.createImageData(256,256);
  for(let i=0;i<tex.data.length;i+=4){
    let l=range(0,255);tex.data.set([l*.84,l*.76,l*.7,255],i)
  }
  n.putImageData(tex,0,0);
  ctx.save();ctx.globalCompositeOperation='overlay';
  for(let s of [256,512,1024,2048,4096]){
    ctx.globalAlpha=.22;
    for(let i=0;i<1024;i+=s)for(let j=0;j<1024;j+=s)ctx.drawImage(noise,i,j,s,s)
  }
  ctx.restore();
  for(let i=0;i<38;i++){
    let x=rnd()*1024,y=rnd()*1024;
    ctx.beginPath();ctx.moveTo(x,y);
    for(let j=0;j<13;j++){
      x+=range(-10,12);y+=range(0,6);
      ctx.lineTo(x,y)
    }
    ctx.strokeStyle='#65413063';ctx.lineWidth=range(.5,1.75);ctx.stroke()
  }
}
function ruinDetails(){
  const bricks=new T.BoxGeometry(),wall=[0xc78c62,0xb5734c,0xe1b479,0x915d44],debris=[0x564e4b,0x856955,0x966a4e,0xb39672,0x574239];
  const timber=0x55321e;
  for(let sign of [-1,1]){
    for(let j=0;j<3;j++){
      let x=-58+sign*(10+j%2*2),z=46+j*10;
      for(let n=0;n<125;n++){
        let a=rnd()*tau,r=range(.9,5),l=range(.035,.26)*(1.24-r*.11);
        add(rock,debris[n%5],x+cos(a)*r,3.03+l*.17,z+sin(a)*r,l*1.6,l,l*1.3,[a,r,1])
      }
      for(let i=0;i<54;i++){
        let a=range(-3.3,3.3),b=range(-2.7,2.7);
        let y=3.23+1.68*exp(-.2*(a*a+b*b));
        add(bricks,wall[i%4],x+a,y,z+b,.62,.27,.31,[a,b,.48*cos(i)])
      }
      for(let i=0;i<6;i++){
        let base=x+range(-2,2);
        add(bricks,i%2?timber:0x38241b,base,4.4,z+range(-2,1),.13,range(3.3,5.9),.17,[range(-1,1),1,range(-1,1)])
      }
      for(let i=0;i<17;i++){
        let u=x+sign*range(-5,-2.5),v=z+range(-4.5,4.5);
        for(let k=0;k<9;k++)add(cone,[0x555923,0x909940,0x3e6221,0x5f7d22][k%4],u+.16*cos(k),3.128,v+.11*sin(k),.024,range(.19,.61),.041,[.45*sin(k),1,.3*cos(k)])
      }
    }
    for(let j=0;j<12;j++){
      let x=-58+sign*(6.6+j*.51),z=40.2+sign*.19*j;
      for(let k=0;k<4+sin(j*.79)*3;k++){
        add(bricks,wall[(j+k)%4],x+(k%2)*.24,3.23+k*.297,z,.5,.277,.48,[.024*j,sign*.26,.02*k])
      }
    }
    for(let j=0;j<2;j++){
      let u=-58+sign*(14.75-.9*j),v=59+j*12;
      add(pole,timber,u,3.65,v,.432,1.35,.416);
      for(let k=0;k<3;k++)add(pole,0x313035,u,3.15+k*.43,v,.446-k*.034,.087,.414-k*.03);
      add(bricks,0xa56831,u-sign*.9,3.45,v,.87,.9,.85);
      for(let a of [-1,1]){
        add(bricks,0x603d28,u-sign*.9,3.45,v+.446,1.09,.103,.06,[0,0,a*.77]);
        add(bricks,0x704129,u-sign*.9,3.45+a*.384,v+.45,.91,.09,.064)
      }
    }
  }
  for(let j=0;j<8;j++){
    let x=-61+(j%2)*6,y=3.47+Math.floor(j/2)*1.48;
    add(bricks,0xd3ab7c,x,y,38,.49,.47,.58)
  }
  // Roughened cliff faces behind the port.
  for(let i=0;i<18;i++){
    let x=-95+range(-6,7),z=range(28,78),h=range(9,32);
    add(rock,[0x796660,0x785f57,0x60565a][i%3],x,h*.36,z,range(3,6),h*.68,range(5,9),[.03,i,.061]);
    add(leaf,0x42642a,x,h*.98,z,6,2.1,6);
    block(x,z,5,h)
  }
}
function forestCover(){
  const blade=new T.PlaneGeometry(1,1,2,3),p=blade.attributes.position;
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i);
    p.setXYZ(i,x*(1.13-3.98*y*y),y,.29*y*y+.087*abs(x))
  }
  blade.computeVertexNormals();
  let clusters=[];
  for(let o of solid){
    let h=o.top-height(o.x,o.z);
    if(h<12||h>33||o.r>2.56||inTown(o.x,o.z))continue;
    for(let i=0;i<14;i++){
      let a=i*2.4,l=h*range(.17,.31),r=h*.132;
      let x=o.x+sin(a)*l,z=o.z+cos(a)*l,y=o.top-h*range(.06,.24);
      add(leaf,[0x206545,0x49763c,0x658d28][i%3],x,y,z,r,r*.72,r);
      if(i%3===0)clusters.push([x,y,z,r])
    }
    if(o.x%3<1){
      for(let k=0;k<4;k++){
        let a=k*1.4,r=range(.95,1.35)*o.r;
        let x=o.x+sin(a)*r,z=o.z+cos(a)*r;
        rod(0x375929,[x,o.top-h*.35,z],[x,o.top-h*range(.56,.95),z],.045)
      }
    }
  }
  let detail=new T.InstancedMesh(blade,new T.MeshLambertMaterial({side:T.DoubleSide}),clusters.length*18);
  let index=0,obj=new T.Object3D();
  for(let [x,y,z,r] of clusters)for(let k=0;k<18;k++){
    let a=k*2.4,l=range(.7,1.1)*r;
    obj.position.set(x+sin(a)*l,y+range(-.47,.34)*r,z+cos(a)*l);
    obj.rotation.set(-1.07,a,.32,'YXZ');obj.scale.set(.47,1.38,.84);obj.updateMatrix();
    detail.setMatrixAt(index,obj.matrix);detail.setColorAt(index++,new T.Color([0x85a637,0x51833b,0x527738][k%3]))
  }
  detail.receiveShadow=true;scene.add(detail)
}
function atmosphere(){
  const c=document.createElement('canvas');c.width=c.height=128;
  let pen=c.getContext('2d'),gradient=pen.createRadialGradient(64,64,0,64,64,64);
  for(let [x,a] of [[0,1],[.2,.76],[.47,.31],[.74,.077],[1,0]])gradient.addColorStop(x,'rgba(255,255,255,'+a+')');
  pen.fillStyle=gradient;pen.fillRect(0,0,128,128);
  const soft=new T.CanvasTexture(c),glow=[],smoke=[];
  const haze=new T.SpriteMaterial({map:soft,depthWrite:false,color:0xff5a11,blending:T.AdditiveBlending});
  function shadow(x,z,w,d,opacity,y=3.028){
    let m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x301c19,map:soft,transparent:true,opacity,depthWrite:false}));
    m.rotation.x=-PI/2;m.position.set(x,y,z);m.scale.set(w,d,1);scene.add(m);return m
  }
  const contact=shadow(0,0,1.24,.79,.53);
  for(let f of battle.foes)f.shadow=shadow(f.root.position.x,f.root.position.z,2.7,1.93,.59);
  for(let k of [-1,1])for(let j=0;j<3;j++){
    let x=-58+k*(10+j%2*2),z=46+j*10;
    shadow(x,z,14,13,.94);shadow(x-k*1.3,z,11,8,.71);
    for(let i=0;i<3;i++){
      let m=new T.Sprite(haze);m.position.set(x-k*2.16,4+.41*i,z+i-1);scene.add(m);glow.push(m)
    }
    for(let i=0;i<12;i++){
      let m=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,color:0x49363b,depthWrite:false}));
      m.position.set(x,4,z);scene.add(m);smoke.push({x,z,m})
    }
  }
  let positions=new Float32Array(340*3),geo=new T.BufferGeometry();
  for(let i=0;i<positions.length;i+=3){positions[i]=range(-24,24);positions[i+1]=range(.1,15);positions[i+2]=range(-24,24)}
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  let dust=new T.Points(geo,new T.PointsMaterial({size:.092,map:soft,transparent:true,color:0xffed98,opacity:.72,depthWrite:false,blending:T.AdditiveBlending}));
  dust.position.set(-58,3,58);scene.add(dust);
  let steam=new T.Mesh(new T.RingGeometry(.74,1,38),new T.MeshBasicMaterial({color:0xffe8bc,side:T.DoubleSide,transparent:true,depthWrite:false}));
  steam.rotation.x=-PI/2;steam.visible=false;scene.add(steam);
  let prevAir=false,shock=0;
  return (t,dt)=>{
    let ground=height(p.x,p.z);
    contact.position.set(p.x,ground+(inTown(p.x,p.z)?.029:.049),p.z);
    contact.material.opacity=.53*exp(-max(0,p.y-ground)*.77);
    for(let f of battle.foes){f.shadow.visible=!!f.hp;f.shadow.position.x=f.root.position.x;f.shadow.position.z=f.root.position.z}
    if(prevAir&&!travel.airborne){steam.position.copy(contact.position);shock=.31}
    prevAir=travel.airborne;shock-=dt;steam.visible=shock>0;
    if(steam.visible){steam.scale.setScalar(.39+(.31-shock)*3.8);steam.material.opacity=shock*1.2}
    dust.position.y=3+sin(t*.53);dust.rotation.y=.073*t;
    glow.forEach((m,i)=>m.scale.setScalar(4.35+.44*sin(t*13+i*2)+.27*cos(t*23+i)));
    smoke.forEach(({m,x,z},i)=>{
      let u=(t*.18+i*.147)%1;
      m.position.set(x+u*u*3+cos(3*i+u)*1.67,4+u*9,z+sin(i*3));m.scale.setScalar(2.47+5*u);
      m.material.opacity=.27*sin(PI*u);m.material.rotation=u+i
    })
  }
}
function flameSheets(sources){
  let clock={value:0};
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock},vertexShader:`
    varying vec2 uvFire;
    varying float seed;
    void main(){
      uvFire=uv;
      seed=instanceMatrix[3].x*4.47;
      vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      center.xy+=position.xy;
      gl_Position=projectionMatrix*center;
    }`,
    fragmentShader:`
    varying vec2 uvFire;varying float seed;uniform float clock;
    float hash(vec2 q){return fract(sin(dot(q,vec2(41.09,89.231)))*1832.17);}
    float noise(vec2 p){
      vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),a.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),a.x),a.y);
    }
    void main(){
      vec2 p=vec2(uvFire.x,uvFire.y);
      float y=p.y;
      vec2 q=vec2(5.*p.x+seed,3.*y-clock*2.8);
      float t=.61*noise(q)+.28*noise(q*2.3)+.11*noise(q*5.8);
      float x=abs(p.x-.5+.1*y*sin(y*7.+clock*4.+seed));
      float heat=1.-y*1.14-1.85*x+t*1.39-.59;
      float a=smoothstep(.16,.38,heat)*smoothstep(.0,.18,y)*(1.-smoothstep(.8,1.,y));
      vec3 color=mix(vec3(1.,.17,.008),vec3(1.,.75,.05),smoothstep(.2,.77,heat));
      color=mix(color,vec3(1.,1.,.69),smoothstep(.65,1.08,heat));
      gl_FragColor=vec4(color,a);
    }`});
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(2.24,3.16),material,sources.length*3);
  sources.forEach(([x,y,z],i)=>{
    for(let j=0;j<3;j++)mesh.setMatrixAt(i*3+j,new T.Matrix4().makeTranslation(x+cos(i+j)*.54,y+.72+j*.09,z+sin(i+j)*.61))
  });scene.add(mesh);
  return t=>clock.value=t
}
