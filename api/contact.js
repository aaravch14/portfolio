let start=0, count=0;
module.exports=async(req,res)=>{
  const {SUPABASE_URL:url,SUPABASE_SECRET_KEY:key,CONTACT_FROM:from}=process.env;
  const token=(process.env.RESEND_API_KEY || process.env.resend || "").trim();
  const to=(process.env.CONTACT_TO || process.env.contact || "").trim();
  const ready=Boolean(key && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url));
  res.setHeader('Cache-Control','no-store');
  const fail=status=>res.status(status).json({saved:false});
  if(req.method==='GET')return res.json({ready, notificationsConfigured:Boolean(token && to)});
  if(req.method!=='POST')return fail(405);
  if(!/^application\/json\b/i.test(req.headers['content-type']||''))return fail(415);
  const data=req.body||{};
  const clean=v=>typeof v==='string'?v.trim():'';
  const name=clean(data.name), email=clean(data.email), message=clean(data.message);
  if(data.website||!name||name.length>80||/[\r\n]/.test(name)||!message||message.length>2000||
    email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||/[,;<>@]/.test(email.split('@')[0])||email.split('@').length!==2)return fail(400);
  if(!ready)return fail(503);
  if(Date.now()-start>60000){start=Date.now();count=0}
  if(++count>8)return fail(429);
  try{
    const db=await fetch(url.replace(/\/$/,'')+'/rest/v1/portfolio_messages',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(7000),
      headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({name,email,message})
    });
    if(!db.ok)return fail(502);
  }catch{return fail(502)}
  let notification='unconfigured';
  if(token&&to){
    try{
      const result=await fetch('https://api.resend.com/emails',{
        method:'POST',signal:AbortSignal.timeout(6000),
        headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify({from:from||'Portfolio <onboarding@resend.dev>',to:[to],reply_to:email,
          subject:'New portfolio message',text:[name,email,'',message].join('\n')})
      });
      notification=result.ok?'accepted':'rejected';
      if(!result.ok)console.warn('Notification failed',result.status);
    }catch{notification='unknown';console.warn('Notification unavailable')}
  }
  return res.status(201).json({saved:true,notification});
};
