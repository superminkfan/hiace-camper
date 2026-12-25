
const photoset=/*PHOTOS*/;
let current=0;const byId=id=>document.getElementById(id);
function choose(i){current=(i+photoset.length)%photoset.length;let [desc,source,uri]=photoset[current];
byId('photo').src=uri;byId('photo').alt=desc;byId('desc').textContent=desc;byId('origin').textContent=source;byId('count').textContent=(current+1)+' / '+photoset.length;
Array.from(byId('thumbs').children).forEach((b,j)=>b.toggleAttribute('aria-current',j===current));
byId('thumbs').children[current]?.scrollIntoView({block:'nearest',inline:'center'})}
byId('photos').onclick=()=>{
 if(!byId('thumbs').children.length)photoset.forEach(([text,src,im],i)=>{let b=document.createElement('button'),img=new Image();img.alt=text;img.src=im;img.loading='lazy';b.append(img);b.onclick=()=>choose(i);byId('thumbs').append(b)});
 byId('gallery').showModal();choose(current)};
byId('prev').onclick=()=>choose(current-1);byId('next').onclick=()=>choose(current+1);
byId('details').onclick=()=>byId('info').showModal();
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
byId('info').onclick=e=>{if(e.target===byId('info')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
byId('gallery').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){choose(current+(e.key==='ArrowRight'?1:-1));e.preventDefault()}};
let tx=0;byId('photo').ontouchstart=e=>{tx=e.touches.length===1?e.touches[0].clientX:null};
byId('photo').ontouchend=e=>{if(tx!==null&&absdiff(tx,e.changedTouches[0].clientX)>55)choose(current+(tx>e.changedTouches[0].clientX?1:-1))};
function absdiff(a,b){return Math.abs(a-b)}
window.addEventListener('error',()=>{if(!byId('loading').hidden){byId('loading').hidden=true;byId('failed').hidden=false}});
