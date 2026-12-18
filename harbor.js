function skyDome(){
  const sky=new T.Mesh(new T.SphereGeometry(540,48,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 v){vec2 p=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(p),h(p+vec2(1.,0.)),f.x),mix(h(p+vec2(0.,1.)),h(p+1.),f.x),f.y);}
    float clouds(vec2 p){float f=0.,a=.5;for(int i=0;i<6;i++){f+=a*n(p);p=p*2.09+1.5;a*=.51;}return f;}
    void main(){vec3 d=normalize(v);float t=max(d.y,0.);
    vec3 sky=mix(vec3(.86,.94,1.),vec3(.12,.49,.87),pow(smoothstep(0.,.82,t),.55));
    vec2 p=d.xz*2.4/(t+.09);float m=clouds(p);
    vec3 cloud=mix(vec3(.73,.83,.93),vec3(1.,.99,.97),smoothstep(.48,.63,clouds(p+.15)));
    sky=mix(sky,cloud,smoothstep(.51,.568,m)*smoothstep(.02,.16,t));
    gl_FragColor=vec4(sky,1.);}`
  }));scene.add(sky);return sky
}
function plazaFloor(){
  const c=document.createElement('canvas');c.width=c.height=1024;
  let pen=c.getContext('2d');pen.fillStyle='#a69078';pen.fillRect(0,0,1024,1024);
  for(let j=0;j<16;j++)for(let i=-1;i<9;i++){
    let u=i*128+(j%2)*64,v=j*64;
    pen.fillStyle='hsl('+range(29,38)+',37%,'+range(68,80)+'%)';
    pen.beginPath();pen.roundRect(u+1,v+1,126,62,range(3,9));pen.fill();
    pen.fillStyle='#fff1c989';pen.fillRect(u+7,v+1,111,2);
    if(rnd()<.23){pen.beginPath();pen.moveTo(u+52,v);pen.lineTo(u+63,v+25);pen.lineTo(u+54,v+31);pen.lineTo(u+75,v+57);pen.strokeStyle='#77543e55';pen.stroke()}
  }
  let data=pen.getImageData(0,0,1024,1024);
  for(let i=0;i<data.data.length;i+=4){let a=range(-10,10);for(let k=0;k<3;k++)data.data[i+k]+=a}
  pen.putImageData(data,0,0);
  surfaceWear(pen);let map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(7,7);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  let geo=new T.CircleGeometry(28,96);geo.rotateX(-PI/2);
  let floor=new T.Mesh(geo,new T.MeshStandardMaterial({map}));floor.receiveShadow=true;floor.position.set(-58,3.018,58);scene.add(floor)
}
function town(){
  plazaFloor();
  const stone=0xead1a1,trim=0xffeaca,wood=0x6e3b29,dark=0x25344a,brass=0xe8a435;
  const box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,20),effects=[];
  const cube=(c,x,y,z,w,h,d,r)=>add(box,c,x,y,z,w,h,d,r);
  const arch=new T.Shape();arch.moveTo(-.5,0);arch.lineTo(.5,0);arch.lineTo(.5,1.08);arch.absarc(0,1.08,.5,0,PI,false);arch.closePath();
  const door=new T.ExtrudeGeometry(arch,{depth:.12,bevelEnabled:false});
  function house(x,z,w,floors,c,roof,angle=0,lean=0){
    let origin=new T.Object3D();origin.position.set(x,2.97,z);origin.rotation.set(0,angle,lean,'YXZ');origin.updateMatrix();
    function part(g,color,u,y,v,b,h,d,r){
      let q=new T.Quaternion().setFromEuler(new T.Euler(...(r||[0,0,0]))).premultiply(origin.quaternion);
      add(g,color,...new V(u,y,v).applyMatrix4(origin.matrix).toArray(),b,h,d,q)
    }
    const rect=(...args)=>part(box,...args);
    let H=3.65*floors+.4,D=3.2;
    rect(c,0,H*.5-1,0,w,H+2,D*2);
    for(let j=0;j<=floors;j++){
      let y=j*3.65;
      rect(stone,0,y+.1,0,w+.42,.31,D*2+.51);
      rect(wood,0,y-.11,0,w+.16,.1,D*2+.23);
      if(j===floors)break;
      for(let side of [-1,1])rect(trim,side*(w/2-.16),y+1.89,D,.36,3.35,.34);
      let count=Math.floor(w/2.25);
      for(let i=0;i<count;i++){
        let u=(i-(count-1)/2)*2.27,v=D+.03,base=y+.93;
        let entry=!j&&i===Math.floor(count/2);
        if(entry)base=.18;
        let a=entry?1.72:1.24;
        part(door,trim,u,base,v,a,a,1);
        part(door,entry?wood:dark,u,base+.1,v+.12,a-.19,a-.19,1);
        rect(stone,u,base,v+.12,a+.32,.18,.45);
        rect(stone,u,base+.52*a,v+.25,a*.81,.069,.07);
        rect(stone,u,base+.68*a,v+.25,.063,1.34*a,.07);
        if(!entry){
          for(let k of [-1,1])rect(roof,u+k*.82,base+.73,v+.05,.29,1.43,.13);
          if(j===1){
            rect(stone,u,base-.1,v+.36,1.95,.21,.87);
            rect(dark,u,base+.62,v+.75,1.95,.082,.08);
            for(let k=-3;k<=3;k++)rect(dark,u+k*.29,base+.28,v+.75,.043,.65,.04)
          }
        }
      }
    }
    for(let k of [-1,1]){
      rect(roof,0,H+.72,k*1.87,w+.9,.23,4.44,[k*.5,0,0]);
      for(let i=0;i<14;i++)part(cyl,roof,(i-6.5)*w/13,H+.83,k*1.87,.107,4.44,.107,[PI/2+k*.5,0,0]);
    }
    rect(roof,0,H+1.74,0,w+1,.32,.36);
    rect(stone,w*.32,H+1.65,-1.4,.88,2.46,.8);rect(wood,w*.32,H+2.9,-1.4,1.08,.3,1.1);
    for(let i=-1;i<=1;i++){let v=new V(i*w*.31,0,0).applyMatrix4(origin.matrix);block(v.x,v.z,3.6,H+2)}
  }
  let styles=[[0x3c91a8,0x314368],[0xd28450,0xab3a32],[0x92ad63,0xad5330],[0xd95961,0x71385d],[0xe9af45,0x287d8e]];
  for(let k of [-1,1])for(let j=0;j<4;j++){
    house(-58+k*(19+j%2),44+j*10,9.6,2+(j+2+(k+1)/2)%3,...styles[(j+1+k)%5],-k*PI/2,j===2?k*.09:0)
  }
  for(let k of [-1,1]){
    house(-58+k*12.5,37,9.6,k<0?3:2,...styles[k+1],0,k>0?.25:0);
    house(-58+k*10,80,12,3,...styles[3+k],PI);
    let x=-58+6*k;
    add(cyl,stone,x,9,36,2.5,14,2.5);block(x,36,2.5,20);
    for(let h of [4,10,15,16])add(cyl,trim,x,h,36,2.81,.37,2.81);
    add(cone,k<0?0x1c7591:0x9f3746,x,19.5,36,3.15,7,3.15);
    for(let j=0;j<10;j++){let a=j*tau/10;add(door,dark,x+2.5*sin(a),11.7,36+2.5*cos(a),.9,1.45,1,[0,a,0])}
    rod(brass,[x,22,36],[x,25,36],.075);cube(0xe53c32,x+.92,24.4,36,1.85,1,.07);
    for(let j=0;j<8;j++)cube(stone,x,3.58+j,36,5,.989,4);
  }
  cube(stone,-58,13,36,12,4,4);cube(trim,-58,15,36,12,.45,4.5);
  for(let i=0;i<17;i++){let a=i*PI/16;cube(i===8?brass:trim,-58+4*cos(a),10+4*sin(a),38.1,.86,1.2,.5,[0,0,a-PI/2])}
  for(let i=-5;i<=5;i++)cube(stone,-58+i,15.6,36,.64,1.12,4);
  for(let j=0;j<2;j++){
    let z=45+j*27;
    for(let i=0;i<=34;i++){
      let x=-75+i,y=12.5+(i-17)**2*.014;
      if(i)rod(wood,[x-1,12.5+(i-18)**2*.014,z],[x,y,z],.027);
      add(cone,[0xf23d28,0xffbe23,0x24aab0,0xffedc9][i%4],x,y-.56,z,.415,1.1,.055,[PI,0,.24*sin(i)])
    }
  }
  for(let k of [-1,1]){
    for(let index=0;index<3;index++){
      let x=-58+k*range(10,13),z=46+index*10;
      block(x,z,2.6,2.6);
      for(let i=0;i<42;i++){
        let a=range(-2.7,2.7),b=range(-2.6,2.6),r=range(.24,1.24);
        add(rock,[0x908478,0x716866,0xb2997a,0x68534b][i%4],x+a,3+r*.45,z+b,r,r*range(.65,1.6),r*.88,[0,i,a]);
        if(i%6===0)cube(wood,x+a,4,z+b,.24,.22,3.8,[a,b,0])
      }
      for(let j=0;j<4;j++)effects.push([x+range(-2,2),4,z+range(-2,2)]);
    }
  }
  for(let i=0;i<140;i++){
    let x=range(-76,-40),z=range(38,79);
    if(abs(x+58)<5&&abs(z-58)<13)continue;
    for(let j=0;j<15;j++)add(cone,[0x5a831c,0x819f26,0xb4bc3d][j%3],x+range(-.52,.52),3.1,z+range(-.43,.43),.041,range(.2,.56),.027,[range(-.6,.6),j,.31])
  }
  return effects
}
function flames(sources){
  const ignite=flameSheets(sources);
  let embers=new T.InstancedMesh(rock,new T.MeshBasicMaterial({color:0xffda53}),sources.length*7);
  let obj=new T.Object3D();embers.frustumCulled=false;scene.add(embers);
  function put(batch,i,x,y,z,r,h,rot){
    obj.position.set(x,y,z);obj.rotation.set(0,i,rot);obj.scale.set(r,h,r);obj.updateMatrix();batch.setMatrixAt(i,obj.matrix)
  }
  return t=>{
    sources.forEach(([x,y,z],j)=>{
      for(let k=0;k<7;k++){
        let i=j*6+k,a=(t*.27+i*.47)%1;
        let e=(t*.66+k*.27+j*.39)%1;
        put(embers,j*7+k,x+e+sin(i+e*2),y+e*3.7,z+cos(i),.025,.066,-.5)
      }
    });
    embers.instanceMatrix.needsUpdate=true;ignite(t)
  }
}
function masonry(geo){
  let material=new T.MeshLambertMaterial();
  if(!geo.isBoxGeometry&&geo.type!=='BoxGeometry'&&geo!==rock)return material;
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 worldPoint;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldPoint=(instanceMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader='varying vec3 worldPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 uvWall=vec2(worldPoint.x+worldPoint.z,worldPoint.y);
    vec2 bricks=uvWall*vec2(1.17,2.35);bricks.x+=.5*mod(floor(bricks.y),2.);
    vec2 edge=abs(fract(bricks)-.5);
    float joint=smoothstep(.445,.5,max(edge.x,edge.y));
    float tile=fract(sin(dot(floor(bricks),vec2(18.1,76.7)))*317.51);
    float grime=.5+.5*sin(uvWall.x*2.1+sin(uvWall.y*1.7)+cos(uvWall.y*4.2));
    float grain=fract(sin(dot(floor(uvWall*82.),vec2(44.17,7.13)))*443.4);
    diffuseColor.rgb*=.735+.21*tile+.135*grain-.23*joint+.125*grime;`);
  };
  return material
}
function ocean(){
  let mesh=new T.Mesh(new T.PlaneGeometry(3900,3900),new T.ShaderMaterial({
    uniforms:{clock:{value:0}},
    vertexShader:`varying vec3 world; void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader:`varying vec3 world;uniform float clock;
    float hash(vec2 p){return fract(sin(dot(p,vec2(71.2,98.7)))*8278.27);}
    float noise(vec2 p){
      vec2 v=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(v),hash(v+vec2(1.,0.)),f.x),mix(hash(v+vec2(0.,1.)),hash(v+1.),f.x),f.y);
    }
    void main(){
      vec2 uv=world.xz;float a=atan(uv.y,uv.x);
      float coast=length(uv)-183.-9.*sin(a*7.)-6.*cos(a*11.);
      float n=noise(uv*.055+clock*.04)+.34*noise(uv*.2-clock*.1);
      float chop=noise(uv*vec2(.61,1.71)+clock*.44);
      float ripple=noise(uv*vec2(1.15,2.71)-clock*.25);
      vec3 c=mix(vec3(.016,.27,.67),vec3(.07,.8,.82),exp(-abs(coast)*.026));
      c=mix(c,vec3(.055,.62,.68),1.-smoothstep(-22.,0.,coast));
      c+=.12*(n-.5)+.054*(chop-.4);
      float edge=coast+chop*.67+.51*sin(.8*clock+uv.y*.45);
      c=mix(c,vec3(.85,.99,1.),.8*(1.-smoothstep(.1,1.32,abs(edge-.46))));
      c+=.42*smoothstep(1.58,1.85,chop+ripple);
      float fog=smoothstep(260.,590.,distance(cameraPosition,world))*(1.-smoothstep(75.,145.,cameraPosition.y));
      gl_FragColor=vec4(mix(c,vec3(.81,.91,.99),fog),1.);
    }`
  }));mesh.rotation.x=-PI/2;return mesh
}
