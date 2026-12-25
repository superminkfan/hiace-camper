// Растительность и камни объединены в инстансы. Ветки каждого яруса образуют рваную кромку.
function flora7(g,id,r){
 const winter=id===6,sea=id===0,river=id===2,town=id===4;
 const needles=new T.BufferGeometry(),verts=[],hues=[];
 const put=(p,k)=>{verts.push(...p);hues.push(k,k,k)};
 for(let level=0;level<9;level++){
  const y=.18+.084*level,w=.201*(1-level*.094),N=29,ring=[];
  for(let i=0;i<N;i++){
   let a=i*2*pi/N+level,rad=w*(.58+r()*.46);
   ring.push([sin(a)*rad,y+r()*.051,cos(a)*rad])
  }
  for(let i=0;i<N;i++){
   const a=ring[i],b=ring[(i+1)%N],k=.68+r()*.33;
   put(a,k);put(b,k);put([0,Math.min(1.084,y+.242),0],1.19);
   put(b,.57);put(a,.57);put([0,y+.024,0],.46)
  }
 }
 needles.setAttribute('position',new T.Float32BufferAttribute(verts,3));needles.setAttribute('color',new T.Float32BufferAttribute(hues,3));needles.computeVertexNormals();
 const flat=mat(0xffffff,0,1,{flatShading:true,envMapIntensity:.16});
 const twig=mat(0xffffff,0,1,{vertexColors:true,envMapIntensity:.18});
 const chunks=[],dummy=new T.Object3D();
 function pile(geo,m,shadow=true){
  const values=[];chunks.push({geo,m,shadow,values});
  return (x,y,z,s,h,d,c,a=0,b=0)=>{
   dummy.position.set(x,y,z);dummy.scale.set(s,h,d);dummy.rotation.set(b,a,0);dummy.updateMatrix();
   values.push([dummy.matrix.clone(),new T.Color(c)])
  }
 }
 const pine=pile(needles,twig),bark=pile(new T.CylinderGeometry(.56,1,1,7),flat),rock=pile(new T.DodecahedronGeometry(1,0),flat);
 const leaf=pile(new T.IcosahedronGeometry(1,0),flat),grass=pile(new T.ConeGeometry(1,1,3),flat,false);
 const isWater=(x,z)=>(sea||river)&&x< -6.68-.45*sin(.71*z)&&(sea||x> -18);
 for(let j=0;j<(town?0:sea?106:230);j++){
  let a=r()*pi*2,d=(id===1||winter?11.7:12.45)+r()*18,x=sin(a)*d,z=cos(a)*d;
  if(isWater(x,z)||sea&&x< -4||z>0&&x>0&&d<14||id===3&&r()<.68||id===5&&d<15)continue;
  const h=(3.1+r()*5.6)*(id===3?.72:1);
  bark(x,h*.32-.2,z,h*.021,h*.69,h*.021,0x624536);
  if((id===1||river||id===5)&&r()<.28){
   for(let i=0;i<8;i++){
    const a=pi*.775*i,rad=h*.17;
    leaf(x+rad*sin(a),h*(.56+.04*i),z+rad*cos(a),rad*1.21,rad*1.41,rad,[0x789244,0x829d55,0x456637,0x799142][i%4],a)
   }
  }else{
   const a=r()*6,k=h*(.84+r()*.32);
   pine(x,0,z,k,h,k,[0x234838,0x365944,0x436748,0x1b4038][j%4],a);
   if(winter)pine(x,h*.059,z,k*.912,h*.99,k*.912,0xd9e6ef,a)
  }
 }
 if(!town)for(let i=0;i<510;i++){
  const a=r()*2*pi,d=4+r()*12,x=sin(a)*d,z=cos(a)*d;
  if(isWater(x,z)||d<5.6&&x>-.5&&abs(z)<4.4)continue;
  const R=(.047+r()**4*(id===3?1.2:.49))*clamp((d-4)*.26,.1,1);
  rock(x,.01,z,R,R*(.48+r()*.55),R*(.71+r()*.43),winter?0xdae2e8:[0x777164,0x938776,0x544f45][i%3],a)
 }
 if(!town&&!winter)for(let j=0;j<(sea?330:1350);j++){
  let a=r()*pi*2,d=2.86+r()*9,x=sin(a)*d,z=cos(a)*d;
  if(isWater(x,z)||sea&&x< -4||d<5.25&&x>-.87||x>1&&abs(z)<2.57&&d<6.45)continue;
  const h=.058+r()*.19;
  for(let i=0;i<7;i++){
   const f=r()*6.28,k=h*(.42+.59*r());
   grass(x+.112*sin(f),k*.38,z+.112*cos(f),.016,k,.023,sea?0x9e9951:[0x7d9137,0x9f9e48,0x496b39,0x98a85a][i%4],f,.28+r()*.56)
  }
  if(j%8===0)leaf(x,h*.71,z,.035,.021,.036,j%3?0xffdda0:0xf9f6ec)
 }
 for(const {geo,m,shadow,values} of chunks){
  if(!values.length)continue;
  const part=new T.InstancedMesh(geo,m,values.length);
  values.forEach(([a,c],i)=>{part.setMatrixAt(i,a);part.setColorAt(i,c)});
  part.receiveShadow=true;part.castShadow=shadow;g.add(part)
 }
}
function settlement7(g,id,r){
 const city=id===4,houses=group(g);
 const lights=unlit7(0xffde90),stone=mat(0xb3ada0),greenery=mat(0x567344);
 const bodies=[0x9c8073,0x8c9393,0xcac1aa,0x9d9a95].map(c=>mat(c));
 const carPaint=[mat(0xc58552),mat(0x748f98),mat(0xe9e9df),mat(0x82423b)];
 if(city){
  for(let i=-5;i<6;i++)for(let j of both)box(houses,white,i*2.92-.004,.003,j*3.86,.079,.008,4.76);
  for(let z of [-6.25,6.25])box(houses,white,0,.003,z,31,.008,.072);
  for(let i=0;i<36;i++){
   let a=pi*2*i/36,d=23+r()*7,x=sin(a)*d,z=cos(a)*d,H=5+Math.floor(r()*11)*1.6;
   let b=group(houses,x,H/2,z);b.rotation.y=a;
   box(b,bodies[i%4],0,0,0,4.9,H,5);
   box(b,stone,0,H*.5,0,5,.3,5.1);
   for(let j=2;j<H-.4;j+=1.62)for(let k=-1;k<=1;k++)
    box(b,r()<.25?lights:trim,k*1.42,j-H/2,-2.523,.921,.88,.065)
  }
  for(let i of both)for(let j of both){
   const x=i*7.42,z=j*7.3;
   cyl(houses,steel,x,2.4,z,.075,4.8);box(houses,trim,x,4.8,z,.41,.186,1.2,.06);
   box(houses,lights,x,4.705,z,.32,.052,1.1)
  }
 }
 for(let i=0;i<(city?9:4);i++){
  let x=city?(i%2?1:-1)*(7.3+2.92*(i%3)):i%2?10:-12,z=city?(i<5?-3.8:3.8):i<2?-6:6;
  let a=group(houses,x,0,z);a.rotation.y=city?0:pi*.5;
  const m=carPaint[i%4];
  box(a,m,0,.64,0,1.828,.749,4.4,.221);
  box(a,trim,0,1.125,-.163,1.702,.819,2.85,.247);box(a,m,0,1.52,-.163,1.614,.106,2.671,.039);
  for(let s of both){
   box(a,m,s*.849,1.242,-.084,.049,.52,.121);
   box(a,red,s*.61,.766,-2.192,.43,.161,.044,.019);
   box(a,white,s*.61,.766,2.192,.43,.161,.044,.019);
   for(let q of both){
    cyl(a,rubber,.851*s,.327,1.361*q,.335,.207,'x',18);cyl(a,alu,.962*s,.327,1.361*q,.203,.022,'x',12)
   }
  }
  if(city)continue;
  const hut=group(houses,x*.81,0,z-.73);hut.rotation.y=pi/2;
  if(i===1){hut.position.set(-7.3,0,-2.11);a.position.set(-10.7,0,-.8)}
  if(i===0){hut.position.set(-6.48,0,-9.6);a.position.set(-6,0,-12)}
  for(let s of both){
   box(hut,i%2?honey7:greenery,.711*s,.893,0,.063,2.35,2.624).rotation.z=s*.67;
   box(hut,stone,.83*s,.47,0,.057,.96,2.53)
  }
  box(hut,trim,0,.624,0,1.655,1.27,2.57);
  for(let s of both)cyl(hut,stone,1.48*s,1.26,1.32,.031,2.52);
  box(hut,lights,0,2.512,1.32,2.996,.036,.034)
 }
 batch(houses,[]);houses.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
 g.userData.townLights=lights
}
function landscape7(id){
 if(!landscapes7[id]){
  skyDome7();
  const g=landscapes7[id]=group(earth7),r=random7(20017+id*715);
  terrain7(g,id,r);
  if(id!==4)ridges7(g,id,r);
  flora7(g,id,r);
  if(id===4||id===5)settlement7(g,id,r)
 }
 landscapes7.forEach((g,i)=>g.visible=i===id)
}
