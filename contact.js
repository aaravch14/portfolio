(()=>{
  const form=document.querySelector('#inquiry'), button=form.querySelector('button'), status=form.querySelector('output');
  let ready=false;
  fetch('/api/contact').then(r=>r.json()).then(data=>{
    if(data.ready){
      ready=true;
      button.textContent='Send message →';
      status.textContent='Your details will be saved so Aarav can reply.';
    }
  }).catch(()=>{});
  form.onsubmit=async e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(form));
    if(!data.name.trim()||!data.message.trim()){
      status.textContent='Please enter your name and message.';return;
    }
    if(!ready){
      const body=data.message+'\n\n'+data.name+'\n'+data.email;
      status.textContent='Press Send in your email app. If it didn’t open, use the address below.';
      window.open(document.querySelector('.email a').href+'?subject=Portfolio%20inquiry&body='+encodeURIComponent(body),'_blank','noopener');
      return;
    }
    button.disabled=true;
    status.textContent='Sending…';
    try{
      const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(18000)});
      if(!r.ok||!(await r.json()).saved)throw Error();
      status.textContent='Thanks! Your message has been saved for Aarav.';
      form.reset();
    }catch{status.textContent='Couldn’t confirm delivery. Please use the email address below.'}
    finally{button.disabled=false}
  };
})();
