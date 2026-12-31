'use strict';
// Direct order requests: Supabase RPC only, no customer details in localStorage.
const DirectOrders=(()=>{
 let accessToken=null,requestKey=null;
 const config=window.VELNQO_BACKEND||{};
 const ready=()=>config.activated===true && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.url||'') && /^sb_publishable_[a-zA-Z0-9_-]+$/.test(config.publishableKey||'');
 const testing=()=>config.testMode===true;
 const base=()=>config.url.replace(/\/$/,'');
 async function api(path,body,token=null){
   if(!ready())throw new Error('Backend not activated');
   const headers={'apikey':config.publishableKey,'Content-Type':'application/json'};
   if(token)headers.Authorization='Bearer '+token;
   const response=await fetch(base()+path,{method:'POST',headers,body:JSON.stringify(body)});
   const data=await response.json().catch(()=>null);
   if(!response.ok)throw new Error(response.status===401||response.status===403?'Access denied or session expired.':'Request could not be completed. Please try again.');
   return data;
 }
 const rpc=(name,body,token=null)=>api('/rest/v1/rpc/'+name,body,token);
 function artPreview(src){
   if(!src)return Promise.resolve('');
   return new Promise(resolve=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=360;c.height=360;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,360,360);const r=Math.min(360/img.width,360/img.height);ctx.drawImage(img,(360-img.width*r)/2,(360-img.height*r)/2,img.width*r,img.height*r);let out=c.toDataURL('image/jpeg',.65);if(out.length>100000)out=c.toDataURL('image/jpeg',.3);resolve(out.length<=100000?out:'')};img.onerror=()=>resolve('');img.src=src});
 }
 const statuses=['New','Reviewing','Quoted','Confirmed','Cancelled','Fulfilled'];
 function unavailable(admin=false){
   return '<section class="wrap">'+title(admin?'Private order workspace':'Direct order request','Secure central order collection')+'<div class="panel stack"><h2>Connection pending</h2><p>The direct order system is prepared but not connected to an active database. No customer information is collected here yet.</p>'+(admin?'<a class="outline" href="#admin">Open sample business workspace</a>':'<a class="button" href="#request">Use the existing order request form</a>')+'</div></section>'
 }
 function checkout(){
   if(!ready())return unavailable();
   if(testing()){
     const selection=cart.length?cart.map(p=>({code:p.id,name:(seeds.find(q=>q.id===p.id)?.name||(p.id==='box'?'Sample gift box':'Sample item')),qty:Math.min(50,Math.max(1,Number(p.qty)||1)),tile:p.tile})).slice(0,10):[{code:'p0',name:'Sample kurti',qty:1,tile:0}];
     return '<section class="wrap">'+title('Try VELNQO checkout','Preview the full order flow without sharing personal information.')+'<div class="notice" style="margin-bottom:24px"><b>Pre-launch test only.</b> No real order, payment or personal information is sent. Sample product information and dummy contact details only are saved to the database.</div><div class="two-col"><form class="panel stack" id="directRequest"><h2>Customer details (sample)</h2><label>Name<input value="VELNQO Test Customer" readonly></label><label>Email<input value="velnqo-checkout-test@example.invalid" readonly></label><div class="controls"><label>City<input value="Test City" readonly></label><label>PIN<input value="123456" readonly></label></div><p class="small">When the real store launches, customers will be able to enter their own details here.</p><button class="button" id="directSubmit">Send test order request</button><p id="directStatus" role="status" class="small"></p></form><div class="panel stack"><h2>Order preview</h2>'+selection.map(p=>'<div class="request-item">'+photo(p.tile)+'<div><strong>'+esc(p.name)+'</strong><p class="small">Quantity: '+p.qty+' · Sample</p></div></div>').join('')+'<p class="small">Personalised artwork is not sent during this test. Final price, actual delivery and payment will be confirmed after launch.</p><a class="link" href="#request">Use existing order enquiry form instead</a><a class="outline" href="#orders-admin">Private order workspace</a></div></div></section>'
   }
   if(!cart.length)return cartPage();
   return '<section class="wrap">'+title('Request an order','Submit your selected items in one request. No payment required.')+'<div class="two-col"><form class="panel stack" id="directRequest"><div class="notice">Product designs and prices are illustrative. Our team will confirm availability, final quote and delivery before accepting an order. Do not submit real details while testing.</div><label>Full name<input name="name" autocomplete="name" minlength="2" maxlength="80" required></label><label>Email<input name="email" type="email" autocomplete="email" maxlength="150" required></label><label>Mobile number<input name="phone" type="tel" pattern="[0-9]{10}" maxlength="10" autocomplete="tel-national" required></label><div class="controls"><label>City<input name="city" autocomplete="address-level2" minlength="2" maxlength="80" required></label><label>PIN code<input name="pin" pattern="[1-9][0-9]{5}" inputmode="numeric" maxlength="6" autocomplete="postal-code" required></label></div><label>Special instructions<textarea name="notes" maxlength="500" placeholder="Optional"></textarea></label><label class="check-row"><input name="consent" type="checkbox" required>My details may be used by VELNQO for this order request only. <a class="link" href="#policies">Privacy & terms</a></label><button class="button" id="directSubmit">Send order request</button><p id="directStatus" role="status" class="small"></p></form><div class="panel stack"><h2>Your selection</h2>'+cart.map(p=>'<div class="row"><span>'+esc(p.name)+' × '+p.qty+'<br><span class="small">'+esc(p.variant||'Standard')+' · '+esc(p.colour||'Original')+'</span></span>'+(p.design?'<img class="design-thumb" src="'+esc(p.design)+'" alt="Artwork preview">':'')+'</div>').join('')+'<p class="small">Selected products and artwork previews are sent with the request automatically. Exact manufacturing artwork and prices will be confirmed separately.</p></div></div></section>'
 }
 function bindCheckout(){
   const form=document.getElementById('directRequest');if(!form)return;
   requestKey=crypto.randomUUID();
   form.onsubmit=async e=>{
     e.preventDefault();if(!form.reportValidity())return;
     const btn=document.getElementById('directSubmit'),status=document.getElementById('directStatus');btn.disabled=true;status.textContent='Sending request…';
     try{
       const data=testing()?{name:'VELNQO SYSTEM TEST - DO NOT FULFIL',email:'velnqo-checkout-test@example.invalid',phone:'0000000000',city:'TEST ONLY',pin:'123456',notes:'Website checkout test only - no customer data.'}:Object.fromEntries(new FormData(form));
       const items=testing()?(cart.length?cart.slice(0,10).filter(p=>/^(p[0-9]+|box)$/.test(p.id)).map(p=>({code:p.id,name:'TEST '+(seeds.find(q=>q.id===p.id)?.name||(p.id==='box'?'Sample gift box':'Sample item')),qty:Math.min(50,Math.max(1,Number(p.qty)||1)),variant:'Sample',colour:'Sample',message:'Dummy request',artwork:''})):[{code:'p0',name:'TEST sample kurti',qty:1,variant:'M',colour:'Original',message:'Dummy request',artwork:''}]):await Promise.all(cart.map(async p=>({code:p.id,name:p.name,qty:p.qty,variant:p.variant||'Standard',colour:p.colour||'Original',message:p.message||'',artwork:await artPreview(p.design)})));
       const result=await rpc('velnqo_submit_request',{p:{...data,consent:true,request_key:requestKey,items}});
       if(!result?.id)throw new Error('No receipt returned');
       if(!testing()){cart=[];save('cart',cart);update()}
       app.innerHTML='<section class="wrap"><div class="panel stack"><h1>'+ (testing()?'Test request received':'Request received') +'</h1><p>Your request ID:</p><strong class="receipt-id">'+esc(result.id)+'</strong><p>'+ (testing()?'Dummy record saved. No real customer information or payment was sent.':'Save this ID. VELNQO will contact you to confirm your design, availability, price and delivery. This is not a paid order.') +'</p><a class="button" href="#shop">Continue browsing</a></div></section>';
     }catch(err){status.textContent=err.message||'Could not send. Please try again.';btn.disabled=false}
   }
 }
 const categories=['Printed Kurti','Customized Kurti','Printed T-shirt','Customized T-shirt','Printed Mobile Cover','Customized Mobile Cover','Customized Gift','Customized Keychain','Printed Lower','Customized Lower','Customized Mug','Customized Bottle','Customized Sipper','Customized Cap','Customized Gift Hamper','Other'];
 const categoryMap=['Printed Kurti','Customized Kurti','Customized T-shirt','Printed Lower','Customized Cap','Printed Mobile Cover','Customized Mobile Cover','Customized Mug','Customized Bottle','Customized Sipper','Customized Keychain','Customized Gift Hamper'];
 function enquiry(productId){
   const selected=productId||cart[0]?.id||'';
   const category=selected==='box'?'Customized Gift Hamper':(/^p[0-9]+$/.test(selected)?categoryMap[Number(selected.slice(1))]:'')||'';
   const item=cart.find(p=>p.id===selected)||seeds.find(p=>p.id===selected);
   const initial=item?'Interested in: '+item.name+(item.variant?' · '+item.variant:'')+(item.colour?' · '+item.colour:'')+(item.message?' · '+item.message:''):'';
   return '<section class="wrap">'+title('Make it yours.','Tell us what you have in mind. We’ll confirm the details by email.')+'<div class="two-col"><form class="panel stack" id="enquiryForm"><h2>Custom Order Enquiry</h2><label>Full name<input name="name" autocomplete="name" minlength="2" maxlength="80" required placeholder="Your name"></label><label>Email address<input name="email" type="email" autocomplete="email" maxlength="150" required placeholder="you@example.com"></label><label>Choose a product<select name="category" required><option value="">Select your product</option>'+categories.map(c=>'<option '+(c===category?'selected':'')+'>'+c+'</option>').join('')+'</select></label><label>Quantity<input name="quantity" type="number" min="1" max="100" step="1" value="'+Math.min(100,Math.max(1,Number(item?.qty)||1))+'" required></label><label>Your customisation idea<textarea name="notes" maxlength="500" rows="4" placeholder="Name, print idea, colour, size, phone model, occasion… (optional)">'+esc(initial.slice(0,500))+'</textarea></label><div style="position:absolute;left:-10000px" aria-hidden="true"><label>Leave empty<input name="website" tabindex="-1" autocomplete="off"></label></div><label class="check-row"><input name="consent" type="checkbox" required>I agree that VELNQO may use my name, email and enquiry to respond to this request.</label><button type="submit" class="button" id="enquirySubmit" disabled>Send enquiry</button><p id="enquiryStatus" role="status" aria-live="polite" class="small">Checking availability…</p></form><div class="panel stack"><span class="eyebrow">Create · Customize · Gift</span><img src="velnqo-brand.webp" alt="VELNQO — Wear the Vibe" style="width:100%;border-radius:12px"><h2>How it works</h2><p>1. Share your product and idea.<br>2. We reply by email to discuss availability, design and pricing.<br>3. Decide whether to proceed after receiving your quote.</p><div class="notice">This is a quote enquiry, not a confirmed order. Our catalogue and prices are samples. No payment, delivery address or artwork upload is required.</div><p class="small">Your details are stored in our private request database for authorised team members to review. Do not include payment details, sensitive information or private photos. <a class="link" href="#policies">Privacy & terms</a></p></div></div></section>';
 }
 async function bindEnquiry(){
   const form=document.getElementById('enquiryForm');if(!form)return;
   const btn=form.querySelector('#enquirySubmit'),status=form.querySelector('#enquiryStatus');
   let key=crypto.randomUUID(),lastPayload='';
   try{if(await rpc('velnqo_enquiry_available',{})!==true)throw new Error();if(!form.isConnected)return;btn.disabled=false;status.textContent='No payment or customer account needed.'}
   catch{status.textContent='Enquiries are not available yet. Please check back soon.';return}
   form.onsubmit=async e=>{
     e.preventDefault();if(btn.disabled||!form.reportValidity())return;
     let data=Object.fromEntries(new FormData(form));data.consent=data.consent==='on';
     const serialized=JSON.stringify(data);if(lastPayload&&lastPayload!==serialized)key=crypto.randomUUID();lastPayload=serialized;
     btn.disabled=true;status.textContent='Sending your enquiry…';
     try{
       const result=await rpc('velnqo_submit_enquiry',{p:{...data,request_key:key}});
       if(!result?.id)throw new Error('No receipt returned');
       if(!form.isConnected)return;
       Receipt.show(result.id,'Custom product enquiry');
     }catch{status.textContent='Could not send your enquiry. Check your connection or try again later. No payment has been taken.';btn.disabled=false}
   };
 }
 function admin(){
   if(!ready())return unavailable(true);
   return '<section class="wrap">'+title('Private orders','For authorised VELNQO team members only.')+'<div id="directAdminBody" class="stack">'+(accessToken?'<p class="muted">Loading requests…</p>':'<form id="directLogin" class="panel stack" style="max-width:520px"><h2>Admin sign in</h2><label>Email<input type="email" name="email" required autocomplete="username"></label><label>Password<input type="password" name="password" required autocomplete="current-password"></label><button class="button">Sign in</button><p id="directLoginStatus" role="status" class="small"></p></form>')+'</div></section>'
 }
 function safeCell(value){
   let v=String(value??'');if(/^[\s]*[=+@-]/.test(v)||/^[\t\r\n]/.test(v))v="'"+v;
   return '"'+v.replace(/"/g,'""')+'"'
 }
 function orderCard(r){
   return '<article class="panel stack"><div class="row"><strong>'+esc(r.customer_name)+'</strong><span class="tag">'+(r.request_type==='enquiry'?'Enquiry':'Sample / test')+'</span><label>Status<select data-request-status="'+esc(r.id)+'">'+statuses.map(s=>'<option '+(s===r.status?'selected':'')+'>'+s+'</option>').join('')+'</select></label></div><p class="small">'+esc(r.id)+' · '+esc(new Date(r.created_at).toLocaleString('en-IN'))+'</p><p>'+esc(r.customer_email)+(r.customer_phone?' · '+esc(r.customer_phone):'')+(r.city?'<br>'+esc(r.city)+' · '+esc(r.pin):'')+'</p>'+r.items.map(p=>'<div class="request-item"><div>'+((p.artwork||'').startsWith('data:image/jpeg;base64,')?'<img class="design-thumb" src="'+esc(p.artwork)+'" alt="Artwork preview">':'')+'</div><div><strong>'+esc(p.name)+' × '+esc(p.qty)+'</strong><p class="small">'+esc(p.code)+' · '+esc(p.variant)+' · '+esc(p.colour)+'</p><p>'+esc(p.message||'')+'</p></div></div>').join('')+(r.payment_preference&&r.payment_preference!=='Not specified'?'<p>Payment preference: '+esc(r.payment_preference)+' (not paid)</p>':'')+(r.notes?'<p>Notes: '+esc(r.notes)+'</p>':'')+'</article>'
 }
 async function loadAdmin(){
   const body=document.getElementById('directAdminBody');if(!body)return;
   try{
     const rows=await rpc('velnqo_admin_list',{},accessToken);
     if(!Array.isArray(rows))throw new Error('Invalid response');
     if(!body.isConnected)return;
     body.innerHTML='<div class="row"><h2>Order requests</h2><div class="actions"><button class="outline" id="refreshDirect">Refresh</button><button class="outline" id="logoutDirect">Sign out</button></div></div><div class="stats"><div class="stat"><span class="small">Latest requests</span><strong>'+rows.length+'</strong></div><div class="stat"><span class="small">New / reviewing</span><strong>'+rows.filter(r=>r.status==='New'||r.status==='Reviewing').length+'</strong></div><div class="stat"><span class="small">Confirmed / fulfilled</span><strong>'+rows.filter(r=>r.status==='Confirmed'||r.status==='Fulfilled').length+'</strong></div></div><div class="panel stack"><div class="controls"><label>Find request<input id="directSearch" placeholder="ID, name, product"></label><label>Request type<select id="directType"><option value="enquiry">Customer enquiries</option><option value="">All requests</option><option value="sample">Sample / test</option></select></label><label>Status<select id="directFilter"><option value="">All statuses</option>'+statuses.map(s=>'<option>'+s+'</option>').join('')+'</select></label></div><div class="row"><span id="directCount" class="small"></span><button class="outline" id="exportDirect">Export filtered CSV</button></div><p class="small">Latest 100 requests only. Export contains customer contact data: keep it private. Requests are not revenue; no payment has been verified.</p></div><div id="directList" class="stack"></div>';
     const search=document.getElementById('directSearch'),filter=document.getElementById('directFilter'),type=document.getElementById('directType'),list=document.getElementById('directList');
     function selected(){const q=search.value.trim().toLowerCase();return rows.filter(r=>(!type.value||(r.request_type==='enquiry'?'enquiry':'sample')===type.value)&&(!filter.value||r.status===filter.value)&&(!q||[r.id,r.customer_name,r.customer_email,...r.items.map(p=>p.name)].join(' ').toLowerCase().includes(q)))}
     function paint(){const visible=selected();document.getElementById('directCount').textContent=visible.length+' matching requests';list.innerHTML=visible.length?visible.map(orderCard).join(''):'<div class="empty">No matching requests.</div>';
       list.querySelectorAll('[data-request-status]').forEach(s=>s.onchange=async()=>{s.disabled=true;try{if(!await rpc('velnqo_admin_status',{p_id:s.dataset.requestStatus,p_status:s.value},accessToken))throw new Error('Not found');const record=rows.find(r=>r.id===s.dataset.requestStatus);if(record)record.status=s.value;toast('Request status updated');await loadAdmin()}catch{toast('Could not update status');await loadAdmin()}})}
     search.oninput=paint;filter.onchange=paint;type.onchange=paint;paint();
     document.getElementById('exportDirect').onclick=()=>{const csv=[['Request ID','Type','Created','Customer','Email','Phone','City','PIN','Status','Items','Notes'].map(safeCell).join(','),...selected().map(r=>[r.id,r.request_type||'sample',r.created_at,r.customer_name,r.customer_email,r.customer_phone,r.city,r.pin,r.status,r.items.map(p=>p.name+' x '+p.qty).join('; '),r.notes].map(safeCell).join(','))].join('\r\n');download('VELNQO-private-requests.csv','data:text/csv;charset=utf-8,'+encodeURIComponent(csv))};
     document.getElementById('refreshDirect').onclick=loadAdmin;
     document.getElementById('logoutDirect').onclick=async()=>{const token=accessToken;accessToken=null;try{await api('/auth/v1/logout',{},token)}catch{}render()};
   }catch(err){accessToken=null;if(!body.isConnected)return;body.innerHTML='<div class="notice">Could not access private orders. Sign in again with an authorised team account.</div><button class="outline" id="retryDirect">Return to sign in</button>';document.getElementById('retryDirect').onclick=()=>render()}
 }
 function bindAdmin(){
   if(!ready())return;
   if(accessToken){loadAdmin();return}
   const f=document.getElementById('directLogin');if(!f)return;
   f.onsubmit=async e=>{e.preventDefault();const status=document.getElementById('directLoginStatus'),button=f.querySelector('button');button.disabled=true;status.textContent='Signing in…';try{const data=await api('/auth/v1/token?grant_type=password',Object.fromEntries(new FormData(f)));if(!data?.access_token)throw new Error();accessToken=data.access_token;f.reset();await loadAdmin()}catch{status.textContent='Unable to sign in. Check your credentials and team access.';button.disabled=false}}
 }
 return {ready,testing,checkout,bindCheckout,enquiry,bindEnquiry,admin,bindAdmin};
})();
