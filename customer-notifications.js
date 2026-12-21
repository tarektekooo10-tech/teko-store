/* TEKO STORE V50 — customer order tracking and in-site notifications.
 * Tokens never go into public URLs, query strings, or shared chat messages.
 * Browser notifications work only while a page of the store is open.
 */
(()=>{
 "use strict";
 const STORE_KEY="teko-customer-tracking-v1";
 const API="https://kopsyfhpcilafuesgjti.supabase.co/functions/v1/teko-order-notifications";
 const statusLabels={new:"طلب جديد",reviewing:"قيد المراجعة",in_production:"قيد التنفيذ",ready:"جاهز للاستلام",delivered:"تم التسليم",cancelled:"ملغي"};
 const $=id=>document.getElementById(id);
 const trackingPage=!!$("trackingOrders");
 const steps=["new","reviewing","in_production","ready","delivered"];
 const hints={new:"سجلنا طلبك. لو لسه ما بعتّش رسالة واتساب، ابعتها عشان نراجع التفاصيل.",reviewing:"فريق تيكو بيراجع تفاصيل طلبك.",in_production:"بدأنا تجهيز طلبك.",ready:"طلبك جاهز. اتواصل معانا لتنسيق الاستلام.",delivered:"تم تسليم طلبك. شكرًا لاختيارك تيكو!",cancelled:"الطلب اتلغى. لو عندك استفسار تقدر تكلمنا."};
 function support(code){
  const a=el("a","استفسر على واتساب","tracking-alt");
  a.href="https://wa.me/201557229102?text="+encodeURIComponent("مساء الخير، عايز أتابع حالة طلبي في تيكو "+(code||""));
  a.target="_blank";a.rel="noopener noreferrer";return a;
 }
 function shortcut(code,ok){
  const anchor=$("cloudStatus");if(!anchor)return;
  $("trackReceipt")?.remove();
  const box=el("div");box.id="trackReceipt";
  box.style.cssText="margin:12px 0;padding:14px;border:1px solid #e9ccd1;border-radius:14px;background:#fff7f8;color:#24151b;line-height:1.7;font-size:13px";
  const number=el("b",code);number.dir="ltr";
  box.append("رقم طلبك ",number,el("div",ok?"بعد إرسال رسالة واتساب، ارجع هنا لمتابعة الحالة من نفس المتصفح.":"تم تسجيل طلبك. احتفظ برقمه وتابع معانا على واتساب."));
  const a=ok?el("a","تابع طلبك"):support(code);
  if(ok)a.href="tracking.html";
  a.style.cssText="display:block;text-align:center;background:#bc1534;color:white;padding:10px;border-radius:10px;margin-top:8px;font-weight:bold;text-decoration:none";
  box.append(a);anchor.after(box);
 }
 const esc=t=>String(t??"");
 let loading=false,records=read(),enableNative=false;
 function read(){
  try{
   const list=JSON.parse(localStorage.getItem(STORE_KEY)||"[]");
   return Array.isArray(list)?list.filter(x=>x&&/^TK-[0-9]{5,20}$/.test(x.code)&&/^[a-f0-9]{64}$/.test(x.token)).slice(0,20):[];
  }catch{return [];}
 }
 function save(){
  try{localStorage.setItem(STORE_KEY,JSON.stringify(records.slice(0,20)));return true;}
  catch{return false;}
 }
 function hexToken(){
  if(!crypto?.getRandomValues)throw Error("Secure tracking requires browser cryptography");
  const bytes=new Uint8Array(32);crypto.getRandomValues(bytes);
  return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
 }
 async function request(body){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),18000);
  try{
   const response=await fetch(API,{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify(body),cache:"no-store",credentials:"omit",signal:controller.signal
   });
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw Error(String(data.error||"تعذر متابعة الطلب"));
   return data;
  }finally{clearTimeout(timeout);}
 }
 async function bind(info){
  const token=hexToken();
  const data=await request({
   action:"bind",path:info.path,size:info.size,expires:info.expires,
   proof:info.proof,code:info.code,trackingToken:token
  });
  if(data.tracking!==true)throw Error("Tracking was not activated");
  records=read();
  const prev=records.find(x=>x.code===info.code);
  if(prev){
   // Repeated finish with a different token is rejected by the server.
   // In that case the previously saved credential remains untouched.
   prev.token=token;prev.lastSeen=Number(prev.lastSeen)||0;
  }else records.unshift({code:info.code,token,created:Date.now(),lastSeen:0,
    currentStatus:"new",lastEventId:0,unread:0});
  const saved=save();updateBadge();return saved;
 }
 function updateBadge(){
  const total=records.reduce((sum,r)=>sum+(Number(r.unread)||0),0);
  const link=$("customerOrdersNav");
  if(link){link.textContent="تابع طلبك"+(total?" ("+total+")":"");link.setAttribute("aria-label","تابع طلبك · طلباتي والإشعارات"+(total?" "+total:""));}
  const count=$("trackingTotal");if(count)count.textContent=records.length.toLocaleString("ar-EG");
  const pending=$("trackingUnread");if(pending)pending.textContent=total.toLocaleString("ar-EG");
 }
 function pop(message){
  if(!enableNative||!("Notification" in window)||Notification.permission!=="granted")return;
  try{new Notification("TEKO STORE — تحديث طلبك",{body:message,tag:"teko-customer-status"});}catch{}
 }
 async function poll(){
  if(loading)return;
  records=read();if(!records.length){updateBadge();render();return;}
  loading=true;
  const refresh=$("trackingRefresh");
  if(refresh){refresh.disabled=true;refresh.textContent="جاري التحديث…"}
  const pending=records.map(r=>({...r})),updates=new Map();
  try{
   await Promise.all(Array.from({length:3},async()=>{
   while(pending.length){
    const r=pending.shift();
    try{
     const result=await request({action:"customerFeed",trackingToken:r.token});
     const eventId=Math.max(0,...(result.events||[]).map(e=>Number(e.id)||0));
     const status=String(result.order?.status||"");
     if(result.order?.order_code!==r.code||!Object.hasOwn(statusLabels,status))throw Error("Unavailable");
     if(r.lastEventId>0&&eventId>r.lastEventId){
      const next=(result.events||[]).filter(e=>Number(e.id)>r.lastEventId).length;
      r.unread=(Number(r.unread)||0)+next;
      pop(r.code+" — "+statusLabels[status]);
     }
     r.lastEventId=Math.max(eventId,Number(r.lastEventId)||0);
     r.currentStatus=status;r.events=(result.events||[]).slice(0,30)
       .map(e=>({id:e.id,status:e.status,created_at:e.created_at,event_type:e.event_type}));
     r.updated_at=result.order?.updated_at||"";
     r.failed=false;
    }catch{r.failed=true;}finally{updates.set(r.token,r)}
   }
   }));
   const fresh=read();
   records=fresh.map(item=>{
    const next=updates.get(item.token);
    if(!next||item.lastEventId>next.lastEventId)return item;
    if(item.lastEventId===next.lastEventId)next.unread=item.unread;
    return next;
   });
   save();
  }finally{
   loading=false;if(refresh){refresh.disabled=false;refresh.textContent="تحديث حالات الطلبات"}
   updateBadge();render();
  }
 }
 function el(tag,text,className){
  const node=document.createElement(tag);if(text!==undefined)node.textContent=esc(text);
  if(className)node.className=className;return node;
 }
 function displayDate(value){
  try{return new Intl.DateTimeFormat("ar-EG",{dateStyle:"medium",timeStyle:"short"}).format(new Date(value));}
  catch{return "—";}
 }
 function render(){
  if(!trackingPage)return;
  const root=$("trackingOrders");root.replaceChildren();
  if(!records.length){
   const empty=el("div",undefined,"tracking-empty");
   empty.append(el("h2","ما عندكش طلبات محفوظة على الجهاز ده"),
    el("p","بعد تسجيل الأوردر بنجاح، هتلاقيه هنا وتتابع حالته وإشعاراته. لو غيرت الجهاز أو مسحت بيانات المتصفح، سجل المتابعة المحلي مش هينتقل تلقائيًا."));
   empty.append(support());root.append(empty);return;
  }
  for(const r of records){
   const card=el("article",undefined,"tracking-card");
   const header=el("div",undefined,"tracking-card-head");
   const title=el("h2",r.code);
   const status=el("span",statusLabels[r.currentStatus]||"جاري المراجعة","tracking-status");
   header.append(title,status);card.append(header);
   if(r.failed)card.append(el("p","دي آخر حالة محفوظة. تعذّر التحديث، وهنحاول تاني تلقائيًا.","tracking-note"));
   else card.append(el("p",r.updated_at?"آخر تحديث: "+displayDate(r.updated_at):"حالة الطلب محفوظة بشكل آمن.","tracking-note"));
   if(!r.failed&&hints[r.currentStatus])card.append(el("p",hints[r.currentStatus],"trackHint"));
   const current=steps.indexOf(r.currentStatus);
   if(current>=0){
    const bar=el("ol",undefined,"trackSteps");
    bar.setAttribute("aria-label",r.failed?"آخر حالة محفوظة":"مراحل الطلب");
    steps.forEach((key,i)=>{
     const li=el("li",statusLabels[key],i<=current?"active":"");
     if(i===current)li.setAttribute("aria-current","step");
     bar.append(li);
    });card.append(bar);
   }
   const list=el("ol",undefined,"tracking-timeline");
   for(const event of (r.events||[])){
    const item=el("li");
    item.append(el("strong",statusLabels[event.status]||"تحديث الطلب"),
      el("time",displayDate(event.created_at)));
    list.append(item);
   }
   if(!list.children.length)list.append(el("li","تفاصيل التتبع هتظهر بعد تحديث الطلب."));
   card.append(list);
   const actions=el("div",undefined,"tracking-actions");
   const readBtn=el("button","تم الاطلاع على الإشعارات","tracking-alt");
   readBtn.type="button";
   readBtn.disabled=!(r.unread>0);
   readBtn.addEventListener("click",()=>{
    records=read();const item=records.find(x=>x.token===r.token);if(item)item.unread=0;save();updateBadge();render();
   });
   actions.append(support(r.code));if(r.unread>0)actions.append(readBtn);card.append(actions);root.append(card);
  }
 }
 const enableBtn=$("enableCustomerAlerts");
 if(enableBtn)enableBtn.addEventListener("click",async()=>{
  const result=$("trackingNotice");
  if(!("Notification" in window)||!window.isSecureContext){
   result.textContent="المتصفح ده لا يدعم التنبيهات المباشرة. حالة الطلب هتفضل ظاهرة هنا.";return;
  }
  try{
   const permission=await Notification.requestPermission();
   enableNative=permission==="granted";
   result.textContent=enableNative?
    "تم تفعيل إشعارات المتصفح أثناء فتح صفحات TEKO على هذا الجهاز.":
    "إذن التنبيهات غير مفعل. متابعة الحالات داخل الصفحة هتفضل شغالة.";
   if(enableNative){try{localStorage.setItem("teko-customer-alert-permission","1");}catch{}}
  }catch{result.textContent="لم يتمكن المتصفح من تفعيل التنبيهات.";}
 });
 if($("trackingRefresh"))$("trackingRefresh").addEventListener("click",()=>void poll());
 window.TEKO_CUSTOMER_NOTIFICATIONS={async bind(info){
   let ok=false;
   try{ok=await bind(info);return ok}
   finally{shortcut(info.code,ok)}
  },poll};
 if(trackingPage){
  document.querySelector(".lead").textContent="طلباتك المسجّلة من نفس المتصفح بتظهر هنا. الحالة بتتحدّث كل ٤٥ ثانية والصفحة مفتوحة، وتقدر تحدّثها بنفسك في أي وقت.";
  const style=el("style",`
  .trackSteps{list-style:none;margin:16px 0;padding:0;display:flex;gap:4px}
  .trackSteps li{flex:1;text-align:center;border-top:5px solid #543b4b;padding:8px 0 0;color:#bfaeb8;font-size:clamp(10px,2.6vw,12px);line-height:1.6}
  .trackSteps li.active{border-color:#ff405e;color:#fff}
  .trackSteps li[aria-current]{font-weight:900;color:#ff98aa}
  .trackHint{font-size:13px;line-height:1.8;margin:10px 0;color:#f8d9e3}
  .tracking-alt{display:inline-block}.tracking-empty a{margin-top:12px}
  .tracking-card-head h2{direction:ltr;overflow-wrap:anywhere}
  `);document.head.append(style);
 }
 try{enableNative=localStorage.getItem("teko-customer-alert-permission")==="1"}catch{}
 window.addEventListener("storage",e=>{if(e.key===STORE_KEY||e.key===null){records=read();updateBadge();render()}});
 updateBadge();
 render();if(records.length)void poll();
 setInterval(()=>{if(document.visibilityState==="visible"&&(records.length||read().length))void poll();},45000);
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&read().length)void poll();});
})();
