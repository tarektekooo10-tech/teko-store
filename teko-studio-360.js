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
  front:Object.freeze([
   make('front-hood-inner','داخل الكابيشو',[
    [.413,.100],[.585,.100],[.609,.122],[.598,.147],
    [.563,.173],[.442,.173],[.407,.146],[.399,.123]
   ]),
   make('front-upper-chest','أعلى الصدر',[
    // Extended approved chest allows both outer logo positions.
    [.275,.216],[.725,.216],[.748,.247],[.761,.317],
    [.758,.370],[.736,.425],[.722,.450],[.278,.450],
    [.264,.425],[.242,.370],[.239,.317],[.252,.247]
   ],['خياطة الرقبة','خياطة الكتف']),
   make('front-pocket-panel','واجهة الجيب الأمامي',[
    [.363,.590],[.636,.590],[.674,.734],[.696,.753],
    [.678,.782],[.323,.782],[.304,.753],[.325,.734]
   ],['الجيب الأمامي'])
  ]),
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
const pts=[],tris=[],hoodRim=[];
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
// Orthographic cross sections in reference-camera pixels. Each row is y, half-width, depth and offset.
const cloth=[[235,121,99,0],[269,215,126,0],[340,276,150,2],[450,289,157,6],[580,291,169,13],[730,292,183,17],[900,299,198,24],[1040,304,200,24],[1122,301,194,23],[1140,295,187,22],[1154,290,184,22],[1239,282,173,21],[1247,277,170,21]];
const arms=[[291,2,8,207,1],[307,39,64,238,1],[345,59,85,267,0],[395,69,94,291,2],[465,78,104,324,2],[540,83,111,343,5],[685,93,115,365,7],[820,98,110,384,11],[892,100,108,394,14],[954,96,101,397,16],[1009,103,95,399,22],[1053,105,99,402,28],[1082,99,98,399,28],[1101,94,88,391,30],[1143,89,82,389,30],[1163,79,69,389,30],[1174,66,65,389,30],[1247,60,60,389,30],[1253,54,56,389,30]];
function profile(table,y){
 let j=1;while(j<table.length-1&&table[j][0]<y)j++;
 const a=table[j-1],b=table[j],f=max(0,min(1,(y-a[0])/(b[0]-a[0])));
 return a.map((v,i)=>v+(b[i]-v)*f)
}
function section(table,part,sign){
 surface(96,Math.ceil((table.at(-1)[0]-table[0][0])/6),part,(u,v)=>{
  const y=table[0][0]+v*(table.at(-1)[0]-table[0][0]),[,rx,rz,offset,z0]=profile(table,y),t=u*tau;
  const sleeve=!!sign,power=sleeve?.89:part===4?.76:.72;
  const s=sp(sin(t),power),c=sp(cos(t),power);
  const crease=sleeve?bell((y-1055)/113)*(3*sin(y*.079+4*s)+3*sin(y*.043-2*s)):part===1?4*bell((y-1080)/77)*sin(.07*y+6*s):0;
  let x=(sleeve?sign*offset:0)+s*(rx+.35*crease),z=(sleeve?z0:offset)+c*(rz+crease);
  if(part===1)z+=c*2*sin(15*t+y/127);
  if(part===4&&c>0)z+=max(0,1-abs(x)/180)*bell((y-308)/46)*29;
  return [x/1122,(y+(part===1?max(0,306-y)*.93*(abs(c)**1.6):0))/1122,z/1122,1];
 })
}
section(cloth,1,0);section(arms,2,1);section(arms,3,-1);// Crossover cowl. Rows run from inside neck to the binding then down to the rear point.
// half width, front Y & Z, rear Y & Z, Y & Z at side seam, ambient
function cowl(){
 const rows=[
 [0,277,0,277,0,277,0,.23],
 [89,261,77,225,-84,245,-20,.32],
 [133,267,114,179,-101,196,-28,.48],
 [149,269,121,165,-110,182,-43,.59],
 [157,269,127,160,-116,174,-51,.41],
 [166,274,131,135,-130,166,-64,.5],
 [174,278,137,115,-146,156,-75,.56],
 [182,282,141,108,-159,151,-77,.85],
 [190,293,144,108,-172,152,-78,1],
 [195,306,145,116,-189,163,-75,.95],
 [197,311,143,124,-197,172,-69,.81],
 [200,315,140,137,-208,183,-63,.99],
 [204,320,135,159,-214,192,-59,.91],
 [208,321,128,166,-214,202,-51,.76],
 [214,319,118,191,-222,216,-43,.95],
 [221,313,110,221,-232,236,-34,.94],
 [231,305,99,254,-240,259,-26,.88],
 [234,299,77,277,-241,274,-29,.8],
 [220,295,40,306,-234,288,-40,.82],
 [195,295,-8,333,-223,306,-64,.91],
 [167,304,-68,369,-209,334,-100,.81],
 [139,321,-112,400,-192,356,-134,.89],
 [112,356,-130,424,-168,385,-144,.82],
 [75,407,-130,445,-162,419,-151,.74],
 [38,445,-149,456,-157,449,-152,.67],
 [0,460,-151,460,-151,460,-160,.62]];
 const cols=rows[0].map((_,i)=>rows.map(r=>r[i]));
 function point(u,v){
  const [r,fy,fz,by,bz,sy,sz,shade]=cols.map(col=>path(col,v));
  const a=tau*u,s=sin(a),c=cos(a),front=max(0,c),back=max(0,-c),w=r/210;
  const lip=bell((v-.33)/.19),drape=bell((v-.79)/.19);
  const fold=sin(6*a+v*12)*.65+sin(9*a-7*v)*.35;
  const x=r*sp(s,.83)+w*1.3*fold;
  const drop=lip*front*front;
  const slope=1-Math.sqrt(x*x+25)/(r+5);
  let y=sy+(fy-sy)*front**1.65+(by-sy)*back**1.6;
  y+=drop*((sy+(fy-sy)*slope)-y)+w*(2.6*fold+4*sin(4*a)*drape);
  let z=sz+(fz-sz)*front**.86+(bz-sz)*back**1.35;
  z+=w*(fold*3+6*bell((v-.65)/.2)*sin(16*s+12*v))+2*back*bell(x/3);
  const shadow=shade*(1-.17*back*bell(x/2)-.09*bell((v-.4)*180));
  return [x/1122,y/1122,z/1122,shadow];
 }
 for(let j=0;j<160;j++)hoodRim.push(point(j/160,.28).slice(0,3));
 surface(160,40,8,(u,v)=>point(u,v*.28));
 surface(160,108,7,(u,v)=>point(u,.28+v*.72));
}
cowl();
for(const s of [-1,1]){
 tube(v=>[s*(.0635+.0018*sin(v*4)),.252+v*.203,.132+.037*v+.009*sin(v*PI)+s*.004],v=>.004+.0034*bell((v-.898)/.022),5,96,.98)
}
// Turn the knitted hems inward, then darken the inner lining away from the rim.
function lining(table,sign,top){
 const [y,rx,rz,x,z]=top?table[0]:table.at(-1),power=sign?.89:top?.76:.72;
 surface(120,32,6,(u,v)=>{
  const a=tau*u,rad=1-v,edge=sign?.135:.052;
  const fall=1-exp(-max(0,v-edge)*(sign?10:6));
  const height=top?9*sin(v*PI*.5):fall*(sign?54:143)-2*sin(min(1,v/edge)*PI);
  return [((sign?sign*x:0)+rx*rad*sp(sin(a),power))/1122,(y-height)/1122,
    ((sign?z:x)+rz*rad*sp(cos(a),power))/1122,top?.88+.06*cos(v*PI):.87-.65*fall]
 });
}
lining(arms,1,false);lining(arms,-1,false);lining(cloth,0,false);
// Hide shoulder openings under the hood and behind the sleeve heads.
lining(arms,1,true);lining(arms,-1,true);
const sources=["data:image/webp;base64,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","data:image/webp;base64,UklGRtynAABXRUJQVlA4WAoAAAAgAAAAYQQAeQUASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZWUDgg7qUAAFDbA50BKmIEegU+bTaWSSQmMa6h1QkiMA2JaWzPxuDfe8sX7r/381//zIv+5y3f/sjkpsfwenGXW///qnMDlyOhf4bxfvHKG6d3t8Ejtl7A3DeoGf7L0PM5v+t6S/nl0svFB/cemDRQY+qbXB9X8o/sB6RHVlqx5+9xnp9/wfqDf4X03+qLzI+a76QOhW9az+h+pz/E/S9vif63/9/Rl9L/0v9X5W/on8XzM//zWf8v/5+K38dfxv737vP/TuJeIR+P/1f9xvcZ/58T3tfML/Hstfpo9qPsf7AH81/o364e5ncof+b2BP5f/VPWj/2vSn+1/8Tgjgm0W32rIlotvtWaeO+TH/bW+3DQdO+XtWRLh0y9S75e1ZEtGG8Zhw/4JiUyJaLb7Vx1kX16sqWidzwvWijFMARlpV6pWtI/MzPRQRyJe+R9WF7VkS0W32rIlnjK5Dh8osLfHE5QBdqzkOMALSsnLO+XtWRLRbfasiZjWi2+1ZETvcm1ttLZZ3y9tHetH7i4BZ3y9qyJaKCOQ4gBZF9ezHt+5HyMvcV+5aJ+dbwLxxgvMkFHAvawXrXT9+5s8d8vasiWi2+1ZEtFttzHT8WJaVibufNAKyJmC+zZbfZMl/uq8tKiKZU6v1YXsmSzv7PBK36ZjWi2+2IGDVQiMCIT+KQpfGpFMiJAVgXPLWkoqB48YmdO+md9duKP8HfUYBXlvozpNpKKgeTUfzlKArwBXgDPq6J01YiRTjq/+LC+LRcfYcqrA1HUiCf2WdsjUM3j/8P1GVbyutekXoooFsEHPy7/sJAvzeijd4+WWUjIKw/P3RJMGfmf0c1/9MF2EzazXYq/AaRj5qYXP8Ka+YRFkXdt38RnWhE52U2n9SJ5Gg4MAaKf/u2WlneHJV+tS8DwuGVKv1YXtSr9V8HScSZKhTCmIWN7yjum5ZPEYDGX7/0fRQrSbpKHEIwbVPh0e+5GNq4ztypgUnPqZ2hOvEI/7I1zr468v93IcWboOsiVlWWu1ZGx75e1X/xX6xiKHM6/SOIxGQ7ng5f/pWNmKX559U1XbPZmhkgO6fiExGKl2YXe1H/Grm6BQ3KkAdh64kQ1qb+AJ8UM8EzBcHW80MqQYywxTIlotvtWP5ZMbFjgrv49ueFU5gSJwZrITQeWKMYJbDJo+JrazRNiiw2z1lvBEr3h7ev5amC+uv79402i5PJkD5fKhoY98vbR3/XrRbfFzwaKbW0+70OWKPjDpZW/Id5fF5Qjl3QUkeUYQJkihXFruy0cnN0XCjd2JnAN6gZtDdozL/r1ovEoI6g5EEnyvrb6ALKJ1sV4UU9EtP8NYAVKj4QM8G3xPvynLz9HyWihLGml4Xj2I0rgnOs8OZISsZNB9bgIzvalQMs2TCapadiYfl60/Xfr6/69aLVOwpXcrKL4/kG34OicF59Z8W2mGwVK7daPwNFDyuuFZOMuwWc6g3rpOMkJjI2csvDh5GxlrV5uysIXMpRmF/9np0rIXONfAqeFhS9/EmCmrDGVer+4J3o2KyJVZf3hIvNe3QENhm8CLTZ8ivQ7JMv6X4wfYPSArPddcdnTWRHgV43XOeEMX7zLMP4FkMH2y2v0LJbEdkWeM476RX9c4FgQgKwwCuOsiWyBYr+igsujST+zk7l4uHZnlPX8Mv9V4zdvonmLmdaaqcqRrYHBZG/kMfg+aQITfJTG+mZgJgE7/ZO0YsAeXLkBn1fxDNcJgkFOlrssayIkBZGWvr1ot+CyFDC42N8WhnHzNAH8zhZ79pOdjhUN1ZvtMDat14MNH76LCjbot9y585+vXbwZGHEVzerajvoZSub3NaGl325xP9cPzgQcknmNchxX7IFgwRLNzPQjfNoy3+/glwi0DMYHg3QpF827khJWdq9gp1eJ7moKKGfrOPOcM8gXWoV1GORRSuF62ufGekRKmLBR9fumQj8CdFCuAuieg5SBpckNSpWOoORBwugVoKasL2rIlwFeZCQV///6dqVXXwhGbXJVAd6b/IpsAnEymGoL3f0HxxDvRF5y0qpUVMAR5KPjNUrh/Uqdpe4zT9rwQOCyY/vLmjF+QDRXm8JdKmzD/ZAnaJgomMbLOdcFZyAFkS0frxc71uCypWgIz68LeITFBoXphvJQM6b/pPw/aXUYEnR3dABYCVar3Sjz7s2+rTLhtMS8QE0Ofwhaop0P4DT/vL0RhbizhVj9F+ZEq0HEl5DvvxMyV+KN6OyiyomcaVgw0Sl/MX8YkOLO+XxNZ1snCsLxcOHtOCvqtMj2ygTt384Z0P24BH4YjSmU0AqV9J/s/Bpx540R/EDkrKVLLc5Zxz8zLQ4Comzgs/EICrbaqGWele8QQUoLCdXZnUcp1wGwLj5tQnYsBmawyd2rIlpVSTvD37FBexMLy4Fz87JjSuRnMAxetCsVmEnI5RcbTHF+u/Xum5ee2YRI7WhqyKKGrMd85yHCib5CLLPgWDneelsnA+KdIPwKe7AV5JZ2FaLs/XkAWRLRQRlPDlmYwLRXt89+NO/5JBSigcVLN27VBm0eFnplLm2AH/JzmrmK0j1o82xQ3DkBWW8y32renmXVx3hq2CKM1salW9Iv7WObY8bq52yIyGJAvBsEtD3qrZSyd/VDdi+qHlVgjV/YEa0W34ms60WkCGgZi+4CLU2fVl97m6IhTLv2/7WQhEmXICl1/kfEf1c56otZZl4luxQlS2/J63xV691OkK9af7rpu6aE4YPYmYevM9KuLEkJ5Xwd18aRCmqVmVGVyAx4FPgyzlEKWvKc6spOvN0CUWeN6CpM9csPzmSz2Q8+eLxv1s6/zMBWH2ODI9e/vuLNwPg/rVr/wGL0vLs/pk4PLJ97lOAwA6iV9QJPOiXrxLb7VkRO3CEGeqVsaGVrXTIQcRoq2FzvDAIc/4KJs/8xqP4Giy+DlnZxzKgk5moNJ8zyTTEveYTsMEvsPwTc4WGu+yvl/CA2B/DjITQQ0zG8Yne8ghToPowwRoHH4JXGTNO3vknWlWLIUYPHUTkSVM0+VFJDTbOaqdpVgw9JkepCj84gIjl8xWjehvOO6FsHy6i8nnnKipUEa9crVvaf8Ex2HpbO1EMsSu7H88UiAxFWLUwHL3eXRrjACzuLPFjUihIwovkyyRjKq2CQeubXc/w5i68PbcphpRIyHWoaibJnroyVfKg32eGAUqUd3/WojA/pTRvBvPH3/BaqEe5cOFS4xfpqQnr1o0MldHrUu1hwS0T9zXqV13qnRQxEVCkLkDwtggXhg/ogJRqkjv6oILir4eqOQQcxhD9PWAl/tLMFloT+YxdasAty01aOcmO+7WWU7WUuR43iwiJ0vTgVofy2TIlCrRj65S7/k/bA4+7Axe3xWdLA7TUhrld7kEFf5LR33H4TnrAvDdpoSQpghXZUXIgR2QWkKg/bidI12M3zi0W9aq4/KFmAjixGTSc3PPUSNJ2KoiwYX4GBEGY9GfmmAp/9mzbQzg5n7J0xsi/z2YAKV50Hd1/nIqUdiyHHc+SSAKCQvDKNQY81hrWh8b6X3xdOHPN0V3nHVIfwYIjiSzD5MvCXjvLwKgs/5bX08IkZrsc7oVEH0VX2uxMUY/YO2V66kGAyw/oA6jFAmHqNtoRWCS9MQGHHB3Z6zAcNZW1FTyza/367/bV3Ve8nk4kBzIjXVVrM6KOQsc55MTPVKeUiImV2O79Wx7O+QqPKd61TDN46tYOS06/KhqGF/sc4A3yPfsh+8T/X8eu8OS7diLDVhexDCKTrjkRL/kEIAdHFzPrLdtoW/yuTteskfF7kwVtsf7VkS1ARBk+MAr63w4gClzdlEeHe/IvYnQaQgmbr7eLboUYcjRGU95w7Te0sMGFeKQpeEkvrYgJxQhD0jrcGNCRnygRKx3Ch7snHiuxgmKR9JchxMZWHsrCZnWiMW2xdiTi21mafvqpZ8FNTFS44O4vNPiW34muaS6qScBxBS58RYoH72liEnbC48Yw59T7xch5uru/a39u+XtV6MY9Tzbn9JPOhckScyuxofeTjUZaO/cWm+/6wfKyqdoNFt9tF7qR9c4sl4huC4slg0BDXSLzRIRF9IU1YXeoIkK/s2BrS5OyxyPPgvbC9fVOUD1UPeU6/ztnKtcgA1/ELTKYymZ9ESqIAs3M/fQFF7dfgKY08DpgAbn5mRVpKXUcU3v3Jr3F4O3vXimwvQ52OdnX3asyxt+hFUsrHgorTw5EOkPfhFji/0KWCWWj8M8L6txDoZO7VkS0dZIq6A4srtVzH13C1cAbjYOBYXv2MDQaLZ6cO+YsdvEQy2DWcOTcu8d+SjQRaHqYn62N/VXunC+WBF5OD1dw9+xbfZMIgAPihsbeBCzyLesoiB+6cGOfd0kKw+z15sWj+paodUIcKiypBKdPTiAln7zgfZiI3+fccZ2TtlQ0U5G6DCMOJQZ3aJCmchtnxPbRrM5TQq9ieLoBk8qGxyetv4f5vFGTV8aUGdfm5yhv4RSdQRpaBWORuE9sSaV8n4GW4sDa0FyrrGjGz2XkVhtJayuQ08UTnpX9UoQL04puv2PP65ma3HJWGwsskc1tW8vAMzGWcGBsnmWtHWrym5fFMZ261wkDTqKCE9I37A13iyixqvZcoahKJGkpZ/syiE/sf9DHUZ0AGASr1ziWg2wPVp9dJb3gj+z8f7sRogMN9PbYbEPCl7UhDRFFl6+cCjQXepxSu8XPhvvgbvYXffFOxxLYSEPu2GXQ+0MCOjyCVIOtoV9/LLl+H5bXJl9GNeG9qMezc+eaCLQeSfEnzuM6uH04AUU1x7g++T60BfGsop35W0+BcdZEs4jU5BaFAmmnxi9QN3MsUZhvoISS+LHmDd3vXZa0GrREJCRkzbctWK8ZqJS8y/bXSvQgmfwL3FlCx4bA0YCIXuqG4Zp2Zk+JQB+J0C7CO4giPA2lqxEUqCNATWRA/61qElIgAF4ESbch/Ec5MFDUPheuceSrecFKYMAcZXP61yd1SnqpnxBZd+MXs2OE48uU5mPrmUsIvr3tDgL1eBR+d2rIlnFiJElBqBUksP1kRCN7LeeMbdQoZXFm9hXm6mRLYsd9tZaKjxJJ/I9PVz49r7SVZQeQyALiUohMa5DhowzPJEkL4onmFKK3/blJ65DutxIU+ysQ3HeFeDbFA4CLjC1NUSKQ5doEX//XlwFSQ8D50SgRSbbchTX0MUXE0n1RddhXgXjfa+tdZg0yPf+5gZI+lfwPwv9hjX1Xk15i/WoKEB9/53y09CM3c1ODSR+s3KldYweUTZi854E8hvYAeTLhrZg5/L20XyeoVl4acJNpPQEMdkLI0C/aPxSHatPcXowtW+E+PB5O5oBV8YfojBLai/lQIVxqe6qYk3qRqnsq0GbRw4AwW+1wfW9TfaSRsFsJ2h5E75u9hH4BLylyIAR3vELW2IoCjxtihJ347fY76sxwrK1wGitWwVPZKJdNZbW4dcNSUE05EwSqUNTxoTBpdzGvVJCoATxGbKanmrei4H1C5slMdMjBVTF+wWx22o5Ufv+xLD85p8QwV81M02ljh2ZtLl5m+piovLSQOqV0NsBOvBIhwZJpjXbtOf8s81CfRSGOskWCxLR/+p2Cv0xRx98WJIninJyM4laZLMqPZ7eiH0+W9pZE14K88B2NpQzXFi97svJQjFozxETpqkqFBrN4vqhmX5mxJovyCeF8XVhI17IprX2E8Dh1WgiUIoacNt85b9cbH+U/I1/ry/NdQ6l92SbltKuY3jL4eNRiFbTBBW0+2DOxWElmimW9La6SEY+MI2fDUffJwwL5kZJkBJPovQJXpoen/rK6suN9izWBKfdsR2iRYvHD00gK8AWl16tqdxsW30ZUiwVpgVvdOXBlQ9Lsm0YR+DCRQAR0RDIrQb5euQ4naBwAxW8iur+hYBmlRRRGK7RXGT27anqCQcgw9cWKtGsBibCCnvQKtIT/t692JSXWw/RmOZpbUT3YKA3PIKatBd617LjTMAP9EiylEhI5cCeD2UrrHVPR9tr2f97oiqVrdBto5kB3BercQG2tEGqQhuN+XsW33Gch3juPwRgcHcNIZQGwEUAMWfNNk9pygI4FMGXVT8NXaNi6oUmKRqzLo/JhY1RNphClen++6+2zqZOY/IUhbfYdpbFbuduUbK4rfrFnfLu6E16Lsqzy3c3W1ViAFk6397OlQDGFHC8biCKHWSAZlAhrc60y7dDzm6Rtu+3UgG1/JxCK/Xt8jpDHyAuZujTspiVtLWRX8yHHpIGC9IhU2fWxCB3XlqqDSnuLO/tDYGLAuQNry5LNi56j++/XH9XH4v+AClxPvDpRod4pKPhkIAVFQlso9g57dwQGvzzgtpfRiiTZK0brzyfPmHz1mnKV7vJ5I2tGBggxBPWDP34M+9oEV3deg8k8ti9HOoegrlCzBnMiALtnt967Iy5BV1aghwIWxMd82HE115ViHTx7tMhvzxZ0v8H1e4O6/5DEm9TqaBIH4GQ2B7X803bs1hP4AjF0B7Jh0L1Cwo4sNtz73yeAxKp+Gajn+d5P3pfvWRKls8fS0fnBQtjXpX4IlghxK6tbQFXldjMqcHitTLAL2tI7ZfTupIdMwpU9UCoKCJR0nl4udhNY5lJk55XOhJzu9VKLHGXuJxtiqKAt0GBrKmJqEo6cEnGUPFMCzFztT6NWah1pJb3aO9/eUDgfNUP4HZ9hrFeBttRzr46E3A6mjxAPgk2B7knDTTCERnlV8Z1aGIzhWZae7eh6/O3YxjE+rKHuj9ukC0JAIg+lwUavubCbMw0REPzsIh1YO9ru8mPEZjM0sjnlSs7POt+NDM0/cG2gY3adAMoaz0SfV4VSLlOG8wCS5xir4FaE1bv3FgwR/gSnzk4TMQmNNVxlfxiQ07kcmvmb+j5Y/Rxr9DXQjtqJFygbkDfpi1BluK1+TKvZwzQUyqjTa6+U8BFFuBhXgXtQW6CHdXAWt86Gqn+aWILoNE/TPgNVDkSnpzp31N/c0+W+3KukLi3YhyWfdx00Ic4Ioo7Lw83YbLWNpE104GJYFfCLa1uYPN3DTs/pAWh8qqB7m7khl+iEid3a0XHU+jTIvdEX0TWq2q7TTTMc77Yx1RRKIQRNgOIu/zC+lW2a3TNcEVRsS8jZ0c+oU/UqTjoo4HV6SDiKh5FObL7CnUogwsm1UxF6LVbS8ZMWJ/WCe/qhEinO/LJeZVZqM+YwxtkKxrL46d/Mh2WSabWPa4CfKl9jdXiirpZ1vdzKAqfIbBw510ifuqWjhvBZD57nZnFjBgkS9M9VrHWRs0KoPxhT5tlaGKxmVrL4JJUPLdekVk5Ki5iZYZOyg4nk3tRFdwkxmUpzroJo/brHrGC/Ae40rUCi8HXLVPlqT82X2v27R7xRMdrNRz/dKYSizn8kW61VnmFQ/WRJyBxOKWpOdb7HBzcvNi17Cu+aXuaeAad+jcwdmXSjn4yelRB1uTGHS32zgkEUvM6/j31T6x2+3k5iNB+eHlCeZNCS9cOnT7Tz5MJ51W9Q9Rl5hTYUgdfdopHLAL7a74zvlFv7dIuBNhe874k3d5HNoSihL9he1FIefj85bJB5dOifYn+HtAiAmY9XCxXRWqAfXym0wj6Wbf7R+dpqPyVBMprUmoNeyiu5Uy0IQetttFExXb+4GR/iroik0+8L3Y97ItrNGty738ELQv/QlGT9qBHlaHOzuLMRdaMhm15QpIPTNpxZ/Y9Ol0x/UscZjSf4ltMEVnHEJ2Dbexp2v1V0jxiSX+tpMFDvoR8QLvC2gxZpswXdDBNIZAn0CZ4h7NhHDemzMcOvs8npWyZdN3CrKJfdKZO4MrQxgckmT9U37ylSiJcR8g695WtIXG/xDXk8nzVUizHkefUWQg7vK9ElucwzjlDN3iXoPt9V+EOKodKgIAfUYIHVA1Xuv1gJKIriETUDnfdeRx34X0iaEd2GhRQRm1eZxfBE//E+z+Rn1KtWHr/l0w7kLeGASAysPktCWI3HSdwtlwpqQ1WApFGnEwIykSiMOhjBUJwGVyutT0iKVigJVx4HP7E8YSJPO62IPMELWkxmdQvjGNaE4voRsLTRpYW9LOBG00c+lyAq5VZT7j7ogAo91xJ6uXvWfYY/ffn21XueywK+zkxxdj8VtiJKIht8/oWDJmijx1fkd4TQieGBWdth+1aA9+zMRWdXrjOs+Qte6B8Pz2GvSNBpcIFzX6Qqv+CLWk0BI/RY37thJhsWTMmI0G5kFTpaSwgR8cW/AV5AVhz98QF5Sxelv+33sS1jHW+JQP4JLTwlIh6jMi72ZUcZ1TH4wtIx4QxjXUxIA6TM8pgYbQyK3NrG2+rpp5fEjyxDAWzaUkB+1whmbrBQbCxnoXoiwrD6P7Agj+jy+Q8Oi8YHPz98M6L1I4awBqp+YynlM3/NFarDaLoUElUSoCtisAzWVR5EwrA7nbMEA3T+yjLwU/80y9qn6ronJNqtskuBjVETBj8bT7rsjmfgcrAcFVudS7jtbHpomf78pq3b/YWT4p8VFJJbWM0T44UU+EbdV+ztzXsxLfbXjS+YUyayFSObUYgM/1J/TjFQzwlVov43stZFsgxTzaDWvkZzGNX/x3Sew/E9qsSXXMYlo3oGcWr56mf/nDTPcvvBT1b8bfV3Yvr/FUwzcxjH8N/Lc4gBlw/zVSh6rWUmkqMMYK40CLtDbLxrM4Ygnuj87YvWwMgU6WQ6hwhIcRPvVoJJo8eMoYspXgpJBcDw73hR5HVrh1pqi1Ob53Lkb2/cVNpArxr+Zi2FVyOr/Qgs+zvjTqhcC4bQbeyV01uF5WSARbj3ojMitILuHjuBpobvaTmgbcifWpCJ2TgxNCTC85QUXuLj+KL312q/99mvW7lYvFT+bE90nT3g8S18EoS7aQpWke2YcmKh7GrOA189CP1wnYOHFGtEkQ62kXXva+age37T6YLmZkm8FwM+ka2n/R0zBu37PKDJBvEDSoOGpEmjXJFZPeEiSJA3NQAGA5asBYQPVgBEQX/4JFNfr29TBWZ/lamST7Z28NGbP8RvT1vVDrRR8OkqaK3ANk3U6rwxitSdZeGO4Cnme599P8TGgVcd1Lpc12xYoECIG8QMqyJuHuNSBHhQayZjMTsBsRdzRFQObI25CcH4RTEiJhYxP7HKhG0d92TqdAM4apR0O9vdHuHanggEjSKNb9/kKGaYyY79Jw25qhAUQLIODJjYqrJWS1hlOk6TB1CutcbqcNTiFKOuO/jDuDDc5X2cV0XcQvgvdTxhJ12TwyDKqPv/e+tKyBSiXTdO6ocSaIo8qOMGZnZVSUsZTb7Qck5TtaNU2kTqqxZ3uNTOwt77scnBRxlbZIPpbMV5yJwdEKSj75dWFIzvRxqwoG1d4HUJeWE7cS2NRrSfPbTbPb+QYB8YkjVwummOWfh4sGnOWWUaL048jfx7JQVlkZrEpVpIdnvwIHYM7Z6grlw2VX8UHYjsBWbYB6tthaL0AaJT7Jks9kysbWfFLU6fGeEzVuCyOLJLNSgq4BCSDVQge3S9EhRmoEXC5panBqZV0XsrWaKY3hWJq8BHROHgCptOcfWv+iQAvg5KyrTCSMN7SosvdLSYcDUSOH/bYMvE6eBR2QAU2cCKqMNiqUd/+UwhoZkkZ8vTZrdsf57Tsp7H+zhNlfsHtuXhKAUVNvjZIoyuPIxyFg5dXSU4r3JMDdeu1lFSZR1qAg7JR/c2Gg6tB7FWBTrA0R4fS1Kq4KydXNxdbCIlGyym2dxZ3ymVYq229WEFJKDTskCq//HbkVG/NfITEAtaGHJokNJU2/2Jp8gUhi2vAt5z4yIWrBa2n6t25fA/luKRyOfy3FI5HP5bikcjn8txSORz+W2GnxnQaQOHGTLlDc5DUB6p1EpGWeSsEbY0Mo7GARx+4N4lNe5LLaRmaM7bCGquuERCBcdKrH7B7W8S0Yb64G9YLGvjhEnEa4Cgyi7AN26yPhuyi6qjVfq7cjThXdvaZ6V17TOLkeaZWsIPwCz6O4EBWJpC3LfvpGvJiRlac4BTtLO4aGbzbEa3eDHst9W7zsN/9vcMIyspqzPMArfse3cBPTZpAwlduXBm+wsLwMHhDk+CetbK/q+ajfiuf+tIjFBsBcjJY2s5WE/9A1u2KySmSibThXdqvw5i0VoD1wp8UG1p8M8CdlOdG+tek7iPgllqk/mT3paZk96smAbOHl831btQu+X1+L29wNjK06rCd+b6aGKPSP2IZ0A5YXe37i48vCihS8qBd4M2pWQW85WIKkbzTsrrwE83HfjIlj6nrhTzTPS1aba9siOZ3SpCcgi2wYKMLUq996GJ1ZVinKjVyL/QqkAMN51ccOHW9uQGyNut3iaSvw+uFYBu3IPclDCgq5z0MOPX2/AC9nGnTMEegvkvG7KXletmHqoysbiLr2/eBwO8qSyntO1Ya8ZeSxJkVk1j7VfsLx0pGKe8iGoxRV8kS/EEn4SXxsXIl70MCh5sQ6s0q1CpndxfogaXfMCUGmH8GEz946UI4bP3F/fy9qv/gYv2yFn9DfXE60W7P8Aa2X7C9kfQAAP72fCOdi6HcPCgoDDr6FMSM+L3oIlwMwrRAQ2kEkmBDKgo9Xut8AK/tACAFBTQHco1pt97+dKyrGDoRIdgATkwR0AAAAAAC2gO8AKnAAAAAIgwBmAAAARcAAACo5IjTvEA1ZfEAoYCN3GAAAAAACcYoAAAAAAAAAAAAAD3oAAACvRUVwIDADVqAC9AAAAAAAOkAABMAAAAAAAd8Af8iCjAAF5uBPwAGkgAXt1AABTQAAAAuUXASAAAj8PYABI4KBWAAB8RhQArXoUEAI9gABEUDQAIjgWwDOAAAAAAAAAnJgAAAAAAAAVuABFYF5uAABDv3AAAAApJygAAjYAANBADDxW5rhTQgkA0iEQAAAAMwFKCjCRn6GqDjitJErycEAABTsYAQSAAAAHd4GoBZ+m6FJHCjPvXGdUDLXxISF8/IxsnTJboDjuWu9SpM5nl1qiRsYtbIjOVN3bhDMQbfO11nankEBMREut0+tQ0pM0Tbn3BehJWxU7RfBtY9pugICOpZsl9ybYNsV2fZLZ67W7hHiP+XT29p2owVV9BYZKN27bpfa2+o6/lMeAbVFZ/BKj3op4vJG3fu4spbD0ddr+N/DevffAMLjhxeyU4He1Z4p/p6ih9g+o4z9uauOwOP5AW4FnPCThQWMrYKH57jbfv16XaPPjeNFjQYx4Mqy2XnA/4ACsAAAABCeAAxeABXpdYcoEU0RXuwAAAIJuLaiSu1apQBHr9Nq19pg1WMlhhcl1x9OiGfeju5Ta7pXoc9AtF+Z9+UbdifxS5tcxrlQMvbSS2l+sb/Dfqfy1hCrw19ASGPIpo1BKTV13HfTJ/N+kaPFyY962JkbCM82IGPrqwPgw/1Ks96H1vUDTHlCL5M4AvDgV0Fp919uVrHWxyTclDqeOuT5eTvkLl5xPNC/8MSD0OBgwiSZHrxz0xzoSKmcMOgSC3Uz95Q+B8tnkJ6CHdfkJaVT2xfcl/stmHVMnVnRJzeXiihYgnfP6LftsW4OOHCM5Rz2S2FSK1arQzcIIj/lU26ZuKlad79AXau3W2kkNYgr+tCoOVP8XnXLwJJcXkSwvXM1I+AnFkvQXel6LzvI6MgAij4utkoi4yNSz608SoYrbizIy3KKYTUoqFGTv/wjzijBrR2vTAnEKv51jy4IokKv8tmlgB2ZPaMetoMZU2AHrSZT0YDqMcZTyQE1+BqpDR0Zwy2TTnSgK70tb9PsXFBSIfFxGXW/JKE7mE21COuEGx6KWcYA3rpOStQRk5JJjE1K//d3YrnjJYWSGAQYOhABFcAFXoA/8SAAAAAAAAACXB82h5N5AO9gPJFKDOyMD2Tl2ScLqq0SmTO5huZUKMv1JxysN+o/1+ToxCs2djP+nYOd7MQzMjhSoRySni4Z6sBE8kvy/ueMhCM+NeqgAn3l0NKJJwPYoLSj2GQwwln7/nCV4nS/fSFFzeC9odgoLCQbFoSwU+hUxulPYUaw8IrcrwiJcU5sCsZAmaFMUdx/Meeht3uUC+hEjRtf8Wvi7PEM3GlpK5B50PACePwU1rxT3I5B9fPR5FvF8m0nzUeEMNHeDk//+TQmI7EQFbOcQ2LSDe4v9bKhZPq55ikb3ff7bPPZeREjB2LyZQrN+iD7cNFTmLdTWPDTSYluRorSgUEL95voQn1+ySLbjV3Zr1GC8ecmADuQO/KAADFwgRwB86AAAAme4ATAAAreAKYU9Dr9s1ULw+xQfJp7JOPcvP98HXe4eFNq38DNKnraujzqyVt8t+58KLOVLw15raQoftMVGVuLyrsGFvZuebMeoc8ix4ru/7iP3MzI6X2PhHHEJG+6+R42TkZeb2LjPMZGGkSyrNjx5XRsTTLeL+boeBFXe8lTvB9h4U7+Td49bKVlfh2NyGaB0Wq+cZ8dqESih7srG4/oZJYjiLSxcJmmC2JwdaIaEOE4xYsz26ohqOemnZcVxWXHIWi368LqKlmwNg12hNz82BkG/80TZajtgCr/lqC4pUuhet/v00wLBZ+7og7gKS5xXQZSXyDlubSgU5spz3O0uYMBtg5xxhaqMxlsCAhrnYfTq/r07Tb3HCV8OwXulRW2jgz1sCysu20STkqNJ5FFlM8hzdIAB/QDxZXAAFNMEEoAAAAAAAB/QBEUOYIdiFQKJe+LktAGbdsD/ww3oRjcx0BGcC6PaD37xzgR17lgRpXqmdfKjS2sfyGBrZ/EGVnojd1B6wP4hefWS4q8FAY9byAJE8TbKpPdDL4o5DcMFjH3TS3vQKX2/tFhtnWt4iKfCppYFRO0byWb20nXZXw6B180342TO5Lkfj+BRsUNopJerTnryPrn+PHQSUr41uzmn7aOgJ9cQ50Yv0rYoHEi2ai9U+fLIdg5GJEMRvrI5Xv6aPDXvfEESMe3hUB/icL0hYxSxxCJGQdv9WXASS0sHDWjuTXoGpUwIaEDMX72Gc/bzg3u6v9wjbaQKBD61vaoZZZfOTPPUhuBnHzAAAAAAAGxAMB1OUAAJemAayAASOVdY6sFprLve82qyTHOl66rIb45csVIqqYaXr5ObewpfG3jWdHtXpmX03ggzjBkNkCwjFtlKrnxkQwKYZwge8UsM76gadOX3GEHNGLn0aXwmChzWIYHGY8edTXovn59nBQctMjFWOt7OgzzlEp4xGYXFVoPY9vjBv3xInmdOcasbfJPhnBZov2qbuAm9on+1wjdLWumhtJ96fV64/uE5nxmHKIYzvQ8j7kBEg0z9BZwsYjSlWjVXddYbDneqIN+PN4lS6p9ENNENszyPInAJtKfLuZYnxPaUiLBbrFrMa5iQpFOlW4Ib+fjK1sMRZ3m3vwIt1HjPaeayzCYG8Gp6FZ7Vnbw++VFYEMBwrDO1zwCbff2UUz1EAWWBvgsAAABQQCTgAAFrAAAAUEA8x5jQs2M7h2EPu6+HJnRdp5c45tzqY0JcSgrL/TMYb9wA76qV69mU6abEBcJ/TZrIhrGU4HjXhZmmFCfKtum7jljuVD8iDwAkaarkVchXoPQgfRq3RMGGow1iI0q6kXDIOn20p1lZGJ9OjGpKDJ1+UsLQxRWDs6XtFzwmV17edQM7dmblvPeDZCNqopbmKp7GDPhvvoUqvJxQ1Ospfggi7e6CTEkWmYrTCnPSHjZUAu1WNhxZ4ITDhCpW9xP4jWs2ln+wYkL+MRKEWQaMuAsVkQzzPMm+EnaHQxcEOY9BYSLS3q2IKwtQHeWe/IOZn5PpxZK8Ra7YN9OPKvEHw46oYuJVrL2NUzf+LC9MqJiIedcAOdNEMV6m6HlXekDVmmrTfebIwAJqACwAAAAAAADskMAGW4AAAAAAAOkNjbt/sew5qHktCLPoDAgVAW3AuwpzV9MLjrV1J0/sCfJ2Xu5dzU3k994ST4WQV8+015CXCtStB7Idp810Qtd+QgZblfjYXaYam0rrh392Vs7ov0O76D4WlfVrSIEMxTgSevHLQ5v9yAd7jQPAYsMHsgp9+CW5hWt6gFVdOf1ZhLCWD/F6uT2/n5l0H7AhDyWx1514V5QCwSQoyByOKxjJSWh0FQYInBoUvH8KoH+HUOY1XjheHTn0rD/eFE4jtmjxBjWykNqCzg0YsmeozQN1nec+qrqTv0uGvfehoAd/V6GZt0U38IEGnDgh8H8Ojtq9ock26oxivXEdp4GP4q5WCU+3XgxljKkWJ8kHugJFpkABVQY0wAbgAAFAABA2YAN4AAAAT4pJBW27X4/m5V6OJH2c9mybn6FtmawO7r3tI1Op97/tbJfaH5riikbHFlWmvkHBt4BDcJ+hIEcTq8W04/6gi8aOMLoNSojN8l2YdVopcAys1IgWdXUnp0x1lUpnXS5QHjXXvCbiMm6FCVmGS8k5aclj55NruEu5oZCQdFL4yfPXs4qCICrKwehsdqYt+dK9mRQDFjy6ZnA/8Wlyu3vr0S2Sw9mm/xrSPI6r1IjXq9v9ZtVeXk7q3usXIuznzZhfaSWMEgIgiJEV8v+hoe2cvZP5u0XHG2jBYxLJt4hkrqoCyO1WdXsqU8CeToVrqeL1NR+J4Wffhvt06vIWaoc3wNeYSc4hxf0QIuV9zVnBjoyAB6kzQScVkCqMIafsvEfXD9Ak23QffSpPViUl/AAAAAABK4DxQAH4AAAAAQiVM0p/sH8V41wZxID68Xeb4WT+0QuhnZoQabByoXHX5B4IvHDyjUajFvzO6DIqbbYRw56l4+yc8AUCLSF9geCP0+cRWFXmIw95OoZ13tDYy8AFMKuJvY8QnKQkilFk61LH71QW1+KqVqZ7sElGolMvSnUblS15j/kgSdzzPIjfaivSl28AfRa61zNlquWKoMxrFdqCOxHXwqZczUlKyuchTQp3XrtMLz6zNVLf8FVEZI3XzYESlZi/rzBEdDFVmqk0FmTSNGamyZLe8A07OlpCK554+XIBJdRo20FRXpHLKdcbnCbwpO7TJlaw05if6I6sMeLrxpj1w054kvsWMvZMGFDgHyjG7NLcBHq6ylNRYjbqT8HL4UzZs41hiOeX3X7BrlV8O5aVHYnb8D6aQMa49bRQAA4q8AAAAAALyAAAIuAGPgAGvDMsjoea/ex41hmdsyj6xrgToPm5N7/JQVDjmHWKXJ1O087qU+/tD+69stMDvgNd9VDuOBrpvGuhO1u86yOQ6oW62TqfXS4RMCXzWMh1R7ZacNotRw+Tos1/Ioc1Kc4lzkfFvMwRWGd8sjMSZiLE6K++7e+cgEL4WlZaKd2Q8B6Ws1jVd4SPfG6sJmajjwHC12Cty5w1Od5ZpmeWS8rVo0spYyjb4cnQv9grt0BIRsvfTleT7JRCLwekeHHtOOfu7Zk5OMEkd4eJ4BFkckVHUG+81Dr0Y1VrpCbYvyhJEVbj5XAPlSxJvpo+5SxK2nnNAumMPxo3hZb203UD142rzWUvTxynHllaf3R276/yzkaPHXUFTwSLFhmjwiK8+QwRSspbZFRPn2sWHIYO6RWcb7GWm1p1tMlBD0H3l+NGCOsTnFTgnejcA2VWZZ0TgXgj8m78Sr1U5WwKX4lwIuFkDMdqbLxvttY524CimKvZTh8pVWfswllA1MAAAAAAMfADNYAAAvIAAAAzcJHQn8H51a+Lw+Bs8ukPM6Vp8+uGQdYRIEgzFEwjyKVAbqNtihqrYV/yHeD1I21n6nAZTOmi8uPJz+9XoU5BxFif3I0Xajn/rP2nCPzuoRK5j6yWA0ObdDgca1nkY8rtZCncVKPAWWf74WWA90QC0mS9EaCAnOGJQ9E7JGawY5aP1yKdwgPOuRSuPtQ3xNNjLADM4IbLrSvpEQLquYytJf8Kihf6g0hzp3cO59uISssitXqx8gCse7XRdNj/3gXzh5lgDldAH20IZk3ubb4oBdyewguL0ZZ39Tcj2Ay41o0SbXrJMr4lpPemp4gnmTQ3MMo2Varx4C6ZXtbucoy2ArC/bdI8SQ2vK4SgWRss1aQG/ITybqqnGn9+tcETgQeXzDAoNtd0y2LNEROK5cy7b78oSINC0TF6/pDZVBOpgSBB6g/Bqa5kY7Rh6cgFQ8OKm5MhGwtJHzlVmNKSu8rA6Nv2rc2GbH++5OgOYBEUkMaDmW/NdKXeQo2FW4vXCa5N8xyGND2QGplrAPbes5vTZs0vSHHXUXYPhQ/1RIrwP/tL00Fx5ZTrLS4CRxMkSOAAD82AAAJHAAALFfILtNY51ZCCV1r/G47qcgCEVLxaDfq3J2CH/C0EJZoNwyc3/m3tH4CNAPo7qHR/buYzv5aUptyb4O9dHlmlcFbEr309qi3DeMm81zngXkfn+jyR17hEWtHzwc5LUNmNMs/zZOwFizYfn4kq8YAHWxHsHrVDvJS+1poxns9YQKOiR84Zi9ssGvRIUBcZG4Xnwv27A5cVRY3LERBCcZ86deYg/39hgTcTWUAxLYxSP7I19R/BsMGz0Yo/Jr9stFoWYV1pxo7I8XFTRgY/barQAzl8BiUaAMp8NnfpXjP/pXARHCpjdYvtJZZXZWIni0OGuBclwCMYXAkRatisQMlpXWfpI67kyEfOdSkl1hCAu4KnlfTGKPToMbYhOkZgZgxCRAZ7MZDbLy3Kcd3qXx5Io96kLHjZbMiFNLTUOPN0SoXucN9abKJIcJxRN77j2hTMxVy7cLYTr5WeoMp20Nf1XOOQ0ISjQOSFnugVUjTNxnEznZV2BU+6Vf7Njl+yZeVl9TmngDTy4Phuleycz66A0LBCW2DcCSOYbiABBgDSAAAAAAAAABBXEqqI/qTNImVq3uknHh6Ic4PFWSh1/SGXGQdlXZA9YxrwNBApotC8c1ZLu6gmb1t8Aoqu6u5UgSPJPrdImrVdedVawZztGPI5YUpDG7QDw+O5yBusa2+/vm4s2EeqKmnesCXQbCioE3M1adVg6N9X0TJ2YlpDtolxjY1nJd/PbdZL5cIEXyZMaTpGq8qnTfGTMqJLCTastb8sJ7y4W0aw/1vrgTzxy5XAiGwkOLBAcRX7KojWI1EhAtJf4RfI8r/h+K7UWwsAgvyLAr95J03o4766b9+2JjIs9388kKOYgmNoDKHZ+ea65I0z63Lb+NMCP6Kl+Qp/fK1qU95ZlGM9ohxy8MBRNmXvpRQX86fu8BDCx7kk/IBv2sclGUYA0cD+P484BsHL1fHvXJ5omH0qlqmquaJWVmH9SiwWLAX271T/6md25DgVMlypuKVZ7wH6ScIsIimxdUrPAEB5Yu7/QirkJKUiSji4xKAj1ovf+sX8ZkJvpGW+UfpkU2AAiX30FauMFE5NO3H4hy8zujgseyg/ovgYO+FXJ0mjbAvDNRLttKvKD/vdT6RQQk9uOV6owAUHSgoAAUc358AZgINAhIXD5ioKtyGjS1zJEP5Wo/tjCSL9nv0SnDmKwx+RkJqZr+gErmHb0Z/XPXlbOXeGM8zf6k5iLxKY0+QXKqTF0/f79yvI4viZgt/7nSfpUmtVlNHGsvqIZ5/dCoRzkTEr1F3M/7ryyuGyjrm6iMdELFO7/IANbJDuP446yDO3mjKo04kJ0C6C/pDmkIBjemrRdEkyfYdik2nDqHSwA8IjD5+26Z6RacBTklkBUHZ8zeNmclSCBgR/mnW1FvSBIvNBJ3l8HKZwNEv65pUVfduRUEHeMSYOI+fHRL+6i35DNIZpFZlkcjpH3VLGp+vALes70jW9Vl1j017Q3E5LEM//i97W7QZ9kfzSwXyFu3wPSgVYbrvDA7riSr4Jyta5KxRJ/pEI0NoVU/Utg4SWmLqiQD6bVX+RxsMsdKS1gNoqZtB1dDUbb1/JyDAVx2ZrcpfUpOGtxnAQyfxno3JUyr7fTHjxfhqf2+vNVgWH39gowOWtKzaQM+CZ91NlNIWnE/bxd5N/D9ikyMOebfwm62ETQAAwUADPe0AFwgzgAAMov/mzm5T9v73G6htbPTX57dxX/pxdFuBMlMI++y436lQstxFfgrBQp67PCtBVLjW4T431HilVCak6/X1JTD7IGDm9v7Js1kpZMh7uPuj/pvdPNrZzDa1bXxSGj+88jwknmBpSgrZEI7ljEqvXrnKmMzPzWVbfow/2Gei9Q6S/Oob0WGyVFlZNMvfopPOKVBE6P3yPDso4k8+OmISeQwb0c8ORqrp++IqWWwhp9AaL47ng2DiUC5AEwzJipa709DYgm0A0q7uxHxQh63D5ha4WUGInHZHQlBNMs/OI31J9QMDl+ygBhqV7vgGh52uXQYJYIFKWzqjBuQ7Ba6ExbKzehrPJ/7gRIlLZLiHefMjVhODbb1vSm483ggCVFXOHEv8pWBPOFwvRQvdndq/b2plPqwX7ipPN2XDtUs4vQEJaDTXJ/WbFh+Apko8dPzx/WnxXwxlf+YPwFt/I6jhLXP1I9h7ctIESDTmDuqOZUFXU3Jo9D77EqIh5F0zZZqQpoLMlFIxZedPG+gAAAAAAAAAABbAFxWOZycMJsbs/m1gfvVM3WDtHLFutAsmDihkk89QhtzIs6dpkfkHklN1bTLTv/EIK2pbpYY9NpbuN5oMoKz/OncQzPKsEFbmxbAn4psrJ+oqyEFU5x7/BoT2MQdMQp4Fx5HdaLzAyw7CNc1x6oZn+1pkyAduB9NH3A3DPc9sLD5j2sN6LZScIBYkfTfB/+RK5Op16Z8OZmQrU1/KcCba2zcNXMleMzTZOUzdZMTelnLmkiqHV8lToTXf5GADtfSmQYkDhBwfqbJkgNfjdbJ2GolfzQi06NJqgSVMgp6H6qlfQwIrODNBs632CjCkvaaeo/rwSkuyX1pW4KosKQsZsDlCp0PJuhFjF1QUK19h5Lu5IJblS4dZlx0bWcXiWPmkEUsDLA2z67MVau2QRz6LoXfawOSHmdy/hEKGcykPWqxFfxwTwx68Q1pp+xBYFbTZ1D0SPFUWWuexqAZMjUm9j2yoHBEn5GP1Sl3OcfzhVR/p/G1vfuUYNb5/L3ZNbcay2cVn30cPbSlARNNGp8lfFafzWT4P2xzqE8QACjgAAAAAAAB7AGshNjeZD3P3UJp2YtyEOv6x7G0LetcRTevkJISzkCwHirx0aJS0+brGKPKkq8xb9xuWDuXSn+AcOT5phda3Ng4ogGgnmFKYiYWF7Y7+Gj7CczBRljkxF8I+e/asqr1q6+boce8bLOEY9/d/Z0mEgvJ7R58VDf6nHXqtpj2Vb2MUoaszwYaVcQ8Vz/lO6WBp3jkvIggen42L1p0dHhXfljPtvS3IM5zEfSoXHIew/bXuqHBI1pG5ps/kz5Bzo7pcH76Ll8zQ5ckBlp/JNRfgj8XGxYN4eyg5jFGHeLYiU8wGUDq3c2yFOnQbbfit9fbxFLh4wAQ6dEQyl3ToJIm18B7ckTGNAF00/VomOUaffYbZygr9JlZy8YtYtmO1uFU4XtDdYXrZToYS7+6jGcoarxr+cnhQ+tGAPvhgCjFDHgIu36kkU2gfjVnZX7jVMM+jk75yoE31DygQopkQkeTHrqmkEzmcJYUxkiLsqAuinPbIQRd15Y9bcCE783UIUmBup+9zOZTw3C6Eaj0TPO8t2LISVDxr4vh6LSm1Q/a4KkxeesUAAAAAAAAAAAJ0G8iuk1iWDrVtpRtdhI+sUExfHtZ2oLixoGkc1LU2rUElPRq+Py2DHj5PZJV5OW+2kHqLsb2Ng7pA8ZV7KNfnrZ/FK5LlWuLz1ToZDvS3VVk+2Cy1O3tzvdAPaOZUWQ85h+IUDaIUw3jtdbzkG7fcjPQwKA9i2mjDXMoKuQyEwdQcDy/B9dQu4fMy/unzGxGnaTo5/1AqnTRyLJFyspBXS6D8WXmo62ThgXKIM5gqdjc66wJpbKvwrZMkhnMw+m9DeKjAcYgyI9oyNV/sAODTvDBQ97tbxzCUuTLAhkd0Li2ECduA5NyZKNGwzruwXbsAAPh1nsitqPHR1fECs1X40H5gh5l8/Kfz/ELNfUXPyffdoX8yJUzNBwjuNKROnoWxUOrtJ1ItKSMKV8zOVvYvsP/g1nD1dIiRtPbvT2wB6afxU+kwVKEfXm0ArQTcbi1GDgF1oaVJMQSmo4YNAXSCBwAh6dviqgwG8C+fb9Q5logl+K84ZUre7gH3leOyIVt35IxcJ2RJgyM0He2Wu8I264oBiQahSePODwAAAAKyNHbhf2W70aN6s/+D+BEgBVqQJNZQGCMY/ziPZfdIAiN9AiXc5zsZPfUYlYy7LEAs8xUSL4saFAGFYZlxTSvZ2Rj5WlWL6Xh2LRxeySJ1JkOTPmpzj5Kz1GYvfrkCGE8O6wfOIuT6LctCNWS2n+Df8+e3waOhIfVvaBIbEUFbAqBjB2+F6SqE4UiOOlONTGB31iEqLTfSVP3LSImyOUkdhRu+y/Pymt09vsdgUmz7g6QgME0jxlVQsa+hEgthtgbnOLzdcrz/Miu/OnOUfe2Rppcu6pDqPwMOtYw3NyORvWLeSBacIAkQ60uFetcbZ5J+kYJDuFtHD1l2kb9OU1UmOLaB87BkH7FQA20uBKUFgXUGr8Pd9T0tyPnqOKgoOCz4q22k8cchinp+BenXywJiGBg6EzXc9QO/dfqsJSGgPPb0Z/uupH2PsVfJm95P9AIU2BkNGUee6mHQyCHo6rvoS1wbgyAOGhthFsbSNb621C5GgwG/XiAscYYWUn8C1mCSHsdXb4NCAyMWJQ0LxKMtrwDvCoM5sGVKObR3/Rw8vPUOyCJuM+urSmHBISKYJ+fs2EualwdKqJoAusALFwAAAkNAAFZK4+vcesu8jtsQn1CO3Zguz+EIf9mygVRx5FusyALrD8In7zeo6ulCo+k00523E6aY4CvGVa/o5M6ZoA1a/KYvBJUFUZ+Gfx5fpAxAlHRq9EH+1yCfrWzIrc0J6hxJT0PKpdID/x8Ojqf7NnpSDxdM13eWEUNQyeE0d/GlaA7R5KTvdr4F2zbLogwfm+wZ8FKnYbc0rSeqszz9weiVKGtpVT+QQQqhVlQnVuq1Vo2QOFPZRcVm9+TFSHKagzKxmAXjIJHRqS4Vsf7g74f4vH1QtLMES6+aAlh7rQ5Ro63EQNsmUoM+2eo0K/48Ax83/5HgScRy3ICgwVGQrBUuBWD9Df/rlrv1Lm3gBXieCSL8nX0s5FaFxj11cCj8A+5yfx2Ucyy1N2O8fEK6fnnF0JJdGxL+c/TXpyntxjDeZQKMtQAHpxqO2nU15PiM7RLQFAcKYOtgFG2FW18ntlsCGwYUGeH3yxcR1CX5099HCMoHRjfqOrmycHdLN0bDvxRah0pgAvEfj4GtGSucJ0VF/Vw6Zgc1V3U3BeDB6gABNNtCbYAAAwsw17rkZ+qRYIdBXeGQfH4WQJVpg1DswL3bqCqap/gRNH50wK+pkOb1LIhPx+pOtNPADm495RLALcpFgGrYALFETq2EdDAqct+SJomxfzs2gXMBrT20EGFhRPWDRAg2gqhLCywZnFdbjI10F1vQLZGEHV/kVjjwJIt/VpC9cBakNEOx6QTdQJEuJvMUm5EWqBgxspBNPVzgHqkf9fymIU/Ecak2yWDdhpFeSNvDucRhtZdwDGXsDBEVND2BXISt050mcJLe0wCcWK6ApPNGOVtuxXqzVnIbmJsiTZDqVwujJ+AeLzATjExo87Z4frQTmyz34KF38uglJqkMyzh/+aFcMWDU4MEzJ5yP7frh+QfWULEhcnBnlGv7QNpLyooAhcFeb/Toc3P8d8cU5zrJA4upq1Q3q5+Nck8UT4LAgcUYMXeOYeqauL6bz1KD2WrOfP91p613xb8dLzjjoRRHSk+FpTV7TW1j82X0znV9YwNhyq7DmGxZkpVeTcVslS86boTcwKlQh/PZtVk5N5zLSJ/dJxYkY9y7UMemSlHpDPrvFR1uP/dYOlZYl3AkQFgWUvw6GvDFN/ftsnUQ40AAAEfMCpwB8/2ySi3h1gjnbFud1QuknRlwxYU8d0w1Zbpwhx87+rE2T1/tTcgkmGOFBWD7rW5io+3SLkD4VmWglw2KO1TxuVQqtENo4xxmTYCi7pfErHyDQ8rSFnZ/3KNqESYIxbJ4ceao2ohSc4RH34xMKPiw5Y30Mu6wt8WacXdHVEwtuzLA0Euoc6WEo6XtWB7Lzl5EfvNqg5K6l0zGdvTCzpFL8o1wlHmbgJLfay0KNVQRuNtzSd8ovlB92nSS3CVW31fCckuItqD1JnvlBkIo+R199HSEc4bmbTQWKzCKhfEaO5TMiTPmM1kGz1aZ8af443WWW56xYH1RC2OVWYzqX2+Qws0PSfvtvsNWGAWCp5m3eHQRbiA+snfwgaBI2mkFNFYyWJtVSaw6fUBgM39Mn71rLswXc6fomtcHHMD9l6bTaMpYIViNefmPNX7HhHjKJR18ztqJIl+XW6ZJRFT1zrpaNzCuQaYyqmccNavBS2OHQPtckLOUmbiDOgOlMcRJ/Uhwub5jS4T6qkTqsU4I5bd7/aM75syndwWD0hfWO6qhl5HUn/EGAGWRVsSp00x2EUQ6RR+M9wnXItl6QQ3V5igAA7gNFPtOAAmRojX6KhfOm/uCaeI6iQklo4r54w6W1SVglqy/cRVuWP/p9IWVTcyx3CV+086DTf3mYYXWaN7+6hHEJ+HrvQVGcbKbZfKgLvTszD9Rrdtsn8ILGKSAucET1LtU1x/AKv19eLcCxHqMtQd5tzn9aEQG4iOgfm1n0R8Qfl+D66somuSzeUqWDDQ/cCXIGnsP2UvMlUSe+TXZEDZZh9Yf0lXLEoBXZSZQw/d+c+vNfiFQ2NPoi0jD/dn8BH9rrXO1DKAITCqtg+3aDUxn2uhD/PbMkzlAxRsykqxVkyDiHdUVm4vGlBKZy+gXxkcPm75b1WzouJvXUbn9hoi+9o/v1H7jJyxorYOMufZjEWjVTGnQQX210eofgX+1qFVa9DboQYAmY39Lg6+mbewZMwaW6CNnZMf+QhY8nuaZM87g/v9I0OWIxDDNqC+yk/HuXxKiUMfvojs911Bc8lOaWzr8bP1U1vPdKUFa90iVNyVPhB+ttUvQRCHa2vzNC389wnjcJGNfzoz7iOK/8VHtA6xSmhARZ8keMumJB92l7sBJxB3DBxdVX/4etH5nhJCkjNK4oQR6Fu6tOh7D/2ozHQB5IwBrKOhyPwrcWm/tbUdXmkCK8ON5lQarws5uiPmX3p2tClusWUboFODg5C2uzDYDoUzWYXTKr1oQcIRvZdSkV8uNcyxSw+7RQFxn97FrVoNE0iYkolcLbcIHfbjlxUueLbRm7zQctjEU9hJ7QCuB3UTym5h9cXUlryjEZCYoF5lEvtf8RHQ8T4IbJj6Ntk2tjW8ynWyTGCpEjbwKTWH70Sg1uj+rmAgr0V9prYX3GL2gglp1MTi0xrBMNMQ+4edkWW40du9PNPshezq9SyPu1XCPfp/ELAK5KmW6B5ss7/ZmWG6rFTK1VMQmZELcSJ2YThgx7fgnqKqiYcNoZwfHXyMZSk4tw83xqHBqRkIe5xPvnOYj16GsqbwJxgpppxKvsEnO6vcPUGDdd2HHr2JweSWS1qcrfdiw6WPNDH/CaIobbh5iqCnMOI0brvnE1PYN1x9RytutE2X8KFyOxdNLgT6VASd6uzf9bUxnwsPix2BtUQPyVC+zkXAO6CRMx24FmOtJeLlR9TfWRUm7R3Flp2Joe6JJzEVdFsTHr7pwTk9LeifrVsic7aIupCTwG0EYXNg3jOj5jn+yqapcEjAVavLrEGZ3FPAvq1hJBqybg4AAD1tglIACL6V4zzVQFZKQupa5lhzg6ezijUH8WaYnMwy7WOXHB8YEdtr8frqZIv4CwEVIFO1MA9ILo1JfQ5TS55Un/hd7l+2zNjBXKFOM21Fynq4QmUv4XqNM1IyBLgv1y6CReKxSBnqSD8WOq5LDfs1ZEAY+aLtK2VFPEIWU2YzWdTNzW62tk/EBVTxLbboOonYuRGdf5fZ2SCwgSX6C09culQRAeV4pu/OaeUtXHmUB4bnO44CyIz7Mbox2F6J/ZbjoDoZU7EX1Gx6J3N4TOMGzcUhpT0lwhDlpcs0yT13M2++69jL4F5Rq5DblyKXSqJh3OmQ6Qvm3e7ij0B7/cqptfsJ+O2U6fe0jboXkTgvbT4V0wQ5SEcSeeBYkcp1kL5Bvs5reHq507qjmX04RSfs0+iPX/3/eSoewNmi1iN6/63gRs72MAhhyoqL3JVbwb/Hmc0PhgUjdnl3ytADd9oSWPiGyGKKst65WZk30daOm8xy6PJEd+qX5xG04pyNTj//1+Sz+5ae1SLe/XjXI4fLGC9svHue8mWEpxn6vP1qTGaRyle4zCARkFOcJqULVYqXVA5QJGJqnkv+Z36JHSInDaw67U6HSu88UxeG6t2GX8S9HXn44CwhY+BTjZEvxVrq3UKbu54PJF9eeYAAk2CJQAAbybM3vANCn1U9c7YqU/bEMYXl9XoK6uhhEi0OOHpg/f+LesJybbGFOfOViuZ0QDwZmY1FARnCv9hhwr1nPwicuzdNTGc3yupooOXWwX1DBPQcFx9AmYNbUNrmtYJrPdQEmZgcjUWq32ZAIqwprf5HjoGDC/XG6Er5Tm8nckr8UqCy7b62qviZPESceMC0o3RAt4k9Vw/CW6le7E0dNKHXcpwWV8C6iP+xbeHOi5VmU2jR+0S/eA/GKiqrgYCcScvM/eB13LhFajUfreDiIalDe0T2Qk1aGGpYk4OeY9n2moeiDt8KC5eC9eQWhCjk/3+JseXk19ym7+qQ+5uFah9yxcZEzLz/ikhhjdiVcgVgNqquqBbsi8+04Z3uWPO/SsS6NXQMTRxIqcUCfCW3xwEQJ0QgwaWYPsFN01HuXo4HTSWh/AXfbiqJv2O1SXI440ZRbY+IHcfZZZsLEdg3YbbnSIn2ayqo2R3TJZcwK3QwF4boztBeQBunnUW7izS5Axq6As7VnYervzN/jEops823fO9Ni0EhG+SQ+ro3ep9vZDjLA9THHe/BfNwhwZCVoua0WRTarVHybnJzTpvF7Mw5cONknVHo5vuRT+O8VtTAAAABVTwn0nPViOP2ezzHrInfi40++nEPyeDKpsxCaQ9HgqjfZrEy4W2xVIi4rIUjuvbC8xuXnYIc9FkZlpND6EypeCdxVfIoRSfQLhsJyixcIIJzG4nLdg9yPwSsQ0LdBH+2vkTkbsGabxJYXMgRr0nIMlD5q0rC0ot119YkfzKnCAYihrh2/XSmK0LHchU8RHm0fR+c+XyBKY9Qa9nc4M/XMYhF9Pp1/GvU6hHIO/v+qk85+WXjr0jJ2emTLy0LG+reQs7d45FNLi8hBvt5Eu1XazDKkVtQebX0zmi4Dz3s6W69nGeRi81PsXKsfrPOfET9RJJi9MTDP+de9Z+rEwB4rECvuA1j+nar9WD3fbyMTamXbwaqcxMUZN1IZ7vAb2WITRwdAIMxmF9xtSUo7E8l+alZcvhM/064/0TMw+F2/ehNV9LeQx2M7O6f5ot/9gf8cHMVSuedlFHn8kY8CxPwuObfnaif57kalNNVcFuTPlsea5WSsV5H56HOmhDfbO1FC2pMgmwSHyc8bmcX/kzbHUceuHkY66qxEyFLYt6LkkLLIe1eNa67DbuYzQGseypVLVSEXhAI4CMPlAiAAESDHQqUCIadcZ/KdBcEkU/lJIrL+OXIQHwRb47ymFI9D25BTaMxbIU1bF/EhfkscsKOT8sis6ZTeZlpWOwr5+qtsJjhhp3z2/KTEdDZlRUj+dRKlkT2rLcpp4R4/hmQ1lSy4gN/fiIe1BZqrqqSbsUJw4zjycvElxponHK3LjukRPM56vZSsqmoQEsSE0AAhUJS4XIYX38bCuE6yzYRMgOT2JB/sAP+uffncr2BMJISVEaQ5YAT5pzkdWv9jK80XtD46vLvR1lvkBn/cXj1L9lNlukDHTU73eIrucWuMW/RDym+xFryiyDXBQnTR8dbKYX80fcc+6LXA8VAqwO6JMYL5GG8c0qJXH33uIexmYpgGeyoZdPiWEYDwG2+EW5eINhNul8yRMGW9fEeRQ8KufKiZduaFqNfigKbGHuz7xe4mnGqKSXQ2p3z6wT2XKcfpNoMgTCrOlBIB3nQf9byZ8OdHLO9lB1LFsaIvCFdwiybtlMeuSatlByoRXaJas1r72HD0GCEqEq8tnMp0pvweeqHZQC8sCsBTUctD+PuOICg9zYcSHqI5MIgVLtn2G3VQ4PzMozq8IAANwFGcoAgxDad+z5kctQoKtijjqbkZBMCTr35KaOcVGuOalIVYEwRMtmAaSAeyhQ8z5tsNhuQwoXCEKGdW2ZnSgBKuZJwGEf6dU8o5k7yoG4122P6NdJx8ZiqL30REbb+fLuD80BvnSaW3Ni1EhwfdaxeJHLqAWdOyIvjTqfOOCO1DeuAu3Lki3dbdCAXoYdxN5nWY1RF1wIOktGxtakdix2ECdva2ynwa8hUqc8Cw8XhFwwCvQaPXv3RyuHPvh0O6ybgdltFozuKLCuzyUwyGaupPe+om4f6OdgPfQ3NXQyfNmVszF4Y1DzfsRICMQUwc6wHPu8Dkun0g/B4Ns1mByukc7uH2D3TqFigeo+kRXv1HUxh1RtH8yd07lexHpHF2IqviJzi7ERI89lZjoWUh0+DWYDN97L7/1UY5rRKD/4rtlXMGoVW6//wUv2hSEyiBRna6qJZnA+iUyNjlxHm6cvFk9CQz7EXVkC5a7XibgTSN0L7eYZT8PhauiOGKva14j3ykFbGZegb8EFx6RwXhTrhJiYU6LF40Qg605vaY5TtW/dvUq5AwixT3QBO20QAAh+nAAJLAlX+TQwtjtZmpfktd+skTMs2F6r37VjY+tf/f1PD/lLMI0UjwamTIaPuqIRBRB1tBKnT9BHDWwmcxpabuPztc9k3iMDEJhSMmWgxoIqQsr9dI3VLXYQb7e9l6rdmpQ76C8/1mZQc4YRO0IJEMzdm0mSNWiqwxMIkz69YzfolDcd0d3FgHz2fD7yqmN2K8FJdV7Eb0k59wopEy8/hqcPptKZ5mGE+GJmKbYQRGt3pwpuZRXHX3TZTQMXFScO8kudUdsZ4k1Cdc0Z0X/Q9O5Jcq7b6bWk6mWF1bsURdOHGXkka05Kn6bAjSaRz6n+7Z1528li7VwubRv5jjml9C4gnJdiMb4gMYMseWmGIJ5gp1lvceeYBFbjULNbeRNve8beNYuhMndFlA/y93ZmFDPg0y61rVQMBvEaAXq94vfkpjz546Cz4qm5pz3KgGRsCf+7GXVAh+lKuGhAJJK/4EmSs3iTuOJ8X2JnVrHEaZqRCB+5nljOQ/UeAtT4lRnBguN5eQNf1pqsKPw3/N3bWg1VQv2isLCTfPeTu4xZN6sN6umYQk8nW9xbogcS07U5j315Zi8Zp14DCkaBFTwxUJSLHw78MJwBPdQAAAABSgJTjS95a9MwzDY7LyIie0w3tLvQX4/grgBkcL/AmKtucuOA5orzwOM2KQA3jsNK2gEjD5a6jr00swytAlFX38e8CITzousjuOZkQn1TdlIXTCBo93dszXx+X3qN09d0T0RQQbGCqbR7jJRu/0LNf0PS7pYtaO7Z5uGcECk9bQasRmjUUs/JkWkPItn9rnjZevyz50ijXABDtS5Mqg6cMBOW9OMDXVSARs0U7RPsrO2dM8bdTXv1FIpukiNTWOByIgIHVtZENc7YC3Z7VPATI1NgX8a62aOHgJ15pqMRucg1aWTAR4wNu6shjyizjJpEPUyN64OjvU0mEONd9aWDcrz5JzWS9jWo6chMRZo+7Lt/bKw7AbzhIdpaeypv9yOsrPdP/MFpspVZo9p2RDbSJBtz7hRlWGSnl1L5nBVyvxBJ65UMVeoascUaixa2H8gbGIMEZU+6q9glS4uAnrUxb9SSKXVRj0sWKSPSOxECRPCT5hqbbkFTdPbFqxqRRI3ujVD4V/RpOA+rF4KR1HleM6vdfGiKMcaYAAANn7MAAY94aQ/sGBAIWPXU/qHYlFR6nWLciUW5CdDHOIjNFp9UhlBnS+xka0/koUnLzlR5SYdoCxoFca6Flnc9KoBwfw5x1QbnFhMN2PEH6n8pNTOYTGWclkpOBI9YHucTyI3/sAdRd3zY5b/QQfuzSJuH2P9COJdZnGDSWHRiMQrrhqMM/8oRcDzz5wwwan4rIAxhzMZOWIU/wshH9kxSJEYCuE1kivokGHntGbs1i0y2UCD57NyFf1Brr3kYj0yp1br1kAYnF1Dqi8ssbMSbWq3PCQH1aWH5koxIfXHkEtWZAh1P3bbdYI3Vb1thtsDRa9Vgq9D8K/z/dhvQIB85Yt5OGAtIKHtv9EmyZPQc2lsPoToKlQRRExkQPAsRKBdshc2JHcNpBr92uBzWJZz/7m6l3X5MpXpNHgrvfQl/wKf9OBaH40SPqCItW7lQc6j8LdVtKIT4RsmbmjF++fsGXs40K9Eg3rZ2sEabRFlnQ3Uq6WYn2wWD80MvRyKxyRZAcb7K+L+9KbJbASuGnuYW8q1pYwk3gzUN+NslaJDRDtVCnftKpALVObSImtEgAD3dgAAC6kGQXllJ5Ule/ahChc7cP7MjGtzWmIw8Iu6pWQG3p4W22CpLo+jiqZmkOi5xMvIoZ2AWfJsDOliHiKCdPoaqzvKqt7wK/SG0ZAEJXOAbywWlXG0eGf/D/p/H2ZgjRpPW5/9E70m8TLkCtOSH3/gf86W2x+fLpUUwa55DRZPOI0pCg+8IC0HCV34LYuIHOr/jPevIiXSEDQIeA2pxCn1hCXX2LDnMhZNMRSPjTxWffg5xJUuQPMPLM9QnrhNaLdV8hTTyhNAYFIVGw8/I5RX3d4hskrVU2KGaGlWHJd3nIhveWcMKtKVY9Um13LDNPjQkWyomTPa2V4FqQ9O9djq8iT4Kys1HwlwmesC6xXLiUXIb9hoCxAHCAbKuiHDdr8IcObSRbxzHAEXYgB6fky0L14uihJbsiKcuQO2hmbHJlVsh2SIBuCgD7X6Tt58u6CZoTO0ICjBvSTZPoYFKSktheK8fz8yo4QgaSO6yaAvE5NiMUW9rThvgj0AhirzXEBH6cikh0pLEvGXJdaLrPhk/kytkSaRRXP2iYLywAaMACp2iLvYgaQoJJQ+Niw5+Eay022Ml8063SwahSyCvb+7fFH1vRg/ADDpz7V2IQjb9sUGgTW7Oror/dxOwQreGf2GishWElJOoqZsSxoEKs5rPoTHQ1+a2mYalxwC/1vls2HSUXjueUVwzZXOIpOjw/myaS+20XjEehr01qnWBHbqwsS5FTJyT9TzkSHLD55fAY+6+HjuVQBndIuY0ERmk/H4Rqj7rgv9WvB5jOhkCRK1huyeR1Tq/sriPnKa3gDvUoZXUtu1C35Y9BSz/o6UOPYHLKqBOZf+A6kaVD8HxSTb+OWxJJWqjRqpOdgBP7aOa3URWL9Oj8h8dzuVxcFvNUbgScg0Ng0sYmkuhi1hYhFEhOF12w3HxdsB1YwXxaKOEIhSZKH8SHNcgmX1QyA84udb69zCswvtbZ8iWSaTxwR2Yj+9tJg++g5TmPkFzXTv9SJARfM8vQC+2ioxi6pFdUTsw+GANkGB7/7PEGuGunt7wpLzK8axTZBbZvxsRX9S4iUSCwUySUt4S4ORHWX42tBsjRgln9StapQGMAMcAF6UQqqzGT8xaOKWU32jZAg6yqbKhNBRQNqzHTLGCKkTOQAAAFVAAZbtI3Ip5FeafPyKFeO4YZ0chOYt5HGviB99rFDGg0D1WcT5t2L3LK64dX88JoUVIO8ufK1qcJeVOuOTCZCGpwYpXF+efGeFKhU2vo+riGQ7BqTJqvOAGs9k4DtRYLZ83YfyhmKiO1O4sspwMcfqRMWiAz2CHwuz8lUS+TaghOY2pDmYrAEUr8Ku0U1hflIx4D+XaO5pgz/fDCSATD3Dx7sSPFMIow1eC1O0UtDcheVIFjyatahmRCSAR732A3tj9d74wYiS+x5i7Z5PsK6ZGm5tqPFqduEo10Derde+aiRQlyauI4EESWGGStmgqbRf3zsHU8yAlN3ivzs9dxyKiU8DULRSQpb/AVnlPeDDfDbqyOunYp2H6BAdMiSs631KU2lwRkaNTPWpAegWvfe1wdcXMsubnby13DZfApqlikDkuEAiMloOZMH8o3nUY9Arxeb7jXE3CrpOwx1dZJM3ghFiUSiloHVaQkFPkczQCDqGfeIgShuT2sIHnaHhad/V7ehzdnlPqeEA/WvlyYuYpSwSRgJxjVD4OXLJuRREltVA9sM/pJeWXj3cq9wx+du8YQbEUPpjTWBKsTeNxq7+XoMWD2gqU45qw0QmEUw1I/rJVoY3AdrgiFAAAAADf3gSdFRlzQo2O2FlcpG5anfi16vVFSCuXInPI1Ojf2M/yWFrlazuINuhaq2eQO9/edw1kRi6KQ8ncKbLELcWzvqQyMyjFeYWe/Tt+VjtpignF4Bl8zetVnfz1aSapU2CI7MXhrJotqEPn9XAHNycPhglVXW/AJn5u5JiZy+zfG27ZlaCPBNcjeZdMrLwtxpl+8U1bgnEUEyaaAYs7clr1KVxtXBxExjxceX/8XG/Kp+L74RqrdtjEUVBCSWlI8pI+AcJAI5gBh1oASL8+KcgBLczZRdFUj3VV0qDNzZ9CsnlLZL1LpTwHqT8yV7s21rlpJ+WKm0wqcJe+wevW03KcCg6JZapD304swI5SLj/aMjttYjOQQ+7u8vc32Z9tmlvou3NKqxQojm74Z/biBoNPh3X6IJpk1ZMKrPccZrfZGX/2aDrAk27juAawnjCMZujUr9JfcfwBndHqXXOvZwk531UUDuLCWSNarwQKHLZbggRnwdoIAQKhH1q4P1qGgniPx5chgQRLc7410Kcf+DT94dReF4ZE/86U6dHAPKmF471iVGVIBd+4ODkoyp0XZQdwkPdvEsJfWV0yQ7gi/d0PGG+JCfsZ9MJ1FQWmn8dcpU2Hozps5GiDZZOlPyf9YqNsYmjd73vXbzhg2AAAAOUIzoGoP4ua4WJPq4/ShxKbMd/3ynGlqspZG7LpvQL5Syu8XCjyYe7PNj2SHnRh2/vVCsroj8x16UApOtBOdJ+1ze6WLR9xGPWsUQW9qCSIEY03YabXKpQjtAEgvLiNv7opTw7d8jWPBXRTmmzu8Ver9j3fC/xK50dOUx48z43UAUPTilciauyrtuTCbgOklLOP6TDcxyZyR4yjlUwSubyPEczLR5OWyclR5i2PQlHxda7fdxNNqp/2C7dII1l3TNpS81+miBSY8MQWEODvKrB6Q2JXluyuygkIk5WCE34dEAkc3X9sTTsb2jE7+xLtPCiVsmdY94cWyTwAsVEja9DdTQY3+8BvXArzE5A4xosqUBAPDmlX7CWxB1UzODKVtlkJtbwElaWMYo8m9ZPGfeXP2vWmdP+0APE+660Y/SamY7uypNedBgdgptM2bvfmXFsiVut3e+IOJMFKAZ2D9fBedxM/iodXY7RVm0QBAdCNT8z7FeftHnCWo5Aka9FLLD7SAfOrVoIBgI6i+4yu0J67aj98YvkcEqNyThfYECRd0bXTll+iWKyv/ojzSLVLiwrbGXKjNgy3+y8Fiv3yZpXEEaK4wEKRZ5hnOtfSUcP1xQAJtgAvKFKui1dlCkESwcKQKb+vlyWO0Hr0GOk3c/piABPi+Ut9gPQRu22HWvEkvWm3eGQzk9PRSuoD9fasxIvAug71yejhxTuYkpEph2F+8xtl/NEeuPrBc91ujWs/0CZyh78DNHMbv+L8teCtfZH4onUaUZ9ptMaKWW7bfLIFaviXDeXP5IESTjA6ETgaegUXrfydPRgqiQArbde/JA3DYreHIgh5ll3NVPupq1u0Fj82NopJ1UWyjwX49luINm4Hwo+BXL89+MP5rNI+rtXo/ZPhsHfl3OUKfHBe/+DGiSJmuvrngpo+NAZ+w3m2SrUCOiTDUK392ofj954Ab0zgFYvIz3FSB5KmnNrEuJqEgPWKkIHeKfy47Qm87Bg5J1khEwPwMQmtNuyLcb6pmxtoxwFvzZ+phVZw4JozISVw9Npnvp811+Vb6E8TMMgqdumA8PqoAc9XM6EndiuE3bxaDxz4nwQBGpWjVbZZ7Itb0Vy3NwUvKl6FzvePVyw0+rST2CwxT6aR7XqL9rJ4RK37hzQxScKgAq9U72ugZsYxPE4kqHzgi2mkRii/XPIHj4PITT/2DL8rfNKRsrOWCRd70tjfb674gvZGsAABCV2w2u3yXEnfUKQkaeb5XM7tsNdb5DFvuCUWd27E7WdtlXyZ0ioTYMiGNFCG0vJAQs7qmZJiXrrz0iYAJHb6mjHGA1WxFxK0kLlY0/bVyPsb/IWd+deYjjuUlXNJ0Bbwh8+Hzno7hkIBzj2b7NqDeGxEPvyoRYyIyUHv/gvTETKqhKK/N2CAjevkwu0B3PcQUVSHNg2JPekYt28bJ9/mrU9QGIpr40VuDx7eRsAS1ObLCcPYGMGk0RBBKdB0VMU89oiyKWS1HizqW7dw3E2HDK3ihzYcv/S7fUdHwv4TmnWjL+91NvT4UWzJ+XScZXrpx1vOaj4S1otx9IgcUmr/v8yc4wTaMu0QCeGwstp+2syu3NmBiA6hWmLFudX3BdF63kAhAn8YbC5ERTJS0Z5sHOOKhEV+pKVSfVQlDXQ526nR7tpnD8KufDrG1u/Tvd6XqPVZg+XIcCzpAoDMZIV3xevXqjiFzuwQB2s3Nb8bColcJGfI++waeA8Twura9xlDBxFUqvGG384kZaAkLVhPz7NFV6DRxB0gByyuQVHfuO8AT194dXcBqBqu7DRyt+tzCvdzmH9TNvsVl1VjFupBP0FT65R0RdygjVRsMa+AAAJXaf9gls3GWHMoFH+ZRd8suzyyZKw4s308L94QfXpxnJnLdpwPDPKk/9kb/hKM5xWU0tboPBi/sozXnFw/PL4oPtbbwnurDkyy0OAkmNQ27lpZyVEwErZGOj9Y6y0RHOjMLBJtMpL8249667gMRY7TFYQBz4aqS09eMzlg/NymymM1Ww9vskepmK81Lur01L4Nhvod8tz53f1ULIKd8ty9kv7Si3SfrxQAxZrvxeLNTjcct3RdYsolTsRen22vE1FoLj9RFe4YU8II9QQuo+4Qt2tl915us27R2/rP9Eq2YmbGbXB7zY+4MRELoAOCP8erNPwwIq6ECqmSmOclWnmHOCyg/EP4A5EzBETaxoCDmWiqmxLAmPyIK3zCyglZW17Fdm1O/12seaoA0SFPjphL57AkF10td7WPqORUmKpsc+wog5vzzHf+vx9m2yymk8PHRhJzlzU+XVF/0fESllnddrV1NIvYI/QjE5PlmlXddXcRJkg/JPF84OxMU/7YRA17YXtgBGKd1237MnNXCDFnHtyPyEg43W5QQIctarTYX6RWYUzD6af4QpZpM48AxXKXhFU1O26DhafJ848AERxohgkcmOsKSBWv3+JQCgXpJa1AZdkVBx29DX9L999zKpQ56hLwWYB083yZfxPPmMXQkDDaoZOi1CRXWumVoyKFS5ORSrKheNp7d+Gc0nib6GfyLRReXy9w+RQrqdW307VoYw1AP+lrqJy7+sa5wguqOmjCf7bDnLHFhu1hxvYepaegeBVcuOKWUsSKmFDRb1GjlaM5QTXxE64Krvz1GpyRHWqZ0vsQAEzzz17zh5BFu5Tyh04pqYcJv0aUfP4fn5EdL5JtPZA5Ca2EEIWgO4CYeBdm/HiEeDr5Za4kOJwAGoycIK2pwSYt9ikFDTBntKtQyIBQXq83nZI0F257PvyBTlohNy0JRo9a+2MqIJQSaI8jzcPu4tX8O2UAp2uYJofe6eYnqp7Qa6WKOa/CXC1CY3lIMO2Km9KD4YvK7yu17canaBVfEboDVMSAqtC+uL93zq8SvU6HpgM3GseZS9LGlqIHKsmTNWPug0qJYk9yVl1EUxkLo+ecVYwJ6DfWoZJpK7uAvXpTzQB1XeXCX6arI3p8S4RJ9Gw73jy3o6YWeRUklVVvuVa/wPI5x/4GKGvl0R7Cl4heHGzg/wAAADkRePif60GWZX/kvXvhIxDRJUKwVZ1G+OLUDgjnSf+ZhMvfwyJwcDdELs34X3p6rBI2n7dqM3i1HvZS5uTc2yveNuvl7CZOIAzmxLMB2YrdNTwmt1iy9HDdSpW6o+qjPgqA9T3d4YZfJOdm3CWPurIp/a/vMdUbr7Ms86mIxVZ6NW8Nb5k1BzS/Qw3xDGB/5PLlWYBHTZOB6ZxUEqUHOefq7Mxv18bznsDiVrJJKHS/uDxQgI5MfaqcyTwzGpXbWdOUWZ2AJy3QHrPlNAbepM4Ffx7KfNfEV1UosyULjO99/F6d/FK2Ni3++G1BzC/aSBBWiyzTaeb2RYkxv+kSHbM6di6J44RWfbABRAK14P/5TL/Naz28TTFoLFr3sDAFiaaPW/H8F0AHf7gtppFM4Zl/K3pBJTGBYBaJyJKmC5cyYv7mX2BkFSrncxzkphRq0WHXCXSzlTg2FFUhMDGLbe/qaFGNzWBmoEDnKJ3284IeMFK3dpCExcL8RbVAwYD8FTx2iksgpU8C1hciq0y9XVb8c/QRJ9GnggDknY6aKLu9frnuP18039e6ZmAl/YoAff2rGx0umjJJLyjFtYh7mkQf8/gt4iswrtDsAvCDc8jnckth8DTYPzrvKpsTwOu+Uvc00TPUVFtTuOmeKM8DxC+Rsh8icEMSzs16QSyXc38W95IcDsZ1lixVNZznUdHefDyJCpKEsdz+/gDnjxrY7gVNiY/aPc3xlHh8Rel0K6KlGhgncQ641eVne5vrODiH2RjNYJoOAf+zl0vxG6DoCKjwnwjxMcgc0R/kTjtpPYDBf9od57YVQgCqb9SK210us6N1ZmB2+psIb/EbaH6iBVu5LeHQkT0uTeA3aBmv4oqOSUEAFoCRSBKeyfOh+iNvtPIxDJOK95wTpqvPjeBUCXMCmWiJUv5DC/LFFxIIf7jGBl8QmhMYh1R9sA1alb1BT/QAwP6YVddw1d8OAfIUarmsTjBkF4ofihh7KDLodJW4onnz55EWsGyPUVcMon/lolZsJtaWhcQNamsistLn9jZZzjKY7kfKyNUaoP8sWG3z2gB6Az6Ge3Tembsldz54SL2Ks728ing0bQvzIQLbWniedl3sqe9CNkcnIvTpCmEipaLDmRH9suRGOIvG68LHmWqAK15lL9+8AAAAViZEHgFR+XIYVWQIvfmwilesGFvJ3xxzAiDsyhDUmACC8C3iBMvFgWrtZBJt89GRnifkzGUC69Za3SCUfi/JYUybnnQnPlLCtpKnpzjuKlPA6LKrowOCrT0we4x2nCp+Rg9RoI1A21WLpYTGFu1fofN9QU+2Dh7ECZArvoI8brWTXHzw5aDp0ufI2cQueub5L41asqDq/b2GVUJ5fvesdqgFVfafB4e0atBhGsYqkJiVBVUlIc/2kx2FW2csTiATgs7GbdB/WF8HIhVt0ktC0pCAsfmBeYGW5388keZZLwUo4XsYQovOG3hW5eiY+QSi5PjAJZkwDQw5Es2kqN6rlGTUrULAHpnsZZIvr0Y6GawzPNlYdgu0/Qgrx84b2L7T6No/ndHEmY4g9pUdKaQaz7ca4HhYcSywuyt4aWIDmSlWpdxFo1vj39DX12FbDqqclNDFhYmCQEQh8nAOE5gVjrLEjXacpodVlNjg7pp3Hmkui5XQZ/cZng0OO0x/0OIb8Ze4ffqG7kfSHPAqHEsD0gi4S9c0UWzw2CpItRTiYENky+lwPtsh0ZQbQ6fmtphIWzUBS9B/NTmFvH1R93Je6OG/cCvYXtF9iNZzZXnHa2aPgylnGIZh5YEAmzOJbAAB2z0lyJqboiX78EVN5Mv/km8C4cGhfc8cCmYa9wM8DScOluWY0p6xBF6DF+xDSQnql1mn9nP2r/qG7cz2LEtj4PBTnDT7QfOsBb0RUDOc8RSFa7ws1TCfpfvgAJyvkY6k8q0M70m3ddKfOk68vbNKwOtWW3SgQUnh+SjlFLDuEEgqXlYu6ykj3MRlFZlMXdqBDyAReqY8mRiZ6R6Vh/pDo5cPQU4H0CdxoVWH0RvSqr+lwFQhS57r9j/+MKvwMqcTO7rzPXmW93NeKPxhLzB2ios9vC7UhDR282vV2VUeCEayibmqtdQZE2v+NRhtXnv0SvKgsMOHxKaqa+ABraoi7s6Y4DLRM9ArkiJFuXCVZz9Y5+kq4e9XnGdoVQOeXQ1nGPN54MnIzB+yVaibcQGQBiQR9uZGZruNpXPjlWLZ0K/hStFQCmjznM4u5uGX+MOgew6TZdy0UC6lkr7CEaBzSh00nwm4j7+Ab8giWGkFy4YKDgqYDbQrzGm+wrGdT9zbGbhXwskQRrT++BXr1xd3w8BQJyWPltK+9rJ1wlSgh5Hg7Ah+3I3vWwgmiAt7SMLD2eg5UbD8CMPczEApPNnfFDblj1wQC9ABJeAxj62gf0g9DO7137nu6x/RLvvz/gHkAiuSIuOW3ouJBeNt7UOmxLCjaBHtytXN3sBu7iru2vSJ/l61xMjrpcHi//6LS+0+XL9EM2iI1awwNzkxbWHXuMPCZ75BPQyz1W/5aqjwylazK8yMEl998/KsIqgSDjZQF60Sv3RY1hDcSvAoH2pjWuyARhR9V3yQbGagE/F+o4JLhZOS0p143zSpsX/MIBrsMoa4Fdyvc9lW7zMeJiqAN7xG7NETDD8Dn/7dlaAPJixN3TbxPgtZeNJBCdPiwKRDcuWFzGaiqVEHWj9hIJdNdIT5c5vmN023bwYdeQHzAczBb0zuiLNEJolbBfZo5xp91qJVeqqHlSu8UTwLiRj8KwxqO9GtLjW4trq9ZkhUYLBBE+SMfF4g/gUT0zy9GdGWILiv4xKn/yAo/1TynHqFg14+g3XcxcQZCbIJLyc8IVX6nSzWueQt3bKotKJ+lLTA8stUk+F9QvCgQlafDTs6qnieWGAVAhsEzxF7aLcBIPQ+yY1CzYuTVAFHhRIEDCDGGIRQXwAXNXiq5cnd+WMpW0PVzIntXImWmEJGPDpXDNrTWSEAbiDz4o+P8cb9zjfn6Ycwwr1odzB4PdUDs9Tb76LNVpC525yGJlslE2PG8AEkR6E+WbtMoqAJJ7h6g1jUbp9p2IO7F17gERqJxugAAAgvhKUJufaNtLFfJD0vU8D21Myn86GJOSLWLiQpN/sQFbDRDjiGBYGbzGV+1rhv3A2/wn1VhmyAyQ5IGWxrvUy2iF0lt7fMuQrj2X4rGiAaibFMcKA9YngDVOB++ylSHBf5Hp0MRnU9blMR0Psq3qMhFIiSaOlo2xKEi2Xq0hTcNmF8y3MLgoTQnLdzMT7CQBoR55g/fipJeH9FsDOb6nBEH9c1ed/oNcUb38hocpESbXMO6sSKO7gOYUmecGiCcsFq29XMrbS8usl9mm4n43I/NPXXczbWvGa1R7vtiwza8nj/1am/xVtnxFuxNuXmrLdfax3/Qjt58k66dHtqWOeKtD7V3EybV+KiNet5KxSBvlTPj+Chi+qkWb9aW1QXQ6LReqDj14Ohki++qg8WVvVFzNxZVfx+I9xUjG/TWQC27wQhdUgy0zaKJWMoG5sCTFc9GS2svAQiHQwKk/pA2eqWP8kMLZ7D36MpjApln6DBm/1E7Vphqmwkud25gUjofvzdpBuTWM90p8TW34Qbly+CFqOWzvUniajxEnIAbxLmugDhYmTftTyOwLQO6KwS7aGv70nYvijrRBljKeAncMHMNf9FYNUE1/asK6lH0nUitQ963C2H9IaTW2omiFZUddP5VuwXZ8S9IcFb6vIUiU8Q+X1Wai443gOVziVRWiA8jSNiusWZ0/psfVc6k6Pf4q0BWnT+meDZJV53hOxkhhJx7pVHIzq4QuJlbePNJfGc+om+hmGxN0eEcFSpcZbR0MkQfHxtk5M0HY776Pb6otj4+zb+WMzU//oWbgsWGChK0c/YzitrlXevmcFiMZ9Xd5N1syXjHOnWKhZYfYFTk1dmUsWwTgyqZEGR4rBNqFxmTgLxcA5tsYzmt/CqGsxo2zDdy5u0E3pQcPFH01Pz/F0u+KzcIdluge88tOauSQO5mslWyvabDtZ/nUWW4HJDLFM9SE4YPUD2ves3H5kFceZruNnxTBxy70q0CLsEQzXYaQ4hEKPOsq3+StxwWyxRltoto1yz4QTw0hYBm87yt6D5TYYCumbQGJxsm6nS88nghLa9lSTo7qj2+Cfz1Fzj1HDc47871jPRkDFiVW5WmQB8SOwob+VHc/7m4o3/KXT3WldPG0zD/2lHz1vyptpP2HXsFLyqK6qw5xHYbxvWcS39V6NzqcqtKSZ9WPpoVVaW+JxLs+jmhy0s6YkI6YkTESDOqNtkx9TiZzRaId7/lXCJafM4n7RQUsLirjxsv5JA/3WW0VjgCxvSP/szP5bX11iWXQ78fRV5J7PgUnI3QU5TFf6ExajTMAAiJBJmxeZbG/bzYXrZWu3QuBlg3FzlLaBu33xe3qgdB/aEAEwQs3wNnuU9coJqKjWa6oZqh73srBbqEAMIWHlbMjxnV6vlxACFDuoqM6fzRCABvAtJgbFe9+ivXpq5EqQTuTJ26Uk1AVqE+1oQpcd4nFJhmMZIFDvJcPFLdi/ISU6kbDI1ih7oO7zGiRolLuSY9sG5OYKMiMByTGGS1cZ+SgJQSCNP2jTq/H4bxgNrIFmmTYmjzqrqLkvbhizPXvkWmzJGpx9yp+v6psBJ8zZ8hX8ZORv82EYQfg6pSaMSl8undlEpBh+YKRMIZC7bqlCY4AcOGUF/MiCdZv7ETQul1T/4v5TLOrIVv+QsY3pFVH9dU2MRhi5yigv9h81RnB3/HZttH/XX/JGlw/VPEcGHej01W1PPJNElUWS7mNVTlDREn/BnYKTon6jPGfF7PitA/RYKRp8I85JY39/TSYetWDgS5fZUL1BiA5G4cwqOIeHFDB6xseQXXkPRP5pCG0C+srfllOcUIrG7DnHN3VC7KvJ9cShOPufT+ep+vBZPE16qdu7QBbcL8KeixGVwV/z6htPTu8kuY7zoX/QweyFluQnlfU00GGdZJ1729ZAN6n8dAuohMGaPjI9ChLj+Ne99ovMcaKHkGL+KlT7454GD3H2r72TGpoCgv0fWN/QFSv6y5ie1W7Wqewh4/IHOBPvxkLva0yIeCHA6J7TDOb7PaeS7aMpRYIR3p8AkUPm9nnClEmtYbwUVSrhHIY8RrvB2pfXXFnGGHVVduMQ68WxdTtNsSy+nmywem8fLqp6kF4B2FzMMCAANNSgqxLUbRf1nuCUDJ8tL22TlFiCyex3qhjO0VSbKanW1wmbtpPohziE19dwJnYUNXAyF5DNgQg8f+dZwAEAwrm6U0h++QmcjICqg+aZEyXmFPyFuBREKdjoS0YUP8UjCpZbJ1EXXlM2ZQVwSNTf+uPTKZKGewvwGYv4p7VjNDBJzCcXmWd8QOBfq7yAg20Z4/DepeO0AUJiv6e7At5c9BV+cbISBvQbokKy/fMRcGbtssH6EsPRjgjcpEkeQ1ua3IUXXEmD2GaH2E8T1c3YJt19kZ2RyqSFH3X0icI1H7dfdFZ5E3vp2r0lF3tjh4Hk36dknL2FphHaIpJw6gdhqbgPMo7vB2TwiA3Wa07IsV+Ok2uPOq6t/GVCDxIISjPawfiGmjlkHbEKcZ2xZyhx1Y7vfLTXCx+JXmQhjef2hzy0K5guZkwdOvIC7Fv5Z/C0cqamxnEaNQwsv6fNN3MYIALAjAytHEAtQN5BeuBiFno957gBWqa0I5oFeCAJBbVTHSZPe1wxtEY+Tspj5WWsi+JG4VRc+mOHMIZrsFw1Ke7rqym0Zy02zDWQLl3DKIe4BTnn4bVVtgbccBmnoFVARxpdp60CaOvXHKw5fi5LiCBreUarTOe6tBbifTxoKhBsyGwdrrqmlhOzw+dJJT7RTDSo4kvI1z+aLWTUcxNm2o3/qUp0IiGd9H7N9d1CWInbGsKAucoxqYl4HyHUV5wvRLqaK0sHLb3IdTkeO/v82tfN6WGxJQ1coIOdcfMcqOljppRQ919WMRqNB2wEMcVzNgFYhphFXnO8BSAM3mHUgtA0uSEUrrWMHtniltuhM3ycYul088+McZTLFZmrwnt12SHKNsx7li/kIJ+EuO8e1L15QDrXxjYcnvqdnIpbPI3YmIqfCwglPyr/4T6HfuEPWuZAktCsd8PNd8i88UQex790RGQI2+nlWSoa07BK+I2sO6QhcqSXAXgtrsdVrTexfTzPY8+JMi8cDhQbHhrKmaNjHm9ZvLGzTCXauhfCPhealMU+kO0EAAK6QWryCphDNTs8hDX8xnQFoq6plfWm8Ji/EVcv6PwjmiqZoPd0k43+/Yji6rZUKakkvrhUDHBHUVmAzi7SzMTCKVlkDS0AIa+Dx7KX/cj5z7sdt3VH7dP65FxbsRC0wryslu+WwrlIbRieo/lWItBZ5XDQ3DN0yNpVrngahyeJTMrbJWfqWcTv2kvvDxBA/TRr01SFwJEo1qZanOZquHnz5//iNGTEoGD21dkTmda0IQMHDu/Tfe6IXgxPfMUA5lES0/umPHgcS8dEuFqHmO7vAfatrh0PJ5/AKqL5ICw44FvEIC4j4zZrSPxTmmYzfHUHnZpbjaLaDTFOoKvb1vu+DHBDvumIVsQ4+JyWTj4Xc1jv+WWg2Tq98GA8YG2W/lznhfgIScWHBmBuaXTtPEgEwmFEUxvN1oxQDIF06rJvI0NDqknYjAF+216Qyz3dqDl6AYbgJtTVu2MQMP51WYq1xcdwdFSIkbRVEhTP6uiG3PQm7ezPOR3M0Vf7UerwIHrfVCYUpGbvN2KJ8YUlJTy3T/ERPPT2ntkw92E0z5XUpgDpk1XSpFMG/Y+bzHPM7CiCTnLemzMSP8Yzn7tlTvrKj/86ZRxmAXLQu9xEU8tUhL2ldH2DcknynB9yyzoy7nbRH4e3l0KB34zUKxGhPNUlXOp3zLfTgURKloTgK8G0WpFswwVTRencwAG+wV0cMcTEYRm4Yg0y/C8EsIToIdqFrqA+Bd/U7P7/IGGNf9j/Xg6WZMPcigwxIp1odyl1Q/+aNlOn+wNx6JIynpRkjKduoXBT/sIdVPS12McWkFdxnnDx4J5vdkbu4EldgCtaT1FfVhVKc1j0CTdLpad5wsyfaqw8afrjNy52Z/n0uJYDzSECIQco60peClRNdgXpOJrn6jDNzojiTr1xw0e1F+onlCN53qAtsHeNP/S3NBHoxI8IWdzaqATtI48XR62u+7QG0QvzIHRZZctqB1GZebsBxN5cFJrL6GXrnd+g4V+LcT/NAbdbNvB19KQA70wDXTonPOx910hZt63U7iqL8CXE5hLM6ombX52o/mMUhXl+fjiUwY0+rCkaQPyGlFwmMLjK27UpaRBDAGNxLqi65ETmd3Qnq7FvKGWAGvmlcPtaLp4hZMQqYrjvOodEWhGcwXtEfhOVCvfYh01oJJ6GDFq+F06yCTh7KkeYOM6nLUIiYAzM9LJXd/+5VEI2uDn+hVwzQnW8urq5ix7T503sulpMSnoH1DpKqrmlqpM3/ZvQzXaaMSrCYdNPm/R+QyrgcW2zGjTBELcjLA0K5NtANbMGcCcsp29+sUO3PqJ2MyGw8wUNocF8UUbb9KWx9DO6f0hKwt+9I7KbB+tqvCIsFNrnWrgK+a+vWalK87rYFqn4ABa5/CeJmdVjkx+cPyvn2JNAfcnJIPSsdhoSI9Sw1kIy8Jbq3REkJp0BuorZM3Pr1zu5L8Zf78q1jBB/XMuRWGeoeCG7NGV56TMxBnIALnHGBW1U9PsVe2RZExNL7AutaW3imir02Kk09mI0OT/5WPtTOBjXSfhCCqKK3oFdAIrvTtwp9t7fNryMG68HNN8ctGaVQ9lOP94vYfDZSv+NOecba/IilWA1Jo3TPc8F21yDrvwToJMSP5xPCNFjKgTDlDne2DP7Pb5Akn3iDULAIHmT9MH3vRi/8zosOhLvt5Dn1ZpqtizMazebOg7zIKXMGIkZNeKcvrFJqC8+eGDFn9zP6njpED4CjJ0KhWQEvMogfm2ls+67Fcpgjxx164jATIXY+0QzbsPXJT4jaASmX99XCoy9H7wul5LEgBXLdSuexk6w+XTL1Mp2vjs/oRIJ/kX4otJA0CaGi7RM0lad5uCmcD3ruRVO5C+k3Dvf0MtM2nuesDLIyjwibATqB5qTjqbcmv5llNqXaYezctiAQoBIV7X7x9k8/6uvROWRPuENGkln+WrVxx6k0pbRu72I+mB3Z9/nQ7WOrC6kwquNGiZGstjfbTSoNoiCy/sgIvC4RGjSV7HpfSmqIucN99UGASd6SJp6jag04apJNSJBX7IW2u30C6nfhtjvWOwdsqtdWwhVdgHalUgtv04ey3PWf9r9lh3akj3J5rg/c/BNrOwty6xJi1BUghyRzarXOw8LjHGHapsv7UIrT1LGDp+HnG/B32RYHN8LcUUyhaSBxbfdFeKws5u/kb2/AXbLNQHgcFpXz0RkgEJPDPKtz2zAQPvaZ2oEyJxnF8ll65ASmP3RQxtDe9L8669cSE2kyKbkrPoPbHsHa8Xof/+zD1jL65bSm+D9X8EBE5YhKYcouJNqijr8u81uty/J6MH4VVGtPSrxEhG9cvOyhq+7/X2AABmrovENEqXmbwThH4UjDv43aiKdqIM6omteCA77t0UArhoHET89a2d3tSL0vxeEwY+ZdIDQi5elRtvFQEJ3Z/H/qRgqsLww8fjH+AvASR2+6bsZD/yj0yf4wnLwIiB6kIez3V2KRZ69EtRKXOSAJjTOmwksJc952/nvqJOiIGVY/Sljf0xKH8Tg8JR5y61ph+XHOYwT0WlHI7nYR+0v4+IGuAFlKYNo52oxa6NovMIbIANDGLW3wrGKdxhhZ07rK6lBosaoui27FnxdC5wS7wZmNGpfQLyerw6Ty2/lH6EMbduPZyzDRi/HBy7SrTg2og3CPUWk/nKcpL21+pzI6PjXem9SrdifC/xgo36u2Cdg3b5HO2WZ8PtcLOr61GP/2HYyJPwcoTNBPC1MQhWpJVysok3NS76BK9fYWn3/M+s09/x+qklx+Or7eieGQuSdp9qSdqZGbdfRrSj7wRmVNHyVsq5eJPDHG0JuuF35HnWeQmzX/Hb/Hwus6W307+FZ+EWYT3gLp1C/+aff6p4Ilbd2bvZTtU6Z+lsjcmACBAUng6xVu44RwFECxGS52BOZpzHrgF9SwYDdjHItlGOimL/Ing3uQibcxyZjZV9viQxJJYSbYO3RYsLPzyZXlVLHijD0jkdHMWQlIzGlTULRaOGRWo8HtZu1PH4Frnx7ja3woKcVNw1ZOyAnqOFRTdBFQ+5D4s2ZIMvLLxihe6TYONi6TEqsvrv9tQrGCLQ3XjU6I2PRsUWPoPbqNfO7iVtwaSbv7eYETeNo7aoN7/DGSGD6fV+1fEaBqUmaBQ8ZIItCMueI2pYrGoGoYidad5x+0X7GxtM6YZhlnC2cBE5PPpndTJdlyAZAgAyUtSFnWKWFoc4I1xsEoD8Xl/9H2ga7OR6VQKCkdqqdyVKmAoOtJNkfd5MtAV3T99zbh4b4TgPZqfAy3lFIQ3SyKMXbGGZYyWP3tzwuAH6IVrMx+eCtapn2P8d1UN5IEl13HYClkBsskWW1ZIIxbxchrzfmgxzCcfSZuG5YpHWU9WhOKMzu9RUMn6sT3zkLvGQxY3VhCGfn2E1zd6x6FPWqQv5nm0NztfMKbnSLiMDh3lIQolTDijwu8R3doSak97bHNnkkjRnQdJeUQslgvDnV++CSeMSYarFYv2d/VMmC0f16q/sorlZGh44J6VfnMbXwkji+knzzJbo7lb7E0lYjgUjA/9K2rIndS7IOqmVyqEh6pc6miGonoFqzLBJeWYyhiOzRGG78Rp0PsWU9FutTuwWvAR5jldxWP83fNRMjo+4X01SL3lkGkiTuhhZ3rPW6NrGBCaixufkj8jtP43am9v3g310wgFBTsIuWfqxqzzZsklhwb7dYQPA9SUN+zOjP588OSSFO4geUAQZAs31TsrqknFRDzY6dcrNY4h4Q/J68uJmS9SMBfwwVrqNPvmz7jKTXnrJj3hQIhjDBqXH+v5G5UjsmGFTbRk08KAAnfGibwFoj4/1rveM+BBVoHci4fEinJgBjKPQKzC3sK1Xic7ft4+zOQNOSotZlVfhngKUBDuFObxYXDlbmSVnIN4bvMzDTLR3Fn0pmCqQgDIzZYcyvQ8bw4Pa3b2c3f9jsS4FoOlb+dMlYeLE99KkGSFgkymbgHy+tI4BWYaHkpttTdv8MzApS/F/H+ZK0c4+3JeyFY91Ug2FRSDyj5hIozlbAvAxN1Xs6wg29k2FG3G9/KSmCFrKHVPgys1AYyx/RuZ5Odm+V6NWjCDhoJySGpg9+nWNrIjBflZfHV2rW6eLkjflcO+/UAqDEG+ZNwn0Sht4bnKjYHwZHjq2wbgCnGKazPDgktuOwQBUO2CYkiaaMGvA64b2BU/2ItX8+zJ4987kF+lkvH8atKmZPOxVMI2i2Lue8iPoS4FH5KeDiAF61E02l/xLQbCF4OWdUKvvdeptxqUXyo+U480mMGCi/Rfd6KssxE7/IOkg858NrLb6rz67cRlJoYMaa2KdIhtWMa9yqg3uCtlGkbFx0LUBb9Z5YNBtg30mu5xTHpZtgKB78btbrHNJTYfSp8dNA/Q4pyBn2j6EB97KmusH/NSSISI5kAHG6QCjOZdrz155HNOvHJdPb2+cnSEErnGSVjhyrl5Y9rVK61pe7n5hMpNjO2hRwhAuxDm1h/6Mqf9KAZr5IoJ/j3e9eBKAs6I98aVfLRsl19oPLsag1IUdsl4kPdhwKlu/zy6rZhP68WZjhVKFyJcNkKzxLyM5b4Q/1j5gLzClTIW0NQbxb1pWo9mBK7QONRqxdHEjoAAH/vJYMnUw6fnUEheScWOd/jMKt1pnn3mtWbzfmn4jrHYvQTvNzyPLflfut2L/blGua6RGl1pk9QWUf/LnltWHyJQlWlLCXf4J7GtA1J6LYsEG3uXOIqXKWoBVPlaVSR+uvfbARbNGU7GObnrSovp7iVVDiWAoI94iC1HoL42rNAfqVMC6jsWuJJS08GQ2fIuLv5SjuBOi3bH/AsNinmJzbKoR3kkc0hTGtFg0BwzMmrgBR9GQfXGd4PiY3awEP+25yPPgSX6OcrpHfMPdZyLDOQGMpNOaaqRvNMQIA8mm8B1Y1CbDlwwdaV9PioMJEZiCnavpqkCxlfLQX8o2N+NehUhzhRUKoo10xuay6QpIdQm+8SE34fZfIfsv2zYlAZBIfoLQDe7k/yGsuMF4nRLromWkGoliWuvxHzfEFc58tgW5cuwulZgLn9L6qh/HUw82LriJxf8vY+aUdyPqPfZHMA2rl50twtqtnJEfYtbRZ0sSI5oFEMHhbKxemPNPI7cHeWGD2pI9QBv1hr9fEPOMxi39Y48swQW+imurSztQO1UyTuajIyUZL5uKSFlnQfFrI+Q/qeUzg960Od4dWb6SkPzj+KQZS72UE5Bi8kyRhjpM79DnPnc8tSQwCFAqtNVGN+RRqJuM8DZRZxLWIh2F9b3pnn1mvY7nbI/aa2QvBX4b2LGoFHZb+PaE1lYQRZtREUw37EgoTgTB9vPcmbg74f/gmMSo26jFHN1yRvvOmw2IEMAP7qhd5zdLtgZ3bEuEPEUvF6YMBofmhIfIkEtr8Ocbph6wVnz1wV39IXnqY+xjhCGwwyTkrjhwvHuNxbZ5Eb/ZdAucPadI+BfBc/hfUgn2cxzJ4XkRWen3eixpogfMmcGbHOzg+/Vq2af9X8qer4CDl2xw3aOuj6f3q09W0s8iHcY6H1+y0dxkfETWijXGh0XfCyz4Gf4jFD0Jw/haIpxNwMkXnQG2aMYL19eOC3jwOkCqQS/hlBikx+/6zsYm2RE3RP34r0dqJgEii29qbUFFw8hL3hid0nJhchgU0BgPBNo5E7bAcfSxkEW3RlfOi7R69Y5znwWZxIWWAN0F6s+qRINzsKHmFyDNdYm55QHbZeKHyK+SZdK3D5gTscz6Oc5Fs+0CWq7Q4CtBAKac7kDbpBtlY5NiuB6CCfua1YClEJtVR2+iayocg4O6shDUNjLwqHUabu5fny8/5TzoJR9b05YTgs0QagIe0sXD3Zi7NDmEIcyEHMt5/AXMEfS1IVUg77oDyhKixewnTNAIXFSDpus2Oc9/y27ode8D6TX6z+CPHLTnnqUAnghrMiEP9NU5aWrGBRUvqShsbG21jpIjnz2phL6G4QBT0r6LKOedx7AG4nE5P4tKazJb8DTP+vRHO/iOfteYh6Se2aRdTCttzcYSITlKy3CBIadOqdzXhhYIYlhYeiCVbMvlx22ag1DKO/8TSSvL4BJI4+d71A1ksvRjvg9i5pEyJjKLTOok9QmcX6Ro8df6KtzverubztMRNvn9Gx96DtqPEmdjokEPvIyN2Jfi7r/akfBZbTVEvwLvPxIvGzWKXIzs+vTHQ8sbBhqyRcWRzbl88CvL/8dWPRembEQacHCEhM/aPSHsOOun2EMCmT21WsxhQYDIcSSa7/5fXKUiyRH5THN6FqQBTVOvp7SEggMDMS3KxQxCUCXCs/v7y6nk8YxOXwUv9vsKWwIfCS0hGrsTrB0cL64MLD7c6rC6HTIg9S7RfeSFfV2d4Ne0qpMNiNSkZSO+g/02Cvz9lCI+J2X3bkRBmL8OMKOZJOYmkT4RLr+iVhQ2IrFXwcvu0QiCMsRzRxn1PIs2TopxwNbEHnTUE5/7IGY6bm2Vp33z1CetM4hQ7srSMEnNGy5h8PUaEJS6QBEjS7eaMYLsE7lQRzBjEuhjW2kocVTWvPTPAD1JvOjPip24AYZyjUyg3fGFS6hDRhG6gdmwtB1qpD6DwBJRhOe4Q+1lNKa6Iyh1FKszlutZjQfLEK6M6bB8ua3IfhifQz1XU0+aH4rzqPOj1M0+WgkbW5X2IROKfyfcvWmg5Qe11Lvxzw+dRt/5lXf4ZheuEx7f0dvKUoZ2Xt1x3ZqPUinK9ZQ9/jKV0OkhtehzL1PtKuS1OSHSQVrjGox07faap3IAX03aqKb0nyHVc23iK0KT/KNGJFwxwHRlhom6IX+vaBL/eQXXCvRsY85uu5XeDG/PyrZDhKRDsciWhnE2YqyglCrMv6I6h7D7POQ2GBVQitRZXxFTzZyaLs9DPlGjHY4DBN8gJgVJGmC8sqAzLSSzNDU2PaYrOUtDSxmXUs7VXoz9fBPeI9Ix8+g0G6/PY6LU49yoamyMVo+KSG8d3aAs9cDhqePXHCNZ/rK7GPG+kmdvI0PI8RyXY5w8Sb3+9LJghzsCynvPYQTo1Hmtj4RS96w3FEmP/KV65z0A+KzJO85V3mx8vB/kjX8Ez/QRGz8Q9IzP1Na/meVsYKFXkuZsMrQZ3R9qsxSqvSrQgqPH7Gt8/8cHCn0ofM81kPNj3/wBjzAVAz27z21eHxJr1dOAJUAwvW8Qki5qahLjhb8QUHrSQ4ellKrnOVqggfV3N0VFVfAPHwLqYtUIvXX188SQ09QQQ8tCD40SkoBAmYTpq6b9e4nKk/nsTTlvIrIerLuVxLBpq/thlZsv5vdmXVdYF0/MtWTX8gyyboTlJAuN6UGC1XvmWj7VHTbom1oueTUtiwrImheK5Alkp6N2qaZRPJ1uPluhJkDx45RFgb7G66hPgTAUYr/RMWiarxwGfP3r0gBTNSR8MhKuCztp0cTY7yVhEI65fIRPn4C3Nn8N1eN2O2JxR0lpPl4zw/0JbqC18EAMz52Li8T8gpe7/yp+yI7OO6eXXepb6Qhz3nZJFbHCe7c1CZAXBfDzJyVTedhUlm/68rK7j/8yjy4BTGf4UrjdKtARniU10kPXhTUFnJH1os6Fw/RICvPCWADqyKi7GJo3ayenOonNcS9M8tjhl8iy9orNw64W+QN3gCxnEFKcbAKAoKb2RyW5sKlctfeNzEXvzOXWngjBYBo9Z/gHSa1v9UONx7d4lcOHff13D3+StLPLRWlvbqUFeYwktP8A1K0P+rfVSilrB8akNlsxSVuq1NEsfFHBuTSI796XaHnU+9rkzSdJO9sx2Lm6RzqMj+0Qbm1t9xQ6kFRF9Mo7cdibWtjlQhbu1UtzFxePiwHuugyCz/RXWRN6OdOFHREggdXQpzvZc0EEdyYAHre/uPH2P/qc/l5eWD6++fX/2eo2L9shCi9BmM8dQrzBW6XK+7VFGn+XNKSs809MZ4oKmRu6GDjW/84/7PTNlHUdhE3U/LRu41o6KnU+B29GMY6y/YsHP4CYu9J95I15ZybCm5Bejns9ayPZgkrsHx1Wdhq9YruAgx4UnDGnYA0WGr47SKyxRi6L8pklKLo0k81zlOY6F9QubBTUtb8t3iJ8f28MM37x0sSQTaYO8lvmBHPlzH/JZN3/bjRy7bXuKouKkajFFV5LQ7UCdhDyCwzsXQguQNQzFnWFhQC9QyCTPsNF0St3pMneif490N0+3UdrA7bZXpyDIIqFLbL3038L1m8vcwYRxQKAVVlbI1ulenAby+Rtk6zmLcgkOtgUYbJ7NK9frtkVQOPvYyMBVMjwoOsoBBExvKLmpscYoLhERGetp98VKEGN2Jxtka+1LvbLL0wr0Aa5zhBBHrZUh7qwyGEv30pGd10LQ97Dt9wVVSpTzJ46LoqwjfgAsYz3c6Z3V7S3hcGl1OUbQhCyw/dZDrymm0/2f85eSN7Ac5vcBVhnreWmqg80jnheiDu5VehNw9ZRW7Um1M/TlUbhL+sBoVEzqoWCqJStlcsGBz1yY3RqsD8w8/Q2IKoJc3p/PToF6hdtAwaeF3HpA5cmSmXmzF/hejsJicmWLBadLx0rNVWl9jhDWCUVFrgAz9tzvz6YpS+BRXoaBga1oqLHXEDx7KybPYDaQipgzMer0GRnvgoigw9p4xDDTRRlTxk7tsSLQNYn+dt/KQaIYJg8ivcCyDzdu9uJYhfVQAnmLnLVP20v7Kg28eFgBNndgiZrjSIGzEZEFM7I9bcP3WYDwrs4CucKCRMpJgIwx/dufHMbuLywkwiyQlKMKoyoc9j/bcFbqepfXYtSB0F5Sn3Zk9PPDMfl5kQA3wc1qzyW3cuGPpAGBNgcKCH8Mvc6gJUTpM6zeM15jfq6fKcE+J+qhDYrq+rsGMPjbUMRZBdhgZ0bCRwnkWL9sgXxfyE12IX4HF4M0GSwvX2AAbEC3B0aFqsfHe+4Q2iSy/I5A91jrJcpoCReajdj2CsY0qs9JtXl5zji59FLqW3oWdS/0bE5Hv5gY9AI3U/bUwy+HLIMj3OXSWH72bl/LvtaxSViFb7KVRiPuadpovq3k7YXI3qXyQZ//WRy3aVh+temCtrOgBYeEVq8FhVEUpOWQi49Kn0vzVIWi/XwvO8wldCXHOHfr74N18xPedkq+RV3LClsRyzWvw4jyhmX9EUgf1v7EA+t3yJfqghWCaIWfwgKNGA3F5X+LtBTiPTsh/al/CvVTwygHNxaxCamZst3Blo0qhBjoP+IbHxr7A9fdDYgUZfmd5OPFlrzIL39x0xUHHLRID95jS3B5j2d9XizblmqWqIvdtq3+0qqNcLOUrVCHpi1IFFgny8g+DdB5GxoChjgvY9Ghm/mTloHSqKLYo9oEHJA+aNYzoq3quAz1xCnyWi3buHDyNIfypfkqKgl9NO5GfYSCrd19ToB8XCMXlCgMreN9aXZlkxmy8CiqQ1Yis0wcbeDX+f5yyOrrG0G1mGnDvBwxdTO0Yh8X7BAJltNU/mmSLiJRv4fNwrObF6enwgW+/IX8/Qjj3vzltnmj3CDwabEIn9WNnZZJmGY0UOTrDO7A013NPGRMwIqJbWTkW8nUO0fl+ZTOPK4PNQbkJ0FPsm+hW6qbvcxkEmhAKNLXi8HcTuT81xMiXCgePE9HtM32YdJbZZ4uvX+EtcjWJ0oegzcV0UPcZUUN5vROcbJlJnIagi/p381x3N932mVgLu7h1/1FEw0FvAZ+N7YmSjF4+5Aku+v1lmCem1H7bdkwXKRXSlYhf3R7gZQ4p+4dU4/9LPY4cupXWMQCLxEQ7XqUBBETzhC1vqSxWbvXz0iItRgoAvixJOqSU4QDTEG75K/aUno7uPPPSkz6HISy8vMvLVY5yEx4VWqXcB25a+b7LVY+gFsksPLYzQFqI6qEAseI+plD5A4hU0TItZK7xi1a03ND0ucKianDQQYAGb2ihfFQKeeWd5jm3a05T9umbxq6BKsBbOIGPwo6fDF6F7C4nzeaIxVE0laduJZk87N7rC1RTFvgf72Cir9Lco2J3SZxnPURBV51vjU/vrI4fA+bFjoKZA6I/hYgWRr1C16rE2hLnDF5Wot1ah/zHiO1f+5sb5m718rMgT7GcW5oFXdxf4EmKEiWs6/EY997TUS7OpWC+AAAgkAbtkxl0+PA9GqbNFekhUG1xQPwwPnXEac+avFJ1jpxI5PdQ45qkUN2au2KFUACyTUgwkAs/n67sxGMYQWFGYt7xL32jwRFrpODAaxLyfZElZNAdGdbHpbQtZLuMoXylX+76fdtD4K7CSFNcK8Ft4nFa/Ufl7k9UCePsqvFL8sasulaFXxHMPLPOQrRKmjPxFtlns3MqeyuadXi8nt25JZxEYnsvBEs7PLGnXvK7hkSEuVMFePbS6mRVg1An+iaQHAJuth9LMxcsQ+JQHogf7z8JiFCiFRd/FKdG6iGfN/bJVz+1e32qoLleq2e9HI1Vr6gjCcfWtapC30jFCYRoYOIMl24XFnL+IrkYZ7k0w5xczd+QZnvvP0jNskrMf/wwGO9dqmuENDrON45ix4CeDgMIByM3p+7vJ1MCbTesDJjFgETYJp+vffNT7CwXaGyt6KdvOy1IEoimevIl/xRf3SSa241pdurWbePcS8IG/ToeP0pJwiWwOk+TVhbe/TmuDZ243CJ61rcZT/VL3VhPgRuOXnB2e7VTnvFX9J4sfFKmjZG0DluO+n2Y3x4yVg3pGQtIgj1RFc9ilJsEiPcpb5wk4kghxjKBcs8AJQ4Ke8fvsGAIrQJyONmNbE5sbdxqNlM7b8dCI+TOTd8UUhtgWDUyfVHoLUfpVg/ImXHOYcEG5yDYmUevKOpfVHQaTnRD3NTtG6baST/DWUkVVrICwLUVcHc0IUg8V6kWtxCa75tgPyLmwAIyjhqeeBXhpFd0Gwa4sL6EhhYfFYCAWv32XZxwME49EMHP3DUP4Tc7IUJvnI5sD4gl+4cpafikNjDIMloS258SvjxrVHkWnSulZgjAJkF4PL+M3HB2iV+5x/oMBc2pe9/69HdBtwmkD89pBdn/Tq6Qp+qnS8ZRFAbVl13bhrgprDcMr0VEqvK80EIgvfCr5EthRXsWx0I0g2PrLSQhMFL2mxZF+qDJSwjHaIizgUvIPoMhPTNSFQO028jkSGARYFzkJMcxUEViOo5ShdJJb6YGk6UFiSu7ezWjS0JBS86rAxEvZGWm4mHCUvMzlEQDj2rYnm1judhI592vUr9mTtkwocdAVynAU2UvaRMNoA/OAP0JWt9hDhxiHW7kU314rFSdsUUwiDUzdEWDXTmoAP1p2dJ4TYbbIi1vkJTXmbroTsO7UW/v1cfmJphDskPQ1XpHqOHpPuVxVQ1ntJdFUITf/FYe8MwjX99EdESSE4+YUDgFjgfX2vAHU0iRUAtTV709tzN1JjrhP3OU1JvLvQU8tktedlzpqXU4zcRTSf20u4GiUH9gfg467WeQAgnA1ZS7lIchqe+JYodR5slHLZZ91JW0XZrRyQLiwPhpw9pVOOi9WBzrnwWnARSrW1xo67oN7V160x2/hwyGnruE3hEL500Vk9Rl61E09Msu+UQPmG61GWU0bDaaLVgs0MZpm4YPSBT1ndE0sL4+qyAH2x2mTdGcxiSC2quXTRyn7N3v9f3F2sHjwVVtN9yosDbcXhbgvzCRQKUBzaHjSFn0Bk6paCwNeEd9f5Klv8cYbL2lmxmEI3bZug8DpaUyslX7dqbcpxS/vyhI668ULY8iraLDSmnQg7JgIiH4l4smbLVZMZW/k28DO3eNwRK2lh2Kwa6irhxkYfh4S2F3u+7/Krj6WqEpK19KPpy+wHiTu1CUQjhcgRlF1YkxTpkT8IoeVJ9p8ln+XWonRLTOyXLcAAJrhWbreRcCftn3pd7rNpmNwsWuNJuXxQIQy/TN0WB7VZdWQVa7rBGKhwgJvto+5gp7KBRXFyUxBZPaVGFhzkYhiJqbpH17aqoGOugRP59jbT25ZrNbpp8gSN1g2FvV3FThB02tf/FqncntnsgYSG0U5Lxi8ORPS6/QKkmVVRHTH2OXybWavQDNphAs6Fnp9eQbaDPI6YTUgkwg1PCctKA/Vex+EUVXBPbzE/AtvZA5jI9OOJY+hjSg9fLPJUbQSeyGHFyWmyS4V5ct2mmuCisoBitp4uo9ExqPC7ZBEbnoLnUZRFRnbjc4l0RCeF7By16xMy8/8WwfS2EmA4QXu7z/lcrjff5reGu27bisrmdnUk1JLnzbWG8YpeJ/R1xz2BRggABvkEIAGIbujwtlqT8wuSmo1OMltcF1366MYnHmkM3hBUZfb1UhQAhm3oPw66lzT9g5pDgU08BlKgwbIjfK+b51mu6yrd1DTg/XNYsCXRIX9HMlKuaf90sCu5FqtTL92/vGXDc/x2J0gIr2jrstNUC1hKNcSrhB6NxZhnl3CVaMlwKj1+tauHRbKWTWZWiX0lz8qJ+ZHByZKFMx/kD89ht+sFD/k/q18qvkaBCXksSQ2gZXGNc9MN2yOnTDdr4XgSiKY7DwC1el/X4c/+s9XEwQFCUztyXeKKf+FaUceNJJqn+tpstiLl0dakdWQA+cHTzQlXin6v+N9JjJHfPJS3uo05XhIBTzTL6Vcb0Hm7hgf7vgERYYYqlPltwFoRWajP/G4+NCG7/Y05yEz5DskzRuF7Pz7oRv2k9XNB1e7xT2gCO42rLLJdUwxHwUWk9CA5KKvgg3Q3GuZaMMIQLKiR5okI5l4kgsJPdO6pnKTDym/czHD1PHj01W/N34Ye5mPwev6EG+2xgddMpwNw4X8MMsIHp2qcxWUthUlt3HNxfKgy6XqsGhVlETq5bfx/BKHzoNnxV7bQ/GXPtrlaLhjLbm24MLQ/GEI01wkwiZsj6HnIRVQjzlduh8jG64N1Sba/e2DgfQifVyGqwgJWiTezVnFh5pgbbE5SJz9GSybOXxuE7V5Dq7HpvtZSy9nyNZgjaNIawD0KHonLJCfp6H3E0B3Iu++b7RpOUstTU8l66TBTWe0PKJwUBh6CkmVnD75qBkUZwuisxsk+9kePNUstTreep6/xoc3eY3DR/pO988UCiAd9tZ2ShBoMRbQojrIhnxlASri0KGDtgH3wG+nqTgnhypDEjU3jEAZikkns+UzhT+C6iIMr03g0knIcYxNpkBLRtO9rWbRWqV5b4RJNIyxF7mqDP5Ls6DVjyPab85+i2k5gclTH3qgQbX2QDccdvfhm+y0YO4z6gkPN74hFT/zjQrShQfq/R6om7/BOQwtOZZhWPxSdRU9zjUQv1GXc+pp3W4Mfrn/GtcoYJFuVYKF23BntTlu8WdimpgCRAAAAHiCV1htSKP/l8EQvEMay3U6S746gSI1C9FBAs/m2Nbe+wNiy5PhB1zqv5t6Vf9q4mxKk6VY7k91SlEaVn+Ol913beuuSoQtSBXJ+fSprgS/kruEPv/0+yuN39SeJDz7W1xRP7h2zkQoLqvyZtQ8NLQRpNsbaxgpLWysQFPbpXGQxMe9+ADqjznPGerZFgDKYBrY/tXaGDmMEzJgsd/CgEnJgTxZg/LeLnUdJIyqyh6SFDPXA+QEsVdXR+DTaRbkNDSIBa/a1cBgKbhO9RCnzHJHXeucHXO/LgKF2AQi+UIpzdw1qxbS95ylu5mHLHhWdyPkzQBdveuabcwr70j/vwsfIyZRwfov+aUhkZ0QU3dqF+nC0ZIfjtQ/1mVI8wpvbe44tPoFZNjuDJdg9swYyg7/L+yEg+cC71taBlbL3K0XYpeEAVT8xl6KVVrPJzadXgAx8K6iGDA9dGnvdOgfmooyihYcyN9JW1PbKPgEL37vCZAfn67RBPDRviWE2xYwGfKp4/RAPFBKtkdMQuSDw1OejUzzsKiyF3egnjEfJrSCvHDaAd/EOhcLuKk6Cr7F3P65qt3P5Y8XKHHfxZHpJjw0wUdXpejNm3RzB9nqoza1bP47vvOArPRhLltPVyIGy1S/y+RzjKJQWchKRplbE7C3yBBInf5S3iXACyk1I0rnvX1sr3M3RJzvdodIiIDb9coTo/NL2HXDRL+KLGIUaiNzZ9PxOxbmW06OQ39EE/elv69ZPLOFhZ0intGo25FSCn1owIdTQf+AAKu6cZhkf7zvtTASwClLLEITW+KlDHZZjokX6OYg0FRdIYKhwFdFIUohse+F78d9FWp4AGM2FaqXJgkBKKdrvYHC8/365RQ1HhGq/jyNxHJ0HoSjVIr54iVZ2FQWT6pJRnk2fU8fAhYzX0TIDihMnDfW1dX7msH6Iz4MjgtW3bftaUAnT2Yo7Z5WYTw8pQc6DCMz0XJNP+6df7SrgZffzJS6fmMcsJmdSwEW0OfOc0TVsb8ug6BHjW3+N32WGd/IjQ5B4jNEGN0bRhBd/aoxZs69J/YYHaWfcBzXRXqyH8VgbipN4kJXpzm6xWp9u61oZLCgEn0DCjyCW8ESvHri24wkOaiErhCrXbRYzCnAKP46vj8sk6zWV2Tyq6vnwbADoHVSGWn7V/I2U3akbzjQmT6uZe4BB5+oza/9YCk4Xmpm0GRmdMT43+esPjeLqZwJERG8DXgPWQC6Q9CASbCZsAAiYzQsq0jI17EgmYvoepBVtsaBbUfKfCI4hiq12dHM6pVTNlNEk3sQywsfhBDWw9OEn4K4tkxfYKn0NwRQk04uclOdR7w1kDAKP8I+pWt+jl0mKmNCLKMGYqioox7Eul41uDdEs9iNtFrUZt9aic8uX6Cxf37Eendg/QMuPyp71J2rfaOAtphgMdMJitDL646cQvu5fyJGP9SJR7u504/OD9cG5/HoUDbFcB44T2w4EIXz/lDryK85kQ8CeKIZRFbQJv23iXlX1D6NhVxvr8Uyb+af4uQ2p4MUoKF01aZui/yrM42QJ1AghySZbbbOCt8JoGtfIzCvfqPKyx8btljqet+Lh5cmjWhSn/9Wn+EN7OPPD6jCUsm4CXJ/hSQwWRz+lxsxKYFNboLA5nIJe50cUYu2yE/YqgFCa4QOuXLAox0nKPL5nX0idh51YlUU+xbUTuLxh5w8s0+uGV3YET66uy7KBCs51MCPo1/PKneJST2K+nva+Jlizvm+wFgRcMaa+8JMkl8DQAJrUxfO0hJuyUaGkx0AkbeUX/VegI4Av+aXdH3VV/h1sMFRENdfrRP7KCYyt218Ea7o/mQ5xY8JQg+JM0KhSgPEEBofwqmojSjm3dsv4NVl9Evdvh4jpEyeDmVNuJ5KvyzRSAoGiOGWjW2lby6L7PPRTM+gPPqz1aqiz+EoHyHX625/JChsheaLbANI1EyGghgwf9PS6gU819XEPzJWyyYnI1NgepZhwhOY8IIkNJ01qxNMaK2qsR8Z3aDWx8AAYb8fx/VT1HAscYCFg5e1FN0AJyBf2s9azzCvpssy1lFKogIDOwb0bQCYyqF3tYCyAMA9hAD+NwPON1OY74dtEfe9jyGAAhOB2UMzI+ZxoADK5zUD5+AdNT+SN2kkWZLXMNvDOz85InqDOpLuyL8shzPS+i9wA2PXFeruwTPFxhpsmyC/m/4FDHkX8l02wxp0ACmJORIp19C+BHeIQyHTGi7diZf+mRUY2K9Hui9VMpLp3fsggWJY+R/RiFk5Deu42cnd2eG0+qM9AK7CECD4gLimIgQfZy2sQt49vgW+1s7rsahonAhudaPmzWwYPDfN1tz3/Rh4CC5xp8ZTLdHA0HxVQLz1qm/zmi91PzDfEImFxRV6BT5d0YrMpekkOPd5toDoWZ4rp8JTH6Xd+pEEB2h7cTFDMA7dfzLeZaz5yCdDeYKl0YY5SSqkWtxqkRroQwXkYUUqjz3uGqUB8ll8MJmnRIGOc7+HfkSxu3dQVn9bzMGJYBRJnezs4iz7EBFrsMzy3cTz6eD3KETG4zuEs2tlqMNrKrYbBs5Ns6qOMsqEjQ36r4AIb6iclgWUxiTbW3HhMeb8Ckly/TlVRKio64SnaJagAgYBGQCaDEMRn8OfRpMAs9oAWbghsJsB6pSBMnA0QREaRXygA3t+I7r7WFWZIAwzABGQAygAH+BTjOdxB3BAJEwPYnwBPXAEOCMm8RkJmJB/71AKCARRoBCOABrwgnQBW8GheQEL7F3a8CggABVT4/DO18BpbcGDUwYrACIgAAAFrUKjClP+uQP75DeAABIqhgm/KQAbwAVq0O5AOMJPyYqqgAKrQvIAPO78QBbIAGsgBIgAAC+MyUVkIAAAAAAMfEkpw9a/fCAwesBGYM4QgYcVNgASRzZnKsAIiAAAAAAFmAADKOAI0AW0C7KqpJyjMe4Bi3YIAAKMwHbAAJXwFwS7L1DKJ4DipQE+AAAAKuayLyFmcRrjAAA=","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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"];
// Orthographic product views retain the supplied fabric detail and match the 1122 x 1402 print coordinates.
const refs=[];
function bareSide(x,y){
 if(y<279||y>492)return false;
 const edge=y<313?418+.37*(y-279):y<377?431-.31*(y-313):411-.22*(y-377);
 return x<edge;
}
function catalogue(tint,side,cord,width){
 const index=['front','back','left','right'].indexOf(side),img=refs[index];
 if(!img)return draw(make(),tint,angles[side],cord,width);
 const out=make();out.width=1122;out.height=1402;
 const c=out.getContext('2d',{willReadFrequently:true});
 c.drawImage(img,0,0,1122,1402);
 if(!cord&&!index&&refs[5])c.drawImage(refs[5],450,282,220,258,450,282,220,258);
 const data=c.getImageData(0,0,1122,1402),p=data.data;
 const rgb=tint.slice(1).match(/../g).map(x=>parseInt(x,16)),natural=tint==='#551c2c';
 const strength=.94-.51*max(0,min(1,(max(...rgb)-84)/132));
 for(let y=0;y<1402;y++)for(let x=0,j=y*4488;x<1122;x++,j+=4){
  const red=p[j],green=p[j+1],chroma=red-green;
  if(green>=148||(green>55&&chroma<5)||(!cord&&index>=2&&bareSide(index===2?x:1121-x,y))){p[j+3]=0;continue}
  if(green>70){p[j+3]=max(0,min(255,(148-green)*3.27));p[j]=75;p[j+1]=22;p[j+2]=34}
  if(natural)continue;
  const tone=(p[j]/74-1)*strength;
  for(let k=0;k<3;k++)p[j+k]=rgb[k]+tone*(rgb[k]+11);
 }
 c.putImageData(data,0,0);
 if(width===1122)return out;
 const dst=make();dst.width=width;dst.height=Math.round(width*1402/1122);
 const q=dst.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(out,0,0,width,dst.height);
 return dst
}
const maps=[];
function install(k,im){
 refs[k]=im;if(k===0)return;if(k===5)k=0;
 const cv=document.createElement('canvas');cv.width=1122;cv.height=1402;
 const c=cv.getContext('2d');c.drawImage(im,0,0,1122,1402);
 const pix=c.getImageData(0,0,1122,1402).data,tex=new Uint8Array(1122*1402);
 for(let i=0;i<tex.length;i++){
  const j=i*4;
  tex[i]=k===4?pix[j+1]:pix[j+1]>100?0:Math.max(1,pix[j]);
 }
 if(k!==4){
  for(let y=90;y<1290;y++){
   let start=y*1122,end=start+1121,a=start,b=end;
   while(a<end&&!tex[a])a++;
   while(b>start&&!tex[b])b--;
   if(a+8<b){
    tex.fill(tex[a+6],start,a+5);
    tex.fill(tex[b-6],b-4,end+1);
   }
  }
 }
 maps[k]=tex;cv.width=1;
}
let loaded=false;const ready=Promise.all(sources.map((url,i)=>new Promise((resolve,reject)=>{
 const im=new Image();im.onload=()=>{install(i,im);resolve()};im.onerror=reject;im.src=url
}))).then(()=>{loaded=true});
const points=new Float32Array(pts),indices=new Uint32Array(tris);
pts.length=tris.length=0;
// Orthographic triangle rasterizer with a depth buffer. No external model or GPU dependency.
let screen=new Float32Array(points.length),depth=new Float32Array(0);
function draw(cv,tint,angle,cord=true,width=1122,inks={},zoom=1,pan=0,pitch=0,offset=0){
 const w=width,h=Math.round(w*1402/1122);
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const context=cv.getContext('2d'),img=context.createImageData(w,h),rgba=img.data;
 if(depth.length<w*h)depth=new Float32Array(w*h);
 depth.fill(-2,0,w*h);
 const C=cos(angle),S=sin(angle),k=w*zoom,ct=cos(pitch),st=abs(sin(pitch))<1e-10?0:sin(pitch);
 for(let i=0;i<points.length;i+=8){
  const x=points[i],y=points[i+1],z=points[i+2],part=points[i+7];
  const Z=x*S+z*C,Y=y-.625;
  screen[i]=(x*C-z*S+offset)*k+w/2;screen[i+1]=(Y*ct+Z*st+pan)*k+h/2;screen[i+2]=Z*ct-Y*st;
  let nx=points[i+3]*C-points[i+5]*S,ny=points[i+4],nz=points[i+3]*S+points[i+5]*C;
  const temp=ny*ct+nz*st;nz=nz*ct-ny*st;ny=temp;
  if(nz<0){nx=-nx;ny=-ny;nz=-nz}
  const key=max(0,-.49*nx-.61*ny+.62*nz);
  screen[i+3]=points[i+6]*(.615+.53*key+.13*max(0,nx*.84-ny*.4)+.06*pow(1-nz,3));
 }
 const r=parseInt(tint.slice(1,3),16),g=parseInt(tint.slice(3,5),16),b=parseInt(tint.slice(5,7),16);

 const viewBack=C*ct<0,viewRight=S*ct<0;
 const frontMap=maps[viewBack?1:0],sideMap=maps[viewRight?3:2],white=maps[4];
 if(!frontMap||!sideMap||!white)return cv;
 const sideWeight=S*S,oblique=4*S*S*C*C,lightness=min(1,max(0,(max(r,g,b)-90)/134));
 for(let j=0;j<indices.length;j+=3){
  const i=indices[j],q=indices[j+1],p=indices[j+2],part=points[i+7];
  if(part===5&&!cord)continue;
  const X=screen[i],Y=screen[i+1],ax=screen[q]-X,ay=screen[q+1]-Y,bx=screen[p]-X,by=screen[p+1]-Y,D=ax*by-ay*bx;
  if(abs(D)<.00001)continue;
  const x0=max(0,Math.ceil(X+min(0,ax,bx))),x1=min(w-1,Math.floor(X+max(0,ax,bx))),y0=max(0,Math.ceil(Y+min(0,ay,by))),y1=min(h-1,Math.floor(Y+max(0,ay,by)));
  const A=by/D,B=-ay/D,E=-bx/D,F=ax/D;
  const side=part===2||part===3,back=part!==8&&points[i+2]<0;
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
    const worldX=(points[i]*e+points[q]*a+points[p]*d)*1122;
    const worldZ=(points[i+2]*e+points[q+2]*a+points[p+2]*d)*1122;
    const worldY=(points[i+1]*e+points[q+1]*a+points[p+1]*d)*1122;
    const row=(worldY|0)*1122;
    const sampleX=worldY>1164?(side?Math.sign(worldX)*min(444,max(336,abs(worldX))):max(-275,min(275,worldX))):worldX;
    const tx=row+561+Math.floor(viewBack?-sampleX:sampleX),sx=row+561+Math.floor(viewRight?worldZ:-worldZ);
    let val=frontMap[tx],along=sideMap[sx];
    if(!val)val=frontMap[tx+(worldX*(viewBack?-1:1)>0?-6:6)]||70;
    if(!along)along=sideMap[sx+(worldZ*(viewRight?1:-1)>0?-8:8)]||70;
    let blend=sideWeight;
    if(side){const nx=points[i+3]*e+points[q+3]*a+points[p+3]*d;blend=min(1,sideWeight*(.18+2.1*nx*nx))}
    if(part===4)blend=sideWeight;
    if(part===1&&worldY>1100)blend*=max(0,(1220-worldY)/120);
    if(part===1)blend*=max(0,min(1,(abs(worldX)-116)/118));
    if(part===5){val=along=64*light}
    const tone=(val+(along-val)*blend)/79;
    const lightTex=white[tx]||225;
    const pale=((lightTex-224)/224)*max(0,1-blend);
    let strength=(tone-1)*(1-.47*lightness)+.26*(light-.98)*oblique;
    if(part!==5&&!viewBack&&lightness>.35&&lightTex>45){
      const amt=lightness*.89*(1-sideWeight);
      strength=strength*(1-amt)+amt*pale;
    }
    if(part===5)strength=(light-.98)*.79-.11+.025*sin(worldY*1.9);
    if(part<=3&&worldY<385){
     const fade=max(0,min(1,(385-worldY)/83));
     strength+=(.31*(light-.98)-.08-.16*bell((abs(worldX)-175)/65)-strength)*fade;
    }
    if(part>=7){
     const ao=points[i+6]*e+points[q+6]*a+points[p+6]*d;
     const weight=abs(st)*.69;
     strength=(tone-1)*(1-.44*lightness)*(1-weight)+(ao-1)*weight+.17*(light-.96);
    }
    else if(part===6)strength=(points[i+6]*e+points[q+6]*a+points[p+6]*d)*(.73+.27*light)-1;
    else strength+=.18*abs(st)*(light-.95);
    let R=r,G=g,H=b,opacity=0;
    if(tex&&(part!==7||back)&&(!side||points[i+3]*(part===2?1:-1)>0)){
     const u=.5+flip*(points[uvIndex]*e+points[q+(side?2:0)]*a+points[p+(side?2:0)]*d);
     const l=((u*tex.width|0)+(worldY*tex.width/1122|0)*tex.width)*4,alpha=tex.data[l+3]/255;
     if(alpha>0){R+=(tex.data[l]-R)*alpha;G+=(tex.data[l+1]-G)*alpha;H+=(tex.data[l+2]-H)*alpha;opacity=alpha}
    }
    const grain=(((Math.imul(idx,1597334677)^Math.imul(x+13*y,3812015801))>>>24)-128)*.016;
    const mult=1+strength*(.86-opacity*.43);
    const highlight=strength*(18-13*lightness)+grain;
    const m=idx*4;rgba[m]=R*mult+highlight;rgba[m+1]=G*mult+highlight;rgba[m+2]=H*mult+highlight;rgba[m+3]=255;
   }
  }
 }
 context.putImageData(img,0,0);
 return cv
}
const make=()=>document.createElement('canvas');
let last;
function still(tint,side,cord,w=1122){
 const key=[loaded,tint,side,cord,w].join();
 if(last?.key!==key)last={key,image:catalogue(tint,side,cord,w)};
 return last.image
}
let driver;
function createDriver(){
 const target=make(),gl=target.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false,depth:true});
 if(!gl||!gl.createProgram)return null;
 target.addEventListener?.('webglcontextlost',e=>{e.preventDefault();driver=null});
 target.addEventListener?.('webglcontextrestored',()=>driver=undefined);
 const prog=gl.createProgram();
 function compile(kind,code){
  const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog,s);gl.deleteShader(s)
 }
 compile(gl.VERTEX_SHADER,`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 details;
uniform vec4 turn;
uniform vec3 camera;
out vec3 P,N,V;
out float ao;
flat out int part;
vec3 rot(vec3 v){
 float z=v.x*turn.y+v.z*turn.x;
 return vec3(v.x*turn.x-v.z*turn.y,v.y*turn.z+z*turn.w,z*turn.z-v.y*turn.w);
}
void main(){
 P=pos; N=normal; V=rot(normal);ao=details.x;part=int(details.y);
 vec3 p=rot(pos-vec3(0.,.625,0.));
 gl_Position=vec4((p.xy+camera.yz)*camera.x*vec2(2.,-1.60057),-p.z,1.);
}
`);
 compile(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 P,N,V;
in float ao;
flat in int part;
uniform vec3 tint;
uniform vec4 turn;
uniform sampler2DArray fabric,art;
uniform bool cord;
out vec4 frag;
float readMap(vec2 uv,float id){
 float v=texture(fabric,vec3(uv,id)).r;
 return mix(.289,v,smoothstep(.005,.075,v));
}
void main(){
 if(part==5&&!cord)discard;
 vec3 n=normalize(N+vec3(.00001)),v=normalize(V+vec3(.00001));
 if(v.z<0.)v=-v;
 bool sleeve=part==2||part==3;
 bool right=part==3||(!sleeve&&P.x<0.);
 float y=P.y*.8002853;
 vec2 f=vec2(.5+P.x,y),b=vec2(.5-P.x,y),s=vec2(.5+(right?P.z:-P.z),y);
 float rear=smoothstep(-.04,.04,-n.z);
 float lateral=smoothstep(.38,.92,abs(n.x));
 if(part==1)lateral*=.25;
 if(part==4)lateral*=.72;
 float cf=readMap(f,0.),cb=readMap(b,1.),cs=readMap(s,right?3.:2.);
 float shade=mix(mix(cf,cb,rear),cs,lateral)/.31;
 float pale=clamp((max(tint.r,max(tint.g,tint.b))-.33)*1.73,0.,1.);
 float contrast=mix(.93,.485,pale);
 float base=1.+(shade-1.)*contrast;
 float ivory=texture(fabric,vec3(f,4.)).r;
 base=mix(base,ivory/.88,pale*(1.-rear)*(1.-lateral)*.87);
 if(part!=6)base=mix(base,.9,smoothstep(.73,.98,abs(n.y))*.78);
 if(part==5)base=.80+.035*cos(P.y*2200.);
 if(part==6)base=ao;
 if(part<=3)base=mix(base,.84,(1.-smoothstep(.20,.278,y))*.66);
 if(part>=7){
  float sideMix=smoothstep(.16,.97,abs(turn.y));
  float facing=smoothstep(-.45,.45,turn.x);
  float facingSide=smoothstep(-.48,.48,turn.y);
  float sideLight=mix(readMap(vec2(.5+P.z,y),3.),readMap(vec2(.5-P.z,y),2.),facingSide);
  float cloth=mix(mix(cb,cf,facing),sideLight,sideMix);
  float crown=max(smoothstep(.09,.58,abs(turn.w)),.86*sin(sideMix*3.14159));
  float projected=1.+(cloth/.296-1.)*contrast;
  base=mix(projected,ao,.10+.82*crown);
 }
 vec4 ink=vec4(0.);
 if(sleeve&&n.x*(right?-1.:1.)>0.)ink=texture(art,vec3(s,right?3.:2.));
 if(part==8)ink=texture(art,vec3(f,0.));
 if(part==7&&P.z<0.)ink=texture(art,vec3(b,1.));
 if(part==1)ink=texture(art,vec3(n.z<0.?b:f,n.z<0.?1.:0.));
 float key=max(0.,dot(v,normalize(vec3(-.52,-.75,.85))));
 float edge=pow(1.-clamp(v.z,0.,1.),3.);
 float light=.857+.213*key+.043*max(0.,v.x)+.032*edge;
 if(part==8)light=.94;float grain=fract(sin(dot(floor(P*1800.),vec3(11.13,78.233,42.24)))*43758.54)-.5;
 float knit=sin(P.y*3350.)*sin((P.x+P.z)*3120.);
 float detail=(grain*.017+knit*.005)*smoothstep(0.,.75,base);
 vec3 col=tint*base+(base-1.)*.059;
 col=mix(col,ink.rgb*(.6+.4*base),ink.a);
 frag=vec4(clamp(col*light+detail+.013*edge,0.,1.),1.);
}
`);
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
 const u=Object.fromEntries(['camera','turn','tint','art','fabric','cord'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 function buffer(kind,data){gl.bindBuffer(kind,gl.createBuffer());gl.bufferData(kind,data,gl.STATIC_DRAW)}
 buffer(gl.ARRAY_BUFFER,points);buffer(gl.ELEMENT_ARRAY_BUFFER,indices.map(i=>i/8));
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)}
 const T=gl.TEXTURE_2D_ARRAY;
 function alloc(unit,count,format,loc){
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(T,gl.createTexture());
  gl.texStorage3D(T,11,format,1122,1402,count);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,param,gl.CLAMP_TO_EDGE);
  gl.uniform1i(loc,unit)
 }
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 alloc(0,5,gl.R8,u.fabric);
 maps.forEach((m,i)=>gl.texSubImage3D(T,0,0,0,i,1122,1402,1,gl.RED,gl.UNSIGNED_BYTE,m));
 gl.generateMipmap(T);
 alloc(1,4,gl.RGBA8,u.art);
 const lastInk=[],faces=['front','back','left','right'];
 let empty;
 return function(cv,tint,yaw,cord,w,inks,zoom,pan,pitch,offset){
  const h=Math.round(w*1402/1122);
  if(target.width!==w||target.height!==h){target.width=w;target.height=h}
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(u.turn,cos(yaw),sin(yaw),cos(pitch),sin(pitch));
  gl.uniform3f(u.camera,zoom,offset,pan);gl.uniform1i(u.cord,cord?1:0);
  gl.uniform3fv(u.tint,tint.slice(1).match(/../g).map(c=>parseInt(c,16)/255));
  let changed=false;
  faces.forEach((f,i)=>{
   const im=inks[f];
   if(im===lastInk[i])return;
   const bytes=im?new Uint8Array(im.data.buffer,im.data.byteOffset,im.data.byteLength):(empty??=new Uint8Array(1122*1402*4));
   gl.texSubImage3D(T,0,0,0,i,1122,1402,1,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
   lastInk[i]=im;changed=true
  });
  if(changed)gl.generateMipmap(T);
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
  if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('WebGL unavailable');
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const c=cv.getContext('2d');c.clearRect(0,0,w,h);c.drawImage(target,0,0);return true;
 }
}
function gpu(...args){
 try{if(driver===undefined)driver=createDriver();return driver&&driver(...args)}
 catch(err){console.warn('Using CPU garment rendering',err);driver=null;return false}
}
return {angles,draw,still,gpu,ready,hoodRim,get loaded(){return loaded}};
})();


;
// -------- app.js --------
'use strict';
const VIEW_NAMES={front:'الأمام',back:'الخلف',left:'الكم الشمال',right:'الكم اليمين'};
let cords=true;
const cordName=v=>v===false?'بدون حبال':'بحبال';
function prefetchSelectedColor(){}
function loadImages(){Garment.ready.then(drawBackground).catch(()=>{$('photoLoading').textContent='تعذّر تحميل خامة الهودي. حدّث الصفحة.'})}
function currentHoodieColor(name){return name==='رمادي أزرق'?'رمادي حديدي':name}
function loadRealPhoto(name,v){return Garment.still(COLORS.find(c=>c[0]===name)[1],v,cords)}
const SIZES={M:[60,70,58],L:[62,72,60],XL:[64,74,62],'2XL':[66,76,64],'3XL':[68,78,66]};
const COLORS=[['أوف وايت','#e7e7e1'],['عنابي','#551c2c'],['أخضر بترولي','#14302c'],['كريمي بيج','#e5d8c3'],['بني شوكولاتة','#402a29'],['رمادي فاتح','#d5d3cf'],['رمادي حديدي','#77858a'],['بيبي بينك','#efbde1'],['أسود','#1d1d24']];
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
const PRINT_SURFACES={
 front:[
  [[.25,.255],[.75,.255],[.77,.43],[.76,.79],[.24,.79],[.23,.44]],
  [[.17,.305],[.265,.335],[.287,.48],[.261,.68],[.266,.80],[.226,.844],[.119,.844],[.064,.786],[.065,.62],[.105,.43]],
  [[.83,.305],[.735,.335],[.713,.48],[.739,.68],[.734,.80],[.774,.844],[.881,.844],[.936,.786],[.935,.62],[.895,.43]]
 ],
 back:torso,left:arm,right:arm};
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
  {x:.305,y:.080,w:.392,h:.246,label:'الكابيشو'},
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
function getBounds(d,fit=size){const ratio=.66/SIZES[fit][0],w=d.w*ratio,h=d.h*ratio*(1122/1402);return{x:d.x,y:d.y,w,h}}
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
function textSize(d,displayWidth,fit=size){const b=getBounds(d,fit),boxW=b.w*displayWidth,boxH=b.h*displayWidth*1402/1122,chars=Array.from(d.text||'A').length;return Math.max(8,Math.min(boxH*.74,boxW/Math.max(1,chars*.62)))}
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
 if(!Garment.loaded)return;
 ctx.clearRect(0,0,1122,1402);
 printCtx.clearRect(0,0,printCanvas.width,printCanvas.height);
 ctx.drawImage(loadRealPhoto(color[0],view),0,0);
 tekoLightStudio(canvas,color[1],Garment.angles[view]);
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
function artFor(d,sampling=1,fit=size){
 const box=getBounds(d,fit);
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
  p.font=(Number(d.fontWeight)||900)+' '+Math.round(textSize(d,1122,fit)*(Number(d.fontScale)||1)*sampling)+'px "'+(d.font||'Impact')+'",Arial,sans-serif';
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
function drawInk(target,photo,targetView,quality,density=1,items=designs,fit=size){
 const sampling=Math.min(3,Math.max(1.5,density*1.5));
 for(const d of items.filter(item=>item.view===targetView)){
  const art=d.kind==='image'?inkAsset(d.src):artFor(d,sampling,fit);
  if(!art)continue;
  let source=hasInitial(d)?heartArt(d,art):art;
  if(window.TEKO_ONLY.active(d))source=window.TEKO_ONLY.art(d,art,d.onlyPhoto?inkAsset(d.onlyPhoto):null);
  else if(!hasInitial(d)&&d.kind==='image'&&d.inkMap)source=window.TEKO_INKS.art(d,art);
  const base=getBounds(d,fit),r=rotationOf(d),box=rotatedBox(base,r);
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
 await Garment.ready;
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
    const chosen=COLORS.find(c=>c[0]===currentHoodieColor(record.color));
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
// Display-only studio. No background is drawn into the garment or print canvases.
function tekoLightStudio(src,tint,yaw=0,pitch=0,zoom=1,offset=0){
 if(!src.parentElement)return;
 let scene=src.tekoLighting;
 if(!scene){
  const still=src.id==='hoodCanvas';
  const panel=still?src.closest('.stagewrap'):document.createElement('div');
  if(!panel)return;
  if(!still){
   panel.className='tekoSpinRoom';
   src.before(panel);panel.append(src);
  }
  panel.classList.add('tekoRoom');
  const floor=document.createElement('div'),shade=document.createElement('i'),mirror=document.createElement('canvas');
  floor.className='tekoGround';floor.setAttribute('aria-hidden','true');
  mirror.width=500;mirror.height=64;
  floor.append(shade,mirror);
  src.before(floor);
  scene=src.tekoLighting={panel,floor,shade,mirror};
  if(!document.getElementById('tekoRoomLight')){
   const style=document.createElement('style');style.id='tekoRoomLight';
   style.textContent=`
#editor .stagewrap.tekoRoom:before{display:none}
#editor .stagewrap.tekoRoom,:is(#orbit360,#wt360) .tekoRoom,#variant .tekoRoom{
 isolation:isolate;position:relative;overflow:hidden;border-radius:17px;
 background-color:#8d898d;
 transition:background-color .48s ease
}
#editor .stagewrap.tekoRoom,:is(#orbit360,#wt360) .tekoRoom,#variant .tekoRoom{
 background:
 linear-gradient(90deg,#e31d39,transparent) left 82%/12% 2px no-repeat,
 linear-gradient(270deg,#e31d39,transparent) right 82%/12% 2px no-repeat,
 radial-gradient(ellipse 67% 12% at 50% 91%,#fff7,transparent 90%),
 linear-gradient(180deg,transparent 73%,#09060d1f 81.8%,#fff2 82.2%,transparent 85%,#0b091443),
 radial-gradient(ellipse 49% 85% at 47% 38%,#fff7,transparent 95%),
 linear-gradient(119deg,transparent 6%,#ffffff25 18%,transparent 32%),
 radial-gradient(ellipse 42% 57% at 103% 62%,#d712372a,transparent),
 radial-gradient(ellipse 83% 90% at 48% 55%,transparent 44%,#0c091251 100%),
 #8d898d
}
:is(#orbit360,#wt360) .tekoSpinRoom,#variant .tekoSpinRoom{width:min(100%,48vh);margin:8px auto}
#variant .tekoSpinRoom{width:min(100%,43vh)}
:is(#orbit360,#wt360) .tekoSpinRoom>canvas,#variant .tekoSpinRoom>canvas{position:relative;margin:0;width:100%;background:transparent;z-index:1}
.tekoRoom .tekoGround{position:absolute;inset:0;pointer-events:none;overflow:hidden;transition:opacity .15s}
.tekoRoom .tekoGround i{position:absolute;top:92.5%;left:50%;width:82%;height:6%;border-radius:100%;background:radial-gradient(ellipse closest-side,#0a0712ab,#0b061950 48%,transparent 100%);transform-origin:center;filter:blur(2px)}
#editor #photo .tekoGround canvas,:is(#orbit360,#wt360) .tekoGround canvas,#variant .tekoGround canvas{
 display:block;position:absolute;inset:93% 0 auto;margin:0;width:100%;height:10%;background:transparent;border-radius:0;filter:blur(2px);opacity:.23;pointer-events:none;
 -webkit-mask-image:linear-gradient(black,transparent 70%);mask-image:linear-gradient(black,transparent 70%)
}
#editor .stagewrap.zoom-print .tekoGround{display:none}
@media(prefers-reduced-motion:reduce){.tekoRoom,.tekoRoom .tekoGround{transition:none!important}}
`;
   document.head.append(style);
  }
 }
 const {panel,floor,shade,mirror}=scene;
 if(scene.tint!==tint){
  scene.tint=tint;
  const palette={'#e7e7e1':'#505663','#551c2c':'#cab6b4','#14302c':'#a6bdb8','#e5d8c3':'#564f54','#402a29':'#cbb8a9','#d5d3cf':'#494f5c','#77858a':'#d4c9bd','#efbde1':'#554758','#1d1d24':'#b6bcc8'};
  panel.style.backgroundColor=palette[tint]||'#9b9394';
 }
 const side=Math.sin(yaw),tilt=Math.abs(Math.sin(pitch));
 const width=1-.53*side*side,shift=3*side+offset*100;
 const opacity=Math.max(0,1-(zoom-1)*6);
 floor.style.opacity=opacity;
 if(!opacity)return;
 shade.style.transform='translate(-50%,-50%) translateX('+shift+'%) scale('+width+','+(1+.65*tilt)+')';
 shade.style.opacity=1-.58*tilt;
 const strength=.23*Math.max(0,1-tilt*1.6);
 mirror.style.opacity=strength;
 if(strength){
  const g=mirror.getContext('2d');
  g.setTransform(1,0,0,-1,0,64);g.clearRect(0,0,500,64);
  g.drawImage(src,0,src.height*.717,src.width,src.height*.183,0,0,500,64);
 }
}

// Separate the neck imprint from the chest before projecting either surface.
function orbitPrints(ctx,face,items,fit,inks){
 ctx.clearRect(0,0,1122,1402);
 const lining=d=>d.view==='front'&&getBounds(d,fit).y+getBounds(d,fit).h/2<.204;
 const inside=face==='front'?items.filter(lining):[];
 if(inside.length){
  const sheet=document.createElement('canvas');
  sheet.width=840;sheet.height=456;
  const p=sheet.getContext('2d');p.scale(3,3);p.translate(-421,-112);
  drawInk(p,null,'front',true,2,inside,fit);inks.lining=sheet
 }
 drawInk(ctx,null,face,true,1,inside.length?items.filter(d=>!lining(d)):items,fit);
 inks[face]=ctx.getImageData(0,0,1122,1402)
}
function liningView(cv,sheet,yaw,pitch,zoom,pan,offset){
 if(!sheet)return;
 const C=Math.cos(yaw),S=Math.sin(yaw),ct=Math.cos(pitch),st=Math.sin(pitch);
 const facing=C*ct+.42*st;
 if(facing<=.08||ct<0||C<.05)return;
 const k=cv.width*zoom,ox=cv.width/2+k*offset,oy=cv.height/2+k*pan;
 const p=cv.getContext('2d');
 p.save();p.beginPath();
 for(const [x,y,z] of Garment.hoodRim){
  p.lineTo(ox+k*(x*C-z*S),oy+k*((y-.625)*ct+(x*S+z*C)*st))
 }
 p.closePath();p.clip();
 const scale=k/1122,depth=-90;
 p.translate(ox-scale*depth*S,oy+scale*((188-.625*1122)*ct+depth*C*st));
 p.transform(scale*C,scale*S*st,-.42*scale*S,scale*(ct+.42*C*st),0,0);
 p.globalAlpha=Math.min(1,(facing-.08)*4);
 p.imageSmoothingEnabled=true;p.imageSmoothingQuality='high';
 p.drawImage(sheet,-140,-76,280,152);p.restore()
}
function orbitControls(cv,options){
 let yaw=0,pitch=0,zoom=1,pan=0,offset=0,frame=0,drag=null,focused=false;
 function leaveFocus(){
  if(!focused)return;
  focused=false;zoom=1;
  const slider=cv.closest('dialog')?.querySelector('input[type=range]');if(slider)slider.value=1
 }
 const touches=new Map(),bound=(v,n)=>Math.max(-n,Math.min(v,n));
 function paint(fast=false){
  cancelAnimationFrame(frame);
  if(!Garment.loaded)return;
  const o=options(),pixels=cv.clientWidth*Math.min(3,Math.max(2,window.devicePixelRatio||1));
  const width=fast?Math.min(1350,Math.max(840,Math.ceil(pixels))):Math.min(2048,Math.max(1440,Math.ceil(pixels*1.4)));
  const args=[o.tint,yaw,o.cord,width,o.inks||{},zoom,pan,pitch,offset];
  if(!Garment.gpu(cv,...args)){
   if(fast)args[3]=Math.min(width,768);
   Garment.draw(cv,...args);
  }
  liningView(cv,o.inks?.lining,yaw,pitch,zoom,pan,offset);
  tekoLightStudio(cv,o.tint,yaw,pitch,zoom,offset);
 }
 function refresh(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>paint(true))}
 function center(){
  const pts=Array.from(touches.values());
  return pts.reduce((p,e)=>[p[0]+e.clientX/pts.length,p[1]+e.clientY/pts.length],[0,0])
 }
 function anchor(){drag=touches.size?{p:center(),yaw,pitch,pan,offset}:null}
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);touches.set(e.pointerId,e);anchor()};
 cv.onpointermove=e=>{
  if(!drag||!touches.has(e.pointerId))return;
  touches.set(e.pointerId,e);
  const p=center(),dx=(p[0]-drag.p[0])/cv.clientWidth,dy=(p[1]-drag.p[1])/cv.clientWidth;
  if(zoom>1&&(touches.size>1||e.shiftKey)){
   pan=bound(drag.pan+dy/zoom,.625*(1-1/zoom));offset=bound(drag.offset+dx/zoom,.5*(1-1/zoom));
  }else{
   yaw=drag.yaw-dx*Math.PI*2;pitch=drag.pitch+dy*Math.PI*1.6;
  }
  refresh()
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
  if(!touches.delete(e.pointerId))return;anchor();if(!drag)paint()
 };
 cv.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home'){leaveFocus();yaw=pitch=pan=offset=0}
  if(e.key==='ArrowLeft')yaw+=.18;if(e.key==='ArrowRight')yaw-=.18;
  if(e.key==='ArrowUp')pitch-=.18;if(e.key==='ArrowDown')pitch+=.18;
  paint()
 };
 cv.ondblclick=()=>{leaveFocus();yaw=pitch=pan=offset=0;paint()};
 return {paint,lining(){focused=true;zoom=2.5;yaw=offset=0;pitch=.16;pan=.373;paint()},face(v){leaveFocus();yaw=Garment.angles[v];pitch=pan=offset=0;paint()},scale(v,quick=false){zoom=+v;offset=0;pan=focused ? .62*(1-1/zoom) : 0;if(zoom===1)focused=false;quick?refresh():paint()}}
}

(()=>{
 const modal=document.createElement('dialog');modal.id='orbit360';modal.dir='rtl';
 modal.setAttribute('aria-label','معاينة الهودي المجسم');
 modal.innerHTML=`<header><strong>معاينة 360°</strong><button id="endOrbit">رجوع للتصميم ×</button></header>
 <canvas tabindex="0" aria-label="اسحب للدوران أو استخدم الأسهم"></canvas>
 <small>اسحب في أي اتجاه للدوران. بعد التكبير حرّك بإصبعين أو Shift مع السحب.</small>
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
   await Garment.ready;
   if(document.fonts)await document.fonts.ready;
   for(const d of designs.filter(d=>d.kind==='image')){
    if(hasInitial(d))await loadInitialFont(d.src);
    for(const src of [d.src,d.onlyPhoto].filter(Boolean))if(!inkAsset(src))inkCache.set(src,{image:await loadAsset(src),loaded:true});
   }
   const buffer=document.createElement('canvas');buffer.width=1122;buffer.height=1402;
   const p=buffer.getContext('2d',{willReadFrequently:true});
   for(const face of new Set(designs.map(d=>d.view))){
    orbitPrints(p,face,designs,size,inks)
   }
   let focus=modal.querySelector('.liningFocus');
   if(!focus){
    focus=document.createElement('button');focus.className='liningFocus';focus.type='button';focus.textContent='داخل الكابيشو';
    focus.onclick=()=>{slider.value='2.5';orbit.lining()};
    modal.querySelector('nav').after(focus)
   }
   focus.hidden=!inks.lining;
   sync();modal.showModal();slider.value=1;orbit.scale(1,true);orbit.face(view);
  }catch(err){inks={};notify('تعذّر تجهيز المعاينة. اتأكد إن كل التصميمات اتحمّلت.');console.error(err)}
  finally{btn.disabled=false}
 };
 const hero=$('heroHoodie');Garment.ready.then(()=>{hero.src=Garment.still(COLORS[1][1],'front',true,1122).toDataURL('image/png')});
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
 vCord.onchange=()=>spin.paint();Garment.ready.then(()=>{if(modal.open)spin.paint()});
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
  open.innerHTML=`<img loading="lazy"  alt="هودي ${name}"><span>عرض 360° والمقاسات</span>`;
  Garment.ready.then(()=>{open.querySelector('img').src=src(name,'front')});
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
const gymNames={hood:'هودي جيم',oversize:'تيشيرت جيم أوفرسايز',short:'كومبريشن نص كم',long:'كومبريشن كم طويل'};
function validItem(item){
 if(item?.gym&&(!Object.hasOwn(gymNames,item.gym)||item.unitPrice!==(item.gym==='hood'?750:550)||item.mockups?.length!==2))return false;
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
  const title=document.createElement("h3");title.textContent=(gymNames[item.gym]||"Oversize Hoodie")+" — "+item.color+(COLORS.some(c=>c[0]===item.color)?"":" · اختار لون متاح من تعديل");
  const meta=document.createElement("div");meta.className="cart-line-meta";
  meta.textContent=(item.gym?"TEKO GYM":cordName(item.cords))+" · المقاس "+item.size+" · "+item.designs.length+" عناصر طباعة · القطعة "+money(item.unitPrice);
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
  actions.append(makeButton("تعديل التصميم",()=>item.gym?location.assign("gym.html?edit="+encodeURIComponent(item.id)):editItem(item.id)),
   makeButton("حذف",async()=>{
    if(!confirm("حذف القطعة دي من السلة؟"))return;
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
 return {...(d.px?{ink:d.gymInk,mirror:d.flip,asset:d.art,previewWidth:d.px}:{}),...heartDetails(d),rotationDegrees:rotationOf(d),view:d.view,viewArabic:VIEW_NAMES[d.view],kind:d.kind,name:String(d.sourceName||"").slice(0,60),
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
  item:{name:items.some(i=>i.gym)?(items.length===1?gymNames[items[0].gym]:"TEKO Mixed Cart"):"Oversize Hoodie Cart",color:items.length===1?items[0].color:"متنوع",
   size:items.length===1?items[0].size:"متعدد",quantity:qty,
   unitPrice:Math.round(subtotal()/qty),totalBeforeShipping:total},
  designs:items.flatMap((item,i)=>item.designs.map(d=>({...designInfo(d),itemIndex:i+1}))),
  items:items.map((item,i)=>({number:i+1,...(item.gym?{name:gymNames[item.gym],gym:item.gym}:{}),color:item.color,cords:item.cords!==false,hood:gymNames[item.gym]||cordName(item.cords),size:item.size,quantity:item.quantity,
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
   if(item.gym){
    const prefix="hoodies/"+part+"-"+item.size+"/";
    for(const [j,src] of [...item.mockups,...item.designs.map(d=>d.src)].entries()){
     if(!/^data:image\/(png|webp|jpeg);base64,/.test(src))throw Error("ملف الجيم غير صالح");
     const blob=await (await fetch(src)).blob();
     files.push({name:prefix+(j<2?"mockups/"+["front","back"][j]:"artwork-original/"+(j-1))+"."+blob.type.split("/")[1],blob});
    }
    files.push({name:prefix+"details.json",blob:new Blob([JSON.stringify(data.items[i],null,2)],{type:"application/json"})});
    continue
   }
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
  " جنيه\nالمجلدات داخل hoodies تحتوي صور الموكاب وملفات الطباعة الأصلية لكل قطعة.\n";
 files.push({name:"order/README-ar.txt",blob:new Blob([instructions],{type:"text/plain;charset=utf-8"})});
 cloudMessage("جاري تجميع ملفات السلة في ZIP...");
 const zip=await window.TEKO_PACKAGE.bundle(files);
 if(zip.size>40*1024*1024)throw Error("السلة أكبر من 40 ميجابايت؛ قلل الصور أو قسّم الطلب");
 return zip;
}
function message(code,url){
 const list=items.map((i,n)=>(n+1)+". "+i.color+" · "+(gymNames[i.gym]||cordName(i.cords))+" / "+i.size+" × "+i.quantity+
  " · "+money(i.quantity*i.unitPrice)+" · "+i.designs.length+" عناصر طباعة");
 return ["🛍️ طلب سلة جديد — TEKO STORE","رقم الطلب: "+code,
  "الاسم: "+$("customerName").value.trim(),"الهاتف: "+$("customerPhone").value.trim(),
  "المنتجات:",...list,
  "إجمالي القطع: "+count(),
  ...(TekoQuote.applied?[TekoQuote.line(subtotal())]:[]),
  "الإجمالي المبدئي قبل الشحن: "+money(amount()),
  "عنوان الاستلام: "+($("address").value.trim()||"غير محدد"),
  "ملاحظات: "+($("notes").value.trim()||"لا يوجد"),
  url?"📦 رابط ZIP يشمل ملفات كل القطع:\n"+url+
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
// Winter presets: private drafts, published copies and independent customer designs.
(()=>{
 const winter=$('winterPage'),plain=winter.querySelector('.home-grid'),intro=winter.querySelector('.home-section-header p');
 const el=(tag,cls='',txt='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=txt;return n};
 const button=(name,fn,cls='')=>{let b=el('button','wtBtn '+cls,name);b.type='button';b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(e){notice(e.message)}finally{b.disabled=false}};return b};
 const style=el('style','',`
 #winterPage .home-grid[hidden],.wtHidden[hidden],.wtPanel[hidden],.wtAdmin[hidden]{display:none!important}
 .wtTabs,.wtAdmin,.wtRow,.wtFilters{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0}
 .wtTabs{border-bottom:1px solid #ffffff21;margin:16px 0 24px;padding-bottom:15px}
 button.wtBtn{display:inline-flex;align-items:center;justify-content:center;background:#251d24;border:1px solid #63434f;color:#fff;font:800 13px/1.65 Cairo,Tahoma,sans-serif;border-radius:13px;cursor:pointer;padding:10px 16px;min-height:42px}
 button.wtBtn:hover{border-color:#ff5471}button.wtBtn:disabled{opacity:.55}
 button.wtBtn[aria-pressed=true],button.wtBtn.wtRed{background:#d81736;border-color:#fa3554}
 .wtTabs button{font-size:16px;border-radius:28px;padding-inline:24px}
 .wtGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(245px,100%),1fr));gap:18px}
 .wtCard{border-radius:20px;overflow:hidden;border:1px solid #ffffff23;background:#18151b;color:white;min-width:0}
 .wtCard h3{font-size:17px;line-height:1.6;margin:0;overflow-wrap:anywhere}
 .wtCard .wtShot{padding:0;background:radial-gradient(ellipse at 50% 94%,#0005,transparent 31%) center bottom/100% 8% no-repeat,radial-gradient(ellipse at 48% 40%,#fff7,transparent 76%),linear-gradient(#24202a30,#12101a00 81%,#fff2 82%,#211b2433),#887e85}
 .wtCard small{font-size:12px;color:#e3c9cf;display:block;margin:3px 0 9px}
 .wtCard>div{padding:15px}.wtCard img{display:block;width:100%;aspect-ratio:1122/1402;object-fit:contain}
 .wtCard .wtPreview{width:100%;margin-bottom:7px;background:#30252c;color:#fff;border-color:#986071}
 #wt360{width:min(94vw,520px);padding:14px 16px}
 #wt360 .wtRow{margin:6px 0;gap:5px}
 #wt360 .wtRow button{flex:1;padding:7px 2px}
 #wt360 .wtRow:first-child button{flex:none;padding-inline:12px}
 #wt360 button.liningFocus,#orbit360 button.liningFocus{width:100%;padding:5px 8px;min-height:34px;margin-top:5px;color:#fff;background:#77182b;border:1px solid #c53954;font-weight:800}
 #orbit360 button.liningFocus[hidden]{display:none}
 #wt360 .wtHint{text-align:center;margin:4px 0}
 #wt360 canvas{width:min(100%,41dvh);height:auto;display:block;aspect-ratio:1122/1402;touch-action:none;cursor:grab}
 #wt360 .tekoSpinRoom{width:min(100%,41dvh)}
 #wt360 canvas:active{cursor:grabbing}
 #wt360 label{display:flex;align-items:center;gap:12px;margin:4px 0 8px}
 #wt360 input[type=range]{flex:1;accent-color:#e01d3c;padding:0;margin:0;height:30px}
 #wt360>.wtRed{width:100%;font-size:14px}
 .wtCard .wtRed{width:100%}.wtEmpty{border:1px solid #69454d;border-radius:20px;padding:25px;line-height:1.9;background:#191319;color:white}
 .wtAdmin button{flex:1}.wtAdmin{padding:3px 0}
 dialog.wtDialog{direction:rtl;box-sizing:border-box;background:#181419;color:white;border:1px solid #60454d;margin:auto;width:min(94vw,670px);max-height:89dvh;padding:18px;border-radius:22px;font:14px/1.7 Cairo,Tahoma,sans-serif;overflow:auto}
 .wtDialog::backdrop{background:#09050ace}.wtDialog label{display:block;margin:8px 0}
 .wtDialog input:not([type=checkbox]),.wtDialog select{display:block;width:100%;border-radius:10px;border:1px solid #69505c;background:#30272d;color:white;padding:9px;font:inherit}
 .wtDialog h2{font-size:20px;margin:0;flex:1}.wtDialog img{width:78px;border-radius:10px}
 .wtDialog .wtItem{border-top:1px solid #59414e;padding-top:12px;margin-top:14px;overflow-wrap:anywhere}
 .wtDialog .wtItem b{flex:1}.wtDialog .wtBtn{font-size:12px;padding:8px 12px}
 .wtDialog [role=status]{color:#ffb0be}.wtHint{color:#e2c6cc;font-size:13px}
 @media(max-width:570px){.wtGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.wtCard>div{padding:10px}.wtCard h3{font-size:14px}.wtTabs button{flex:1;font-size:13px;padding:11px 5px}.wtCard button.wtBtn{padding:9px 4px}}
 `);document.head.append(style);
 const tabs=el('div','wtTabs'),panel=el('section','wtPanel'),tools=el('div','wtAdmin'),dlg=el('dialog','wtDialog'),msg=el('p');
 msg.setAttribute('role','status');document.body.append(dlg);
 const table='teko_winter_templates',fields='id,title,category,featured,position,published,updated_at,preview';
 let editor=false,editing=null,selectedTab='ready',category='',generation=0,configLoad,authLoad;
 function notice(t){if(dlg.open)msg.textContent=t;else notify(t)}
 function script(url){return new Promise((ok,no)=>{const s=el('script');s.src=url;s.onload=ok;s.onerror=()=>no(Error('تعذّر تحميل إعدادات تيكو'));document.head.append(s)})}
 async function api(path,method='GET',body=null,admin=false){
  if(!window.TEKO_OWNER_CONFIG)await (configLoad??=script('owner-config.js?v=31'));
  const cfg=window.TEKO_OWNER_CONFIG,headers={apikey:cfg.publicKey,'Content-Type':'application/json'};
  if(admin)headers.Authorization='Bearer '+await window.TEKO_OWNER_AUTH.getToken();
  if(method!=='GET'&&!path.startsWith('rpc/'))headers.Prefer='return=representation';
  const res=await fetch(cfg.projectUrl+'/rest/v1/'+path,{method,headers,body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(35000)});
  if(!res.ok)throw Error(res.status===401||res.status===403?'راجع تسجيل دخولك في لوحة الإدارة.':res.status===413?'حجم القالب كبير. قلّل حجم الصور.':'تعذّر الاتصال بالقوالب. حاول مرة تانية.');
  return res.json()
 }
 const list=(admin=false)=>api(table+'?select='+fields+(admin?'':'&published=eq.true')+'&order=featured.desc,position.asc,updated_at.desc','GET',null,admin);
 const tabsReady=button('تصميمات جاهزة',()=>switchTab('ready')),tabsPlain=button('هودي سادة',()=>switchTab('plain'));
 tabs.append(tabsReady,tabsPlain);plain.before(tabs,panel);
 const oldIntro=intro.textContent;
 function switchTab(tab){
  selectedTab=tab;plain.hidden=tab!=='plain';panel.hidden=!plain.hidden;
  intro.textContent=plain.hidden?'اختار موكاب جاهز وغيّر لون الهودي والتصميم والتفاصيل على ذوقك.':oldIntro;
  tabsReady.setAttribute('aria-pressed',String(plain.hidden));tabsPlain.setAttribute('aria-pressed',String(!plain.hidden));
 }
 // Read-only preview never swaps editor state or writes a draft.
 async function previewWinter(row){
  const pop=el('dialog','wtDialog'),head=el('div','wtRow'),status=el('p','wtHint','جاري تجهيز المعاينة…');
  pop.id='wt360';pop.setAttribute('aria-label','معاينة 360° · '+row.title);
  head.append(el('h2','',row.title),button('إغلاق ×',()=>pop.close()));
  status.setAttribute('role','status');pop.append(head,status);document.body.append(pop);
  const leave=()=>pop.close();
  window.addEventListener('hashchange',leave);
  pop.onclose=()=>{window.removeEventListener('hashchange',leave);pop.remove()};
  pop.showModal();
  try{
   const {m,pick}=await readWinterModel(row,false);
   await document.fonts.ready;
   if(!pop.open)return;
   const cv=el('canvas'),buf=el('canvas'),inks={};
   cv.tabIndex=0;cv.setAttribute('aria-label','اسحب لتدوير الهودي أو استخدم الأسهم');
   buf.width=1122;buf.height=1402;
   const ctx=buf.getContext('2d',{willReadFrequently:true});
   for(const face of new Set(m.designs.map(d=>d.view))){
    orbitPrints(ctx,face,m.designs,m.size,inks)
   }
   const spin=orbitControls(cv,()=>({tint:pick[1],cord:m.cords!==false,inks})),faces=el('div','wtRow'),zoom=el('input'),label=el('label','','تكبير');
   for(const [k,v] of Object.entries(VIEW_NAMES))faces.append(button(v,()=>spin.face(k)));
   zoom.type='range';zoom.min='1';zoom.max='2.5';zoom.step='.05';zoom.value='1';
   zoom.oninput=()=>spin.scale(zoom.value,true);zoom.onchange=()=>spin.scale(zoom.value);
   label.append(zoom);
   status.textContent=m.color+' · '+m.size+' · اسحب في أي اتجاه لتدوير الهودي';
   const customize=button('خصّص التصميم',()=>{pop.close();return apply(row,false)},'wtRed');
   pop.append(cv,faces);
   if(inks.lining)pop.append(button('داخل الكابيشو',()=>{zoom.value='2.5';spin.lining()},'liningFocus'));
   pop.append(label,customize);
   spin.face(m.view)
  }catch(err){status.textContent='تعذّر عرض الموكاب. اقفل المعاينة وحاول تاني.'}
 }
 function showPublic(rows){
  panel.replaceChildren();
  if(!rows.length){const empty=el('div','wtEmpty','التصميمات الجاهزة هتنزل قريب. تقدر تبدأ دلوقتي بهودي سادة وتعمل تصميمك.');empty.append(el('br'),button('اختار لون الهودي',()=>switchTab('plain'),'wtRed'));panel.append(empty);return}
  const cats=[...new Set(rows.map(x=>x.category))];if(!cats.includes(category))category='';
  const filters=el('div','wtFilters'),grid=el('div','wtGrid');
  for(const cat of ['',...cats]){const b=button(cat||'الكل',()=>{category=cat;showPublic(rows)});b.setAttribute('aria-pressed',String(cat===category));filters.append(b)}
  if(cats.length>1)panel.append(filters);panel.append(grid);
  for(const row of rows.filter(x=>!category||category===x.category)){
   const card=el('article','wtCard'),info=el('div'),im=el('img');im.alt=row.title;im.loading='lazy';im.src=row.preview;
   info.append(el('h3','',row.title),el('small','',(row.featured?'★ مميز · ':'')+row.category),button('معاينة 360°',()=>previewWinter(row),'wtPreview'),button('خصّص التصميم',()=>apply(row,false),'wtRed'));const shot=el('div','wtShot');shot.append(im);card.append(shot,info);grid.append(card)
  }
 }
 async function refresh(){
  const key=++generation;
  if(!panel.childElementCount)panel.textContent='جاري تحميل التصميمات…';
  try{const rows=await list();if(key===generation)showPublic(rows)}
  catch{if(key!==generation)return;panel.replaceChildren(el('p','wtEmpty','تعذّر تحميل التصميمات الجاهزة.'),button('إعادة المحاولة',refresh))}
 }
 function openWinter(){if(location.hash==='#winter'){switchTab('ready');void refresh()}}
 switchTab('ready');openWinter();window.addEventListener('hashchange',openWinter);
 window.addEventListener('pageshow',e=>{if(e.persisted)openWinter()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&location.hash==='#winter')void refresh()});
 function modal(title){
  const head=el('div','wtRow');head.append(el('h2','',title),button('إغلاق ×',()=>dlg.close()));
  msg.textContent='';dlg.replaceChildren(head,msg);if(!dlg.open)dlg.showModal();dlg.scrollTop=0
 }
 async function readWinterModel(row,admin){
  const [record]=await api(table+'?select=model&id=eq.'+row.id+'&updated_at=eq.'+encodeURIComponent(row.updated_at)+(admin?'':'&published=eq.true'),'GET',null,admin);
  if(!record){void refresh();throw Error('القالب اتغيّر. افتح القائمة من جديد.')}
  const m=record.model,pick=COLORS.find(x=>x[0]===m.color);
  if(!pick||!Object.hasOwn(SIZES,m.size)||!Object.hasOwn(VIEW_NAMES,m.view)||!m.designs?.length||!m.designs.every(validDesign))throw Error('القالب محتاج مراجعة من الإدارة.');
  await Garment.ready;
  for(const d of m.designs.filter(d=>d.kind==='image')){
   if(hasInitial(d))await loadInitialFont(d.src);
   for(const src of [d.src,d.onlyPhoto].filter(Boolean)){
    if(!/^(?:data:image\/(?:png|jpeg|webp|gif);base64,|(?:\.\/)?assets\/)/i.test(src))throw Error('مصدر الصورة غير متاح');
    if(!inkAsset(src))inkCache.set(src,{image:await loadAsset(src),loaded:true})
   }
  }
  return {m,pick}
 }
 async function apply(row,admin){
  if(busy||cloudUploading||packageBusy||buyingCart)throw Error('ارجع من إتمام طلب السلة أو استنى لحد ما يخلص تجهيز الطلب.');
  const {m,pick}=await readWinterModel(row,admin);
  if(!admin&&location.hash!=='#winter')return;
  if(admin&&!editor)return;
  if(designs.length&&!confirm('فتح القالب هيستبدل التصميم الحالي في الاستوديو. لو حابب تحتفظ بيه، ضيفه للسلة الأول. نكمل؟'))return;
  if(dlg.open)dlg.close();
  if(!showTools)toggleCleanPreview();editing=admin?row:null;editingId=null;setCartMode(false);orderDraftCode=null;
  color=pick;cords=m.cords!==false;size=m.size;designs=m.designs.map(d=>({...d,id:id()}));
  history=[];future=[];selectedId=null;$('quantity').value='1';
  $('addToCartBtn').textContent='+ أضف الهودي للسلة';
  location.hash='#studio';route();renderAll();selectView(m.view);
  selectedId=designs.find(d=>d.view===view)?.id||designs[0].id;renderDesigns();renderPrice();window.TEKO_DRAFT?.changed();
  notify(admin?'عدّل القالب واضغط حفظ كقالب لتحديثه.':'دي نسخة خاصة بيك. اضغط على أي عنصر عشان تعدّله.')
 }
 async function write(row,changes){
  const method=!changes?'DELETE':row?'PATCH':'POST';
  const path=table+'?select=id'+(row?'&id=eq.'+row.id+'&updated_at=eq.'+encodeURIComponent(row.updated_at):'');
  const result=await api(path,method,changes?{...changes,updated_at:new Date().toISOString()}:null,true);
  if(!result.length)throw Error('القالب اتغيّر أو صلاحيتك اتغيرت. حدّث القائمة قبل المحاولة.');
  if(editing?.id===row?.id)editing=null;
  if(location.hash==='#winter')void refresh()
 }
 async function manage(){
  modal('إدارة قوالب الشتوي');msg.textContent='جاري التحميل…';
  const rows=await list(true);if(!dlg.open)return;
  msg.textContent=rows.length?'المميّز بيظهر الأول، وبعده حسب رقم الترتيب من الأصغر للأكبر.':'مفيش قوالب لسه. اعمل تصميمك في الاستوديو واضغط «حفظ كقالب».';
  dlg.append(button('الاستوديو',()=>{dlg.close();location.hash='#studio'},'wtRed'));
  for(const r of rows){
   const section=el('section','wtItem'),head=el('div','wtRow'),img=el('img'),actions=el('div','wtRow');
   img.src=r.preview;img.alt=r.title;img.loading='lazy';
   head.append(img,el('b','',r.title+' · '+r.category+' · '+(r.published?'منشور':'مسودة')+' · '+r.position+(r.featured?' ★':'')));
   actions.append(button('تعديل التصميم',()=>apply(r,true)),button('البيانات والترتيب',()=>form(r,false)),
    button(r.published?'إخفاء':'نشر',async()=>{await write(r,{published:!r.published});await manage()},r.published?'':'wtRed'),
    button('حذف',async()=>{if(confirm('حذف قالب «'+r.title+'» نهائيًا؟')){await write(r,null);await manage()}}));
   section.append(head,actions);dlg.append(section)
  }
 }
 function field(label,value,type='text'){
  const l=el('label','',label),i=el('input');i.type=type;
  if(type==='checkbox')i.checked=!!value;else i.value=value;
  l.append(i);dlg.append(l);return i
 }
 async function thumbnail(face){
  await document.fonts.ready;
  const blob=await makePreview(face,'image/png'),url=URL.createObjectURL(blob);
  try{
   const im=await loadAsset(url),cv=el('canvas');cv.width=600;cv.height=750;
   const p=cv.getContext('2d');p.imageSmoothingQuality='high';p.drawImage(im,0,0,600,750);
   return cv.toDataURL('image/webp',.9)
  }finally{URL.revokeObjectURL(url)}
 }
 function form(row,withDesign){
  if(withDesign&&(buyingCart||busy||packageBusy||cloudUploading))throw Error('ارجع للاستوديو بعد انتهاء تجهيز الطلب.');
  if(withDesign&&(!designs.length||designs.length>MAX_PRINTS||hasErrors()||!designs.every(validDesign)))throw Error('ضيف تصميم صالح للطباعة وراجع حدوده قبل الحفظ.');
  modal(row?'تعديل «'+row.title+'»':'حفظ كقالب');
  const name=field('اسم التصميم',row?.title||''),cat=field('التصنيف',row?.category||'متنوعة'),rank=field('الترتيب',row?.position??100,'number'),star=field(' تمييز القالب ',row?.featured,'checkbox');
  name.maxLength=80;cat.maxLength=48;rank.min=0;rank.max=99999;
  let cover;
  if(withDesign){
   const label=el('label','','جهة العرض في المعرض');cover=el('select');
   for(const face of new Set(designs.map(d=>d.view)))cover.add(new Option(VIEW_NAMES[face],face,false,face===view));
   label.append(cover);dlg.append(label,el('p','wtHint','هيتحفظ لون الهودي والمقاس والأربطة وكل عناصر الطباعة على الجهات المختلفة. انشر بس الصور اللي مسموح للعملاء يشوفوها ويستخدموها.'));
  }
  const actions=el('div','wtRow');dlg.append(actions);
  let sending=false;
  async function submit(published,duplicate=false){
   if(sending)return;
   if(!name.value.trim()||!cat.value.trim()||!rank.value||!rank.checkValidity())throw Error('اكتب الاسم والتصنيف ورقم ترتيب صحيح.');
   const changes={title:name.value.trim(),category:cat.value.trim(),position:Number(rank.value),featured:star.checked,published};
   sending=true;msg.textContent='جاري الحفظ…';
   try{
    if(withDesign){
     const face=cover.value;
     changes.model=JSON.parse(JSON.stringify({version:1,view:face,color:color[0],cords,size,designs}));
     if(new Blob([JSON.stringify(changes.model)]).size>11900000)throw Error('الصور كبيرة على القالب. قلّل حجمها قبل الحفظ.');
     changes.preview=await thumbnail(face);
    }
    await write(duplicate?null:row,changes);
    if(withDesign)editing=null;
    dlg.close();notify(published?'تم النشر في الشتوي':'تم حفظ المسودة الخاصة');
    if(!withDesign)await manage()
   }finally{sending=false}
  }
  actions.append(button(row?.published?'حفظ وإخفاء':'حفظ مسودة',()=>submit(false)),button(row?.published?'تحديث المنشور':'نشر في الشتوي',()=>submit(true),'wtRed'));
  if(row&&withDesign)actions.append(button('حفظ كنسخة جديدة خاصة',()=>submit(false,true)));
  if(!withDesign)actions.append(button('رجوع',manage))
 }
 const requested=new URLSearchParams(location.search).get('templates')==='manage';
 tools.hidden=true;tools.append(button('حفظ كقالب',()=>form(editing,true),'wtRed'),button('إدارة القوالب',manage));
 $('editor').querySelector('.stagehead').after(tools);
 function revoke(){editor=false;tools.hidden=true;editing=null;dlg.close();dlg.replaceChildren()}
 async function authorize(open=false){
  try{
   if(!localStorage.getItem('teko_owner_authenticated_session_v1')){revoke();if(open)notify('سجّل دخول الإدارة الأول من لوحة تيكو.');return}
   if(!window.TEKO_OWNER_CONFIG)await(configLoad??=script('owner-config.js?v=31'));
   if(!window.TEKO_OWNER_AUTH)await(authLoad??=script('owner-auth.js?v=54'));
   if(!editor&&!await window.TEKO_OWNER_AUTH.restore())return;
   if(await api('rpc/teko_template_manager','POST',{},true)!==true){revoke();return}
   editor=true;tools.hidden=false;if(open)await manage()
  }catch{revoke();if(open)notify('تعذّر فتح القوالب. راجع جلسة لوحة الإدارة.')}
 }
 window.addEventListener('storage',e=>{if(e.key==='teko_owner_authenticated_session_v1'||e.key===null){if(!e.newValue)revoke();else if(!editor)void authorize()}});
 window.addEventListener('teko-owner-auth-remote-logout',revoke);window.addEventListener('teko-owner-auth-revoked',revoke);
 void authorize(requested);
})();
$("addToCartBtn").addEventListener("click",add);
$("cartProceedBtn").addEventListener("click",proceed);
$("cartReturnBtn").addEventListener("click",()=>{setCartMode(false);location.hash="#studio";route()});
(async()=>{
 try{const saved=await read();items=Array.isArray(saved)?saved.map(item=>item?.color==='رمادي أزرق'?{...item,color:currentHoodieColor(item.color)}:item).filter(validItem).slice(0,MAX_LINES):[];
  ready=true;renderCart();
 }catch(error){ready=false;renderCart();$("cartSavedNote").textContent=
  "الحفظ المحلي غير متاح: "+(error.message||"افتح الموقع خارج الوضع الخفي");}
 route();
})();
})();


;
// TEKO Studio: positioning helpers never alter the exported camera or the print file.
(()=>{
 const stage=document.querySelector('#editor .stagepanel'),photo=$('photo'),wrap=photo.closest('.stagewrap');
 const make=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
 const style=make('style','studioStyle',"/* Studio only. Cart checkout keeps its own layout. */\nbody.studio-mode:not(.cart-checkout-active) #studioView .store-section-title{max-width:1320px;margin:auto;padding:14px 22px;align-items:center}\nbody.studio-mode:not(.cart-checkout-active) #studioView .store-section-title p{display:none}\n#studioView .store-section-title h1{font-size:clamp(21px,2vw,30px);margin:2px 0}\n#studioView .store-section-title .tekomini{font:800 10px Arial;letter-spacing:2px;color:#ff6d7b}\n#editor .stagehead .step,#editor .stagehead strong{display:none}\n#editor .stagehead{display:block;padding:0 0 10px}\n#editor .stageactions{justify-content:start;width:100%;gap:6px}\n#editor .stageactions button{border-radius:10px;min-height:39px;padding:7px 13px;font:700 12px Cairo,Tahoma,sans-serif}\n#editor #draftStatus{margin-inline-start:auto;font-size:10px}\n#editor .stagewrap{background:radial-gradient(ellipse at 46% 42%,#fff 0%,#f3f1ee 55%,#e6e3e1 100%);border:1px solid #ffffff17;border-radius:17px;isolation:isolate;align-items:center;min-height:0}\n#editor .stagewrap:before{content:'';position:absolute;bottom:6%;width:45%;height:4%;border-radius:100%;background:#32292d40;filter:blur(11px)}\n#editor .stagewrap.zoom-print:before{display:none}\n#editor .photo{width:min(100%,max(320px,51dvh));max-width:550px;flex-shrink:0}\n#editor .studioTools{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:9px 0}\n#editor .studioTools button,#editor .studioTools select,#editor .pinTool{background:#242429;color:#f8f6f7;border:1px solid #404047;border-radius:10px;min-height:38px;padding:6px 10px;font:700 12px Cairo,Tahoma,sans-serif;cursor:pointer}\n#editor .studioTools button[aria-pressed=true]{background:#461520;border-color:#e73750}\n#editor .studioTools select{flex:1;min-width:115px}\n#editor .studioTools button:disabled{opacity:.5;cursor:default}\n#editor .studioTools output{font-size:12px;color:#ded7db;line-height:1.7}\n#editor .studioGuide{position:absolute;pointer-events:none;z-index:1;border:1.5px dashed #b91338;background:#ea1d4209;box-shadow:0 0 0 1px #ffffff96;border-radius:6px}\n#editor .studioGuide.dark{border-color:#ffccd2;box-shadow:0 0 0 1px #23141c44}\n#editor .stagewrap .pinGroup{position:absolute;top:11px;left:11px;display:flex;gap:5px;z-index:14;direction:ltr}\n#editor .pinGroup button{background:#fffc;color:#251e23;border-color:#21151c20;font:bold 19px Arial;box-shadow:0 2px 4px #0001;width:37px;padding:0;min-height:36px}\n#editor .pinGroup button:disabled{opacity:.48}\n#editor .viewbar{display:grid;grid-template-columns:repeat(4,1fr);margin:9px 0;gap:6px}\n#editor .viewbar .viewbtn{min-height:40px;border-radius:10px;font-size:12px;padding:5px 2px}\n#editor .viewbar .viewbtn.on{background:#fff;color:#231e20;border-color:#fff;box-shadow:inset 0 -3px #ef2042}\n#editor .controls h2{font-size:16px;margin:0 0 9px}\n#editor #colors{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}\n#editor #colors .swatch{min-height:52px;padding:6px 1px;border-radius:11px;font-size:11px}\n#editor #colors .swatch i{width:24px;height:24px;border-radius:9px;margin:0 auto 3px}\n#editor .controls .label{margin:8px 0 5px}\n#editor #hoodCord{background:#232328;color:white;border-color:#454348;margin:0}\n#editor .controls .separator{margin:16px 0}\n#editor .controls .tabs{display:flex;gap:5px}\n#editor .controls .tab{flex:1;min-height:40px;font-size:12px;padding:4px}\n#editor .controls #gallery{max-height:340px;overflow:auto}\n#editor .studioMeta{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 10px;font-size:13px}\n#editor .studioMeta b{font:800 12px Arial;letter-spacing:1.4px;color:#fc637b}\n#editor .studioMeta span{font-weight:bold}\n#editor .studioMeta i{width:14px;height:14px;border-radius:50%;border:1px solid #ffffff70;display:inline-block;margin-left:6px;vertical-align:middle}\n#editor .controls,#editor .stagepanel{min-width:0}\n#editor .studioJump{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:12px 0 0;font-size:14px}\n#editor .studioJump button{background:none;border:0;color:#ff8da0;font:inherit;cursor:pointer}\n#editor .studioJump strong{font-size:17px}\n#editor .studioTools .placeRow{display:flex;align-items:center;gap:6px;width:100%}\n#editor .studioTools .placeRow select{max-width:55%}\n#editor .studioTools .placeRow output{margin-inline-start:auto}\n#editor .stagepanel .notice{font-size:12px;line-height:1.7}\n#editor .stagepanel #validation:not(.danger){background:transparent;padding:2px 0;margin:4px 0}\n#editor .controls .chiprow{display:flex;gap:4px}\n#editor .chiprow button{flex:1;padding:7px 3px}\n#editor .controls .muted{line-height:1.75}\n#orbit360 canvas{width:min(100%,48vh);background:radial-gradient(#fff,#eeeae8)}\n@media(min-width:851px){\n body.studio-mode:not(.cart-checkout-active) #editor.layout{display:grid;grid-template-columns:minmax(300px,365px) minmax(0,1fr);max-width:1320px;gap:18px;padding:0 22px 48px}\n #editor .controls{grid-column:1;grid-row:1;max-height:max(720px,calc(100dvh - 105px));overflow:auto;scrollbar-width:thin;scrollbar-color:#65515c transparent}\n #editor .stagepanel{grid-column:2;grid-row:1;padding:16px}\n #editor .checkout{grid-column:1/-1;min-width:0}\n #editor .controls #gallery{grid-template-columns:repeat(2,1fr)}\n #editor .studioTools .placeRow{flex:1;min-width:290px}\n #editor .stagewrap{min-height:360px}\n}\n@media(max-width:850px){\n body.studio-mode:not(.cart-checkout-active) #editor.layout{display:flex;flex-direction:column;padding:0 10px 22px}\n #editor.layout .panel{width:100%}\n #editor.layout .stagepanel{order:1}\n #editor.layout .controls{order:2}\n #editor.layout .checkout{order:3}\n #editor .stageactions button{padding:6px 2px;flex:1;font-size:11px}\n #editor #draftStatus{display:none}\n #editor .studioTools{gap:5px}\n #editor .studioTools button{flex:1;min-height:40px;padding:4px}\n #editor .studioTools .placeRow output{font-size:11px}\n #editor .studioTools .placeRow select{max-width:48%;min-width:98px}\n #editor .photo{width:min(100%,max(220px,40dvh))}\n #editor .pinGroup{flex-direction:column}\n #editor .stagewrap .pinGroup{left:5px;top:6px}\n #editor .pinGroup button{width:31px;min-height:31px;font-size:16px}\n #editor .studioMeta{font-size:11px;margin-bottom:6px}\n #editor .studioMeta b{font-size:10px}\n #editor .studioShortcuts{display:flex;flex-wrap:wrap}\n #editor .studioShortcuts button{min-width:65px}\n #editor .studioBack{display:block}\n}\n#editor .zoom-print #quickDesignDock{visibility:hidden}\n#editor .zoom-print .design .delete-design{display:none}\n#editor .studioGuide[hidden]{display:none}\n#editor .controls .swatch.selected{box-shadow:inset 0 0 0 1px #fa3452}\n#editor .studioTools button:focus-visible,#editor .studioTools select:focus-visible{outline:2px solid #ff6274;outline-offset:2px}\n#editor #colors .swatch i{box-shadow:inset 0 0 0 1px #ffffff40}\n#editor .stagewrap{scroll-margin-top:82px}\n#editor .stagewrap.zoom-print #photo{cursor:default}\n@media(max-width:850px){#editor .stagewrap{scroll-margin-top:62px;scroll-margin-bottom:76px}}\n");document.head.append(style);
 const meta=make('div','studioMeta','<span><i></i><span></span></span><b>TEKO / STUDIO</b>');
 stage.prepend(meta);
 const pins=make('div','pinGroup','<button type="button" class="pinTool" aria-label="تراجع" title="تراجع">↶</button><button type="button" class="pinTool" aria-label="إعادة" title="إعادة">↷</button>');
 wrap.append(pins);
 pins.firstChild.onclick=()=>$('undoBtn').click();pins.lastChild.onclick=()=>$('redoBtn').click();
 const guide=make('div','studioGuide');guide.setAttribute('aria-hidden','true');photo.append(guide);
 const tools=make('div','studioTools','<button type="button" aria-pressed="true">دليل الطباعة</button><button type="button" aria-pressed="false">تكبير الطباعة</button><div class="placeRow"><select aria-label="موضع الطباعة"></select><button type="button">توسيط</button><output></output></div>');
 const [toggle,zoom,center]=tools.querySelectorAll('button'),place=tools.querySelector('select'),info=tools.querySelector('output');
 const jump=make('div','studioJump','<strong></strong><button type="button">تفاصيل الطلب والدفع ←</button>');
 stage.querySelector('.editor-cart-actions').after(jump);
 jump.lastChild.onclick=()=>$('checkout').scrollIntoView({block:'start',behavior:'smooth'});
 const poses={
 front:[['وسط الصدر',.5,.425,.34,.208],['صدر شمال',.618,.396,.151,.144],['صدر يمين',.382,.396,.151,.144],['الجيب',.5,.686,.24,.162],['داخل الكابيشو',.5,.136,.118,.036]],
 back:[['منتصف الظهر',.5,.565,.38,.404],['أعلى الظهر',.5,.422,.37,.128],['ظهر الكابيشو',.5,.189,.158,.088]],
 left:[['أعلى الكم',.5,.46,.152,.18],['منتصف الكم',.5,.58,.14,.24],['قرب الكُفّة',.5,.722,.123,.125]],
 right:[['أعلى الكم',.5,.46,.152,.18],['منتصف الكم',.5,.58,.14,.24],['قرب الكُفّة',.5,.722,.123,.125]]
 };
 let face='',pos=0,visible=true,zoomed=false,focusId=null,focusPoint=null;
 const selected=()=>current()?.view===view?current():null;
 const pose=()=>poses[view][pos]||poses[view][0];
 function camera(){
  const d=selected(),r=d?rotatedBox(getBounds(d),rotationOf(d)):null;
  const [,cx,cy,w,h]=pose();
  const x=r?r.x+r.w/2:cx,y=r?r.y+r.h/2:cy;
  const k=Math.max(1.4,Math.min(3.5,.77/Math.max(r?.w||w,r?.h||h)));
  const shift=a=>Math.min((k-1)*50,Math.max((1-k)*50,(.5-a)*100*k));
  focusPoint='translate('+shift(x)+'%,'+shift(y)+'%) scale('+k+')';
  focusId=d?.id;photo.style.transform=zoomed?focusPoint:'';
  wrap.classList.toggle('zoom-print',zoomed);
  zoom.setAttribute('aria-pressed',zoomed);zoom.textContent=zoomed?'عرض الهودي كامل':'تكبير الطباعة';
  requestAnimationFrame(()=>{positionQuickDock();scheduleInk()});
 }
 function syncStudio(){
  const d=selected();
  if(view!==face){
   face=view;pos=0;zoomed=false;
   place.replaceChildren(...poses[view].map(([name],i)=>new Option(name,String(i))));
   camera();
  }
  if(!showTools&&zoomed){zoomed=false;camera()}
  if(zoomed&&focusId!==d?.id&&!dragging)camera();
  const [,x,y,w,h]=pose();
  Object.assign(guide.style,{left:(x-w/2)*100+'%',top:(y-h/2)*100+'%',width:w*100+'%',height:h*100+'%'});
  guide.hidden=!visible||!showTools||showAdditionalZoneGuides;
  guide.classList.toggle('dark',!['أوف وايت','كريمي بيج','رمادي فاتح','بيبي بينك'].includes(color[0]));
  meta.querySelector('i').style.background=color[1];
  meta.querySelector('span span').textContent=[color[0],size,VIEW_NAMES[view]].join('  ·  ');
  meta.querySelector('b').textContent='TEKO / '+designs.length+' PRINT'+(designs.length===1?'':'S');
  pins.firstChild.disabled=!history.length;pins.lastChild.disabled=!future.length;
  info.textContent=d?Number((+d.w).toFixed(1))+' × '+Number((+d.h).toFixed(1))+' سم':'دليل تقريبي';
  info.dir=d?'ltr':'rtl';center.disabled=!d;place.disabled=!showTools;toggle.disabled=!showTools;zoom.disabled=!showTools;
  jump.firstChild.textContent=price().toLocaleString('ar-EG')+' ج.م / قطعة';
  if(showTools&&!hasErrors())$('validation').textContent=d?'اسحب التصميم لتحريكه، أو اسحب الركن الأحمر لتغيير الحجم.':'اختار مكان الطباعة، ثم أضف تصميم أو كتابة. الخط المتقطّع للاسترشاد فقط.';
 }
 toggle.onclick=()=>{
  if(showAdditionalZoneGuides){$('additionalPrintZonesBtn').click();visible=true}else visible=!visible;
  toggle.setAttribute('aria-pressed',visible);syncStudio()
 };
 zoom.onclick=()=>{zoomed=!zoomed;camera();if(zoomed)wrap.scrollIntoView({block:'center',behavior:'instant'})};
 function reposition(d,p,onlyX=false){
  const b=getBounds(d),test={...d,x:p[1]-b.w/2,y:onlyX?d.y:p[2]-b.h/2};
  if(violations(test).length)return false;
  snapshot();Object.assign(d,{x:test.x,y:test.y});renderDesigns();return true
 }
 place.onchange=()=>{
  const old=pos;pos=+place.value;
  const d=selected();
  if(d&&!reposition(d,pose())){place.value=String(pos=old);notify('التصميم مش مناسب للمكان ده بالمقاس الحالي. صغّره وجرّب تاني.')}
  if(!visible){visible=true;toggle.setAttribute('aria-pressed','true')}
  if(showAdditionalZoneGuides)$('additionalPrintZonesBtn').click();
  camera();syncStudio()
 };
 center.onclick=()=>{
  const d=selected();if(!d)return;
  if(!reposition(d,[null,.5],true))notify('المكان ده خارج مساحة الطباعة المسموحة.');
  camera();syncStudio()
 };
 const add=addDesign;
 addDesign=function(item){
  const prior=designs.length;add(item);
  if(prior===designs.length)return;
  const d=selected();
  if(d){
   const b=getBounds(d),p=pose(),test={...d,x:p[1]-b.w/2,y:p[2]-b.h/2};
   if(!violations(test).length){d.x=test.x;d.y=test.y;renderDesigns()}
   else if(pos!==0)notify('المقاس كبير على الموضع المختار. صغّر التصميم ثم اختار المكان تاني.');
   if(zoomed)camera();
   if(matchMedia('(max-width:850px)').matches)stage.scrollIntoView({block:'start'})
  }
 };
 const draw=renderZones,summary=renderSummary;
 renderZones=function(){draw();syncStudio()};
 renderSummary=function(){summary();syncStudio()};
 const observe=new MutationObserver(()=>{if($('viewButtons').nextElementSibling!==tools)$('viewButtons').after(tools)});
 $('viewButtons').after(tools);observe.observe(stage,{childList:true});
 const fast=document.querySelector('.studioShortcuts'),ideas=make('button','','أفكار');
 ideas.type='button';ideas.onclick=()=>{document.querySelector('[data-tab="gallery"]').click();$('designs').scrollIntoView({block:'start'})};fast.prepend(ideas);
 $('hoodCord').addEventListener('change',syncStudio);
 $('cleanPreviewBtn').addEventListener('click',syncStudio);
 syncStudio();
})();
