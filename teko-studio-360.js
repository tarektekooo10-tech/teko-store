'use strict';

;
// -------- additional-print-zones.js --------
/* TEKO STORE — five approved print islands; expanded green chest, hood and yoke.
   This file ONLY extends the original printable surfaces; it does not alter them.
   Coordinates are normalized to the existing 1122×1402 front/back mockups.
   All edges have a safety inset; final production calibration is still required. */
(()=>{
 'use strict';
 const make=(id,label,polygon,unblocks=[])=>Object.freeze({
  id,label,polygon:Object.freeze(polygon.map(([x,y])=>Object.freeze([x,y]))),
  unblocks:Object.freeze(unblocks)
 });
 const zones=Object.freeze({
  front:[make('front-hood-inner','داخل الكابيشو',[[.43,.15],[.57,.15],[.56,.188],[.44,.188]]),
   make('front-upper-chest','أعلى الصدر',[[.318,.28],[.682,.28],[.72,.345],[.724,.435],[.276,.435],[.28,.345]],['خياطة الرقبة','خياطة الكتف']),
   make('front-pocket-panel','واجهة الجيب الأمامي',[[.37,.59],[.63,.59],[.69,.706],[.69,.775],[.31,.775],[.31,.706]],['الجيب الأمامي'])],
  back:[make('back-hood-outer','الكابيشو من الخلف',[[.403,.14],[.597,.14],[.63,.235],[.57,.28],[.43,.28],[.37,.235]],['الكابيشو','خياطة أسفل الكابيشو']),
   make('back-upper-yoke','أعلى الظهر',[[.29,.353],[.71,.353],[.72,.49],[.28,.49]],['خياطة أسفل الكابيشو'])],
  left:[],right:[]
 });
 function insidePoly(x,y,poly){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [xi,yi]=poly[i],[xj,yj]=poly[j];
   if(((yi>y)!==(yj>y))&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
  }
  return inside;
 }
 function containsRect(rect,polygon){
  if(!rect||![rect.x,rect.y,rect.w,rect.h].every(Number.isFinite)||
     rect.w<=0||rect.h<=0)return false;
  // As with the existing garment polygon checks, validate a fine grid across
  // the complete artwork rectangle, not just its center or top-left corner.
  for(let a=0;a<=6;a++)for(let b=0;b<=6;b++){
   if(!insidePoly(rect.x+rect.w*a/6,rect.y+rect.h*b/6,polygon))return false;
  }
  return true;
 }
 function match(view,rect){
  return (zones[view]||[]).find(z=>containsRect(rect,z.polygon))||null;
 }
 window.TEKO_EXTRA_PRINT=Object.freeze({zones,match,containsRect});
})();



;
// -------- garment.js --------
// TEKO garment in object space. Y runs down, +Z faces the chest, +X is the wearer's left.
const Garment=(()=>{
const {sin,cos,PI,abs,sqrt,exp,pow,min,max,hypot}=Math, tau=2*PI;
const angles={front:0,left:PI/2,back:PI,right:-PI/2};
const bell=x=>exp(-x*x),sp=(v,n)=>Math.sign(v)*pow(abs(v),n);
const pts=[],tris=[];
function surface(m,n,part,fn,closed=true){
 const start=pts.length;
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
  const u=i/m,v=j/n,p=fn(u,v),a=fn(u+.0001,v),b=fn(u-.0001,v),c=fn(u,v+.0001),d=fn(u,v-.0001);
  const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2],X=c[0]-d[0],Y=c[1]-d[1],Z=c[2]-d[2];
  let nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,L=hypot(nx,ny,nz)||1;
  const k=pts.length;pts.push(...p.slice(0,3),nx/L,ny/L,nz/L,p[3]??1,part);
  if(i&&j){const q=k-8*(m+1);tris.push(q-8,q,k,k,k-8,q-8)}
 }
}
function path(values,t){
 const a=max(0,min(values.length-1.000001,t*(values.length-1))),i=a|0,f=a-i;
 const p=values[max(i-1,0)],q=values[i],r=values[i+1],s=values[min(i+2,values.length-1)];
 return q+.5*f*(r-p+f*(2*p-5*q+4*r-s+f*(3*(q-r)+s-p)));
}
function tube(fn,r,part=0,n=60,ao=1){
 surface(10,n,part,(u,t)=>{
 const [x,y,z]=fn(t),a=fn(t-.001),b=fn(t+.001),dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1;
 const h=typeof r==='function'?r(t):r;
 return [x+h*cos(tau*u)*dy/l,y-h*cos(tau*u)*dx/l,z+h*sin(tau*u),ao]
 });
}
function body(u,v){
 const a=tau*u,s=sp(sin(a),.78),c=sp(cos(a),.78),side=abs(s),t=v;
 const y=.259+.781*v+.136*side**2*(1-v)**5+.006*sin(a*3+.3)*v**5;
 const fold=.012*sin(15*a+v*4+.5*sin(v*9))+.007*sin(24*a-v*5)+.005*sin(8*a+v*12);
 const drape=fold*(.12+.46*side+.6*v**6)+.014*sin(41*v+4*s)*v**8
 +.006*sin(16*v+6*s)*side**2+.004*cos(9*v+3*s);
 const w=.293-.16*exp(-v*13)+.016*sin(PI*v)-.005*v**5-.017*v**25;
 const h=.162-.044*exp(-v*14)+.013*sin(PI*v)-.021*v**16;
 return [s*(w+drape),y,c*(h+drape),1-.26*side**6-.31*bell((y-.32)/.055)*bell(s/.55)-.1*bell((y-1.04)/.02)]
}
surface(128,84,1,body);
surface(116,14,0,(u,v)=>{const a=tau*u,k=body(u,1),p=body(u,.963);
 return [p[0]*(1-v)+sp(sin(a),.78)*.265*v,p[1]*(1-v)+(k[1]+.009)*v,p[2]*(1-v)+sp(cos(a),.78)*.137*v,.95-.21*v]});
surface(100,20,4,(u,v)=>{const a=tau*u;return [sin(a)*(.132+.116*v),.292+.125*v+.014*cos(a),cos(a)*(.112+.028*v),.64]});
surface(116,10,0,(u,v)=>{const a=tau*u,k=body(u,1);return [sp(sin(a),.78)*(.264-.006*v),k[1]-.012+.096*v,sp(cos(a),.78)*(.137-.008*v),.91-.2*bell((v-.12)/.08)]});
for(const sign of [-1,1]){
 function sleeve(u,v){
  if(v<.17){
   const f=v/.17,[x,y,z]=sleeve(u,.17);
   return [x*f+sign*.082*(1-f),y*f+.238*(1-f)-.012*sin(f*PI),z*(.68+.32*f),.85+.15*f]
  }
  const a=tau*u,c=cos(a),s=sin(a);
  const k=path([.189,.274,.317,.338,.357,.37,.384,.38],v);
  const y=.283+.753*v+.043*sign*s*(1-v)**3+.032*(1-v)**12+.004*sin(2*a+sign)*v**6;
  const f=(.005*sin(6*a+6*v)+.004*sin(4*a-8*v))*(.6+v)+.008*sin(37*v+2*s+sign)*v**3+.005*sin(59*v+3*c)*v**5;
  const w=path([.056,.102,.103,.098,.096,.094,.09,.069],v)+f;
  return [sign*k+s*w,y,c*(w+.031)-.007*sin(v*PI)+.008*v**4,1-.25*max(0,-sign*s)**3-.11*bell((v-.98)/.025)-.11*bell((v-.17)/.012)]
 }
 surface(68,76,sign>0?2:3,sleeve);
 surface(68,8,0,(u,v)=>{const a=tau*u,p=sleeve(u,.963);return [p[0]*(1-v)+(sign*.38+sin(a)*.065)*v,p[1]*(1-v)+(sleeve(u,1)[1]+.006)*v,p[2]*(1-v)+(.008+cos(a)*.084)*v,.91-.21*v]});
 surface(68,10,0,(u,v)=>{const a=tau*u;return [sign*(.38-.009*v)+sin(a)*(.065-.008*v),sleeve(u,1)[1]-.014+.108*v,.008+cos(a)*(.084-.013*v),.92-.17*bell((v-.13)/.08)]});
 for(const t of [.17,.176])surface(68,5,0,(u,v)=>{let p=sleeve(u,t+.005*v);return [p[0]+.002*sin(tau*u)*sin(PI*v),p[1],p[2]+.002*cos(tau*u)*sin(PI*v),.88]});
}
// Front pouch follows the same folds as the chest.
function pocket(u,v){
 const x=(2*u-1)*(.14+.088*(1-max(0,1-v)**2.6)),y=.714+.274*v;
 let a=Math.asin(sp(x/.32,1/.78))/tau,t=(y-.259)/.781;
 for(let i=0;i<3;i++){let p=body(a,t);a+=(x-p[0])*.36;t+=(y-p[1])*1.16}
 const b=body(a,t),edge=min(u,1-u,v,1-v);
 return [x,y,b[2]+.009+.009*sin(PI*v)+.003*cos(u*11+v*4)+.002*bell(edge/.012),.97-.14*bell((edge-.017)/.012)]
}
surface(60,42,1,pocket);
for(const i of [0,1]){
 tube(t=>pocket(i,t),.0027,1,46,.93);
 tube(t=>pocket(t,i),.0018,1,55,.9);
}
// Wide folded hood, front crossover and a hollow neckline.
function hood(u,v){
 const a=tau*u,c=cos(a),s=sin(a),f=(1+c)/2;
 const y=.315+.04*abs(s)**2+.115*(1-f)-v*(.276-.237*f+.048*abs(s)**2)+.012*sin(3*a+v*3);
 const r=.158+.037*sin(PI*v)-.014*v+.011*sin(3*a+4*v)+.009*sin(12*v+3*s);
 return [s*r+.014*f**6*(v-.5),y,c*(r+.002)-.039*v*(1-f)+.01, .93-.17*bell(v/.14)]
}
surface(100,34,4,hood);
surface(96,16,6,(u,v)=>{let a=tau*u;return [.175*sin(a)*sin(v*PI/2),.35-.083*cos(v*PI/2),.12*cos(a)*sin(v*PI/2),.78]});
surface(100,12,4,(u,v)=>{const q=hood(u,0);return [q[0]*(1-v*.51),q[1]+.025*v,q[2]*(1-v*.51),.65]});
surface(96,16,4,(u,v)=>{let p=hood(u,1);return [p[0]*(1-v),p[1]+.165*v,p[2]*(1-v),.64-.48*v]});
surface(112,12,4,(u,v)=>{const p=hood(u,1),a=tau*u,b=tau*v;return [p[0]+.011*sin(a)*cos(b),p[1]+.012*sin(b),p[2]+.011*cos(a)*cos(b),.95]});
for(const sign of [-1,1]){
 tube(t=>[sign*(.044+.031*sin(t*2.3)+.009*sin(t*7+sign)),.308+t*(.208+.024*sign),.176+.006*sin(t*4+sign)],t=>.0042+.003*bell((t-.91)/.018)-.0013*(t>.94),5,96,.89)
}
const points=new Float32Array(pts),indices=new Uint32Array(tris);
pts.length=tris.length=0;
// Orthographic triangle rasterizer with a depth buffer. No external model or GPU dependency.
let screen=new Float32Array(points.length),depth=new Float32Array(0);
function draw(cv,tint,angle,cord=true,width=1122,inks={},zoom=1,pan=0){
 const w=width,h=Math.round(w*1402/1122);
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const context=cv.getContext('2d'),img=context.createImageData(w,h),rgba=img.data;
 if(depth.length<w*h)depth=new Float32Array(w*h);
 depth.fill(-2,0,w*h);
 const C=cos(angle),S=sin(angle),k=w*zoom;
 for(let i=0;i<points.length;i+=8){
  const x=points[i],y=points[i+1],z=points[i+2],part=points[i+7];
  screen[i]=(x*C-z*S)*k+w/2;screen[i+1]=(y-.625+pan)*k+h/2;screen[i+2]=x*S+z*C;
  let nx=points[i+3]*C-points[i+5]*S,ny=points[i+4],nz=points[i+3]*S+points[i+5]*C;
  if(nz<0){nx=-nx;ny=-ny;nz=-nz}
  const key=max(0,-.49*nx-.61*ny+.62*nz);
  screen[i+3]=points[i+6]*(.615+.53*key+.13*max(0,nx*.84-ny*.4)+.06*pow(1-nz,3));
 }
 const r=parseInt(tint.slice(1,3),16),g=parseInt(tint.slice(3,5),16),b=parseInt(tint.slice(5,7),16);
 for(let j=0;j<indices.length;j+=3){
  const i=indices[j],q=indices[j+1],p=indices[j+2],part=points[i+7];
  if(part===5&&!cord)continue;
  const X=screen[i],Y=screen[i+1],ax=screen[q]-X,ay=screen[q+1]-Y,bx=screen[p]-X,by=screen[p+1]-Y,D=ax*by-ay*bx;
  if(abs(D)<.00001)continue;
  const x0=max(0,Math.ceil(X+min(0,ax,bx))),x1=min(w-1,Math.floor(X+max(0,ax,bx))),y0=max(0,Math.ceil(Y+min(0,ay,by))),y1=min(h-1,Math.floor(Y+max(0,ay,by)));
  const A=by/D,B=-ay/D,E=-bx/D,F=ax/D;
  const side=part===2||part===3,back=points[i+2]<0;
  const tex=part===0||part===6||part===5?null:side?(part===2?inks.left:inks.right):back?inks.back:inks.front;
  const uvIndex=i+(side?2:0),flip=side?(part===2?-1:1):back?-1:1;
  for(let y=y0;y<=y1;y++){
   let a=A*(x0-X)+E*(y-Y),d=B*(x0-X)+F*(y-Y);
   for(let x=x0;x<=x1;x++,a+=A,d+=B){
    const e=1-a-d;if(a<-.00001||d<-.00001||e<-.00001)continue;
    const idx=y*w+x,z=screen[i+2]*e+screen[q+2]*a+screen[p+2]*d;
    if(depth[idx]>=z)continue;
    depth[idx]=z;
    const light=screen[i+3]*e+screen[q+3]*a+screen[p+3]*d;
    let R=r,G=g,H=b;
    if(tex&&(!side||points[i+3]*(part===2?1:-1)>0)){
     const u=.5+flip*(points[uvIndex]*e+points[q+(side?2:0)]*a+points[p+(side?2:0)]*d);
     const l=((u*tex.width|0)+( ((y-h/2)/k+.625-pan)*tex.width|0)*tex.width)*4,alpha=tex.data[l+3]/255;
     if(alpha>0){R+=(tex.data[l]-R)*alpha;G+=(tex.data[l+1]-G)*alpha;H+=(tex.data[l+2]-H)*alpha}
    }
    const grain=(((Math.imul(idx,1597334677)^Math.imul(x+13*y,3812015801))>>>24)-128)*.042;
    const highlight=(light-1)*23+grain+(part===0?sin(x*2.1)*5:0);
    const m=idx*4;rgba[m]=R*light+highlight;rgba[m+1]=G*light+highlight;rgba[m+2]=H*light+highlight;rgba[m+3]=255;
   }
  }
 }
 context.putImageData(img,0,0);
 return cv
}
const make=()=>document.createElement('canvas');
let last;
function still(tint,side,cord,w=1122){
 const key=[tint,side,cord,w].join();
 if(last?.key!==key)last={key,image:draw(make(),tint,angles[side],cord,w)};
 return last.image
}
return {angles,draw,still};
})();


