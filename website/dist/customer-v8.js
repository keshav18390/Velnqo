'use strict';
// Auth and design requests use the existing Supabase project and explicit API grants.
const CustomerV8=(()=>{
 const cfg=window.VELNQO_BACKEND||{};
 const SESSION_KEY='velnqo_customer_auth_v1';
 let token=null,refreshToken=null,expiresAt=0,profile=null,refreshPromise=null;
 const readSession=()=>{try{const s=JSON.parse(sessionStorage.getItem(SESSION_KEY)||'null');if(s?.access_token&&s?.refresh_token){token=s.access_token;refreshToken=s.refresh_token;expiresAt=Number(s.expires_at||0);return true}}catch{}return false};
 const saveSession=(s)=>{token=s.access_token||token;refreshToken=s.refresh_token||refreshToken;expiresAt=Number(s.expires_at||((Date.now()/1000)+(s.expires_in||3600)));try{sessionStorage.setItem(SESSION_KEY,JSON.stringify({access_token:token,refresh_token:refreshToken,expires_at:expiresAt}))}catch{}};
 const clearSession=()=>{token=null;refreshToken=null;expiresAt=0;profile=null;try{sessionStorage.removeItem(SESSION_KEY)}catch{}};
 const api=async(path,body,auth=token)=>{
   if(!cfg.url||!cfg.publishableKey)throw new Error('Authentication service is not configured');
   const headers={'apikey':cfg.publishableKey,'Content-Type':'application/json'};
   if(auth)headers.Authorization='Bearer '+auth;
   const r=await fetch(cfg.url.replace(/\/$/,'')+path,{method:'POST',headers,body:JSON.stringify(body)});
   const d=await r.json().catch(()=>null);if(!r.ok)throw new Error(d?.msg||d?.message||d?.error_description||'Request failed');return d;
 };
 const refreshSession=async()=>{
   if(!refreshToken)throw new Error('Session expired');
   if(refreshPromise)return refreshPromise;
   refreshPromise=(async()=>{const d=await api('/auth/v1/token?grant_type=refresh_token',{refresh_token:refreshToken},null);if(!d?.access_token||!d?.refresh_token)throw new Error('Session refresh failed');saveSession(d);return d.access_token})().finally(()=>{refreshPromise=null});
   return refreshPromise;
 };
 const validToken=async()=>{
   if(!token&&!readSession())return null;
   if(expiresAt&&Date.now()/1000>expiresAt-60)await refreshSession();
   return token;
 };
 const rpc=async(name,data={},auth=token)=>{
   if(auth!==null){await validToken();return api('/rest/v1/rpc/'+name,data,token)}
   return api('/rest/v1/rpc/'+name,data,null);
 };
 const available=async()=>{try{return await rpc('velnqo_studio_available',{},null)===true}catch{return false}};
 async function hydrate(){await validToken();profile=await rpc('velnqo_customer_profile');return profile}
 function account(){
   return '<section class="wrap">'+title('Your VELNQO account','Saved profile and private enquiry history.')+'<div id="customerAccount" class="stack"><div class="panel stack">Checking secure account service…</div></div></section>';
 }
 async function bindAccount(){
   const body=$('#customerAccount');if(!body)return;
   if(!await available()){if(body.isConnected)body.innerHTML='<div class="panel stack"><h2>Customer accounts are not activated yet</h2><p>The sign-in interface is prepared, but the required customer-profile database migration and Supabase Auth settings must be enabled before customers can create accounts.</p><a class="button" href="#enquire">Continue as guest</a></div>';return}
   if(!body.isConnected)return;
   try{await validToken()}catch{clearSession()}
   if(token){
      try{await hydrate();const rows=await rpc('velnqo_customer_requests');if(!body.isConnected)return;
       body.innerHTML='<div class="two-col"><form id="saveCustomer" class="panel stack"><h2>Your profile</h2><label>Name<input required minlength="2" maxlength="80" name="name" value="'+esc(profile.name)+'"></label><label>Verified email<input value="'+esc(profile.email)+'" readonly></label><button class="button">Save profile</button><p id="customerStatus" role="status"></p><button type="button" class="outline" id="customerLogout">Sign out</button></form><div class="panel stack"><h2>Your requests</h2>'+(rows.length?rows.map(r=>'<div class="panel"><span class="tag">'+esc(r.status)+'</span><p class="small">'+esc(r.id)+' · '+esc(new Date(r.created_at).toLocaleDateString('en-IN'))+'</p>'+r.items.map(i=>'<p>'+esc(i.name)+' × '+esc(i.qty)+'</p>').join('')+'<p class="small">Quote request only · '+esc(r.payment_preference)+'</p>'+LaunchExperience.timeline(r.status)+'</div>').join(''):'<p>No account-linked requests yet.</p>')+'<a class="button" href="#shop">Browse products</a></div></div>';
       $('#saveCustomer').onsubmit=async e=>{e.preventDefault();try{profile=await rpc('velnqo_customer_save_profile',{p_name:new FormData(e.target).get('name')});$('#customerStatus').textContent='Profile saved.'}catch{$('#customerStatus').textContent='Could not save profile.'}};
       $('#customerLogout').onclick=async()=>{const t=token;try{await api('/auth/v1/logout',{},t)}catch{}clearSession();if(body.isConnected)bindAccount()};return
      }catch{clearSession()}
   }
   body.innerHTML='<div class="two-col"><form class="panel stack" id="customerLogin"><h2>Welcome back</h2><label>Email<input type="email" name="email" required autocomplete="username"></label><label>Password<input type="password" name="password" required autocomplete="current-password" minlength="8"></label><button class="button" type="submit">Sign in</button><button class="outline" type="button" id="createCustomer">Create an account</button><button class="link" type="button" id="forgotCustomerPassword">Forgot password?</button><p id="customerStatus" role="status" aria-live="polite" class="small"></p></form><div class="panel stack"><h2>Your VELNQO account</h2><p>Create an account to save your profile and view design enquiries linked to your verified email. You can also continue as a guest.</p><ul><li>Secure email and password sign-in</li><li>Email verification for new accounts</li><li>Private enquiry history</li><li>Sign out from shared devices</li></ul><a href="#enquire" class="outline">Continue without an account</a></div></div>';
   const f=$('#customerLogin');let register=false;const create=$('#createCustomer');
   create.onclick=()=>{register=!register;f.querySelector('h2').textContent=register?'Create your account':'Welcome back';f.querySelector('button[type="submit"]').textContent=register?'Register':'Sign in';create.textContent=register?'Already have an account?':'Create an account';f.elements.password.autocomplete=register?'new-password':'current-password';$('#forgotCustomerPassword').hidden=register};
   $('#forgotCustomerPassword').onclick=async()=>{const email=f.elements.email.value.trim(),status=$('#customerStatus');if(!email){status.textContent='Enter your email address first.';f.elements.email.focus();return}const btn=$('#forgotCustomerPassword');btn.disabled=true;try{await api('/auth/v1/recover',{email,redirect_to:location.origin+location.pathname+'#account'},null);status.textContent='If an account exists, a password-reset email has been sent.'}catch{status.textContent='Could not request a password reset. Check the email and try again.'}finally{btn.disabled=false}};
   f.onsubmit=async e=>{e.preventDefault();const status=$('#customerStatus'),data=Object.fromEntries(new FormData(f));const btn=f.querySelector('button[type="submit"]');btn.disabled=true;status.textContent=register?'Creating your account…':'Signing in…';
    try{if(register){const d=await api('/auth/v1/signup',data,null);f.reset();status.textContent=d?.identities?.length===0?'An account may already exist. Try signing in or resetting your password.':'Account request received. Check your inbox and verify your email before signing in.'}
    else{const d=await api('/auth/v1/token?grant_type=password',data,null);if(!d?.access_token||!d?.refresh_token)throw new Error('Sign-in response incomplete');saveSession(d);await hydrate();f.reset();if(body.isConnected)bindAccount()}}
    catch(err){clearSession();status.textContent=register?(err.message==='Request failed'?'Registration is unavailable. Check Supabase email sign-up settings.':'Could not create the account. Check the details and try again.'):'Sign-in failed. Check your email, password and email-verification status.'}finally{btn.disabled=false}};
 }
 function checkout(){
   if(!cart.length)return cartPage();
   const sample=cart.reduce((a,x)=>a+x.price*x.qty,0);
   return '<section class="wrap">'+title('Your custom order request','Send your selected designs and preferences. Final quote and payment are confirmed by our team.')+'<div class="two-col"><form id="studioRequest" class="panel stack"><h2>Contact and preferences</h2><p class="small">'+(profile?'Signed in with '+esc(profile.email):'Continue as guest, or <a href="#account">sign in to save your enquiry history</a>.')+'</p><label>Full name<input name="name" required minlength="2" maxlength="80" autocomplete="name" value="'+esc(profile?.name||'')+'"></label><label>Email<input name="email" required type="email" maxlength="150" autocomplete="email" value="'+esc(profile?.email||'')+'" '+(profile?'readonly':'')+'></label><label>Preferred payment (not charged)<select name="payment_preference"><option>Not specified</option><option>COD requested</option><option>Online requested</option></select></label><p class="small">COD and online payment availability will be confirmed before any order is accepted. No payment is taken here.</p><label>Additional instructions<textarea name="notes" maxlength="500" placeholder="Delivery preferences or design notes"></textarea></label><div style="position:absolute;left:-10000px" aria-hidden="true"><label>Leave empty<input name="website" tabindex="-1" autocomplete="off"></label></div><label class="check-row"><input name="consent" type="checkbox" required>I agree to send my contact details, selected products and small design previews to the VELNQO team for a quote, including storage of request details in its private Google Sheet if enabled. <a href="#policies">Privacy</a></label><button class="button" id="studioRequestSubmit" disabled>Submit design enquiry</button><p id="studioRequestStatus" role="status" class="small">Checking request service…</p><a class="outline" href="#enquire">Use the basic enquiry form instead</a></form><div class="panel stack"><h2>Your selection</h2>'+cart.map(p=>'<div class="request-item">'+((p.mockup||p.design)?'<img class="design-thumb" src="'+esc(p.mockup||p.design)+'" alt="Custom design preview">':photo(p.tile))+'<div><strong>'+esc(p.name)+' × '+p.qty+'</strong><p class="small">'+esc(p.variant||'Standard')+' · '+esc(p.colour||'Original')+'</p></div></div>').join('')+'<div class="row"><strong>Illustrative subtotal</strong><b>'+money(sample)+'</b></div><p class="small">Sample prices are not a final quote. Artwork is sent as a small preview only, not a manufacturing-ready print file.</p></div></div></section>';
 }
 async function shrink(src){
   if(!src)return '';return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=360;c.height=360;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,360,360);const k=Math.min(360/im.width,360/im.height);ctx.drawImage(im,(360-im.width*k)/2,(360-im.height*k)/2,im.width*k,im.height*k);let jpg=c.toDataURL('image/jpeg',.65);if(jpg.length>100000)jpg=c.toDataURL('image/jpeg',.3);if(jpg.length>100000)reject(new Error());else resolve(jpg)};im.onerror=reject;im.src=src});
 }
 async function bindCheckout(){
    const f=$('#studioRequest');if(!f)return;const btn=$('#studioRequestSubmit'),status=$('#studioRequestStatus');let key=crypto.randomUUID(),last='';
    if(!await available()){status.textContent='Design submission and payment preferences await database activation. Use the existing enquiry form; keep your downloaded design preview.';return}
    if(!f.isConnected)return;if(cart.length>5){status.textContent='Select up to 5 distinct items per enquiry. Remove extra items from your bag.';return}
    btn.disabled=false;status.textContent='Ready to submit a design enquiry.';
    f.onsubmit=async e=>{e.preventDefault();if(btn.disabled||!f.reportValidity())return;btn.disabled=true;status.textContent='Sending design previews…';
     try{const d=Object.fromEntries(new FormData(f));d.consent=d.consent==='on';const items=await Promise.all(cart.map(p=>({code:/^(p([0-9]|1[01])|box)$/.test(p.id)?p.id:'p'+Math.max(0,Math.min(11,Number(p.tile)||0)),name:p.name,qty:p.qty,variant:p.variant||'Standard',colour:p.colour||'Original',message:(p.designText||p.message||'').slice(0,160),artwork:shrink(p.mockup||p.design)})).map(async item=>({...item,artwork:await item.artwork})));
     const payload=JSON.stringify({...d,items});if(last&&last!==payload)key=crypto.randomUUID();last=payload;
     const receipt=await rpc('velnqo_submit_studio_enquiry',{p:{...d,items,request_key:key}});if(!receipt?.id)throw new Error();if(!f.isConnected)return;const selection=cart.map(p=>p.name+' × '+p.qty).join('; ');cart=[];save('cart',cart);update();
     Receipt.show(receipt.id,selection);
     }catch{status.textContent='Could not submit. Your bag remains saved. Please try again later.';btn.disabled=false}
    };
 }
 return {account,bindAccount,checkout,bindCheckout};
})();
