// Install in a private spreadsheet from the VELNQO business Google account.
// Script Properties: SUPABASE_URL, PUBLISHABLE_KEY, SYNC_TOKEN, SHEET_ID.
// Optional SEND_ACK=true only after testing; sends receipt to verified account holders only.
// No passwords, payment credentials or uploaded artwork exported.
function velnqoSync() {
  const lock=LockService.getScriptLock();if(!lock.tryLock(1000))return;
  try {
    const prop=PropertiesService.getScriptProperties(),base=prop.getProperty('SUPABASE_URL'),key=prop.getProperty('PUBLISHABLE_KEY'),secret=prop.getProperty('SYNC_TOKEN'),id=prop.getProperty('SHEET_ID');
    if(!base||!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(base)||!key||!secret||!id)throw new Error('Configure private script properties first');
    const ss=SpreadsheetApp.openById(id),sheet=ss.getSheetByName('VELNQO Enquiries')||ss.insertSheet('VELNQO Enquiries');
    const header=['Reference','Received','Last updated','Customer','Email','Items','Status','Payment preference (not paid)','Verified account','Acknowledgement'];
    if(sheet.getLastRow()===0)sheet.appendRow(header);
    const safe=v=>{const t=String(v??'');return /^[\s]*[=+@-]/.test(t)||/^[\t\r\n]/.test(t)?"'"+t:t};
    let cursor=prop.getProperty('SYNC_CURSOR')||'1970-01-01T00:00:00Z',cursorId=prop.getProperty('SYNC_CURSOR_ID')||'00000000-0000-0000-0000-000000000000';
    const r=UrlFetchApp.fetch(base.replace(/\/$/,'')+'/rest/v1/rpc/velnqo_google_sync',{method:'post',headers:{apikey:key},contentType:'application/json',payload:JSON.stringify({p_token:secret,p_after:cursor,p_after_id:cursorId}),muteHttpExceptions:true});
    if(r.getResponseCode()!==200)throw new Error('Sync unavailable: '+r.getResponseCode());
    const rows=JSON.parse(r.getContentText());if(!Array.isArray(rows))throw new Error('Invalid result');
    const known=new Map();if(sheet.getLastRow()>1)sheet.getRange(2,1,sheet.getLastRow()-1,10).getValues().forEach((v,i)=>known.set(String(v[0]),{row:i+2,ack:v[9]}));
    const enabled=prop.getProperty('SEND_ACK')==='true',start=prop.getProperty('ACK_START')||'9999-01-01';
    for(const item of rows){
      let old=known.get(item.id),row=old?.row||sheet.getLastRow()+1;
      const summary=item.items.map(i=>i.name+' × '+i.qty+' / '+i.variant+' / '+i.colour).join('; ');
      const cells=[item.id,item.created_at,item.modified_at,item.name,item.email,summary,item.status,item.payment_preference,item.verified?'Yes':'No',old?.ack||''];
      sheet.getRange(row,1,1,10).setValues([cells.map(safe)]);
      if(enabled&&item.verified&&Date.parse(item.created_at)>=Date.parse(start)&&!old?.ack&&item.status==='New'&&MailApp.getRemainingDailyQuota()>0){
       // Mark before send to avoid repeated emails if execution is interrupted; investigate errors manually.
       sheet.getRange(row,10).setValue('Sending');SpreadsheetApp.flush();
       try{MailApp.sendEmail({to:item.email,subject:'VELNQO enquiry received | '+item.id,body:'Hi '+item.name+',\n\nWe received your custom order enquiry. Reference: '+item.id+'\nOur team will confirm your design, final price, payment options and estimated delivery. This is not a confirmed order or payment.\n\nTeam VELNQO | Wear the Vibe',name:'VELNQO'});sheet.getRange(row,10).setValue('Sent')}
       catch(e){sheet.getRange(row,10).setValue('Email error - check manually')}
      }
      cursor=item.modified_at;cursorId=item.id;
    }
    SpreadsheetApp.flush();prop.setProperties({SYNC_CURSOR:cursor,SYNC_CURSOR_ID:cursorId});
  } finally {lock.releaseLock()}
}
// Run once as the owner after successful manual sync. Time-driven, not instant.
function installVelnqoSyncTrigger() {
 if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='velnqoSync'))
  ScriptApp.newTrigger('velnqoSync').timeBased().everyMinutes(5).create();
}