;
// -------- app.js --------
'use strict';
const VIEW_NAMES={front:'الأمام',back:'الخلف',left:'الكم الشمال',right:'الكم اليمين'};
let cords=true;
const cordName=v=>v===false?'بدون حبال':'بحبال';
function prefetchSelectedColor(){}
function loadImages(){drawBackground()}
function loadRealPhoto(name,v){return Garment.still(COLORS.find(c=>c[0]===name)[1],v,cords)}
const SIZES={M:[60,70,58],L:[62,72,60],XL:[64,74,62],'2XL':[66,76,64],'3XL':[68,78,66]};
const COLORS=[['أوف وايت','#e7e7e1'],['عنابي','#551c2c'],['أخضر بترولي','#14302c'],['كريمي بيج','#e5d8c3'],['بني شوكولاتة','#402a29'],['رمادي فاتح','#d5d3cf'],['رمادي أزرق','#77858a'],['بيبي بينك','#efbde1'],['أسود','#1d1d24']];
const DEFAULT_GALLERY=[{id:'g1',name:'TEKO BOLD',text:'TEKO'},{id:'g2',name:'STREET ENERGY',text:'STREET'},{id:'g3',name:'YOUR STYLE',text:'YOUR STYLE'},{id:'g4',name:'NO LIMITS',text:'NO LIMITS'}];
const PRINT_LIMITS={width:40,height:60};
const DEFAULT={price:650,discount:0,gallery:DEFAULT_GALLERY,orders:[]};
const $=id=>document.getElementById(id);
let store;try{store={...DEFAULT,...JSON.parse(localStorage.getItem('teko-store-demo')||'{}')}}catch{store={...DEFAULT}};
let view='front',color=COLORS[1],size='M',designs=[],selectedId=null,history=[],future=[],showTools=true,lastFile=null,dragging=null,toastTimer=null;
const canvas=$('hoodCanvas'),ctx=canvas.getContext('2d',{willReadFrequently:true}),layer=$('designLayer');
const printCanvas=$('printCanvas'),printCtx=printCanvas.getContext('2d');
function persist(){try{localStorage.setItem('teko-store-demo',JSON.stringify(store));return true}catch{notify('مساحة حفظ المتصفح امتلأت. معرض التصميمات هنا محلي ولا يستخدم Supabase؛ قلّل حجم الصور أو عددها.');return false}}
function notify(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',3500)}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
function id(){return 'd'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
// Normalized projection of the garment. Each sleeve owns its own artwork plane.
const torso=[[[.269,.315],[.731,.315],[.75,.52],[.737,.798],[.263,.798],[.25,.52]]];
const arm=[[[.414,.37],[.586,.37],[.58,.61],[.57,.793],[.433,.793],[.42,.61]]];
const PRINT_SURFACES={front:torso,back:torso,left:arm,right:arm};
const areas={
 front:[
  {x:.284,y:.558,w:.433,h:.237,label:'الجيب الأمامي'},
  {x:.382,y:.208,w:.237,h:.051,label:'خياطة الرقبة'},
  {x:.240,y:.806,w:.520,h:.071,label:'حياكة أسفل الهودي'},
  {x:.090,y:.810,w:.170,h:.062,label:'كفة الكم'},
  {x:.740,y:.810,w:.170,h:.062,label:'كفة الكم'},
  {x:.158,y:.330,w:.124,h:.024,label:'خياطة الكتف'},
  {x:.718,y:.330,w:.124,h:.024,label:'خياطة الكتف'}
 ],
 back:[
  {x:.305,y:.080,w:.392,h:.201,label:'الكابيشو'},
  {x:.396,y:.277,w:.208,h:.067,label:'خياطة أسفل الكابيشو'},
  {x:.245,y:.807,w:.510,h:.070,label:'حياكة أسفل الهودي'},
  {x:.096,y:.811,w:.166,h:.063,label:'كفة الكم'},
  {x:.740,y:.811,w:.166,h:.063,label:'كفة الكم'}
 ],
 left:[
  {x:.403,y:.309,w:.257,h:.041,label:'خياطة أعلى الكم'},
  {x:.405,y:.822,w:.210,h:.071,label:'كفة الكم'},
  {x:.266,y:.558,w:.154,h:.196,label:'الجيب'}
 ],
 right:[
  {x:.338,y:.309,w:.259,h:.041,label:'خياطة أعلى الكم'},
  {x:.385,y:.822,w:.210,h:.071,label:'كفة الكم'},
  {x:.588,y:.558,w:.156,h:.196,label:'الجيب'}
 ]
};
function scaleW(){return .66/SIZES[size][0]}
function getBounds(d){const w=d.w*scaleW(),h=d.h*scaleW()*(1122/1402);return{x:d.x,y:d.y,w,h}}
function rotationOf(d){return Number.isFinite(d?.rotation)?d.rotation:0}
function rotatedPoint(b,r,u,v){
 const t=r*Math.PI/180,c=Math.cos(t),s=Math.sin(t),x=(u-.5)*b.w*1122,y=(v-.5)*b.h*1402;
 return [b.x+b.w/2+(x*c-y*s)/1122,b.y+b.h/2+(x*s+y*c)/1402];
}
function rotatedBox(b,r){
 if(!r)return b;
 const pts=[[0,0],[0,1],[1,0],[1,1]].map(([u,v])=>rotatedPoint(b,r,u,v));
 const x=Math.min(...pts.map(p=>p[0])),y=Math.min(...pts.map(p=>p[1]));
 return {x,y,w:Math.max(...pts.map(p=>p[0]))-x,h:Math.max(...pts.map(p=>p[1]))-y};
}
function insideSurface(b,r,poly){
 for(let i=0;i<=6;i++)for(let j=0;j<=6;j++)if(!pointInPoly(...rotatedPoint(b,r,i/6,j/6),poly))return false;
 return true;
}
function hitsZone(b,r,z){
 if(!r)return overlaps(b,z);
 const a=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>rotatedPoint(b,r,u,v));
 const q=[[z.x,z.y],[z.x+z.w,z.y],[z.x+z.w,z.y+z.h],[z.x,z.y+z.h]];
 return [[1,0],[0,1],[a[1][1]-a[0][1],a[0][0]-a[1][0]],[a[2][1]-a[1][1],a[1][0]-a[2][0]]].every(([x,y])=>{
  const p=a.map(v=>v[0]*x+v[1]*y),t=q.map(v=>v[0]*x+v[1]*y);
  return Math.min(...p)<Math.max(...t)&&Math.min(...t)<Math.max(...p);
 });
}
function textSize(d,displayWidth){const b=getBounds(d),boxW=b.w*displayWidth,boxH=b.h*displayWidth*1402/1122,chars=Array.from(d.text||'A').length;return Math.max(8,Math.min(boxH*.74,boxW/Math.max(1,chars*.62)))}
function overlaps(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function pointInPoly(x,y,polygon){
 let inside=false;
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  const xi=polygon[i][0],yi=polygon[i][1],xj=polygon[j][0],yj=polygon[j][1];
  if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;
 }
 return inside;
}
function onPrintablePart(b,targetView){
 return PRINT_SURFACES[targetView].some(poly=>{
  // Check all corners plus intermediate points so the artwork cannot cross a curved edge.
  for(let ix=0;ix<=4;ix++)for(let iy=0;iy<=4;iy++){
   if(!pointInPoly(b.x+b.w*ix/4,b.y+b.h*iy/4,poly))return false;
  }
  return true;
 });
}
function violations(d){
 const base=getBounds(d),r=rotationOf(d),b=rotatedBox(base,r);
 // Approved extra islands override ONLY their named former restriction.
 // Legacy torso/sleeve surfaces and all other stitch restrictions are preserved.
 const extraZone=r?window.TEKO_EXTRA_PRINT?.zones[d.view]?.find(z=>insideSurface(base,r,z.polygon)):window.TEKO_EXTRA_PRINT?.match(d.view,b)||null;
 const crossesHoodAndBack=d.view==='back'&&!extraZone&&
   b.y<areas.back[0].y+areas.back[0].h&&b.y+b.h>.294&&
   hitsZone(base,r,areas.back[0]);
 const result=crossesHoodAndBack?
   [{...b,label:'التصميم عابر بين قماش الكابيشو والظهر؛ انقله بالكامل لإحدى المنطقتين أو صغّره'}]:[];
 result.push(...areas[d.view].filter(zone=>hitsZone(base,r,zone)&&
   !(extraZone&&extraZone.unblocks.includes(zone.label))));
 if(!extraZone&&!(r?PRINT_SURFACES[d.view].some(poly=>insideSurface(base,r,poly)):onPrintablePart(b,d.view)))result.push({...b,label:'خارج القماش أو مساحة الطباعة المتاحة'});
 if(d.w>PRINT_LIMITS.width+.001||d.h>PRINT_LIMITS.height+.001)result.push({...b,label:'تجاوز مقاس الطباعة 40 × 60 سم'});
 return result;
}
function hasErrors(){return designs.some(d=>violations(d).length>0)}
function snapshot(){history.push(JSON.stringify(designs));if(history.length>40)history.shift();future=[]}
function current(){return designs.find(d=>d.id===selectedId)}
function drawBackground(){
 ctx.clearRect(0,0,1122,1402);
 printCtx.clearRect(0,0,printCanvas.width,printCanvas.height);
 ctx.drawImage(loadRealPhoto(color[0],view),0,0);
 $('photoLoading').hidden=true;
 $('hoodCord').value=cords?'yes':'no';
 scheduleInk();
}
$('hoodCord').onchange=e=>{cords=e.target.value==='yes';drawBackground();renderSummary();window.TEKO_DRAFT?.changed()};
// V6: composite print as part of the cloth, not as a flat DOM image.
const inkCache=new Map();
let inkScheduled=false;
function inkAsset(src){
 if(!src)return null;
 let cached=inkCache.get(src);
 if(!cached){
  const image=new Image();cached={image,loaded:false};inkCache.set(src,cached);
  image.onload=()=>{cached.loaded=true;scheduleInk();const d=current();if(d?.src===src)syncInkControls(d);if(d?.template==='check-eyes-photo'&&(src===d.src||src===d.onlyPhoto))window.TEKO_ONLY.sync(d,showTools)};
  image.onerror=()=>inkCache.delete(src);
  image.src=src;
 }
 return cached.loaded||cached.image.complete&&cached.image.naturalWidth?cached.image:null;
}
function artFor(d,sampling=1){
 const box=getBounds(d);
 const w=Math.max(4,Math.round(box.w*1122*sampling)),h=Math.max(4,Math.round(box.h*1402*sampling));
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const p=c.getContext('2d');
 if(d.kind==='image'){
  const im=inkAsset(d.src);if(!im)return null;
  p.drawImage(im,0,0,w,h);
 }else{
  p.fillStyle=d.color||'#ffffff';
  p.textAlign='center';p.textBaseline='middle';
  p.direction=/[\u0600-\u06FF]/.test(d.text||'')?'rtl':'ltr';
  p.font=(Number(d.fontWeight)||900)+' '+Math.round(textSize(d,1122)*(Number(d.fontScale)||1)*sampling)+'px "'+(d.font||'Impact')+'",Arial,sans-serif';
  p.fillText(d.text||'',w*.5,h*.5,w*.97);
 }
 return c;
}
const heartAsset='assets/design-gallery/001-25-10-2026.png';
const heartPreview='assets/templates/heart-initial.webp';
const dateHeartAsset='assets/design-gallery/heart-date.png';
const defaultHeartDate='22/3/2000';
function hasInitial(d){return (d?.src===heartAsset||d?.src===dateHeartAsset)&&typeof d.initials==='string';}
const heartFonts=new Map();
function loadInitialFont(src=heartAsset){
 if(!heartFonts.has(src)){
  const dateHeart=src===dateHeartAsset;
  const font=new FontFace(dateHeart?'TekoArial':'TekoMagneto',dateHeart?'url("assets/templates/heart-arial-bold.woff")':'url("assets/templates/magneto-initials.woff")');
  const promise=font.load().then(loaded=>{
   document.fonts.add(loaded);scheduleInk();
  }).catch(error=>{heartFonts.delete(src);throw error;});
  heartFonts.set(src,{font,promise});
 }
 return heartFonts.get(src).promise;
}
function heartDetails(d){
 const inks=Object.fromEntries(inkFields.filter(k=>d[k]).map(k=>[k,d[k]]));
 if(window.TEKO_ONLY.active(d))return {...inks,template:d.template,caption:d.caption??window.TEKO_ONLY.defaultCaption(d),customPhoto:!!d.onlyPhoto,freeCrop:!!d.freeCrop,zoom:d.zoom||1,panX:d.panX??50,panY:d.panY??50};
 if(!hasInitial(d))return d.inkMap?{inkMap:{...d.inkMap}}:{};
 const data={...inks,initials:d.initials,initialSize:d.initialSize,font:'Magneto Bold'};
 if(d.src===dateHeartAsset)Object.assign(data,{font:'Arial Bold',separator:d.separator,date:d.hideDate?'':d.heartDate});
 return data;
}
function drawFittedText(ctx,text,x,y,width,height,size,ink){
 if(!text)return;
 ctx.save();ctx.font='160px TekoArial';ctx.fillStyle=ink||'#fff';
 const m=ctx.measureText(text);
 const scale=Math.min(width/Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),height/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))*size;
 ctx.translate(x,y);ctx.scale(scale,scale);
 ctx.fillText(text,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
 ctx.restore();
}
// Use the full opening between the two vessels for paired initials.
function drawHeartPair(ctx,letters,separator,size,ink){
 ctx.save();ctx.font='160px TekoArial';ctx.fillStyle=ink||'#fff';
 const glyphs=[letters[0],separator,letters[1]].map((ch,i)=>{
  const m=ctx.measureText(ch),factor=i===1 ? .62 : 1;
  return {ch,m,factor,w:(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)*factor,
   h:(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)*factor};
 });
 const gap=7,width=glyphs.reduce((w,g)=>w+g.w,2*gap);
 const scale=Math.min(216/width,110/Math.max(...glyphs.map(g=>g.h)))*size;
 ctx.translate(456,441);ctx.scale(scale,scale);
 let left=-width/2;
 for(const g of glyphs){
  ctx.save();ctx.translate(left,0);ctx.scale(g.factor,g.factor);
  ctx.fillText(g.ch,g.m.actualBoundingBoxLeft,(g.m.actualBoundingBoxAscent-g.m.actualBoundingBoxDescent)/2);
  ctx.restore();left+=g.w+gap;
 }
 ctx.restore();
}
const initialArtCache=new WeakMap();
const inkFields=['checkFill','heartInk','captionInk','headingInk','letterInk','dateInk'];
function heartArt(d,image){
 if(heartFonts.get(d.src)?.font.status!=='loaded'){loadInitialFont(d.src).catch(()=>notify('تعذر تحميل خط الحروف'));return image;}
 const cached=initialArtCache.get(d);
 const colors=[d.heartInk,d.letterInk,d.dateInk].join();
 if(cached&&cached.colors===colors&&cached.text===d.initials&&cached.size===d.initialSize&&cached.separator===d.separator&&cached.date===d.heartDate&&cached.hidden===d.hideDate)return cached.art;
 const art=document.createElement('canvas');art.width=image.naturalWidth;art.height=image.naturalHeight;
 const p=art.getContext('2d');p.drawImage(image,0,0);
 window.TEKO_ONLY.tint(p,d.heartInk,0,0,art.width,d.src===dateHeartAsset?800:art.height);
 if(d.src===dateHeartAsset){
  // Restore the separate, embedded default letter before applying its own ink.
  p.clearRect(380,384,123,114);p.drawImage(image,380,384,123,114,380,384,123,114);
  const separateLetter=d.initials!=='A'||d.initialSize!==100;
  if(d.initials!=='A'||d.initialSize!==100){
   p.clearRect(380,384,123,114);
   const letters=Array.from(d.initials);
   if(letters.length===2)drawHeartPair(p,letters,d.separator,d.initialSize/100,d.letterInk);
   else drawFittedText(p,d.initials,441.5,441,123,114,d.initialSize/100,d.letterInk);
  }
  if(d.letterInk&&!separateLetter)window.TEKO_ONLY.tint(p,d.letterInk,380,384,123,114);
  if(d.hideDate||d.heartDate!==defaultHeartDate){
   p.clearRect(0,800,art.width,art.height-800);
   if(!d.hideDate)drawFittedText(p,d.heartDate,279,852,art.width*.91,65,1);
  }
  window.TEKO_ONLY.tint(p,d.dateInk,0,800,art.width,art.height-800);
  initialArtCache.set(d,{colors,text:d.initials,size:d.initialSize,separator:d.separator,date:d.heartDate,hidden:d.hideDate,art});
  return art;
 }
 p.font='180px TekoMagneto';p.fillStyle=d.letterInk||'#fff';
 const m=p.measureText(d.initials);
 // Match the lettering box measured on the supplied 680 x 772 reference.
 const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
 const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
 const reference=p.measureText('A');
 const sx=277/(reference.actualBoundingBoxLeft+reference.actualBoundingBoxRight);
 const sy=146/(reference.actualBoundingBoxAscent+reference.actualBoundingBoxDescent);
 const scale=Math.min(1,277/Math.max(1,w*sx),146/Math.max(1,h*sy))*d.initialSize/100;
 p.translate(313.5,370);p.scale(sx*scale,sy*scale);
 p.fillText(d.initials,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
 initialArtCache.set(d,{colors,text:d.initials,size:d.initialSize,art});return art;
}
function drawInk(target,photo,targetView,quality,density=1){
 const sampling=Math.min(3,Math.max(1.5,density*1.5));
 for(const d of designs.filter(item=>item.view===targetView)){
  const art=d.kind==='image'?inkAsset(d.src):artFor(d,sampling);
  if(!art)continue;
  let source=hasInitial(d)?heartArt(d,art):art;
  if(window.TEKO_ONLY.active(d))source=window.TEKO_ONLY.art(d,art,d.onlyPhoto?inkAsset(d.onlyPhoto):null);
  else if(!hasInitial(d)&&d.kind==='image'&&d.inkMap)source=window.TEKO_INKS.art(d,art);
  const base=getBounds(d),r=rotationOf(d),box=rotatedBox(base,r);
  if(r){
   const c=document.createElement('canvas');
   c.width=Math.max(1,Math.ceil(box.w*1122*sampling));c.height=Math.max(1,Math.ceil(box.h*1402*sampling));
   const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
   ctx.scale(c.width/(box.w*1122),c.height/(box.h*1402));
   ctx.translate(box.w*561,box.h*701);ctx.rotate(r*Math.PI/180);
   ctx.drawImage(source,-base.w*561,-base.h*701,base.w*1122,base.h*1402);
   source=c;
  }
  if(photo)window.TEKO_FABRIC.print(target,photo,source,box,quality,density);else target.drawImage(source,box.x*1122,box.y*1402,box.w*1122,box.h*1402);
 }
}
function editorInkWidth(cssWidth,pixelRatio){
 return Math.min(2244,Math.max(1122,Math.ceil(cssWidth*(pixelRatio||1))));
}
function paintInk(){
 const displayWidth=printCanvas.getBoundingClientRect().width;
 if(!displayWidth)return;
 const w=editorInkWidth(displayWidth,window.devicePixelRatio),h=Math.round(w*1402/1122);
 if(printCanvas.width!==w||printCanvas.height!==h){printCanvas.width=w;printCanvas.height=h;}
 printCtx.setTransform(w/1122,0,0,h/1402,0,0);
 printCtx.clearRect(0,0,1122,1402);
 drawInk(printCtx,canvas,view,!dragging&&!nearGesture,w/1122);
}
function scheduleInk(){
 if(inkScheduled)return;inkScheduled=true;
 requestAnimationFrame(()=>{inkScheduled=false;paintInk()});
}
if('ResizeObserver' in window)new ResizeObserver(scheduleInk).observe($('photo'));
window.addEventListener('resize',scheduleInk);
function hex(h){h=h.slice(1);return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function renderColors(){window.TEKO_DRAFT?.changed();$('colors').innerHTML=COLORS.map((c,i)=>`<button class="swatch ${color[0]===c[0]?'selected':''}" data-color="${i}"><i style="background:${c[1]}"></i>${c[0]}</button>`).join('')}
function renderSizes(){$('sizes').innerHTML=Object.keys(SIZES).map(s=>`<button class="chip ${s===size?'selected':''}" data-size="${s}">${s}</button>`).join('');let q=SIZES[size];$('sizeInfo').textContent=`عرض الصدر ${q[0]} سم · طول الهودي ${q[1]} سم · طول الكم ${q[2]} سم`}
// Public catalog entries join the original local demo library without
// modifying browser-stored designs, cart data, or saved customer drafts.
function availableGallery(){
 const publicItems=Array.isArray(window.TEKO_GALLERY_ITEMS)?window.TEKO_GALLERY_ITEMS:[];
 const publicIds=new Set(publicItems.map(item=>item.id));
 return [...publicItems,...store.gallery.filter(item=>!publicIds.has(item.id)&&!window.TEKO_GALLERY_REMOVED?.has(item.id)&&(window.TEKO_GALLERY_REMOVED||!DEFAULT_GALLERY.some(g=>g.id===item.id)))];
}
function renderGallery(){
 $('gallery').innerHTML=availableGallery().map(g=>{
  const name=String(g.title||g.name||'تصميم');
  const preview=g.src?`<img alt="" loading="lazy" src="${escapeHTML(g.src===heartAsset?heartPreview:g.src)}">`:
    `<span>${escapeHTML(g.text||name)}</span>`;
  return `<div class="gitem"><div class="gpreview">${preview}</div><button data-gallery="${escapeHTML(g.id)}">+ أضف ${escapeHTML(name)}</button></div>`;
 }).join('');
}
function addDesign(d){
 snapshot();
 const aspect=Number(d.ratio)>0&&Number.isFinite(Number(d.ratio))?Number(d.ratio):1.5;
 const sleeve=view==='left'||view==='right',w=sleeve?11:15,h=Math.min(PRINT_LIMITS.height,w/aspect);
 const newItem={
  id:id(),view,kind:d.kind||'image',src:d.src||null,
  sourceName:d.sourceName||'تصميم',text:d.text||'',font:d.font||'Impact',fontWeight:Number(d.fontWeight)||900,fontScale:Number(d.fontScale)||1,color:d.color||'#ffffff',
  x:.5-w*scaleW()/2,y:sleeve?.415:.36,w,h,ratio:aspect,keepRatio:true
 };
 if(newItem.kind==='text')newItem.initialInk=newItem.color;
 if(window.TEKO_ONLY.accepts(d.template))newItem.template=d.template;
 if(d.src===dateHeartAsset)Object.assign(newItem,{heartDate:defaultHeartDate,hideDate:false,separator:'&'});
 if(d.src===heartAsset||d.src===dateHeartAsset){newItem.initials='A';newItem.initialSize=100;}
 designs.push(newItem);
 selectedId=newItem.id;
 renderAll();
 notify('تمت إضافة التصميم؛ حرّكه بالسحب أو حدّد مقاسه بالسنتيمتر');
}
// Shared entrypoint for the public catalog and original editor sidebar.
// Adds to the existing draft; never deletes edits or alters cart/checkout.
window.TEKO_GALLERY_USE=async galleryItem=>{
 if(!galleryItem||typeof galleryItem!=='object')return false;
 const label=String(galleryItem.title||galleryItem.name||'تصميم').slice(0,80);
 if(galleryItem.kind==='image'||galleryItem.src){
  const src=String(galleryItem.src||'');
  if(!src)return false;
  if(src===heartAsset||src===dateHeartAsset)await loadInitialFont(src);
  const image=await loadAsset(src);
  addDesign({kind:'image',template:window.TEKO_ONLY.accepts(galleryItem.id)?galleryItem.id:undefined,src,sourceName:label,ratio:image.naturalWidth/image.naturalHeight});
 }else{
  addDesign({kind:'text',text:String(galleryItem.text||label),
   font:galleryItem.font||'Impact',color:galleryItem.color||'#ffffff',sourceName:label});
 }
 return true;
};
window.addEventListener('teko-gallery-updated',renderGallery);
function renderDesigns(){
 window.TEKO_DRAFT?.changed();
 layer.innerHTML='';
 designs.filter(d=>d.view===view).forEach(d=>{
  const b=getBounds(d),el=document.createElement('div');
  el.className='design'+(selectedId===d.id&&showTools?' selected':'');
  el.dataset.id=d.id;el.style.direction='ltr';el.style.transformOrigin='center';el.style.transform='rotate('+rotationOf(d)+'deg)';
  el.setAttribute('aria-label','تحريك تصميم '+(d.sourceName||d.text||''));
  el.style.left=(b.x*100)+'%';el.style.top=(b.y*100)+'%';
  el.style.width=(b.w*100)+'%';el.style.height=(b.h*100)+'%';
  if(!showTools)el.style.pointerEvents='none';
  const handle=document.createElement('span');handle.className='resize';el.appendChild(handle);
  const remove=document.createElement('button');remove.type='button';remove.className='delete-design';
  remove.dataset.deleteId=d.id;remove.title='حذف العنصر';remove.textContent='×';
  remove.setAttribute('aria-label','حذف '+(d.sourceName||d.text||'التصميم'));
  el.appendChild(remove);layer.appendChild(el);
 });
 renderZones();renderEditTools();renderQuickDock();scheduleInk();
}
let showAdditionalZoneGuides=false;
function renderZones(){
 const container=$('zones');container.innerHTML='';container.style.pointerEvents='none';
 if(showTools&&showAdditionalZoneGuides&&window.TEKO_EXTRA_PRINT){
  const svgNS='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(svgNS,'svg');
  svg.classList.add('additional-zone-guides');
  svg.setAttribute('viewBox','0 0 1000 1000');
  svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('aria-hidden','true');
  for(const zone of (window.TEKO_EXTRA_PRINT.zones[view]||[])){
   const polygon=document.createElementNS(svgNS,'polygon');
   polygon.setAttribute('points',zone.polygon.map(([x,y])=>(x*1000)+','+(y*1000)).join(' '));
   const title=document.createElementNS(svgNS,'title');
   title.textContent=zone.label;
   polygon.appendChild(title);
   svg.appendChild(polygon);
  }
  container.appendChild(svg);
 }
 // Show the exact artwork that needs moving/resizing, not the entire old
 // prohibited zone (which made a large red rectangle obscure the hood).
 const currentErrors=showTools?designs.filter(d=>d.view===view)
   .map(d=>({bounds:rotatedBox(getBounds(d),rotationOf(d)),issue:violations(d)[0]}))
   .filter(item=>item.issue):[];
 for(const {bounds,issue} of currentErrors){
  const box=document.createElement('div');
  box.className='invalid-outline';
  box.title=issue.label;
  box.style.left=(bounds.x*100)+'%';box.style.top=(bounds.y*100)+'%';
  box.style.width=(bounds.w*100)+'%';box.style.height=(bounds.h*100)+'%';
  container.appendChild(box);
 }
 const invalidDesign=designs.find(d=>violations(d).length);
 const validation=$('validation');
 if(invalidDesign){
  const issue=violations(invalidDesign)[0];
  validation.className='notice danger';
  validation.textContent='⚠ '+VIEW_NAMES[invalidDesign.view]+' — '+issue.label+'. حرّك التصميم أو صغّره حتى يختفي الخط الأحمر، وبعدها تقدر تكمل الطلب.';
 }else{
  validation.className='notice';
  validation.textContent='اسحب التصميم على المساحات المعتادة أو المناطق الخمس الجديدة بالكابيشو والصدر والجيب الأمامي وأعلى الظهر. الخياطة والأطراف خارج المناطق المحددة تظل ممنوعة؛ وقت التعارض يظهر خط أحمر.';
 }
 $('whatsappBtn').disabled=$('downloadBtn').disabled=Boolean(invalidDesign);
}
$('additionalPrintZonesBtn')?.addEventListener('click',()=>{
 showAdditionalZoneGuides=!showAdditionalZoneGuides;
 $('additionalPrintZonesBtn').setAttribute('aria-pressed',String(showAdditionalZoneGuides));
 $('additionalPrintZonesBtn').textContent=showAdditionalZoneGuides?'إخفاء المناطق الجديدة':'إظهار المناطق الجديدة';
 renderZones();
});
function syncInkControls(d){
 const check=d?.template==='check-eyes-photo',only=d?.template==='only-you-photo',heart=hasInitial(d);
 $('templateInks').hidden=!showTools||!d;
 const text=d?.kind==='text',generic=d?.kind==='image'&&!check&&!only&&!heart;
 $('generalTextInk').parentElement.hidden=!text;
 if(text)$('generalTextInk').value=d.color||'#ffffff';
 const box=$('generalInkList');box.hidden=!generic;
 if(generic){
  const im=inkAsset(d.src),colors=im?window.TEKO_INKS.palette(im):[];
  const signature=JSON.stringify([d.id,colors]);
  if(box.dataset.signature!==signature){
   box.dataset.signature=signature;box.replaceChildren();
   const hint=document.createElement('small');hint.textContent=im?'اختار اللون اللي عايز تغيّره من ألوان الرسمة.':'جاري قراءة ألوان التصميم…';box.append(hint);
   for(const h of colors){const label=document.createElement('label');label.style.cssText='display:inline-flex;align-items:center;gap:4px;margin:6px';
    const chip=document.createElement('span');chip.style.cssText='width:16px;height:16px;border-radius:50%;border:1px solid #999;background:'+h;
    const input=document.createElement('input');input.type='color';input.dataset.original=h;input.setAttribute('aria-label','تغيير اللون '+h);
    label.append(chip,input);box.append(label);}
  }
  box.querySelectorAll('[data-original]').forEach(el=>el.value=d.inkMap?.[el.dataset.original]||el.dataset.original);
 }

 const visible={checkFill:check,heartInk:check||heart,letterInk:heart,dateInk:heart&&d.src===dateHeartAsset,captionInk:check||only,headingInk:only};
 for(const key of inkFields){
  const el=$(key);el.parentElement.hidden=!visible[key];
  if(visible[key])el.value=d[key]||(key==='heartInk'&&check?'#e94128':'#ffffff');
 }
}
$('generalInkList').addEventListener('change',e=>{
 const d=current(),h=e.target.dataset.original;if(!d||!h)return;snapshot();
 const map={...d.inkMap,[h]:e.target.value};if(h===e.target.value)delete map[h];
 if(Object.keys(map).length)d.inkMap=map;else delete d.inkMap;renderDesigns();
});
$('generalTextInk').addEventListener('input',e=>{const d=current();if(d?.kind!=='text')return;
 if(!d.initialInk)d.initialInk=d.color||'#ffffff';snapshot();d.color=e.target.value;renderDesigns();
});
$('resetSelectedInks').addEventListener('click',()=>{
 const d=current();if(!d)return;snapshot();
 for(const k of inkFields)delete d[k];delete d.inkMap;if(d.kind==='text')d.color=d.initialInk||'#ffffff';renderDesigns();
});
for(const key of inkFields){
 const field=$(key);let session=null;
 field.addEventListener('input',()=>{const d=current();if(!d)return;if(d!==session){snapshot();session=d;}
  d[key]=field.value;renderDesigns();
 });
 for(const event of ['change','blur'])field.addEventListener(event,()=>{session=null;});
}
function renderEditTools(){
 const d=current(),selected=!!d,textSelected=!!d&&d.kind==='text';
 syncInkControls(d);window.TEKO_ONLY.sync(d,showTools);
 const dated=hasInitial(d)&&d.src===dateHeartAsset;
 $('dateHeartTools').hidden=!dated;
 if(dated){
  $('heartSeparator').value=d.separator;
  $('heartDate').value=d.heartDate;
  $('heartDate').disabled=d.hideDate;
  $('toggleHeartDate').textContent=d.hideDate?'إظهار التاريخ':'إزالة التاريخ';
 }
 $('heartInitialTools').hidden=!hasInitial(d)||!showTools;
 if(hasInitial(d)){
  $('heartInitials').value=d.initials;
  $('heartInitialSize').value=d.initialSize;
  $('heartSizeValue').textContent=d.initialSize+'%';
 }
 $('designAngle').disabled=!selected;$('angleReset').disabled=!selected||!rotationOf(d);
 $('designAngle').value=rotationOf(d);$('angleValue').textContent=rotationOf(d)+'°';
 $('editTools').style.opacity=selected?'1':'.5';
 for(const name of ['designWidth','designHeight','removeSelected','lockRatio','duplicateSelected','bringFront','sendBack'])$(name).disabled=!selected;
 $('designWidth').value=selected?Number(d.w.toFixed(1)):'';
 $('designHeight').value=selected?Number(d.h.toFixed(1)):'';
 $('lockRatio').textContent=selected&&d.keepRatio===false?'🔓 تعديل حر':'🔒 تناسب الأبعاد';
 $('selectedLabel').textContent=selected?
  'المختار: '+(d.sourceName||d.text)+' — '+VIEW_NAMES[d.view]+' · '+d.w.toFixed(1)+' × '+d.h.toFixed(1)+' سم'
  :'اختار تصميمًا للتحكم فيه.';
 $('selectedTextTools').hidden=!textSelected;
 if(textSelected){
  $('selectedTextContent').value=d.text||'';
  $('selectedFont').value=d.font||'Impact';
  $('selectedTextColor').value=d.color||'#ffffff';
  $('selectedFontWeight').value=String(d.fontWeight||900);
  const percent=Math.round((Number(d.fontScale)||1)*100);
  $('selectedFontScale').value=String(percent);
  $('selectedFontScaleValue').textContent=percent+'%';
 }
 $('clearDesigns').disabled=designs.length===0;
}
let angleSession=null;
$('designAngle').addEventListener('input',e=>{
 const d=current();if(!d)return;
 if(angleSession!==d){snapshot();angleSession=d;}
 d.rotation=Number(e.target.value);renderDesigns();
});
for(const event of ['change','blur','pointercancel'])$('designAngle').addEventListener(event,()=>{angleSession=null;});
$('angleReset').addEventListener('click',()=>{const d=current();if(d&&rotationOf(d)){snapshot();d.rotation=0;renderDesigns();}});
for(const id of ['heartInitials','heartInitialSize']){
 const field=$(id);
 field.addEventListener('focus',()=>{if(hasInitial(current()))snapshot();});
 field.addEventListener('input',()=>{
  const d=current();if(!hasInitial(d))return;
  if(id==='heartInitials'){
   field.value=field.value.replace(/[^a-z]/gi,'').slice(0,2);
   d.initials=field.value;
  }else{
   d.initialSize=Number(field.value);
   $('heartSizeValue').textContent=d.initialSize+'%';
  }
  scheduleInk();window.TEKO_DRAFT?.changed();
 });
}
$('heartSeparator').addEventListener('change',event=>{
 const d=current();if(d?.src!==dateHeartAsset)return;
 snapshot();d.separator=event.target.value;scheduleInk();window.TEKO_DRAFT?.changed();
});
$('heartDate').addEventListener('focus',()=>snapshot());
$('heartDate').addEventListener('input',event=>{
 const d=current();if(d?.src!==dateHeartAsset)return;
 d.heartDate=event.target.value;scheduleInk();window.TEKO_DRAFT?.changed();
});
$('toggleHeartDate').addEventListener('click',()=>{
 const d=current();if(d?.src!==dateHeartAsset)return;
 snapshot();d.hideDate=!d.hideDate;renderDesigns();
});
function price(){return Math.round(store.price*(1-store.discount/100))}
function renderPrice(){$('unitPrice').textContent=price().toLocaleString('ar-EG')+' ج.م';$('originalPrice').textContent=store.discount>0?`بدلًا من ${store.price} جنيه · خصم ${store.discount}%`:'';$('adminPrice').value=store.price;$('adminDiscount').value=store.discount;renderSummary()}
function renderSummary(){const qty=Math.max(1,parseInt($('quantity').value)||1),amount=TekoQuote.quote(qty*price()).total;$('summary').innerHTML=`<div><span>المنتج</span><b>هودي Oversize</b></div><div><span>اللون والكابيشو</span><b>${color[0]} · ${cordName(cords)}</b></div><div><span>مقاس الهودي</span><b>${size}</b></div><div><span>الكمية</span><b>${qty}</b></div><div><span>عناصر الطباعة</span><b>${designs.length}</b></div>${TekoQuote.applied?'<div>'+TekoQuote.line(qty*price())+'</div>':''}<hr style="border:0;border-top:1px solid #e5e5e8"><div><span>الإجمالي قبل الشحن</span><b style="color:#d8172a;font-size:16px">${amount.toLocaleString('ar-EG')} ج.م</b></div>`;window.TEKO_CART?.updateCheckoutSummary?.()}
function renderAll(){renderColors();renderSizes();renderDesigns();renderSummary();}
function selectView(v){view=v;selectedId=null;document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===view));drawBackground();prefetchSelectedColor(color[0],v);renderDesigns()}
function clampPrintSize(d,w,h){
 w=Math.max(2,Number(w)||2);h=Math.max(2,Number(h)||2);
 if(d.keepRatio===false){return {w:Math.min(PRINT_LIMITS.width,w),h:Math.min(PRINT_LIMITS.height,h)};}
 const scale=Math.min(1,PRINT_LIMITS.width/w,PRINT_LIMITS.height/h);
 return {w:w*scale,h:h*scale};
}
function applyMeasure(axis,n){const d=current();if(!d)return;
 const requested=Number(n)||2;const input=Math.max(2,requested);
 snapshot();let w=axis==='w'?input:d.w,h=axis==='h'?input:d.h;
 if(d.keepRatio!==false){if(axis==='w')h=w/d.ratio;else w=h*d.ratio;}
 const result=clampPrintSize(d,w,h);d.w=+result.w.toFixed(2);d.h=+result.h.toFixed(2);
 if(Math.abs(d.w-w)>.02||Math.abs(d.h-h)>.02)notify('الحد الأقصى للطباعة 40 سم عرض × 60 سم ارتفاع مع الحفاظ على تناسب الأبعاد');
 renderDesigns();renderSummary();
}
// DOM events
$('colors').addEventListener('click',e=>{const b=e.target.closest('[data-color]');if(!b)return;color=COLORS[+b.dataset.color];renderColors();drawBackground();prefetchSelectedColor(color[0]);renderSummary()});
$('sizes').addEventListener('click',e=>{const b=e.target.closest('[data-size]');if(!b)return;size=b.dataset.size;renderSizes();renderDesigns();renderSummary()});
$('viewButtons').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)selectView(b.dataset.view)});
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t===b));for(const name of ['Gallery','Upload','Text'])$('tab'+name).hidden=(name.toLowerCase()!==b.dataset.tab)}));
$('gallery').addEventListener('click',e=>{
 const button=e.target.closest('[data-gallery]');if(!button)return;
 const item=availableGallery().find(x=>x.id===button.dataset.gallery);
 if(!item)return;
 button.disabled=true;
 window.TEKO_GALLERY_USE(item).catch(()=>notify('تعذر تحميل التصميم'))
  .finally(()=>{button.disabled=false});
});
function fileData(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})}
$('uploadFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;if(f.size>6*1024*1024){notify('حجم الملف كبير. الحد التجريبي 6 ميجابايت');return}lastFile=f;const src=await fileData(f);try{const im=await loadAsset(src);addDesign({kind:'image',src,sourceName:f.name,ratio:im.naturalWidth/im.naturalHeight});}catch{notify('ملف الصورة غير صالح')}e.target.value=''});
$('addText').addEventListener('click',()=>{const text=$('textContent').value.trim();if(!text){notify('اكتب الجملة أولًا');return}addDesign({kind:'text',text,font:$('font').value,color:$('textColor').value,sourceName:'كتابة: '+text.slice(0,25)})});
$('designWidth').addEventListener('change',e=>applyMeasure('w',e.target.value));$('designHeight').addEventListener('change',e=>applyMeasure('h',e.target.value));
$('lockRatio').addEventListener('click',()=>{const d=current();if(!d)return;d.keepRatio=d.keepRatio===false;d.ratio=d.w/d.h;window.TEKO_DRAFT?.changed();$('lockRatio').textContent=d.keepRatio?'🔒 تناسب الأبعاد':'🔓 تعديل حر';notify(d.keepRatio?'تم قفل تناسب الأبعاد':'تم فتح تناسب الأبعاد')});
function deleteDesign(designId){
 if(!designs.some(d=>d.id===designId))return;
 snapshot();
 designs=designs.filter(d=>d.id!==designId);
 if(selectedId===designId)selectedId=null;
 renderAll();notify('تم حذف العنصر. يمكنك التراجع عن الحذف.');
}
$('removeSelected').addEventListener('click',()=>{if(current())deleteDesign(selectedId)});
layer.addEventListener('click',e=>{
 const button=e.target.closest('.delete-design');
 if(!button)return;
 e.preventDefault();e.stopPropagation();
 deleteDesign(button.dataset.deleteId);
});
$('duplicateSelected').addEventListener('click',()=>{
 const d=current();if(!d)return;
 snapshot();
 const copy={...d,id:id(),x:Math.min(.91,d.x+.025),y:Math.min(.91,d.y+.025)};
 designs.push(copy);selectedId=copy.id;renderAll();notify('تم نسخ العنصر');
});
$('bringFront').addEventListener('click',()=>{
 const d=current();if(!d)return;
 const index=designs.indexOf(d);
 if(index===designs.length-1)return;
 snapshot();designs.splice(index,1);designs.push(d);renderAll();
});
$('sendBack').addEventListener('click',()=>{
 const d=current();if(!d)return;
 const index=designs.indexOf(d);
 if(index===0)return;
 snapshot();designs.splice(index,1);designs.unshift(d);renderAll();
});
$('clearDesigns').addEventListener('click',()=>{
 if(!designs.length)return;
 if(!window.confirm('مسح كل التصميمات والكتابة من زوايا الهودي الأربع؟ تقدر تتراجع بعد المسح.'))return;
 snapshot();designs=[];selectedId=null;renderAll();notify('تم مسح التصميمات كلها. التراجع متاح.');
});
// Only the selected text is edited. Newly added text continues to use the text tab defaults.
let editSession=null;
function applyTextSetting(prop,value){
 const d=current();if(!d||d.kind!=='text')return;
 if(prop==='text'&&!(value||'').trim())return;
 const key=d.id+':'+prop;
 if(editSession!==key){snapshot();editSession=key}
 d[prop]=value;
 if(prop==='text')d.sourceName='كتابة: '+value.slice(0,25);
 if(prop==='font'){$('selectedFont').value=value;$('font').value=value}
 if(prop==='color'){$('selectedTextColor').value=value;$('textColor').value=value}
 if(prop==='fontScale'){$('selectedFontScaleValue').textContent=Math.round(value*100)+'%'}
 if(prop==='text')$('selectedLabel').textContent='المختار: '+d.sourceName+' — '+VIEW_NAMES[d.view];
 scheduleInk();window.TEKO_DRAFT?.changed();
}
function bindTextInput(id,property,convert){
 const element=$(id);
 element.addEventListener('input',e=>applyTextSetting(property,convert?convert(e.target.value):e.target.value));
 element.addEventListener('change',()=>{editSession=null});
 element.addEventListener('blur',()=>{editSession=null});
}
bindTextInput('selectedTextContent','text');
bindTextInput('selectedFont','font');
bindTextInput('font','font');
bindTextInput('selectedTextColor','color');
bindTextInput('textColor','color');
bindTextInput('selectedFontWeight','fontWeight',value=>Number(value));
bindTextInput('selectedFontScale','fontScale',value=>Number(value)/100);
if(document.fonts)document.fonts.ready.then(scheduleInk).catch(()=>{});
$('undoBtn').addEventListener('click',()=>{if(!history.length)return;future.push(JSON.stringify(designs));designs=JSON.parse(history.pop());selectedId=null;renderAll()});$('redoBtn').addEventListener('click',()=>{if(!future.length)return;history.push(JSON.stringify(designs));designs=JSON.parse(future.pop());selectedId=null;renderAll()});
function toggleCleanPreview(){
 showTools=!showTools;
 selectedId=null;
 $('previewBtn').textContent=showTools?'معاينة نهائية بدون إطار':'إظهار أدوات التحديد';
 const quick=$('cleanPreviewBtn');
 if(quick)quick.textContent=showTools?'معاينة بدون إطار':'العودة للتعديل';
 renderDesigns();
}
$('previewBtn').addEventListener('click',toggleCleanPreview);
if($('cleanPreviewBtn'))$('cleanPreviewBtn').addEventListener('click',toggleCleanPreview);
$('quantity').addEventListener('input',()=>{renderSummary();window.TEKO_DRAFT?.changed()});
// V9: compact three-dot menu follows the selected object without replacing the full side controls.
let quickMenuOpen=false,quickMenuSelected=null;
let nearGesture=null;
function sizeLimits(d){
 const ratio=d.h/d.w,max=Math.min(PRINT_LIMITS.width,PRINT_LIMITS.height/ratio);
 return {min:Math.min(max,d.w,Math.max(2,2/ratio)),max};
}
function scaleAroundCenter(d,width){
 const b=getBounds(d),factor=width/d.w;
 d.w=width;d.h*=factor;
 d.x+=b.w*(1-factor)/2;d.y+=b.h*(1-factor)/2;
}
function syncAdjust(d){
 const range=$('nearSize'),limit=sizeLimits(d);
 range.min=limit.min;range.max=limit.max;range.value=d.w;
 $('nearSizeValue').textContent=d.w.toFixed(1)+' سم';
 range.setAttribute('aria-valuetext','عرض '+d.w.toFixed(1)+' وارتفاع '+d.h.toFixed(1)+' سم');
 $('nearAngle').value=rotationOf(d);$('nearAngleValue').textContent=rotationOf(d)+'°';
}
function placeAdjust(w,h,box,width,height){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const bottom=(box.y+box.h)*h,top=box.y*h;
 const above=top-12-height,below=bottom+12;
 return {x:clamp((box.x+box.w/2)*w-width/2,4,w-width-4),
  y:clamp(below+height<=h-4?below:above>=4?above:(top>h-bottom?above:below),4,h-height-4)};
}
function positionQuickDock(){
 const d=current(),dock=$('quickDesignDock'),menu=$('quickDesignMenu');
 if(!d||dock.hidden||nearGesture)return;
 const w=layer.clientWidth,h=layer.clientHeight;
 if(!w||!h)return;
 const bar=$('designAdjust'),width=Math.min(276,w-8);bar.style.width=width+'px';
 const height=bar.offsetHeight;
 const {x,y}=placeAdjust(w,h,rotatedBox(getBounds(d),rotationOf(d)),width,height);
 dock.style.left=x+'px';dock.style.top=y+'px';
 if(quickMenuOpen&&!menu.hidden){
  menu.style.width=Math.min(236,width)+'px';menu.style.left='0px';
  const below=h-y-height-6,above=y-6,down=below>=above;
  menu.style.maxHeight=Math.max(48,Math.max(below,above)-4)+'px';
  menu.style.top=(down?height+4:-menu.offsetHeight-4)+'px';
 }
}
function endNear(){
 if(!nearGesture)return;
 nearGesture=null;positionQuickDock();scheduleInk();
}
for(const id of ['nearAngle','nearSize']){
 const field=$(id);
 const begin=()=>{const d=current();if(d&&nearGesture!==d){closeQuickMenu();snapshot();nearGesture=d;}};
 field.addEventListener('pointerdown',begin);
 field.addEventListener('input',()=>{
  const d=current();if(!d)return;begin();
  if(id==='nearAngle')d.rotation=Number(field.value);
  else scaleAroundCenter(d,Number(field.value));
  renderDesigns();
 });
 for(const name of ['change','blur','pointercancel','lostpointercapture'])field.addEventListener(name,endNear);
}
window.addEventListener('pointerup',endNear);
function renderQuickDock(){
 const d=current(),dock=$('quickDesignDock'),menu=$('quickDesignMenu'),toggle=$('quickDesignToggle');
 if(!d||d.view!==view||!showTools){
  nearGesture=null;quickMenuOpen=false;quickMenuSelected=null;dock.hidden=true;menu.hidden=true;return;
 }
 if(quickMenuSelected!==d.id){quickMenuSelected=d.id;quickMenuOpen=false;}
 syncAdjust(d);dock.hidden=false;toggle.setAttribute('aria-expanded',String(quickMenuOpen));
 menu.hidden=!quickMenuOpen;
 if(quickMenuOpen){
  menu.innerHTML='<div class="quick-design-heading">إعدادات التصميم</div>'+
   '<div class="quick-design-actions">'+
   '<button class="quick-action" type="button" data-quick="duplicate">⧉ تكرار</button>'+
   '<button class="quick-action" type="button" data-quick="ratio">'+(d.keepRatio===false?'🔓 قفل التناسب':'🔒 فتح التناسب')+'</button>'+
   '<button class="quick-action" type="button" data-quick="front">↑ للأمام</button>'+
   '<button class="quick-action" type="button" data-quick="back">↓ للخلف</button>'+
   '</div>'+
   '<div class="quick-dimensions">'+
   '<label>العرض (سم)<input aria-label="عرض التصميم بالسنتيمتر" data-quick-dim="w" type="number" step="0.5" min="2" max="40" value="'+d.w.toFixed(1)+'"></label>'+
   '<label>الارتفاع (سم)<input aria-label="ارتفاع التصميم بالسنتيمتر" data-quick-dim="h" type="number" step="0.5" min="2" max="60" value="'+d.h.toFixed(1)+'"></label>'+
   '</div>'+
   (d.kind==='text'?'<div class="quick-design-sep"></div><button class="quick-action" type="button" data-quick="text" style="width:100%">✎ تعديل العبارة والخط</button>':'')+
   '<div class="quick-design-sep"></div>'+
   '<div class="quick-design-actions">'+
   '<button class="quick-action quick-danger" type="button" data-quick="delete">× حذف العنصر</button>'+
   '<button class="quick-action quick-danger" type="button" data-quick="clear">مسح كل التصميمات</button>'+
   '</div>';
 }else menu.innerHTML='';
 positionQuickDock();
}
function closeQuickMenu(){
 if(!quickMenuOpen)return;
 quickMenuOpen=false;
 renderQuickDock();
}
$('quickDesignToggle').addEventListener('click',e=>{
 e.preventDefault();e.stopPropagation();
 quickMenuOpen=!quickMenuOpen;renderQuickDock();
});
$('quickDesignMenu').addEventListener('click',e=>{
 const btn=e.target.closest('[data-quick]');if(!btn)return;
 e.preventDefault();e.stopPropagation();
 const action=btn.dataset.quick;
 const d=current();if(!d)return;
 if(action==='text'){
  closeQuickMenu();
  $('selectedTextTools').scrollIntoView({behavior:'smooth',block:'center'});
  $('selectedTextContent').focus({preventScroll:true});
  return;
 }
 closeQuickMenu();
 const mapped={duplicate:'duplicateSelected',ratio:'lockRatio',front:'bringFront',back:'sendBack',delete:'removeSelected',clear:'clearDesigns'};
 if(mapped[action])$(mapped[action]).click();
 renderQuickDock();
});
$('quickDesignMenu').addEventListener('change',e=>{
 const input=e.target.closest('[data-quick-dim]');if(!input)return;
 const axis=input.dataset.quickDim;
 if(axis!=='w'&&axis!=='h')return;
 const number=Number(input.value);
 if(!Number.isFinite(number)||number<2){renderQuickDock();return;}
 applyMeasure(axis,number);
});
document.addEventListener('pointerdown',e=>{
 if(quickMenuOpen&&!e.target.closest('#quickDesignDock'))closeQuickMenu();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&quickMenuOpen){closeQuickMenu();$('quickDesignToggle').focus();}
});
window.addEventListener('resize',positionQuickDock);
// Drag to position; resize from the lower-right corner. Both stay in real-centimeter units.
layer.addEventListener('pointerdown',e=>{
 if(e.target.closest('.delete-design'))return;
 const el=e.target.closest('.design');if(!showTools)return;
 if(!el){if(selectedId){selectedId=null;renderDesigns();}return;}
 const d=designs.find(x=>x.id===el.dataset.id);if(!d)return;
 closeQuickMenu();
 e.preventDefault();
 const mode=e.target.classList.contains('resize')?'resize':'move';
 if(selectedId!==d.id){selectedId=d.id;renderDesigns()}
 snapshot();
 dragging={id:d.id,mode,startX:e.clientX,startY:e.clientY,x:d.x,y:d.y,w:d.w,h:d.h,ratio:d.ratio};
});
window.addEventListener('pointermove',e=>{
 if(!dragging)return;
 const d=designs.find(x=>x.id===dragging.id);if(!d)return;
 e.preventDefault();
 const rect=layer.getBoundingClientRect();
 const dx=(e.clientX-dragging.startX)/rect.width,dy=(e.clientY-dragging.startY)/rect.height;
 if(dragging.mode==='move'){
  d.x=Math.max(-.12,Math.min(1.08,dragging.x+dx));
  d.y=Math.max(-.12,Math.min(1.08,dragging.y+dy));
 }else{
  const a=rotationOf(d)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const cmX=(dx*c+dy*1402/1122*s)/scaleW(),cmY=(-dx*s+dy*1402/1122*c)/scaleW();
  let w,h;
  if(d.keepRatio===false){w=dragging.w+cmX;h=dragging.h+cmY}
  else{
   const change=Math.abs(cmX)>=Math.abs(cmY*d.ratio)?cmX:cmY*d.ratio;
   w=dragging.w+change;h=w/dragging.ratio;
  }
  const measured=clampPrintSize(d,Math.max(2,w),Math.max(2,h));
  d.w=measured.w;d.h=measured.h;
  const dw=(d.w-dragging.w)*scaleW()/2,dh=(d.h-dragging.h)*scaleW()/2;
  d.x=dragging.x+(c-1)*dw-s*dh;d.y=dragging.y+(s*dw+(c-1)*dh)*1122/1402;
 }
 const el=layer.querySelector('[data-id="'+d.id+'"]');
 if(el){
  const b=getBounds(d);
  el.style.left=(b.x*100)+'%';el.style.top=(b.y*100)+'%';
  el.style.width=(b.w*100)+'%';el.style.height=(b.h*100)+'%';
  scheduleInk();
 }
 renderZones();renderEditTools();renderSummary();positionQuickDock();
});
function finishPointer(){if(dragging){dragging=null;renderDesigns()}}
window.addEventListener('pointerup',finishPointer);
window.addEventListener('pointercancel',finishPointer);
// Export actual source image + graphics via canvas (no HTML capture dependency).
// Export without mutating global view: preview and saved PNG remain on the correct angle.
async function makePreview(targetView=view,format='image/png',quality=0.92){
 const im=await loadRealPhoto(color[0],targetView,'high');
 if(!im)throw new Error('صورة اللون لم تُحمّل بعد');
 for(const d of designs.filter(x=>x.view===targetView&&x.kind==='image')){
  if(window.TEKO_ONLY.active(d)&&d.onlyPhoto&&!inkAsset(d.onlyPhoto))inkCache.set(d.onlyPhoto,{image:await loadAsset(d.onlyPhoto),loaded:true});
  if(hasInitial(d))await loadInitialFont(d.src);
  if(!inkAsset(d.src))inkCache.set(d.src,{image:await loadAsset(d.src),loaded:true});
 }
 const photo=document.createElement('canvas');photo.width=1122;photo.height=1402;
 const base=photo.getContext('2d');base.drawImage(im,0,0,1122,1402);
 const exportCanvas=document.createElement('canvas');exportCanvas.width=1122;exportCanvas.height=1402;
 const p=exportCanvas.getContext('2d');p.drawImage(photo,0,0);
 drawInk(p,photo,targetView,true);
 return new Promise((resolve,reject)=>exportCanvas.toBlob(blob=>blob?resolve(blob):reject(Error('Export failed')),format,quality));
}
function loadAsset(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src})}
function saveBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.style.display='none';document.body.appendChild(a);a.click();a.remove();const url=a.href;setTimeout(()=>URL.revokeObjectURL(url),60000)}
$('exportBtn').addEventListener('click',async()=>{try{const blob=await makePreview();saveBlob(blob,'TEKO-hoodie-'+view+'.png');notify('تم تجهيز معاينة PNG للتنزيل')}catch{notify('المعاينة غير جاهزة بعد')}});
// The artwork original is distinct from the rendered mockup: never flatten the source.
const ART_EXT={'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp','image/gif':'.gif','image/svg+xml':'.svg','image/avif':'.avif'};
function originalFilename(label,mime,index){
 const type=(mime||'').split(';')[0].toLowerCase(),ext=ART_EXT[type]||'.png';
 let name=cleanFilename(label||'design');
 if(/\.(png|jpg|jpeg|webp|gif|svg|avif)$/i.test(name)){
  const supplied=name.match(/\.[^.]+$/)[0].toLowerCase();
  if(supplied!==ext&&!(type==='image/jpeg'&&supplied==='.jpeg'))name=name.replace(/\.[^.]+$/,ext);
 }else name+=ext;
 return String(index).padStart(2,'0')+'-'+name;
}
async function collectOriginalArtworks(){
 const originals=[];
 for(let i=0;i<designs.length;i++){
  const d=designs[i];
  const prefix=d.view+'-';
  if(d.kind==='image'&&d.src){
   if(window.TEKO_ONLY.active(d)){
    const base=inkAsset(d.src)||await loadAsset(d.src),photo=d.onlyPhoto?(inkAsset(d.onlyPhoto)||await loadAsset(d.onlyPhoto)):null;
    const art=window.TEKO_ONLY.art(d,base,photo);
    const c=document.createElement('canvas');c.width=base.naturalWidth||base.width;c.height=base.naturalHeight||base.height;c.getContext('2d').drawImage(art,0,0);
    const blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('تعذر تجهيز قالب الصورة')),'image/png'));
    originals.push({name:prefix+originalFilename(d.template==='check-eyes-photo'?'check-eyes':'only-you','image/png',i+1),blob});continue;
   }
   if(hasInitial(d)){
    await loadInitialFont(d.src);
    const art=heartArt(d,inkAsset(d.src)||await loadAsset(d.src));
    const blob=await new Promise((resolve,reject)=>art.toBlob(b=>b?resolve(b):reject(Error('تعذر تجهيز ملف القلب')),'image/png'));
    originals.push({name:prefix+originalFilename('heart-'+(d.initials||'blank'),'image/png',i+1),blob});
    continue;
   }
   if(d.inkMap){
    const art=window.TEKO_INKS.art(d,inkAsset(d.src)||await loadAsset(d.src));
    if(art.toBlob){
     const blob=await new Promise((resolve,reject)=>art.toBlob(b=>b?resolve(b):reject(Error('تعذر تصدير ألوان التصميم')),'image/png'));
     originals.push({name:prefix+originalFilename('colored-'+(d.sourceName||'design'),'image/png',i+1),blob});continue;
    }
   }
   
   
   let response,blob;
   try{response=await fetch(d.src);if(!response.ok)throw Error('فشل');blob=await response.blob()}
   catch{throw new Error('تعذر قراءة الملف الأصلي '+(d.sourceName||'تصميم'))}
   originals.push({name:prefix+originalFilename(d.sourceName,blob.type,i+1),blob});
  }else if(d.kind==='text'){
   // Custom text has no uploaded file; rasterize on a transparent PNG canvas.
   if(document.fonts){try{await document.fonts.load((d.fontWeight||900)+' 28px "'+(d.font||'Impact')+'"')}catch{}}
   const art=artFor(d);
   if(!art)throw new Error('تعذر تجهيز الكتابة');
   const blob=await new Promise((resolve,reject)=>art.toBlob(x=>x?resolve(x):reject(Error('فشل تصدير الكتابة')),'image/png'));
   originals.push({name:prefix+String(i+1).padStart(2,'0')+'-text-transparent.png',blob});
  }
 }
 return originals;
}
async function collectFiles(){
 const files=[],views=[...new Set(designs.map(d=>d.view))];
 for(const v of (views.length?views:[view])){
  const blob=await makePreview(v);
  files.push(new File([blob],'TEKO-mockup-'+v+'.png',{type:'image/png'}));
 }
 const originals=await collectOriginalArtworks();
 for(const original of originals){
  files.push(new File([original.blob],'ORIGINAL-'+original.name,{type:original.blob.type||'application/octet-stream'}));
 }
 return files;
}
$('downloadOriginalsBtn').addEventListener('click',async()=>{
 if(!designs.length){notify('أضف تصميم أو كتابة أولًا');return}
 const button=$('downloadOriginalsBtn'),label=button.textContent;button.disabled=true;button.textContent='جاري تجهيز الأصول...';
 try{
  const files=await collectOriginalArtworks();
  if(files.length===1)saveBlob(files[0].blob,files[0].name);
  else if(files.length>1)saveBlob(await window.TEKO_PACKAGE.bundle(files),'TEKO-ORIGINAL-ARTWORK.zip');
  else{notify('لا توجد تصميمات أصلية');return}
  notify('تم تنزيل التصميمات الأصلية بدون إضافة خلفية بيضاء');
 }catch(e){notify('تعذر تجهيز التصميمات الأصلية: '+(e.message||'خطأ'))}
 finally{button.disabled=false;button.textContent=label}
});
$('downloadBtn').addEventListener('click',async()=>{if(hasErrors()){notify('صحح مكان التصميم أولًا');return}try{const files=await collectFiles();files.forEach((f,i)=>setTimeout(()=>saveBlob(f,f.name),150*i));notify('الملفات جاهزة للتنزيل؛ اسمح بتنزيل الملفات المتعددة لو طلب المتصفح')}catch{notify('تعذر تجهيز الملفات')}});
// V10: preview all four angles and package mockups, original art and a production sheet.
const REVIEW_VIEWS=['front','back','left','right'];
let orderDraftCode=null,packageBusy=false,reviewGeneration=0;
let reviewUrls=[];
const orderCode=()=>orderDraftCode||(orderDraftCode='TK-'+Date.now().toString().slice(-8));
function cleanFilename(str){
 return String(str||'artwork').replace(/[\\/:*?"<>|\x00-\x1F]/g,'_').replace(/^\.+/,'').slice(0,78)||'artwork';
}
function orderObject(code){
 const quantity=Math.max(1,parseInt($('quantity').value)||1);
 return {
  code,created:new Date().toISOString(),
  customer:{name:$('customerName').value.trim(),phone:$('customerPhone').value.trim(),address:$('address').value.trim(),notes:$('notes').value.trim()},
  item:{name:'Oversize Hoodie',color:color[0],cords,hood:cordName(cords),size,quantity,unitPrice:price(),basePrice:store.price,discountPercent:store.discount,totalBeforeShipping:TekoQuote.quote(quantity*price()).total},
  ...TekoQuote.data(quantity*price()),
  print:{maxWidthCm:PRINT_LIMITS.width,maxHeightCm:PRINT_LIMITS.height,warning:'Preview measurements and printable areas are approximate and must be confirmed for production.'},
  designs:designs.map((d,index)=>({
   ...heartDetails(d),
   rotationDegrees:rotationOf(d),number:index+1,view:d.view,viewArabic:VIEW_NAMES[d.view],kind:d.kind,
   name:d.sourceName||null,text:d.kind==='text'?d.text:null,font:d.kind==='text'?d.font:null,
   fontWeight:d.kind==='text'?(d.fontWeight||900):null,
   fontScale:d.kind==='text'?(d.fontScale||1):null,color:d.kind==='text'?d.color:null,
   widthCm:Number(d.w.toFixed(2)),heightCm:Number(d.h.toFixed(2)),
   relativePosition:{x:Number(d.x.toFixed(5)),y:Number(d.y.toFixed(5))}
  }))
 };
}
function orderSheetText(code){
 const data=orderObject(code);
 const lines=[
  'TEKO STORE | ملخص طلب الطباعة', 'رقم الطلب: '+code,
  'التاريخ: '+new Date(data.created).toLocaleString('ar-EG'),
  'العميل: '+(data.customer.name||'لم يكتب'),
  'الموبايل: '+(data.customer.phone||'لم يكتب'),
  'عنوان الاستلام: '+(data.customer.address||'غير محدد'),
  'اللون: '+data.item.color,'الكابيشو: '+cordName(data.item.cords),
  'مقاس الهودي: '+data.item.size,
  'الكمية: '+data.item.quantity,
  ...(data.coupon?[TekoQuote.line(data.coupon.subtotal)]:[]),
  'سعر القطعة: '+data.item.unitPrice+' جنيه',
  'الإجمالي قبل الشحن: '+data.item.totalBeforeShipping+' جنيه',
  'ملاحظات العميل: '+(data.customer.notes||'لا يوجد'),
  '', 'تفاصيل التصميمات:'
 ];
 for(const d of data.designs){
  lines.push(d.number+') '+d.viewArabic+' | '+(d.kind==='text'?'نص: '+d.text:'ملف: '+d.name)+
    ' | '+d.widthCm+' × '+d.heightCm+' سم'+
    (d.kind==='text'?' | خط: '+d.font+' | لون: '+d.color:'')+
    ' | دوران: '+d.rotationDegrees+'° | X: '+(d.relativePosition.x*100).toFixed(1)+'% Y: '+(d.relativePosition.y*100).toFixed(1)+'%');
 }
 if(!data.designs.length)lines.push('بدون طباعة');
 lines.push('', 'تنبيه: مساحات الطباعة المعروضة تقريبية ويجب تأكيدها قبل الإنتاج.',
  'الملفات الأصلية داخل artwork-original تحفظ شفافية PNG أو الخلفية الأصلية دون تعديل.',
  'أرفق ZIP على واتساب كمستند Document وليس صورة من المعرض.',
  'هذه الحزمة تم تجهيزها محليًا ولم يتم إرسالها تلقائيًا إلى واتساب.');
 return '\ufeff'+lines.join('\r\n');
}
// Fast cloud package: high-quality JPEG mockups have a dramatically smaller
// transfer footprint than PNG photographic mockups. Customer originals remain
// byte-for-byte unchanged, including transparency. Manual downloads stay PNG.
// Export two views at a time to avoid saturating memory on smaller devices.
async function buildOrderPackage(code,{fastCloud=false,onStage=()=>{}}={}){
 const pack=[];
 const began=performance.now();
 onStage('جاري تجهيز موكابات الهودي...');
 for(let index=0;index<REVIEW_VIEWS.length;index+=fastCloud?2:1){
  const selected=REVIEW_VIEWS.slice(index,index+(fastCloud?2:1));
  const files=await Promise.all(selected.map(async v=>{
   const requestedFormat=fastCloud?'image/jpeg':'image/png';
   const rendered=await makePreview(v,requestedFormat,0.92);
   // Browsers without JPEG encoding may fall back to PNG. Match file extensions to reality.
   const ext=rendered.type==='image/jpeg'?'jpg':'png';
   return {name:'mockups/TEKO-'+v+'.'+ext,blob:rendered};
  }));
  pack.push(...files);
  onStage('تجهيز الموكابات '+Math.min(index+selected.length,REVIEW_VIEWS.length)+' من '+REVIEW_VIEWS.length+'...');
 }
 onStage('جاري إضافة ملفات التصميم الأصلية...');
 const originals=await collectOriginalArtworks();
 for(const original of originals){
  pack.push({name:'artwork-original/'+original.name,blob:original.blob});
 }
 pack.push({name:'order/README-ar.txt',blob:new Blob([orderSheetText(code)],{type:'text/plain;charset=utf-8'})});
 pack.push({name:'order/details.json',blob:new Blob([JSON.stringify(orderObject(code),null,2)],{type:'application/json'})});
 onStage('جاري تجميع ملف ZIP...');
 const zip=await window.TEKO_PACKAGE.bundle(pack);
 if(fastCloud){
  const mb=(zip.size/(1024*1024)).toFixed(1);
  onStage('ZIP جاهز: '+mb+' MB خلال '+Math.round((performance.now()-began)/1000)+' ثانية؛ جاري الإرسال...');
 }
 return zip;
}
async function saveOrderPackage(){
 if(hasErrors()){notify('صحح مكان الطباعة الممنوع أولًا');return;}
 if(packageBusy)return;
 packageBusy=true;
 const buttons=[$('downloadPackageBtn'),$('reviewDownload')];
 buttons.forEach(b=>{b.disabled=true;b.dataset.oldLabel=b.textContent;b.textContent='جاري تجهيز ملف الطلب...'});
 $('reviewStatus').textContent='جاري تجهيز الصور الأربع والملفات الأصلية. لا تقفل الصفحة أثناء تجهيز الملف.';
 try{
  const code=orderCode();
  const zip=await buildOrderPackage(code);
  saveBlob(zip,'TEKO-ORDER-'+code+'.zip');
  $('reviewStatus').textContent='تم تجهيز الملف. أرسل ZIP على واتساب كمستند Document، وليس صورة، للحفاظ على شفافية PNG.';
  notify('تم تجهيز ملف الطلب '+code+' للتحميل');
 }catch(error){
  $('reviewStatus').textContent='تعذر تجهيز الملف: '+error.message;
  notify('تعذر تجهيز ملف ZIP: '+error.message);
 }finally{
  buttons.forEach(b=>{b.disabled=false;b.textContent=b.dataset.oldLabel});
  packageBusy=false;
 }
}
$('downloadPackageBtn').addEventListener('click',saveOrderPackage);
$('reviewDownload').addEventListener('click',saveOrderPackage);
const reviewModal=$('reviewModal');
let reviewFocus=null;
function closeReview(){
 reviewGeneration++;
 reviewModal.hidden=true;
 for(const u of reviewUrls)URL.revokeObjectURL(u);
 reviewUrls=[];
 if(reviewFocus&&document.contains(reviewFocus))reviewFocus.focus();
}
function renderReviewFacts(){
 const facts=[
  ['اللون',color[0]],['الكابيشو',cordName(cords)],['مقاس الهودي',size],['الكمية',String(Math.max(1,parseInt($('quantity').value)||1))],
  ['إجمالي الطلب قبل الشحن',TekoQuote.quote(Math.max(1,parseInt($('quantity').value)||1)*price()).total.toLocaleString('ar-EG')+' ج.م']
 ];
 const factsWrap=$('reviewFacts');factsWrap.replaceChildren();
 for(const [title,value] of facts){
  const cell=document.createElement('div');cell.className='review-fact';
  const small=document.createElement('span');small.textContent=title;
  const bold=document.createElement('b');bold.textContent=value;
  cell.append(small,bold);factsWrap.append(cell);
 }
 $('reviewDetails').textContent=orderSheetText(orderCode()).replace(/^\ufeff/,'');
}
async function openOrderReview(){
 if(hasErrors()){notify('صحح منطقة الطباعة أولًا لمراجعة الموكاب');return;}
 reviewFocus=document.activeElement;
 reviewModal.hidden=false;
 $('reviewClose').focus();
 renderReviewFacts();
 const token=++reviewGeneration;
 const row=$('reviewPhotos');row.replaceChildren();
 $('reviewStatus').textContent='جاري تجهيز معاينات الأربع زوايا...';
 for(const v of REVIEW_VIEWS){
  const card=document.createElement('div');card.className='review-photo';
  const image=document.createElement('img');image.alt='معاينة الهودي — '+VIEW_NAMES[v];
  image.loading='lazy';
  const caption=document.createElement('b');caption.textContent=VIEW_NAMES[v];
  card.append(image,caption);row.append(card);
  try{
   const blob=await makePreview(v);
   if(token!==reviewGeneration){return}
   const url=URL.createObjectURL(blob);reviewUrls.push(url);image.src=url;
  }catch(error){
   caption.textContent=VIEW_NAMES[v]+' — المعاينة غير متاحة';
  }
 }
 if(token===reviewGeneration)$('reviewStatus').textContent='الموكابات تُظهر الهودي بخلفيته، بينما ملفات artwork-original تحفظ صور التصميمات كما رفعها العميل. أرسل ZIP كمستند.';
}
$('reviewOrderBtn').addEventListener('click',openOrderReview);
$('reviewClose').addEventListener('click',closeReview);
reviewModal.addEventListener('click',e=>{if(e.target===reviewModal)closeReview()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!reviewModal.hidden)closeReview()});
$('reviewWhatsapp').addEventListener('click',()=>{closeReview();$('whatsappBtn').click()});

function orderMessage(code, downloadUrl=''){
 const qty=Math.max(1,parseInt($('quantity').value)||1);
 const artwork=designs.map((d,i)=>(
  (i+1)+'. '+VIEW_NAMES[d.view]+' — '+(d.kind==='text'?'عبارة: '+d.text:'تصميم: '+d.sourceName)+
  ' — عرض '+(+d.w).toFixed(1)+' سم × ارتفاع '+(+d.h).toFixed(1)+' سم'+
  ' — دوران '+rotationOf(d)+'° — الموضع النسبي ('+(d.x*100).toFixed(1)+'%, '+(d.y*100).toFixed(1)+'%)'+
  (d.kind==='text'?' — الخط '+d.font+' — اللون '+d.color:'')
 )).join('\n')||'بدون طباعة';
 const attachment=downloadUrl
  ?'\n\n📦 رابط تحميل ملف الطلب ZIP (يشمل الصور الأصلية والموكابات والمقاسات):\n'+downloadUrl+
   '\nالرابط مؤقت ومخصص لهذا الطلب؛ لا تشاركه خارج فريق المتجر.'
   : '\n\n📎 ملف الطلب: TEKO-ORDER-'+code+'.zip\nأرفق ZIP كمستند (Document) مع الطلب حتى تظل ملفات PNG شفافة.';
 return '🛍️ طلب جديد — TEKO STORE\n'+
  'رقم الطلب: '+code+'\n'+
  'العميل: '+($('customerName').value.trim()||'غير محدد')+'\n'+
  'هاتف: '+($('customerPhone').value.trim()||'غير محدد')+'\n'+
  'المنتج: Oversize Hoodie\n'+
  'اللون: '+color[0]+' · '+cordName(cords)+'\nالمقاس: '+size+'\nالكمية: '+qty+'\n'+
  'سعر القطعة: '+price()+' جنيه'+(store.discount?' (خصم '+store.discount+'%)':'')+'\n'+
  (TekoQuote.applied?TekoQuote.line(qty*price())+'\n':'')+'الإجمالي قبل الشحن: '+TekoQuote.quote(qty*price()).total+' جنيه\n\n'+
  'تفاصيل الطباعة:\n'+artwork+'\n\n'+
  'العنوان: '+($('address').value.trim()||'لم يُحدد')+'\n'+
  'الملاحظات: '+($('notes').value.trim()||'لا يوجد')+attachment;
}
function validateOrder(){if(hasErrors()){notify('ممنوع تأكيد طلب داخل منطقة الطباعة المحظورة');return false}if(!$('customerName').value.trim()){notify('اكتب اسم العميل أولًا');$('customerName').focus();return false}if(!/^01\d{9}$/.test($('customerPhone').value.trim())){notify('اكتب رقم موبايل مصري صحيح (11 رقم)');$('customerPhone').focus();return false}return true}
function recordOrder(code){
 const item={code,date:new Date().toISOString(),name:$('customerName').value.trim(),phone:$('customerPhone').value.trim(),qty:Math.max(1,+$('quantity').value||1),color:color[0],size,total:TekoQuote.quote(price()*Math.max(1,+$('quantity').value||1)).total,views:[...new Set(designs.map(d=>d.view))]};
 const found=store.orders.findIndex(o=>o.code===code);
 if(found>=0)store.orders[found]=item;else store.orders.unshift(item);
 persist();renderOrders();
}
// V13: upload ZIP first; add a real signed download URL to the owner WhatsApp message.
const ORDER_CLOUD=window.TEKO_CLOUD||{};
const ORDER_DB_TEST=ORDER_CLOUD.databaseOrdersPreview===true&&
  new URLSearchParams(window.location.search).get('tekoDbTest')==='1';
const ORDER_DB_REGISTRATION=ORDER_CLOUD.databaseOrdersEnabled===true||ORDER_DB_TEST;
const CLOUD_URL=String(ORDER_CLOUD.functionUrl||ORDER_CLOUD.workerUrl||'').replace(/\/+$/,'');
const CLOUD_ACTIVE=(()=>{
 try{
  const url=new URL(CLOUD_URL);
  const preview=ORDER_CLOUD.previewEnabled===true&&new URLSearchParams(window.location.search).get('tekoCloudTest')==='1';
  return (ORDER_CLOUD.enabled===true||preview)&&url.protocol==='https:'&&!!ORDER_CLOUD.turnstileSiteKey;
 }catch{return false}
})();
let turnstileToken=null,turnstileWidget=null,cloudUploading=false;
let activeCloudXHR=null,cloudCancelRequested=false,cloudDeadlineAt=0,cloudPreparedZip=null;
function cloudRemainingMs(){return cloudDeadlineAt?Math.max(0,cloudDeadlineAt-Date.now()):55000}
function requireCloudTime(reserveMs=0){
 if(cloudRemainingMs()<reserveMs+1000)throw new Error('تجاوز تجهيز الطلب الوقت المستهدف (دقيقة واحدة). لم يتم إرسال رابط غير مكتمل.');
}
function assertCloudNotCancelled(){
 if(cloudCancelRequested)throw new Error('تم إلغاء الرفع. لم يتم إرسال الطلب على واتساب.');
}
function cloudMessage(text){
 const el=$('cloudStatus');
 if(el){el.textContent=text;if(CLOUD_ACTIVE)el.hidden=false}
}
function refreshChallenge(){
 turnstileToken=null;
 if(window.turnstile&&turnstileWidget!==null){
  try{window.turnstile.reset(turnstileWidget)}catch{}
 }
}
function setupOrderCloud(){
 if(!CLOUD_ACTIVE){
  cloudMessage('التخزين السحابي لم يُفعّل بعد؛ يتم تنزيل ZIP وإرفاقه كمستند.');
  return;
 }
 $('cloudSecurity').hidden=false;
 const notice=$('cloudNotice');
 if(notice)notice.innerHTML='بعد الضغط على الزر، سيتم رفع ملف الطلب ZIP لمساحة تخزين خاصة وإضافة <b>رابط تحميل آمن إلى رسالة واتساب</b>. الرابط صالح لمدة 7 أيام. اضغط إرسال داخل واتساب لإتمام الطلب.';
 cloudMessage('أكمل التحقق الأمني لرفع ملف ZIP وتوليد رابط التحميل.');
 // Storefront opens on Home; load the Turnstile challenge only when studio
 // becomes visible. Rendering it inside a display:none parent can leave a blank widget.
 window.TEKO_START_SECURITY=()=>{
  if(document.querySelector('script[data-teko-turnstile]'))return;
  const script=document.createElement('script');
  script.dataset.tekoTurnstile='1';
 script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
 script.async=true;
 script.onload=()=>{
  if(!window.turnstile){cloudMessage('تعذر تحميل التحقق الأمني. جرّب تحديث الصفحة أو تعطيل مانع الإعلانات.');return}
  try{
   turnstileWidget=window.turnstile.render('#cloudTurnstile',{
    sitekey:ORDER_CLOUD.turnstileSiteKey,
    callback(token){turnstileToken=token;cloudMessage('✓ التحقق جاهز. اضغط تجهيز ومشاركة الطلب للرفع على Supabase.')},
    'expired-callback'(){turnstileToken=null;cloudMessage('انتهت صلاحية التحقق؛ أكمله مرة أخرى.')},
    'error-callback'(code){
     turnstileToken=null;
     const errorCode=String(code||'').trim();
     const host=window.location.hostname;
     if(errorCode==='110200'||errorCode==='400021'){
      cloudMessage('تعذّر التحقق: الدومين '+host+' غير مُصرّح له في إعدادات Cloudflare Turnstile. افتح Turnstile → Widget Settings → Hostname Management وأضف الدومين. رمز الخطأ: '+errorCode);
     }else if(errorCode==='110100'||errorCode==='110110'||errorCode==='400020'||errorCode==='400070'){
      cloudMessage('تعذّر التحقق بسبب إعداد مفتاح Cloudflare Turnstile. راجع حالة ومفتاح الـWidget في لوحة Cloudflare. رمز الخطأ: '+errorCode);
     }else if(errorCode==='200500'){
      cloudMessage('تعذّر تحميل نافذة التحقق من Cloudflare. جرّب شبكة أخرى أو تعطيل إضافات حجب الإعلانات. رمز الخطأ: '+errorCode);
     }else{
      cloudMessage('تعذّر التحقق الأمني من Cloudflare'+(errorCode?' (رمز '+errorCode+')':'')+'. جرّب تحديث الصفحة، ثم اضغط Troubleshoot لمعرفة السبب. لم يتم رفع ملف الطلب.');
     }
    }
   });
  }catch(error){cloudMessage('تعذر إعداد التحقق الأمني: '+(error.message||'خطأ'))}
 };
 script.onerror=()=>cloudMessage('تعذر تحميل خدمة التحقق الأمني. راجع الاتصال بالإنترنت.');
  document.head.appendChild(script);
 };
 if(!$('studioView')?.hidden)window.TEKO_START_SECURITY();
}
async function supabaseAction(action,body){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),Math.min(12000,Math.max(1000,cloudRemainingMs()-1500)));
 let response;
 try{
  response=await fetch(CLOUD_URL,{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({action,...body}),
   cache:'no-store',
   signal:controller.signal
  });
 }catch(error){
  if(error.name==='AbortError')throw new Error('انتهت مهلة الاتصال بخدمة Supabase. لم يتم إرسال الطلب؛ حاول مرة أخرى.');
  throw new Error('تعذر الاتصال بخدمة Supabase: راجع الإنترنت أو إعدادات الأمان.');
 }finally{clearTimeout(timer)}
 let data;
 try{data=await response.json()}catch{throw new Error('خدمة التخزين أرجعت رد غير صالح.')}
 if(!response.ok)throw new Error(data.error||'تعذر التواصل مع تخزين Supabase (HTTP '+response.status+')');
 return data;
}
// Explicit upload progress and bounded waiting instead of an indefinitely pending fetch.
// Signed ZIP URLs are private bearer links; NEVER print or expose them in error messages.
function uploadZipWithProgress(url,zip){
 return new Promise((resolve,reject)=>{
  const request=new XMLHttpRequest();
  activeCloudXHR=request;
  let finished=false,lastActivity=Date.now();
  const totalTimeoutMs=Math.max(1000,Math.min(55000,cloudRemainingMs()-6500)),stallTimeoutMs=18000;
  const watchdog=setInterval(()=>{
   if(finished)return;
   const idleMs=Date.now()-lastActivity;
   if(idleMs>stallTimeoutMs){
    finish(new Error('توقف نقل البيانات لمدة دقيقة تقريبًا. راجع الاتصال وحاول إعادة الرفع.'));
    request.abort();
   }
  },5000);
  function finish(error){
   if(finished)return;
   finished=true;clearInterval(watchdog);
   if(activeCloudXHR===request)activeCloudXHR=null;
   if(error)reject(error);else resolve();
  }
  request.upload.onprogress=event=>{
   lastActivity=Date.now();
   if(event.lengthComputable&&zip.size>0){
    const pct=Math.min(99,Math.floor(event.loaded/zip.size*100));
    const mb=(event.loaded/(1024*1024)).toFixed(1);
    const total=(zip.size/(1024*1024)).toFixed(1);
    cloudMessage('جاري رفع ZIP إلى Supabase: '+pct+'% ('+mb+' من '+total+' MB)');
   }else cloudMessage('جاري رفع ملف ZIP إلى Supabase... يمكنك إلغاء الرفع.');
  };
  request.onload=()=>{
   if(request.status>=200&&request.status<300){
    cloudMessage('✓ اكتمل نقل ملف ZIP، جاري تأكيد وصوله للخادم...');
    finish();
    return;
   }
   let message='';
   try{
    const details=JSON.parse(request.responseText||'{}');
    message=details.message||details.error||'';
   }catch{}
   finish(new Error('رفض Supabase عملية الرفع (HTTP '+request.status+'). '+String(message).slice(0,180)));
  };
  request.onerror=()=>finish(new Error('تعذّر اتصال الرفع بـ Supabase. افحص الإنترنت وإعداد CORS من Network في أدوات المطور.'));
  request.ontimeout=()=>finish(new Error('انتهت مهلة الرفع؛ لم يتم إرسال الطلب. جرّب ملفًا أصغر أو اتصالًا أسرع.'));
  request.onabort=()=>finish(new Error(cloudCancelRequested?'تم إلغاء الرفع.':'توقفت عملية رفع الملف.'));
  try{
   if(cloudCancelRequested){finish(new Error('تم إلغاء الرفع.'));return}
   request.open('PUT',url,true);
   request.timeout=totalTimeoutMs;
   request.setRequestHeader('Content-Type','application/zip');
   request.send(zip);
  }catch(error){
   finish(new Error('تعذّر بدء الرفع: '+(error.message||'خطأ في المتصفح')));
  }
 });
}
async function uploadZipForSupabase(code,testingZip=null,orderOverride=null){
 cloudPreparedZip=testingZip||await buildOrderPackage(code,{fastCloud:true,onStage:cloudMessage});
 assertCloudNotCancelled();
 requireCloudTime(10000);
 const zip=cloudPreparedZip;
 const maxBytes=40*1024*1024;
 if(zip.size>maxBytes)throw new Error('ملف الطلب أكبر من 40 ميجابايت؛ قلّل الصور قبل الإرسال.');
 cloudMessage('جاري تجهيز رابط رفع آمن من Supabase...');
 const request=await supabaseAction('init',{size:zip.size,turnstileToken});
 assertCloudNotCancelled();
 requireCloudTime(6500);
 const expectedOrigin=new URL(ORDER_CLOUD.supabaseOrigin).origin;
 const upload=new URL(request.uploadUrl||'');
 if(upload.protocol!=='https:'||upload.origin!==expectedOrigin||
    !upload.pathname.startsWith('/storage/v1/object/upload/sign/teko-orders/orders/')||
    !upload.searchParams.get('token')||
    typeof request.path!=='string'||!/^orders\/[a-f0-9-]{36}\.zip$/.test(request.path)||
    Number(request.size)!==zip.size||!request.proof||!request.expires){
  throw new Error('خدمة التخزين أرجعت بيانات رفع غير صالحة.');
 }
 cloudMessage('جاري رفع ملف ZIP إلى التخزين الخاص (0%)...');
 await uploadZipWithProgress(upload.toString(),zip);
 assertCloudNotCancelled();
 requireCloudTime(800);
 cloudMessage('تم رفع الملف، جاري إصدار رابط التحميل...');
 const finishPayload={
  path:request.path,size:zip.size,expires:request.expires,proof:request.proof
 };
 // Central order registration stays off until the private database table
 // and updated Edge Function are both deployed and tested.
 if(ORDER_DB_REGISTRATION){
  finishPayload.order=orderOverride||orderObject(code);
  if(ORDER_DB_TEST){
   finishPayload.order.test=true;
   finishPayload.order.customer.name='[اختبار] '+finishPayload.order.customer.name;
  }
 }
 // Retry final registration once against the same uploaded ZIP and order code.
 // The server prevents duplicate rows by enforcing the storage path uniqueness.
 let result;
 try{result=await supabaseAction('finish',finishPayload);}
 catch(error){
  if(cloudCancelRequested||cloudRemainingMs()<14000)throw error;
  cloudMessage('جاري إعادة محاولة تأكيد تسجيل الأوردر...');
  result=await supabaseAction('finish',finishPayload);
 }
 if(ORDER_DB_REGISTRATION&&result.registered!==true)
  throw new Error('الملف اتّرفع لكن تسجيل الطلب في قاعدة البيانات لم يتأكد. لم تُرسل رسالة ببيانات غير مكتملة.');
 assertCloudNotCancelled();
 requireCloudTime(0);
 const link=new URL(result.downloadUrl||'');
 if(link.protocol!=='https:'||link.origin!==expectedOrigin||
    !link.pathname.startsWith('/storage/v1/object/sign/teko-orders/orders/')||
    !link.searchParams.get('token')){
  throw new Error('تم الرفع، لكن رابط التنزيل غير صالح. لا تُرسل الطلب قبل معالجة الخطأ.');
 }
 // Register a private customer tracking key only after order registration.
 // Notification service errors never prevent an already valid WhatsApp order.
 if(ORDER_DB_REGISTRATION&&result.registered===true&&window.TEKO_CUSTOMER_NOTIFICATIONS){
  try{
   const tracked=await window.TEKO_CUSTOMER_NOTIFICATIONS.bind({
    path:request.path,size:zip.size,expires:request.expires,
    proof:request.proof,code
   });
   if(tracked)cloudMessage('✓ تم تسجيل الأوردر وتفعيل متابعته من صفحة «طلباتي».');
  }catch{
   cloudMessage('تم تسجيل الأوردر؛ إشعارات العميل غير متاحة حاليًا. أكمل على واتساب.');
  }
 }
 return link.toString();
}
async function uploadZipForOrder(code){
 if(ORDER_CLOUD.provider==='supabase')return uploadZipForSupabase(code);
 // Legacy Cloudflare Worker path remains available only when explicitly configured.
 const zip=await buildOrderPackage(code);
 if(zip.size>20*1024*1024)throw new Error('ملف الطلب أكبر من 20 ميجابايت.');
 cloudMessage('جاري رفع ملف ZIP...');
 const response=await fetch(CLOUD_URL+'/upload',{
  method:'POST',headers:{'Content-Type':'application/zip','X-TEKO-Turnstile':turnstileToken},body:zip
 });
 let data;
 try{data=await response.json()}catch{throw new Error('الرد من التخزين غير صالح')}
 if(!response.ok)throw new Error(data.error||'تعذر رفع الملف');
 const link=new URL(data.downloadUrl||'');
 if(link.protocol!=='https:'||link.origin!==new URL(CLOUD_URL).origin||
    !link.pathname.startsWith('/download/'))throw new Error('رابط تحميل غير صالح');
 return link.toString();
}
$('whatsappBtn').addEventListener('click',async()=>{
 if(window.TEKO_CART?.isCheckoutActive?.()){
  await window.TEKO_CART.submit();
  return;
 }
 if(cloudUploading){
  cloudCancelRequested=true;
  cloudMessage('جاري إلغاء رفع ZIP...');
  if(activeCloudXHR)activeCloudXHR.abort();
  return;
 }
 if(!TekoQuote.valid(Math.max(1,parseInt($('quantity').value)||1)*price())||!validateOrder()||packageBusy)return;
 const code=orderCode();
 if(!CLOUD_ACTIVE){
  await prepareTemporaryCheckout(code);
  return;
 }
 if(!turnstileToken){
  notify('أكمل التحقق الأمني أسفل زر واتساب قبل إرسال الطلب.');
  $('cloudSecurity').scrollIntoView({behavior:'smooth',block:'center'});
  return;
 }
 // Don't open WhatsApp during a database-registration test.
 // Normal customers retain the existing automatic WhatsApp handoff.
 const tab=ORDER_DB_TEST?null:window.open('about:blank','_blank');
 if(tab){
  try{
   tab.opener=null;
   tab.document.title='TEKO STORE — جاري تجهيز الطلب';
   tab.document.body.innerHTML='<p style="font:18px Tahoma,sans-serif;text-align:center;margin-top:15vh" dir="rtl">جاري رفع ملفات الطلب وإعداد رسالة واتساب... يمكن الرجوع للمتجر حتى يكتمل الرفع.</p>';
  }catch{}
 }
 cloudUploading=true;cloudCancelRequested=false;
 cloudDeadlineAt=Date.now()+55000;cloudPreparedZip=null;
 const startedAt=Date.now();
 const button=$('whatsappBtn'),oldLabel=button.textContent;
 button.disabled=false;button.textContent='إلغاء رفع الطلب';
 try{
  if(TekoQuote.applied)await TekoQuote.recheck(orderObject(code));
  const link=await uploadZipForOrder(code);
  recordOrder(code);
  if(ORDER_DB_TEST){
   cloudMessage('✓ تم تسجيل طلب الاختبار رقم '+code+' في قاعدة بيانات Supabase خلال '+
    Math.round((Date.now()-startedAt)/1000)+' ثانية. افتح لوحة المالك واضغط بحث / تحديث. لم يتم فتح واتساب.');
   notify('نجح تسجيل طلب تجريبي في قاعدة البيانات: '+code);
  }else{
   const wa='https://wa.me/201557229102?text='+encodeURIComponent(orderMessage(code,link));
   cloudMessage('✓ تم الرفع وربط ملف الطلب بواتساب خلال '+Math.round((Date.now()-startedAt)/1000)+' ثانية.');
   if(tab&&!tab.closed)tab.location.replace(wa);
   else window.location.href=wa;
   notify('تم تسجيل الطلب. تقدر تتابع حالته من «طلباتي» بعد إرسال رسالة واتساب.');
  }
 }catch(error){
  // On the production route only, honor the one-minute budget with an honest
  // downloadable local ZIP fallback. In preview mode expose the cloud failure
  // instead of claiming a successful private cloud upload.
  if(ORDER_CLOUD.enabled===true&&!ORDER_DB_TEST&&!cloudCancelRequested&&cloudPreparedZip){
   try{
    saveBlob(cloudPreparedZip,'TEKO-ORDER-'+code+'.zip');
    if(tab&&!tab.closed)tab.close();
    cloudMessage('الأوردر غير مسجّل في قاعدة البيانات، لذلك لم نفتح واتساب تلقائيًا. نزّلنا ZIP كنسخة احتياطية وحافظنا على تصميمك. أعد محاولة تأكيد الأوردر. السبب: '+(error.message||'خطأ مؤقت'));
    notify('الأوردر لم يتسجّل بعد؛ حاول مرة تانية، وملف ZIP محفوظ احتياطيًا.');
   }catch(fallbackError){
    if(tab&&!tab.closed)tab.close();
    cloudMessage('فشل الرفع والتجهيز البديل: '+(fallbackError.message||''));
   }
  }else{
   if(tab&&!tab.closed)tab.close();
   cloudMessage('لم يكتمل رفع الملف؛ لم تُرسل رسالة برابط غير صالح. '+(error.message||''));
   notify('فشل رفع ملف الطلب: '+(error.message||'جرّب مرة أخرى'));
  }
 }finally{
  refreshChallenge();
  cloudUploading=false;cloudCancelRequested=false;cloudDeadlineAt=0;cloudPreparedZip=null;
  button.disabled=false;button.textContent=oldLabel;
 }
});
setupOrderCloud();
if(CLOUD_ACTIVE&&ORDER_DB_TEST){
 const banner=document.createElement('div');
 banner.className='notice';
 banner.setAttribute('role','status');
 banner.style.marginTop='9px';
 banner.textContent='🧪 وضع اختبار قاعدة البيانات: هذا الطلب سيتم رفعه وتسجيله كطلب تجريبي. لن تُفتح رسالة واتساب، ولن تتأثر طلبات العملاء على الرابط العادي.';
 const cloudNotice=$('cloudNotice');
 if(cloudNotice)cloudNotice.replaceChildren(banner);
 cloudMessage('وضع اختبار تسجيل طلب في Supabase: أكمل تحقق Cloudflare، واملأ بيانات تجريبية غير حساسة، ثم اضغط زر تجهيز الطلب.');
}
if(CLOUD_ACTIVE&&ORDER_CLOUD.enabled!==true){
 cloudMessage('وضع اختبار Supabase — الطلبات الحقيقية على الرابط العادي لم تتغير. أكمل التحقق وجرب ملف ZIP صغيرًا.');
 const tester=$('testCloudZipBtn'),report=$('cloudTestReport'),download=$('testCloudDownload');
 $('cloudTestPanel').hidden=false;
 tester.addEventListener('click',async()=>{
  if(cloudUploading)return;
  if(!turnstileToken){
   report.textContent='أكمل تحقق Cloudflare الموجود فوق الزر، ثم اضغط الاختبار.';
   $('cloudSecurity').scrollIntoView({block:'center',behavior:'smooth'});
   return;
  }
  cloudUploading=true;
  cloudCancelRequested=false;
  cloudDeadlineAt=Date.now()+55000;
  cloudPreparedZip=null;
  const began=performance.now();
  const checkout=$('whatsappBtn');
  checkout.disabled=true;
  tester.disabled=true;tester.textContent='جاري اختبار الرفع...';
  download.hidden=true;download.removeAttribute('href');
  report.textContent='1/4 — تجهيز ZIP تجريبي صغير (بدون بيانات عملاء)...';
  const stages=[];
  try{
   const zip=await window.TEKO_PACKAGE.bundle([{
    name:'test/teko-storage-check.txt',
    blob:new Blob(['TEKO STORE — Supabase private ZIP test (no customer information).'],{type:'text/plain;charset=utf-8'})
   }]);
   if(zip.size<22||zip.size>1024*1024)throw new Error('حجم ملف اختبار ZIP غير متوقع.');
   stages.push({stage:'zip',seconds:Math.round((performance.now()-began)/100)/10});
   report.textContent='2/4 — جاري رفع ملف ZIP صغير إلى مساحة Supabase الخاصة...';
   const link=await uploadZipForSupabase('TK-SMOKE-TEST',zip);
   stages.push({stage:'upload-and-sign',seconds:Math.round((performance.now()-began)/100)/10});
   // Downloading is the only definitive end-to-end validation that the link
   // works from another HTTP client. Never log the signed bearer URL or token.
   const checked=new URL(link);
   if(checked.origin!==new URL(ORDER_CLOUD.supabaseOrigin).origin||
      !checked.pathname.startsWith('/storage/v1/object/sign/teko-orders/orders/'))
     throw new Error('تم استلام رابط غير متوقع من Supabase.');
   download.href=link;
   download.hidden=false;
   report.textContent='3/4 — تم الرفع وإنشاء رابط. جاري فحص تنزيل ZIP...';
   const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),10000);
   let fileResponse;
   try{fileResponse=await fetch(link,{method:'GET',cache:'no-store',signal:ctrl.signal})}
   finally{clearTimeout(timeout)}
   if(!fileResponse.ok)throw new Error('فشل تنزيل الرابط الموقّع (HTTP '+fileResponse.status+').');
   const received=new Uint8Array(await fileResponse.arrayBuffer());
   if(received.byteLength!==zip.size||received[0]!==80||received[1]!==75||
      received[2]!==3||received[3]!==4){
    throw new Error('تم التنزيل لكن ملف ZIP مختلف عن الملف الذي رفعناه.');
   }
   const elapsed=Math.round((performance.now()-began)/100)/10;
   stages.push({stage:'download-verified',seconds:elapsed});
   report.textContent='✅ نجح اختبار الرفع + رابط التحميل + تنزيل ZIP في '+elapsed+' ثانية. الرابط متاح للتحميل التجريبي لمدة تصل إلى 7 أيام؛ الحذف التلقائي لم يُفعّل بعد.';
   cloudMessage('اختبار Supabase ناجح. لم يتم إرسال أي رسالة واتساب ولم تُستخدم بيانات عميل.');
   notify('نجح اختبار رفع وتحميل ZIP من Supabase');
  }catch(error){
   const elapsed=Math.round((performance.now()-began)/100)/10;
   report.textContent='❌ لم يكتمل الاختبار بعد '+elapsed+' ثانية: '+(error.message||'خطأ غير معروف')+
    (download.hidden?'':' — رابط الملف متاح للاختبار اليدوي بزر التحميل بالأسفل.');
   cloudMessage('فشل الاختبار التجريبي؛ رابط المتجر العادي لم يتأثر.');
  }finally{
   refreshChallenge();
   cloudUploading=false;cloudDeadlineAt=0;cloudPreparedZip=null;cloudCancelRequested=false;
   tester.disabled=false;tester.textContent='إعادة اختبار التخزين السحابي';
   checkout.disabled=false;
  }
 });
}
// V15: one checkout button, without additional sharing controls.
// WhatsApp links cannot attach local files directly: ZIP downloads, then the owner message opens.
async function prepareTemporaryCheckout(code=orderCode()){
 if(!validateOrder()||packageBusy||cloudUploading)return;
 packageBusy=true;
 const button=$('whatsappBtn'),label=button.textContent;
 button.disabled=true;button.textContent='جاري تجهيز الطلب...';
 // Open during the click, before asynchronous ZIP work, to avoid popup blockers.
 let tab=null;
 try{
  tab=window.open('about:blank','_blank');
  if(tab){
   tab.opener=null;
   tab.document.title='TEKO STORE — تجهيز الطلب';
   tab.document.body.innerHTML='<p dir="rtl" style="font:16px Tahoma,Arial,sans-serif;text-align:center;margin:12vh auto;max-width:460px;padding:20px">جاري تجهيز ملفات طلبك... سيتم فتح رسالة واتساب بعد تنزيل ZIP.</p>';
  }
 }catch(error){tab=null}
 try{
  const message=orderMessage(code);
  const zip=await buildOrderPackage(code);
  const filename='TEKO-ORDER-'+code+'.zip';
  saveBlob(zip,filename);
  recordOrder(code);
  const whatsappUrl='https://wa.me/201557229102?text='+encodeURIComponent(message);
  if(tab&&!tab.closed)tab.location.replace(whatsappUrl);
  else window.location.href=whatsappUrl;
  notify('تم تنزيل ZIP وفتح واتساب بالتفاصيل. أرفق الملف كمستند واضغط إرسال.');
 }catch(error){
  if(tab&&!tab.closed)tab.close();
  notify('تعذر تجهيز ZIP: '+(error.message||'أعد المحاولة'));
 }finally{
  button.disabled=false;button.textContent=label;packageBusy=false;
 }
}
function renderOrders(){$('orders').innerHTML=store.orders.length?store.orders.map(o=>`<div class="order"><b>${escapeHTML(o.code)}</b> · ${escapeHTML(o.name)} · ${o.total} ج.م<br>${escapeHTML(o.color)} · ${escapeHTML(o.size)} · ${o.qty} قطعة · محفوظ محليًا</div>`).join(''):'لا توجد طلبات محلية حتى الآن.'}
$('adminToggle').addEventListener('click',()=>{$('admin').classList.toggle('show');if($('admin').classList.contains('show'))$('admin').scrollIntoView({behavior:'smooth'})});
$('savePrice').addEventListener('click',()=>{store.price=Math.max(0,Number($('adminPrice').value)||650);store.discount=Math.max(0,Math.min(95,Number($('adminDiscount').value)||0));persist();renderPrice();notify('تم تحديث السعر محليًا في هذه التجربة')});
$('adminAddDesign').addEventListener('click',async()=>{const name=$('adminDesignName').value.trim(),file=$('adminDesignFile').files[0];if(!name||!file){notify('أدخل الاسم واختر ملف التصميم');return}if(file.size>2*1024*1024){notify('حد الصورة في المعرض المحلي 2 ميجابايت. رفع تصميمات المعرض لا يستخدم Supabase.');return}const src=await fileData(file);store.gallery.unshift({id:id(),name,src});if(!persist()){store.gallery.shift();return}renderGallery();$('adminDesignName').value='';$('adminDesignFile').value='';notify('تمت إضافة التصميم محليًا لهذا المتصفح فقط — بدون استخدام Supabase')});
// Initialize
window.TEKO_ONLY.bind();renderAll();renderPrice();renderGallery();renderOrders();loadImages();



