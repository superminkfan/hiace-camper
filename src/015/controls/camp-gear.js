const honey7=mat(0xe4a45f),sand7=mat(0xf1dfbb),pine7=mat(0x285751),spice7=mat(0xba5534),wood7=mat(0xab6843),char7=mat(0x533d33),tube7=mat(0x354144,.39,.45);
const flame7=unlit7(0xff9437),ember7=unlit7(0xffce68);
let blaze7;
function table7(g){
 for(let i=0;i<11;i++)box(g,i%3?honey7:wood7,(i-5)*.11,.721,0,.105,.032,.693,.007);
 for(let i of both){
  rod(g,tube7,[-.524,.683,i*.282],[.524,.683,i*.282],.018);
  for(let j of both){
   rod(g,alu,[.523*j,.025,i*.282],[-.209*j,.69,i*.282],.016);
   box(g,tube7,.523*j,.027,i*.282,.073,.042,.053,.009);
   cyl(g,tube7,j*.151,.371,i*.297,.023,.032,'z');
   rod(g,tube7,[.539*j,.679,-.321],[.539*j,.679,.321],.021)
  }
  cyl(g,spice7,.314*i,.79,.135,.05,.101);
  cyl(g,sand7,.314*i,.841,.135,.051,.003);
  cyl(g,char7,.314*i,.843,.135,.046,.002);
  ring(g,spice7,.314*i,.799,.189,.026,.006,'x');
  cyl(g,sand7,.314*i,.749,-.137,.113,.02,'y',32,.122);
  ring(g,tea,.314*i,.761,-.137,.109,.0025,'y')
 }
 box(g,pine7,0,.741,0,.289,.006,.704,.001);
 for(let j of both){
  box(g,pine7,0,.673,.351*j,.29,.145,.007,.002);
  for(let k=0;k<3;k++)box(g,sand7,0,.617+k*.007,.356*j,.286,.003,.003)
 }
 cyl(g,steel,0,.851,.016,.067,.219,'y',24,.049);cyl(g,tube7,0,.975,.016,.049,.043);
 ring(g,tube7,.068,.88,.014,.052,.009,'z')
}
function chair7(g,m){
 for(let s of both){
  for(let k of both){
   const x=s*(.25+.015*k);
   rod(g,tube7,[x,.025,k*.26],[x,.569,-k*.235],.014);
   box(g,gasket,x,.031,k*.26,.055,.049,.061,.012);
   cyl(g,steel,x,.316,-.015,.026,.047,'x')
  }
  rod(g,alu,[s*.25,.417,-.19],[s*.25,.978,-.349],.013);
  box(g,honey7,s*.25,.597,-.019,.063,.029,.549,.012);
  rod(g,tube7,[-.248,.402,.206*s],[.248,.402,.206*s],.012);
  line(g,sand7,[[s*.239,.42,.224],[s*.239,.406,-.17],[s*.239,.94,-.344]],.008)
 }
 grid(g,m,12,8,(u,v)=>[(u-.5)*.488,.413-.044*sin(pi*u)*sin(pi*v),.228-.434*v]);
 grid(g,m,14,9,(u,v)=>[(u-.5)*.49,.409+v*.533,-.19-.151*v-.045*sin(pi*u)*sin(pi*v)]);
 for(let j=0;j<3;j++)box(g,sand7,0,.849+j*.018,-.323-j*.005,.482,.006,.009,.002);
 box(g,m,0,.381,.224,.488,.073,.016,.008)
}
function cooler7(g){
 box(g,pine7,0,.208,0,.623,.395,.406,.041,4);
 box(g,sand7,0,.419,0,.649,.088,.427,.031);
 for(let i of both){
  box(g,tube7,i*.177,.37,.217,.06,.098,.021,.006);
  box(g,alu,i*.325,.304,0,.03,.063,.211,.009)
 }
 box(g,honey7,0,.224,.209,.18,.059,.012,.005)
}
function hearth7(g,r){
 for(let i=0;i<13;i++){
  const a=pi*2*i/13;
  let stone=mesh(g,new T.DodecahedronGeometry(1),i%2?liner:grey,.394*sin(a),.067,.394*cos(a));
  stone.scale.set(.108,.076+.05*r(),.099);stone.rotation.y=a
 }
 cyl(g,char7,0,.03,0,.376,.052);
 for(let i=0;i<8;i++){
  const a=pi*i/4,x=sin(a),z=cos(a);
  rod(g,i%2?char7:wood7,[x*.342,.108,z*.342],[-x*.11,.292,-z*.11],.051);
  rod(g,honey7,[x*.342,.108,z*.342],[x*.349,.105,z*.349],.044)
 }
 blaze7=group(g);
 for(let j=0;j<17;j++){
  const a=2*pi*j/17,d=r()*.199,h=.39+r()*.238-d*.98;
  grid(blaze7,j%3?flame7:ember7,7,5,(u,v)=>{
   const w=.083*(1-v)*(.82+.41*sin(4*v));
   return [sin(a)*d*(1-v*.64)+w*sin(u*pi*2)+sin(a+v*5)*.049*v,.139+v*h,cos(a)*d*(1-v*.64)+w*cos(u*pi*2)]
  })
 }
}
// Туристы с объёмной одеждой, рюкзаком, ботинками и вязаной шапкой.
function hiker7(g,m,h){
 const suit=group(g);suit.scale.setScalar(h/1.76);
 const skin=mat(0xc78663),trousers=mat(0x2d3f4b),hat=m===spice7?pine7:honey7;
 function limb(a,b,r,coat){rod(suit,coat,a,b,r,13);ell(suit,coat,...b,r,r,r)}
 for(let i of both){
  const knee=[i*.122,.514,i*.058+.036],ankle=[i*.13,.138,i*.108];
  limb([i*.084,.868,0],knee,.092,trousers);limb(knee,ankle,.074,trousers);
  box(suit,char7,i*.13,.081,i*.108+.046,.162,.148,.294,.058,4);
  box(suit,gasket,i*.13,.024,i*.108+.052,.168,.044,.309,.019);
  let elbow=[i*.241,1.129,.032],hand=[i*.169,.994,.177];
  limb([i*.161,1.34,0],elbow,.087,m);limb(elbow,hand,.078,m);
  ell(suit,skin,i*.146,.966,.208,.052,.072,.054);
  line(suit,trousers,[[i*.153,.99,-.151],[i*.168,1.383,-.08],[i*.133,1.369,.109],[i*.167,1.074,.12]],.036,true)
 }
 ell(suit,trousers,0,.899,0,.197,.159,.138);
 box(suit,m,0,1.151,0,.408,.586,.324,.14,5);
 for(let j=0;j<5;j++)box(suit,m,0,.964+j*.089,0,.431,.135,.342,.065,4);
 line(suit,tube7,[[0,.96,.172],[0,1.37,.172]],.007);
 box(suit,trousers,0,1.15,-.205,.327,.461,.22,.076);
 box(suit,wood7,0,1.116,-.314,.251,.278,.043,.02);
 cyl(suit,skin,0,1.467,0,.071,.104);
 ell(suit,skin,0,1.584,.019,.106,.133,.115);
 ell(suit,skin,0,1.568,.133,.021,.024,.021);
 for(let s of both){
  ell(suit,skin,.103*s,1.586,.02,.019,.032,.021);
  ell(suit,tube7,.041*s,1.602,.123,.009,.009,.006)
 }
 ell(suit,char7,0,1.619,-.028,.116,.127,.106);
 ell(suit,hat,0,1.673,.007,.121,.099,.131);
 cyl(suit,hat,0,1.659,.007,.13,.048);
 ring(suit,hat,0,1.444,0,.101,.043,'y')
}
function makeGear7(){
 if(objects7.length)return;
 const r=random7(3551);
 const items=[
  ['Стол',2.45,-.435,90,table7],
  ['Кресло · охра',2.48,.5,178,g=>chair7(g,spice7)],
  ['Кресло · хвоя',2.59,-1.39,-4,g=>chair7(g,pine7)],
  ['Термобокс',1.491,-1.446,90,cooler7],
  ['Костёр',4.08,-1.44,0,g=>hearth7(g,r)],
  ['Турист',3.04,-3.435,43,g=>hiker7(g,spice7,1.74)],
  ['Туристка',1.67,-3.316,64,g=>hiker7(g,honey7,1.64),false],
  ['Кресло · песок',4.21,-.73,180,g=>chair7(g,sand7),false],
  ['Кресло · синее',5.55,-2.04,-92,g=>chair7(g,drape),false]
 ];
 for(const [name,x,z,angle,fn,visible=true] of items){
  const g=group(gear7);fn(g);batch(g,blaze7?[blaze7]:[]);
  g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
  const size=new T.Box3().setFromObject(g,true);
  const corners=[size.min.x,size.max.x].flatMap(a=>[size.min.z,size.max.z].map(b=>V(a,0,b)));
  const footprint=size.getSize(V());
  contact(g,0,.003,0,footprint.x*1.6,footprint.z*1.57,.36,.15);
  objects7.push({name,g,corners,initial:{x,z,angle,visible}})
 }
 resetItems7()
}
function placeObject7(item){
 item.g.visible=item.visible;item.g.position.set(item.x,0,item.z);item.g.rotation.y=item.angle*pi/180;
 item.g.updateMatrixWorld(true);renderer.shadowMap.needsUpdate=true
}
function resetItems7(){
 for(const item of objects7){
  Object.assign(item,item.initial);
  if(site7.place===4&&item.name==='Костёр')item.visible=false;
  placeObject7(item)
 }
}