;
// -------- drafts.js --------
/* TEKO STORE V16 — private local autosave of the hoodie editor.
   No customer name, phone, address, or notes are stored here.
   Uploaded artwork stays in the browser's IndexedDB and is never uploaded. */
(()=>{
 'use strict';
 const DB_NAME='teko-design-drafts',KEY='current',VALID_MS=30*86400000;
 const $=id=>document.getElementById(id);
 let ready=false,changedDuringLoad=false,blocked=false,version=0,lastSaved=0,saving=false,timer=null,dbPromise=null;
 const status=(msg)=>{const el=$('draftStatus');if(el)el.textContent=msg};
 function openDB(){
  if(dbPromise)return dbPromise;
  dbPromise=new Promise((resolve,reject)=>{
   if(!window.indexedDB){reject(Error('IndexedDB unsupported'));return}
   const request=indexedDB.open(DB_NAME,1);
   request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('drafts'))request.result.createObjectStore('drafts')};
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error||Error('Open failed'));
   request.onblocked=()=>reject(Error('Database blocked'));
  }).catch(e=>{dbPromise=null;throw e});
  return dbPromise;
 }
 function read(db){
  return new Promise((resolve,reject)=>{
   const request=db.transaction('drafts','readonly').objectStore('drafts').get(KEY);
   request.onsuccess=()=>resolve(request.result||null);
   request.onerror=()=>reject(request.error||Error('Read failed'));
  });
 }
 function draftData(){
  return {schema:1,at:Date.now(),view,cords,color:color[0],size,
   quantity:Math.max(1,Math.min(100,parseInt($('quantity').value)||1)),
   designs:designs.map(d=>({...d}))};
 }
 function markChanged(){
  if(!ready){changedDuringLoad=true;return}
  if(blocked)return;
  version++;
  status('جاري حفظ التصميم تلقائيًا...');
  clearTimeout(timer);timer=setTimeout(save,420);
 }
 async function save(){
  if(!ready||blocked||saving||version===lastSaved)return;
  saving=true;
  const target=version,payload=draftData();
  try{
   const db=await openDB();
   await new Promise((resolve,reject)=>{
    const tx=db.transaction('drafts','readwrite');
    tx.objectStore('drafts').put(payload,KEY);
    tx.oncomplete=()=>resolve();
    tx.onerror=()=>reject(tx.error||Error('Write failed'));
    tx.onabort=()=>reject(tx.error||Error('Write aborted'));
   });
   lastSaved=target;
   if(version===lastSaved)status('✓ تم حفظ التصميم على هذا الجهاز');
  }catch(e){
   blocked=true;status('تعذر الحفظ التلقائي — مساحة المتصفح غير كافية أو مقفولة');
   console.warn('TEKO autosave:',e);
  }finally{
   saving=false;
   if(!blocked&&version>lastSaved){clearTimeout(timer);timer=setTimeout(save,120)}
  }
 }
 function validItem(d){
  if(!d||!['front','back','left','right'].includes(d.view)||!['image','text'].includes(d.kind))return false;
  if(![d.x,d.y,d.w,d.h].every(v=>Number.isFinite(Number(v))))return false;
  if(d.w<2||d.w>40||d.h<2||d.h>60||d.x<-.13||d.x>1.09||d.y<-.13||d.y>1.09)return false;
  if(d.kind==='image'){
   if(typeof d.src!=='string'||d.src.length>16e6)return false;
   return /^data:image\/(png|jpeg|webp|gif);base64,/i.test(d.src)||/^(?:\.\/)?assets\//.test(d.src);
  }
  return typeof d.text==='string'&&d.text.trim().length>0&&d.text.length<=200;
 }
 async function restore(){
  try{
   const record=await read(await openDB());
   if(record&&record.schema===1&&Number(record.at)>0&&Date.now()-record.at<VALID_MS&&!changedDuringLoad){
    if(!Array.isArray(record.designs)||record.designs.length>70||!record.designs.every(validItem))
     throw Error('Draft validation failed');
    designs=record.designs.map(d=>({...d}));
    const chosen=COLORS.find(c=>c[0]===record.color);
    cords=record.cords!==false;
    if(chosen)color=chosen;else notify('اللون السابق مبقاش متاح، اختار درجة جديدة قبل الطلب');
    if(Object.prototype.hasOwnProperty.call(SIZES,record.size))size=record.size;
    $('quantity').value=String(Math.max(1,Math.min(100,Number(record.quantity)||1)));
    history=[];future=[];selectedId=null;
    renderAll();
    selectView(['front','back','left','right'].includes(record.view)?record.view:'front');
    status('✓ تم استرجاع تصميمك المحفوظ');
    if(designs.length)notify('استرجعنا تصميم الهودي السابق بعد التحديث');
   }else status('الحفظ التلقائي جاهز — المسودة على جهازك فقط');
  }catch(error){
   blocked=true;status('الحفظ التلقائي غير متاح حاليًا');
   console.warn('TEKO draft restore:',error);
  }finally{
   ready=true;
   if(changedDuringLoad&&!blocked){changedDuringLoad=false;markChanged()}
  }
 }
 // Don't overwrite active edits if database startup is slow.
 for(const type of ['pointerdown','input','change']){
  document.addEventListener(type,()=>{if(!ready)changedDuringLoad=true},{capture:true});
 }
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){clearTimeout(timer);void save()}});
 window.addEventListener('pagehide',()=>{clearTimeout(timer);void save()});
 window.TEKO_DRAFT={changed:markChanged,flush:save};
 void restore();
})();


;
// -------- orbit.js --------
// Synchronous render on release, coalesced lightweight renders while dragging.
function orbitControls(cv,options){
 let yaw=0,zoom=1,pan=0,drag=null,frame=0;
 function paint(fast=false){
  cancelAnimationFrame(frame);
  const o=options();
  Garment.draw(cv,o.tint,yaw,o.cord,fast?374:Math.min(1402,Math.max(840,Math.ceil(cv.clientWidth*2))),o.inks,zoom,pan);
 }
 function refresh(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>paint(true))}
 cv.onpointerdown=e=>{if(drag)return;cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pan,id:e.pointerId}};
 cv.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  yaw=drag.yaw-(e.clientX-drag.x)*Math.PI*2/cv.clientWidth;
  const max=.625*(1-1/zoom);
  pan=Math.min(max,Math.max(-max,drag.pan+(e.clientY-drag.y)/cv.clientWidth/zoom));refresh();
 };
 cv.onlostpointercapture=()=>{drag=null;paint()};
 cv.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowLeft'?.24:-.24;paint()}};
 return {paint,face(v){yaw=Garment.angles[v];pan=0;paint()},scale(v,quick=false){zoom=+v;pan=0;quick?refresh():paint()}}
}
(()=>{
 const modal=document.createElement('dialog');modal.id='orbit360';modal.dir='rtl';
 modal.setAttribute('aria-label','معاينة الهودي المجسم');
 modal.innerHTML=`<header><strong>معاينة 360°</strong><button id="endOrbit">رجوع للتصميم ×</button></header>
 <canvas tabindex="0" aria-label="اسحب للدوران أو استخدم الأسهم"></canvas>
 <small>اسحب يمين وشمال للدوران · بعد التكبير اسحب لفوق وتحت</small>
 <nav>${Object.entries(VIEW_NAMES).map(([id,label])=>`<button data-face="${id}">${label}</button>`).join('')}</nav>
 <label>تكبير <input type="range" dir="ltr" min="1" max="2.5" value="1" step="0.05"></label>
 <div class="orbitTint">${COLORS.map(([name,tint],i)=>`<button data-tint="${i}" title="${name}" aria-label="${name}" style="background:${tint}"></button>`).join('')}</div>
 <footer><b></b><label><input type="checkbox"> حبال الكابيشو</label></footer>`;
 document.body.append(modal);
 const cord=modal.querySelector('[type=checkbox]'),slider=modal.querySelector('[type=range]');
 let inks={};const orbit=orbitControls(modal.querySelector('canvas'),()=>({tint:color[1],cord:cords,inks}));
 function sync(){
  modal.querySelector('footer b').textContent=color[0];cord.checked=cords;
  modal.querySelectorAll('[data-tint]').forEach(b=>b.setAttribute('aria-pressed',COLORS[b.dataset.tint]===color));
 }
 function update(){sync();orbit.paint();renderAll();drawBackground()}
 modal.onclick=e=>{
  const {face,tint}=e.target.dataset;
  if(face)orbit.face(face);
  if(tint!==undefined){color=COLORS[tint];update()}
 };
 slider.oninput=()=>orbit.scale(slider.value,true);slider.onchange=()=>orbit.scale(slider.value);
 cord.onchange=()=>{cords=cord.checked;update()};
 $('endOrbit').onclick=()=>modal.close();
 modal.onclose=()=>{inks={};scheduleInk()};
 $('startOrbit').onclick=async()=>{
  const btn=$('startOrbit');btn.disabled=true;
  try{
   if(document.fonts)await document.fonts.ready;
   for(const d of designs.filter(d=>d.kind==='image')){
    if(hasInitial(d))await loadInitialFont(d.src);
    for(const src of [d.src,d.onlyPhoto].filter(Boolean))if(!inkAsset(src))inkCache.set(src,{image:await loadAsset(src),loaded:true});
   }
   const buffer=document.createElement('canvas');buffer.width=1122;buffer.height=1402;
   const p=buffer.getContext('2d',{willReadFrequently:true});
   for(const face of new Set(designs.map(d=>d.view))){
    p.clearRect(0,0,1122,1402);drawInk(p,null,face,true);
    inks[face]=p.getImageData(0,0,1122,1402)
   }
   sync();modal.showModal();slider.value=1;orbit.scale(1,true);orbit.face(view);
  }catch(err){inks={};notify('تعذّر تجهيز المعاينة. اتأكد إن كل التصميمات اتحمّلت.');console.error(err)}
  finally{btn.disabled=false}
 };
 const hero=$('heroHoodie');hero.src=Garment.draw(document.createElement('canvas'),COLORS[1][1],.28,true,1122).toDataURL('image/png');
})();


;
// -------- shop.js --------
/* Browse all real variants without changing the draft until the customer confirms. */
(()=>{
 const grid=document.querySelector('#winterPage .home-grid');
 const src=(name,side)=>Garment.still(COLORS.find(c=>c[0]===name)[1],side,true,504).toDataURL('image/webp',.93);
 const money=()=>price().toLocaleString('ar-EG')+' ج.م';
 const order=[1,0,2,3,4,7,6,5,8];
 const modal=document.createElement('dialog');
 modal.id='variant';modal.setAttribute('aria-labelledby','variantName');
 modal.innerHTML=`<div class="vtop"><strong id="variantName"></strong><button aria-label="إغلاق" data-close>×</button></div>
 <div class="vbody"><div><canvas id="variantPic" tabindex="0" aria-label="تدوير الهودي"></canvas><small class="spinHint">اسحب عشان تشوف الهودي من كل ناحية</small><div class="vrow" id="vSides"></div></div>
 <div><div class="vline"><b>هودي أوفر سايز</b><b id="vPrice"></b></div>
 <div id="vColors"></div><select id="vCord" aria-label="حبال الكابيشو"><option value="yes">بحبال</option><option value="no">بدون حبال</option></select><div class="vline"><b>اختار مقاسك</b><small>القياسات بالسم</small></div>
 <table><thead><tr><th>المقاس</th><th>عرض الصدر</th><th>الطول</th><th>الكم</th></tr></thead><tbody></tbody></table>
 <button id="wear">ابدأ التصميم ←</button></div></div>`;
 document.body.append(modal);
 let picked,side,fit;
 const pic=$('variantPic'),vCord=$('vCord');
 const spin=orbitControls(pic,()=>({tint:COLORS[picked][1],cord:vCord.value==='yes'}));
 vCord.onchange=()=>spin.paint();
 function refresh(){
  const name=COLORS[picked][0];
  $('variantName').textContent='هودي • '+name;
  $('vPrice').textContent=money();
  pic.alt='هودي '+name+' — '+VIEW_NAMES[side];spin.face(side);
  modal.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.choice===String(picked)));
  modal.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.side===side));
  modal.querySelectorAll('[data-fit]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.fit===fit);b.closest('tr').classList.toggle('chosen',b.dataset.fit===fit)});
  $('wear').textContent='صمّم الهودي • '+fit+' ←';
 }
 $('vColors').innerHTML=COLORS.map(([name,hex],i)=>`<button data-choice="${i}" aria-label="${name}" style="--sw:${hex}"></button>`).join('');
 $('vSides').innerHTML=Object.entries(VIEW_NAMES).map(([k,v])=>`<button data-side="${k}">${v}</button>`).join('');
 modal.querySelector('tbody').innerHTML=Object.entries(SIZES).map(([key,vals])=>`<tr><td><button data-fit="${key}">${key}</button></td>${vals.map(n=>'<td>'+n+'</td>').join('')}</tr>`).join('');
 modal.onclick=e=>{
  const t=e.target.closest('button,tr');
  if(!t)return;
  if(t.hasAttribute('data-close'))return modal.close();
  if(t.id==='wear'){
   modal.close();size=fit;cords=vCord.value==='yes';
   if(document.body.classList.contains('studio-mode')){color=COLORS[picked];renderAll();drawBackground();prefetchSelectedColor(color[0]);return;}
   grid.querySelector('[data-product-color="'+COLORS[picked][0]+'"]').click();
   selectView('front');return;
  }
  if(t.dataset.choice!==undefined)picked=+t.dataset.choice;
  if(t.dataset.side)side=t.dataset.side;
  const row=t.closest('tbody tr');if(row)fit=row.querySelector('button').dataset.fit;
  refresh();
 };
 function show(i){picked=i;fit=size;side='front';vCord.value=cords?'yes':'no';modal.showModal();refresh();modal.scrollTop=0}
 const sample=grid.firstElementChild;
 const cards=order.map(i=>{
  const card=sample.cloneNode(true),[name,hex]=COLORS[i];
  const open=document.createElement('button');open.className='variant-open';
  open.setAttribute('aria-label','صور ومقاسات الهودي '+name);
  open.innerHTML=`<img loading="lazy" src="${src(name,'front')}" alt="هودي ${name}"><span>عرض 360° والمقاسات</span>`;
  open.onclick=()=>show(i);card.querySelector('.home-product-art').replaceChildren(open);
  card.querySelector('.home-product-footer').innerHTML=`<div><strong><i style="background:${hex}"></i>${name}</strong><small>${money()}</small></div><a href="#studio" data-product-color="${name}">صمّمه ←</a>`;
  return card;
 });
 grid.replaceChildren(...cards);
 const bar=document.createElement('div');bar.className='studioShortcuts';
 bar.innerHTML='<button>اللون والمقاس</button><button>رفع صورة</button><button>كتابة</button><button>تعديل</button>';
 const views=$('viewButtons'),original=views.previousElementSibling;views.after(bar);
 const jump=el=>el.scrollIntoView({block:'start',behavior:'instant'});
 const [variant,upload,write,edit]=bar.children;
 variant.onclick=()=>show(COLORS.findIndex(c=>c[0]===color[0]));
 for(const [btn,key] of [[upload,'upload'],[write,'text']])btn.onclick=()=>{
  document.querySelector('[data-tab="'+key+'"]').click();jump($('designs'));
 };
 edit.onclick=()=>{
  if(!current())return notify('اختار رسمة أو كتابة على الهودي الأول');
  const target=[$('templateInks'),$('onlyTools'),$('heartInitialTools'),$('selectedTextTools')].find(el=>el.getClientRects().length);
  if(!target)$('printAdvanced').open=true;
  jump(target||$('printAdvanced'));
 };
 const more=document.createElement('details');more.id='printAdvanced';
 more.innerHTML='<summary>المقاسات الدقيقة وترتيب الطبقات</summary>';
 const tools=$('editTools');tools.before(more);
 const txt=$('selectedTextTools');more.after(txt);more.append(tools);
 const mobile=matchMedia('(max-width:850px)');
 function sync(){more.open=!mobile.matches;if(mobile.matches)$('photo').closest('.stagewrap').after(views,bar);else original.after(views,bar)}
 sync();mobile.addEventListener('change',sync);
 const back=document.createElement('button');back.className='studioBack';back.textContent='↑ رجوع لمعاينة الهودي';
 back.onclick=()=>jump(document.querySelector('.stagepanel'));document.querySelector('#editor .controls').append(back);
 new ResizeObserver(()=>positionQuickDock()).observe($('photo'));
})();



;
// -------- cart.js --------
/* TEKO STORE V33 | IndexedDB cart: artwork never touches Supabase until checkout. */
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const DB="teko-store-cart",TABLE="cart",KEY="saved",MAX_LINES=6,MAX_PRINTS=32;
let items=[],editingId=null,buyingCart=false,ready=false,busy=false;
let thumbnails=[];
const money=n=>Number(n||0).toLocaleString("ar-EG",{maximumFractionDigits:2})+" ج.م";
const count=()=>items.reduce((n,item)=>n+item.quantity,0);
const amount=()=>TekoQuote.quote(subtotal()).total;
const subtotal=()=>items.reduce((n,item)=>n+item.quantity*item.unitPrice,0);
function database(){
 return new Promise((resolve,reject)=>{
  if(!window.indexedDB){reject(Error("المتصفح لا يدعم الحفظ المحلي"));return}
  const req=indexedDB.open(DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(TABLE))req.result.createObjectStore(TABLE)};
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error||Error("تعذر فتح مساحة السلة"));
 });
}
async function read(){
 const db=await database();
 try{return await new Promise((resolve,reject)=>{
  const req=db.transaction(TABLE,"readonly").objectStore(TABLE).get(KEY);
  req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);
 });}finally{db.close()}
}
async function write(next){
 const db=await database();
 try{await new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,"readwrite");tx.objectStore(TABLE).put(next,KEY);
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });}finally{db.close()}
}
function validDesign(d){
 return !!d&&["image","text"].includes(d.kind)&&["front","back","left","right"].includes(d.view)&&
  [d.x,d.y,d.w,d.h].every(v=>Number.isFinite(Number(v)))&&d.w>=2&&d.w<=40&&d.h>=2&&d.h<=60&&
  (d.kind!=="image"||(typeof d.src==="string"&&d.src.length<16000000&&
  (/^data:image\/(png|jpeg|webp|gif);base64,/i.test(d.src)||/^(?:\.\/)?assets\//.test(d.src))));
}
function validItem(item){
 return !!item&&typeof item.id==="string"&&
  (COLORS.some(c=>c[0]===item.color)||["أبيض","زيتي","برجندي","كحلي","رمادي","بيج","بني"].includes(item.color))&&Object.hasOwn(SIZES,item.size)&&
  Number.isSafeInteger(item.quantity)&&item.quantity>0&&item.quantity<=100&&
  Number.isFinite(item.unitPrice)&&item.unitPrice>=0&&
  Array.isArray(item.designs)&&item.designs.length<=MAX_PRINTS&&item.designs.every(validDesign);
}
function cover(item){
 return Garment.still((COLORS.find(c=>c[0]===item.color)||COLORS[0])[1],'front',item.cords!==false,240).toDataURL();
}
function releaseThumbs(){thumbnails.forEach(u=>URL.revokeObjectURL(u));thumbnails=[]}
function imageFor(item){
 if(typeof item.cords==="boolean"&&item.preview instanceof Blob){const url=URL.createObjectURL(item.preview);thumbnails.push(url);return url}
 return cover(item);
}
function makeButton(label,callback){
 const button=document.createElement("button");button.type="button";button.textContent=label;
 button.addEventListener("click",callback);return button;
}
function renderCart(){
 $("cartCount").textContent=String(items.length);
 $("cartLinesCount").textContent=String(items.length);
 $("cartTotalPieces").textContent=count().toLocaleString("ar-EG");
 $("cartTotalPrice").textContent=money(amount());
 const promo=$("cartPage").querySelector(".promo-box");
 if(promo){promo.hidden=!items.length;if(TekoQuote.applied)promo.querySelector("output").textContent=TekoQuote.line(subtotal())}
 $("cartProceedBtn").disabled=!ready||!items.length;
 $("cartSavedNote").textContent=ready?
  "السلة محفوظة على نفس المتصفح والجهاز، ومش بتستهلك مساحة Supabase.":"جاري تحميل السلة المحلية...";
 const root=$("cartItems");releaseThumbs();root.replaceChildren();
 if(!items.length){
  const empty=document.createElement("div");empty.className="cart-empty";
  const h=document.createElement("h2");h.textContent="سلتك لسه فاضية 🛍️";
  const p=document.createElement("p");p.textContent="صمّم هوديك واحفظه هنا عشان تشتريه في أي وقت.";
  const a=document.createElement("a");a.href="#studio";a.className="teko-cta";a.textContent="ابدأ التصميم";
  empty.append(h,p,a);root.append(empty);return;
 }
 items.forEach((item,i)=>{
  const row=document.createElement("article");row.className="cart-line";
  const image=document.createElement("img");image.className="cart-line-img";image.alt="معاينة الهودي "+item.color;
  image.loading="lazy";image.src=imageFor(item);
  const body=document.createElement("div");body.className="cart-line-body";
  const title=document.createElement("h3");title.textContent="Oversize Hoodie — "+item.color+(COLORS.some(c=>c[0]===item.color)?"":" · اختار لون متاح من تعديل");
  const meta=document.createElement("div");meta.className="cart-line-meta";
  meta.textContent=cordName(item.cords)+" · المقاس "+item.size+" · "+item.designs.length+" عناصر طباعة · القطعة "+money(item.unitPrice);
  const qWrap=document.createElement("div");qWrap.className="cart-quantity";
  const label=document.createElement("label");label.textContent="الكمية";
  const input=document.createElement("input");input.type="number";input.min="1";input.max="100";
  input.value=String(item.quantity);input.setAttribute("aria-label","كمية المنتج رقم "+(i+1));
  input.addEventListener("change",async()=>{
   const n=Number(input.value);
   if(!Number.isSafeInteger(n)||n<1||n>100){input.value=String(item.quantity);notify("اختار كمية من 1 إلى 100");return}
   const next=items.map(x=>x.id===item.id?{...x,quantity:n}:x);
   if(next.reduce((t,x)=>t+x.quantity,0)>100){input.value=String(item.quantity);notify("الحد الأقصى 100 قطعة في الطلب");return}
   try{await save(next)}catch(e){input.value=String(item.quantity);notify("تعذر حفظ الكمية")}
  });
  qWrap.append(label,input);
  const actions=document.createElement("div");actions.className="cart-line-buttons";
  actions.append(makeButton("تعديل التصميم",()=>editItem(item.id)),
   makeButton("حذف",async()=>{
    if(!confirm("حذف هذا الهودي من السلة؟"))return;
    try{await save(items.filter(x=>x.id!==item.id));if(editingId===item.id)editingId=null}
    catch(e){notify("تعذر حذف التصميم من السلة")}
   }));
  body.append(title,meta,qWrap,actions);
  const total=document.createElement("div");total.className="cart-line-total";
  total.textContent=money(item.quantity*item.unitPrice);
  row.append(image,body,total);root.append(row);
 });
}
async function save(next){await write(next);items=next;renderCart();updateCheckoutSummary()}
function snapshot(){
 const quantity=Number($("quantity").value);
 if(!Number.isSafeInteger(quantity)||quantity<1||quantity>100)throw Error("الكمية بين 1 و100");
 return {id:editingId||"c-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),
  color:color[0],cords,size,quantity,unitPrice:price(),designs:designs.map(d=>({...d})),
  at:Date.now(),preview:null};
}
async function add(){
 if(busy||!ready||cloudUploading||packageBusy)return;
 if(hasErrors()){notify("صحح مناطق الطباعة قبل إضافة الهودي للسلة");return}
 const btn=$("addToCartBtn");busy=true;btn.disabled=true;btn.textContent="جاري حفظ تصميمك...";
 try{
  const item=snapshot();
  if(!validItem(item))throw Error("تفاصيل التصميم غير صالحة للحفظ");
  if(items.length+(editingId?0:1)>MAX_LINES)throw Error("الحد الأقصى 6 تخصيصات في السلة الواحدة");
  const others=items.filter(x=>x.id!==editingId);
  if(others.reduce((n,x)=>n+x.quantity,0)+item.quantity>100)throw Error("الحد الأقصى 100 قطعة في الطلب");
  if(others.reduce((n,x)=>n+x.designs.length,0)+item.designs.length>MAX_PRINTS)throw Error("الحد الأقصى 32 عنصر طباعة في السلة");
  try{item.preview=await makePreview("front","image/jpeg",.76)}catch{}
  await save(editingId?items.map(x=>x.id===editingId?item:x):[...items,item]);
  editingId=null;
  notify("✓ تم حفظ الهودي بكل تفاصيله في السلة على جهازك");
  location.hash="#cart";route();
 }catch(e){notify("تعذر حفظ السلة: "+e.message)}
 finally{busy=false;btn.disabled=false;btn.textContent=editingId?"تحديث الهودي في السلة":"+ أضف الهودي للسلة"}
}
function editItem(id){
 const item=items.find(x=>x.id===id);if(!item)return;
 buyingCart=false;editingId=id;
 color=COLORS.find(c=>c[0]===item.color)||COLORS[0];
 cords=item.cords!==false;size=item.size;designs=item.designs.map(d=>({...d}));
 $("quantity").value=String(item.quantity);
 history=[];future=[];selectedId=null;
 setCartMode(false);renderAll();selectView("front");renderPrice();
 $("addToCartBtn").textContent="تحديث الهودي في السلة";
 window.TEKO_DRAFT?.changed();
 location.hash="#studio";route();
 notify("عدّل التصميم ثم اضغط «تحديث الهودي في السلة»");
}
function fresh(){
 editingId=null;setCartMode(false);
 designs=[];history=[];future=[];selectedId=null;
 cords=true;color=COLORS[0];size="M";view="front";$("quantity").value="1";orderDraftCode=null;
 renderAll();selectView("front");renderPrice();
 $("addToCartBtn").textContent="+ أضف الهودي للسلة";
 window.TEKO_DRAFT?.changed();
 location.hash="#studio";route();
}
function navigate(place){
 const season=place==="winter"||place==="summer";
 const screen=season?place:place==="cart"?"cart":place==="gallery"?"gallery":place==="studio"||place==="designs"?"studio":"home";
 $("home").hidden=screen!=="home";
 $("winterPage").hidden=screen!=="winter";$("summerPage").hidden=screen!=="summer";
 $("studioView").hidden=screen!=="studio";
 $("cartPage").hidden=screen!=="cart";
 $("galleryPage").hidden=screen!=="gallery";
 document.body.classList.toggle("studio-mode",screen==="studio");
 document.body.classList.toggle("cart-checkout-active",buyingCart&&screen==="studio");
 document.querySelectorAll("[data-route]").forEach(a=>{
  a.classList.toggle("is-active",a.dataset.route===screen);
  if(a.dataset.route===screen)a.setAttribute("aria-current","page");
  else a.removeAttribute("aria-current");
 });
 if(screen==="cart")renderCart();
 if(screen==="gallery")window.TEKO_GALLERY_RENDER?.();
 if(screen==="studio"){renderSummary();window.TEKO_START_SECURITY?.();}
 window.scrollTo(0,0);
 if(place==="designs")setTimeout(()=>$("designs").scrollIntoView({behavior:"smooth",block:"start"}),90);
}
function route(){
 const routeName=location.hash.slice(1);
 navigate(["winter","summer"].includes(routeName)?routeName:routeName==="cart"?"cart":routeName==="gallery"?"gallery":["studio","editor","checkout"].includes(routeName)?"studio":
  ["designs","studio-designs"].includes(routeName)?"designs":"home");
 if(routeName==="checkout")setTimeout(()=>$("checkout").scrollIntoView({behavior:"smooth",block:"start"}),120);
}
function designInfo(d){
 return {...heartDetails(d),rotationDegrees:rotationOf(d),view:d.view,viewArabic:VIEW_NAMES[d.view],kind:d.kind,name:String(d.sourceName||"").slice(0,60),
  text:d.kind==="text"?String(d.text||"").slice(0,90):null,
  widthCm:+Number(d.w).toFixed(2),heightCm:+Number(d.h).toFixed(2),
  x:+Number(d.x).toFixed(4),y:+Number(d.y).toFixed(4),
  font:hasInitial(d)?heartDetails(d).font:d.kind==="text"?String(d.font||"").slice(0,35):null};
}
function payload(code){
 const qty=count(),total=amount();
 const data={
  code,created:new Date().toISOString(),...TekoQuote.data(subtotal()),
  customer:{name:$("customerName").value.trim(),phone:$("customerPhone").value.trim(),
   address:$("address").value.trim(),notes:$("notes").value.trim()},
  item:{name:"Oversize Hoodie Cart",color:items.length===1?items[0].color:"متنوع",
   size:items.length===1?items[0].size:"متعدد",quantity:qty,
   unitPrice:Math.round(subtotal()/qty),totalBeforeShipping:total},
  designs:items.flatMap((item,i)=>item.designs.map(d=>({...designInfo(d),itemIndex:i+1}))),
  items:items.map((item,i)=>({number:i+1,color:item.color,cords:item.cords!==false,hood:cordName(item.cords),size:item.size,quantity:item.quantity,
   unitPrice:item.unitPrice,total:item.unitPrice*item.quantity,designs:item.designs.map(designInfo)})),
  print:{maxWidthCm:40,maxHeightCm:60,warning:"Approximate print locations; confirm production placements."},
 };
 if(JSON.stringify(data).length>15000)throw Error("بيانات التصميمات كبيرة. قلّل العناصر أو قسّم السلة إلى طلبين");
 return data;
}
async function bundleCart(code,data){
 const files=[],original={color,cords,size,designs,view};
 try{
  for(let i=0;i<items.length;i++){
   const item=items[i],part=String(i+1).padStart(2,"0");
   color=COLORS.find(c=>c[0]===item.color)||COLORS[0];
   cords=item.cords!==false;size=item.size;designs=item.designs.map(d=>({...d}));
   if(hasErrors())throw Error("تخصيص رقم "+(i+1)+" خارج مساحة الطباعة المسموحة");
   cloudMessage("جاري تجهيز الهودي "+(i+1)+" من "+items.length+"...");
   const prefix="hoodies/"+part+"-"+item.size+"/";
   for(const angle of REVIEW_VIEWS){
    assertCloudNotCancelled();
    const blob=await makePreview(angle,"image/jpeg",.84);
    files.push({name:prefix+"mockups/"+angle+(blob.type==="image/jpeg"?".jpg":".png"),blob});
   }
   const originals=await collectOriginalArtworks();
   for(const originalFile of originals)
    files.push({name:prefix+"artwork-original/"+originalFile.name,blob:originalFile.blob});
   files.push({name:prefix+"details.json",blob:new Blob([JSON.stringify(data.items[i],null,2)],{type:"application/json"})});
  }
 }finally{
  cords=original.cords;color=original.color;size=original.size;designs=original.designs;view=original.view;
  renderAll();selectView(original.view);
 }
 files.push({name:"order/details.json",blob:new Blob([JSON.stringify(data,null,2)],{type:"application/json"})});
 const instructions="TEKO STORE | رقم الطلب: "+code+"\nعدد التخصيصات: "+items.length+
  (data.coupon?"\n"+TekoQuote.line(data.coupon.subtotal):"")+"\nإجمالي القطع: "+data.item.quantity+"\nالإجمالي قبل الشحن: "+data.item.totalBeforeShipping+
  " جنيه\nالمجلدات داخل hoodies تحتوي صور الموكاب وملفات الطباعة الأصلية لكل هودي.\n";
 files.push({name:"order/README-ar.txt",blob:new Blob([instructions],{type:"text/plain;charset=utf-8"})});
 cloudMessage("جاري تجميع ملفات السلة في ZIP...");
 const zip=await window.TEKO_PACKAGE.bundle(files);
 if(zip.size>40*1024*1024)throw Error("السلة أكبر من 40 ميجابايت؛ قلل الصور أو قسّم الطلب");
 return zip;
}
function message(code,url){
 const list=items.map((i,n)=>(n+1)+". "+i.color+" · "+cordName(i.cords)+" / "+i.size+" × "+i.quantity+
  " · "+money(i.quantity*i.unitPrice)+" · "+i.designs.length+" عناصر طباعة");
 return ["🛍️ طلب سلة جديد — TEKO STORE","رقم الطلب: "+code,
  "الاسم: "+$("customerName").value.trim(),"الهاتف: "+$("customerPhone").value.trim(),
  "المنتجات:",...list,
  "إجمالي القطع: "+count(),
  ...(TekoQuote.applied?[TekoQuote.line(subtotal())]:[]),
  "الإجمالي المبدئي قبل الشحن: "+money(amount()),
  "عنوان الاستلام: "+($("address").value.trim()||"غير محدد"),
  "ملاحظات: "+($("notes").value.trim()||"لا يوجد"),
  url?"📦 رابط ZIP يشمل ملفات كل الهوديز:\n"+url+
   "\nالرابط خاص بهذا الطلب ومؤقت؛ لا تشاركه خارج فريق المتجر.":
   "📎 حمل ملف TEKO-ORDER-"+code+".zip وأرفقه في واتساب كمستند Document.",
  "الطلب مبدئي وليس دفعًا مؤكدًا."].join("\n");
}
function updateCheckoutSummary(){
 if(!buyingCart)return;
 $("summary").innerHTML='<div><span>نوع الطلب</span><b>سلة متعددة</b></div>'+
  '<div><span>التخصيصات</span><b>'+items.length+'</b></div>'+
  '<div><span>عدد القطع</span><b>'+count()+'</b></div>'+
  (TekoQuote.applied?'<div>'+TekoQuote.line(subtotal())+'</div>':'')+
  '<div><span>الإجمالي قبل الشحن</span><b style="color:#f84a61;font-size:18px">'+money(amount())+'</b></div>';
 $("checkoutPriceLabel").textContent="إجمالي السلة";
 $("unitPrice").textContent=money(amount());
 $("originalPrice").textContent="إجمالي السلة — ليس دفعًا مؤكدًا";
}
function setCartMode(state){
 buyingCart=state;
 $("cartCheckoutBanner").hidden=!state;
 $("singleQuantityRow").hidden=state;
 $("whatsappBtn").textContent=state?"تجهيز طلب السلة وإرساله على واتساب":"تجهيز الطلب ومشاركته على واتساب";
 $("checkoutPriceLabel").textContent=state?"إجمالي السلة":"سعر القطعة";
 if(state)updateCheckoutSummary();else renderPrice();
 document.body.classList.toggle("cart-checkout-active",state);
}
function proceed(){
 if(items.some(item=>!COLORS.some(c=>c[0]===item.color)))return notify("عدّل الهودي اللي لونه مبقاش متاح واختار لون جديد");
 if(!items.length){notify("أضف هودي للسلة أولًا");return}
 if(count()>100||items.reduce((n,x)=>n+x.designs.length,0)>MAX_PRINTS){
  notify("السلة تجاوزت الحد المسموح به لطلب واحد");return
 }
 setCartMode(true);location.hash="#checkout";route();
}
async function submit(){
 if(!buyingCart||busy)return;
 if(cloudUploading){
  cloudCancelRequested=true;if(activeCloudXHR)activeCloudXHR.abort();
  cloudMessage("جاري إلغاء رفع طلب السلة...");return;
 }
 if(!TekoQuote.valid(subtotal()))return;
 if(!items.length){notify("السلة فارغة");return}
 if(!$("customerName").value.trim()){notify("اكتب اسمك لإتمام الطلب");$("customerName").focus();return}
 if(!/^01\d{9}$/.test($("customerPhone").value.trim())){
  notify("اكتب رقم هاتف مصري صحيح 11 رقم");$("customerPhone").focus();return;
 }
 if(CLOUD_ACTIVE&&!turnstileToken){
  notify("أكمل تحقق Cloudflare أولًا");
  $("cloudSecurity").scrollIntoView({behavior:"smooth",block:"center"});return;
 }
 let tab=null;try{
  tab=window.open("about:blank","_blank");
  if(tab){tab.opener=null;tab.document.title="TEKO STORE — تجهيز الطلب";
   tab.document.body.innerHTML='<p dir="rtl" style="font:18px Tahoma;text-align:center;margin-top:15vh">جاري تجهيز هوديز السلة...</p>';}
 }catch{}
 cloudUploading=true;cloudCancelRequested=false;cloudDeadlineAt=Date.now()+180000;cloudPreparedZip=null;
 const button=$("whatsappBtn");button.textContent="إلغاء تجهيز السلة";
 let zip=null,code="";
 try{
  code="TK-"+Date.now().toString().slice(-10);
  const order=payload(code);
  await TekoQuote.recheck(order);
  zip=await bundleCart(code,order);cloudPreparedZip=zip;
  assertCloudNotCancelled();
  let link="";
  if(CLOUD_ACTIVE)link=await uploadZipForSupabase(code,zip,order);
  else saveBlob(zip,"TEKO-ORDER-"+code+".zip");
  assertCloudNotCancelled();
  const wa="https://wa.me/201557229102?text="+encodeURIComponent(message(code,link));
  cloudMessage("✓ تم تجهيز كل منتجات السلة في طلب واحد. أكمل إرسال الرسالة على واتساب. السلة ستظل محفوظة.");
  if(tab&&!tab.closed)tab.location.replace(wa);else window.location.href=wa;
  notify("تم تجهيز طلب السلة، أكمل الإرسال من واتساب");
 }catch(error){
  if(!cloudCancelRequested&&zip){
   try{
    saveBlob(zip,"TEKO-ORDER-"+code+".zip");
    if(tab&&!tab.closed)tab.close();
    cloudMessage("الأوردر لم يتسجّل في قاعدة البيانات؛ لم يتم فتح واتساب تلقائيًا. ملف ZIP محفوظ كاحتياطي والسلة كما هي. حاول تأكيد الطلب مرة أخرى. السبب: "+(error.message||"خطأ مؤقت"));
    notify("طلب السلة غير مسجّل؛ حاول تاني، والسلة محفوظة.");
   }catch{if(tab&&!tab.closed)tab.close();cloudMessage("فشل تجهيز السلة: "+error.message)}
  }else{if(tab&&!tab.closed)tab.close();cloudMessage("لم يكتمل طلب السلة: "+error.message)}
 }finally{
  refreshChallenge();cloudUploading=false;cloudCancelRequested=false;cloudDeadlineAt=0;cloudPreparedZip=null;
  button.textContent="تجهيز طلب السلة وإرساله على واتساب";
 }
}
window.TEKO_CART={subtotal,refreshQuote:renderCart,isCheckoutActive:()=>buyingCart,submit,updateCheckoutSummary};
window.addEventListener("hashchange",route);
document.querySelectorAll("[data-start-fresh]").forEach(button=>button.addEventListener("click",e=>{
 e.preventDefault();fresh();
}));
document.querySelectorAll("[data-product-color]").forEach(button=>button.addEventListener("click",e=>{
 e.preventDefault();
 const selection=COLORS.find(x=>x[0]===button.dataset.productColor);
 if(selection){color=selection;renderAll();drawBackground();prefetchSelectedColor(color[0])}
 editingId=null;setCartMode(false);$("addToCartBtn").textContent="+ أضف الهودي للسلة";
 location.hash="#studio";route();
}));
$("addToCartBtn").addEventListener("click",add);
$("cartProceedBtn").addEventListener("click",proceed);
$("cartReturnBtn").addEventListener("click",()=>{setCartMode(false);location.hash="#studio";route()});
(async()=>{
 try{const saved=await read();items=Array.isArray(saved)?saved.filter(validItem).slice(0,MAX_LINES):[];
  ready=true;renderCart();
 }catch(error){ready=false;renderCart();$("cartSavedNote").textContent=
  "الحفظ المحلي غير متاح: "+(error.message||"افتح الموقع خارج الوضع الخفي");}
 route();
})();
})();

