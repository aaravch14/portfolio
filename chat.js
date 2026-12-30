// Local nearest-neighbor classifier. Each example maps to a verified portfolio fact.
(() => {
  const facts = [
    ['who is aarav|introduce yourself|tell me about him|about aarav|profile summary|what does he do|job role|his name|bio|frontend developer',
     'Aarav Chaudhary is a frontend developer studying at Bennett University. He builds responsive websites with HTML and CSS.'],
    ['education|educational background|where does he study|studying|studies|university|college|school|student|where is he enrolled|bennett',
     'Aarav studies at Bennett University.'],
    ['skills|skill|technical skills|what can he do|tech stack|coding languages|programming languages|coding|technologies|what does he know|html css|tools|web development|responsive design',
     'Aarav builds responsive websites with HTML and CSS. He’s familiar with RAG and MCP and is learning about databases.'],
    ['projects|project|portfolio work|featured work|what has he built|made|created|show me his work|eat 2 fit|eat2fit|nutrition|menu|dishes|what did he build',
     'Aarav built Eat-2-Fit with HTML and CSS. It lets visitors compare the prices, ingredients and nutrition of six dishes.', '#work','See the project'],
    ['contact|hire|reach him|email|mail|connect|collaborate|work with him|get in touch|message',
     'You can email Aarav through the contact section.', '#contact','Go to contact'],
    ['github|repositories|repo|source code|github profile',
     'His GitHub username is aaravch14.', 'https://github.com/aaravch14','Visit GitHub'],
    ['currently learning|database|databases|what is he learning|working on now',
     'Aarav is learning how web apps store and retrieve data using databases.'],
    ['rag|mcp|retrieval augmented generation|model context protocol',
     'Aarav lists familiarity with retrieval-augmented generation (RAG) and the Model Context Protocol (MCP).'],
    ['strengths|qualities|soft skills|personality|traits',
     'Aarav describes himself as persistent, analytical, detail-oriented and curious. He tests layouts on phones and laptops.'],
    ['hi|hello|hey|howdy',
     'Hi! What would you like to know about Aarav?']
  ];
  const tokens = s => [...new Set(s.toLowerCase().replace(/['’]s\b/g,'').match(/[a-z0-9]+/g))]
    .filter(w => !'a an the of in for to and or his he him aarav chaudhary you your me can please tell show what where how about is are has did does do with i'.split(' ').includes(w));
  const samples = facts.flatMap(f => f[0].split('|').map(s => [tokens(s),f]).filter(([v])=>v.length));
  // Fit inverse document frequency weights, then rank examples by cosine similarity.
  const vocab = new Set(samples.flatMap(([v])=>v));
  const weights = new Map([...vocab].map(w=>[w,Math.log(1+samples.length/samples.filter(([v])=>v.includes(w)).length)**2]));
  const mass = v => v.reduce((n,w)=>n+(weights.get(w)??20),0);
  function answer(q){
    const words=tokens(q);
    if(!words.length && /who is|tell me about|what does .*do|what can .*do|what does .*know/i.test(q)) return /can|know/i.test(q)?facts[2]:facts[0];
    let best=.55, match=[null,'I couldn’t find that in Aarav’s portfolio. Try asking about his skills, education or projects.'];
    for(const [v,f] of samples){
      const score=mass(v.filter(w=>words.includes(w)))/Math.sqrt(mass(v)*mass(words));
      if(score>best){ best=score; match=f; }
    }
    return match;
  }

  const host=document.createElement('div');
  document.body.append(host);
  const root=host.attachShadow({mode:'open'});
  const icon=d=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  let faceId=0;
  function robot(){
    const id='bot'+faceId++;
    const eye=x=>`<g transform="translate(${x} 131)">
      <circle r="37" fill="#eefaff"/>
      <circle r="35" fill="url(#${id}iris)" stroke="#4085af" stroke-width="2"/>
      <circle r="29" fill="#080d16" stroke="#213d53" stroke-width="2"/>
      <g class="eyes">
        <circle r="27" fill="url(#${id}lens)"/>
        <path d="M-24 4Q0 17 24 4Q20 25 0 25T-24 4" fill="#566374" opacity=".64"/>
        <path d="M9-22Q19-19 23-5L16-1 5-13Z" fill="#f3f9ff" opacity=".87"/>
        <path d="M-21-1Q-20-16-8-20" stroke="#ecf9ff" opacity=".27" stroke-width="3" fill="none"/>
      </g></g>`;
    return `<svg class="robot" aria-hidden="true" viewBox="40 30 286 216">
    <defs>
      <linearGradient id="${id}shell" x1=".2" y1="1" x2=".72" y2="0">
        <stop stop-color="#9cadb5"/><stop offset=".4" stop-color="#d5dfe4"/><stop offset=".78" stop-color="#f4f6fa"/><stop offset="1" stop-color="#fff"/>
      </linearGradient>
      <linearGradient id="${id}ear"><stop stop-color="#9baeb6"/><stop offset=".26" stop-color="#e2ebf0"/><stop offset="1" stop-color="#728691"/></linearGradient>
      <linearGradient id="${id}iris" x2="0" y2="1"><stop stop-color="#397d9c"/><stop offset=".45" stop-color="#82cef9"/><stop offset="1" stop-color="#5095c6"/></linearGradient>
      <radialGradient id="${id}lens" cx=".35" cy=".26"><stop stop-color="#182736"/><stop offset="1" stop-color="#030507"/></radialGradient>
    </defs>
    <ellipse cx="72" cy="127" rx="28" ry="43" fill="url(#${id}ear)"/>
    <ellipse cx="295" cy="127" rx="27" ry="43" fill="url(#${id}shell)"/>
    <circle cx="114" cy="42" r="7" fill="url(#${id}shell)"/><circle cx="245" cy="42" r="7" fill="url(#${id}shell)"/>
    <path d="M140 42H228Q295 42 295 121V137Q295 214 226 214H169Q164 214 158 218L127 241Q121 246 120 237L116 215Q115 211 109 208Q72 193 72 137V120Q72 42 140 42Z" fill="url(#${id}shell)" stroke="#bacbd5" stroke-width="1.4"/>
    ${eye(141)}${eye(232)}</svg>`;
  }
  const expand=icon('M4 10V4h6M14 20h6v-6M4 4l6 6m4 4 6 6');
  const action=(id,title,path)=>`<button id="${id}" title="${title}" aria-label="${title}">${icon(path)}</button>`;
  root.innerHTML=`<style>
  :host{position:fixed;right:18px;bottom:max(18px,env(safe-area-inset-bottom));z-index:1000;color:var(--ink);font:15px/1.5 system-ui,sans-serif}
  *{box-sizing:border-box}
  [hidden]{display:none!important}
  button,input{font:inherit;color:inherit;border:0;background:none}
  button{cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:12px;transition:background .18s,color .18s}
  button:disabled{opacity:.5;cursor:wait}
  button:hover{color:var(--accent);background:var(--line)}
  button:focus-visible{outline:2px solid var(--accent)}
  .robot{width:40px;filter:drop-shadow(0 0 7px #4da6ff70);flex-shrink:0}
  @media(prefers-reduced-motion:no-preference){.eyes{transform-box:fill-box;transform-origin:center;animation:blink 5s infinite}} @keyframes blink{0%,90%,96%,100%{transform:scaleY(1)}93%{transform:scaleY(.08)}}
  @keyframes rise{from{opacity:0;transform:translateY(9px)}}
  #open{padding:6px 19px 6px 9px;gap:9px;border-radius:40px;font-weight:650;font-size:14px;background:linear-gradient(var(--panel),var(--panel)) padding-box,linear-gradient(125deg,#58ead7,#8382ff) border-box;border:1px solid transparent;box-shadow:0 6px 28px #0004,0 0 25px #47dbea24}
  #chat{position:fixed;display:flex;flex-direction:column;overflow:hidden;border-radius:25px;border:1px solid var(--line);background:radial-gradient(ellipse at 40% 0%,#457aef21,transparent 65%),var(--panel);box-shadow:0 24px 90px #0006,0 0 0 1px #60e7fc20;animation:rise .22s ease-out}
  header,form{display:flex;align-items:center;gap:4px}
  header{padding:12px 14px;border-bottom:1px solid var(--line);cursor:move;touch-action:none;user-select:none}
  header b{flex:1;font-size:14px;margin-left:4px}
  header button,form button{width:38px;height:38px}
  header button{color:var(--muted)}
  main{flex:1;overflow:auto;overscroll-behavior:contain;padding:18px;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
  #intro{text-align:center;max-width:415px;margin:auto}
  #intro .robot{width:86px;display:block;margin:6px auto 12px}
  h2{font-size:25px;letter-spacing:-1px;margin:0 0 5px}
  #intro span{color:var(--muted);font-size:14px}
  nav{display:grid;gap:8px;margin:22px 0 0}
  nav button{justify-content:flex-start;gap:12px;padding:13px 15px;border:1px solid var(--line);background:color-mix(in srgb,var(--panel),var(--ink) 4%);font-size:14px;text-align:left}
  nav svg,a{color:var(--accent)}
  nav button:after{content:'';margin-left:auto;width:7px;height:7px;border-top:1.5px solid var(--muted);border-right:1.5px solid var(--muted);transform:rotate(45deg)}
  p{border-radius:17px 17px 17px 4px;padding:12px 15px;background:var(--bg);width:fit-content;max-width:92%;margin:0 0 14px;overflow-wrap:anywhere;white-space:pre-wrap;animation:rise .2s}
  .user{margin-left:auto;background:var(--accent);color:var(--bg);border-radius:17px 17px 4px 17px}
  .refs{display:flex;align-items:center;flex-wrap:wrap;gap:7px;font-size:12px;color:var(--muted);margin-top:12px}
  .refs a{padding:4px 8px;border-radius:9px;border:1px solid var(--line);text-decoration:none}
  .refs a:hover{text-decoration:underline}
  .waiting{color:var(--muted);animation:pulse .85s infinite alternate}
  @keyframes pulse{to{opacity:.55}}
  form{margin:0 14px;padding:7px;border-radius:18px;background:var(--bg);border:1px solid var(--line)}
  #mic{background:transparent;color:var(--accent);flex-shrink:0}
  #mic:hover{background:var(--line)}
  #mic[aria-pressed=true]{background:#ff647c;color:#160611}
  #mic svg{width:22px;height:22px}
  #mic[aria-pressed=true] svg{fill:currentColor}
  form:focus-within{border-color:var(--accent)}
  input{flex:1;min-width:0;padding-left:9px;outline:none;font-size:16px}
  input::placeholder{color:var(--muted)}
  #send{background:#008968;color:white;border-radius:50%;width:44px;height:44px;flex:none;padding:0}
  #send:hover{background:#00765b}
  #send svg{fill:currentColor;stroke:none;width:24px;height:24px;margin-left:3px}
  small{font-size:11px;text-align:center;color:var(--muted);padding:9px 4px 13px}
  #grip{position:absolute;left:0;top:0;padding:5px;width:24px;height:24px;cursor:nwse-resize;touch-action:none;color:var(--muted)}
  @media(max-width:560px){header{cursor:auto;padding:9px}#grip{display:none}#intro .robot{width:62px}nav{margin-top:14px}}
  @media(prefers-reduced-motion:reduce){*,.robot,.waiting,#chat{animation:none}}
  </style>
  <button id="open" aria-expanded="false" aria-controls="chat">${robot()}Ask about Aarav</button>
  <section hidden id="chat" role="dialog" aria-label="Ask about Aarav">
  <header>${robot()}<b>Aarav AI</b>
  <button id="size" aria-label="Expand chat" title="Expand chat">${expand}</button>
  ${action('close','Close chat','M5 5L19 19M19 5L5 19')}</header>
  <main><div id="intro">${robot()}<h2>Ask me about Aarav</h2><span>Explore his work, skills and studies. AI requests may be traced for performance. Message content is hidden from traces.</span>
  <nav>${['Show GitHub projects','What are his technical skills?','Where does he study?','How can I contact him?'].map((q,i)=>`<button>${icon(['M3 6h7l2 2h9v12H3z','M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16','M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 9v7','M3 5h18v14H3zM3 6l9 7 9-7'][i])}${q}</button>`).join('')}</nav></div>
  <div role="log" aria-label="Conversation"></div></main>
  <form><input aria-label="Your question" placeholder="Ask a question…" maxlength="250" required autocomplete="off"><button id="mic" type="button" aria-label="Dictate question"></button>${action('send','Send question','M2 3L23 12L2 21V14L16 12L2 10Z')}</form>
  <small role="status">Voice may use your browser’s speech service. Avoid private details.</small>
  <div id="grip" title="Drag to resize">${icon('M5 18L18 5M5 12l7-7')}</div></section>`;
  const el=s=>root.querySelector(s);
  const panel=el('#chat'),log=el('[role=log]'),input=el('input'),main=el('main');
  let box,full=false;
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
  function layout(){
    const v=window.visualViewport,W=v?.width||innerWidth,H=v?.height||innerHeight;
    const mobile=W<=560, pad=full?0:mobile?8:16;
    let w=Math.min(box?.w||410,W-2*pad),h=Math.min(box?.h||610,H-2*pad);
    if(full||mobile){w=W-2*pad;h=H-2*pad}
    const x=clamp(box?.x??W,pad,W-w-pad),y=clamp(box?.y??H,pad,H-h-pad);
    Object.assign(panel.style,{width:w+'px',height:h+'px',left:(x+(v?.offsetLeft||0))+'px',top:(y+(v?.offsetTop||0))+'px',borderRadius:full?'0':'23px'});
    el('#grip').hidden=full;
  }
  window.addEventListener('resize',layout);
  window.visualViewport?.addEventListener('resize',layout);
  window.visualViewport?.addEventListener('scroll',layout);
  for(const handle of [el('header'),el('#grip')]){
    handle.onpointerdown=e=>{
      if(full||innerWidth<=560||e.target.closest('button')||e.button!==0)return;
      const {x,y,width:w,height:h}=panel.getBoundingClientRect();
      handle.setPointerCapture(e.pointerId);
      handle.onpointermove=m=>{
        const dx=m.clientX-e.clientX,dy=m.clientY-e.clientY;
        if(handle.id==='grip'){
          const width=clamp(w-dx,345,x+w-16),height=clamp(h-dy,355,y+h-16);
          box={x:x+w-width,y:y+h-height,w:width,h:height};
        }else box={x:x+dx,y:y+dy,w,h};
        layout();
      };
      handle.onlostpointercapture=()=>handle.onpointermove=null;
    };
  }
  el('#size').onclick=()=>{
    full=!full;
    const b=el('#size');
    b.innerHTML=full?icon('M10 4v6H4m16 4h-6v6M4 4l6 6m4 4 6 6'):expand;
    b.ariaLabel=b.title=full?'Restore chat':'Expand chat';
    layout();
  };
  function toggle(open){
    if(!open)cancelVoice();
    el('#chat').hidden=!open;
    el('#open').hidden=open;
    el('#open').setAttribute('aria-expanded',String(open));
    layout(); (open?el("#close"):el("#open")).focus({preventScroll:true});
  }
  el('#open').onclick=()=>toggle(true);
  el('#close').onclick=()=>toggle(false);
  root.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
  let previous='', pending=false;
  const mic=el('#mic'),hint=el('small'),defaultHint=hint.textContent;
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  const microphone=icon('M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6');
  let session=null;
  function voiceUI(active,message){
    mic.innerHTML=active?icon('M6 6h12v12H6z'):microphone;
    mic.title=mic.ariaLabel=active?'Stop listening':'Dictate question';
    mic.setAttribute('aria-pressed',String(active));
    input.readOnly=active;
    for(const button of root.querySelectorAll('#send,nav button'))button.disabled=active||pending;
    hint.textContent=message;
  }
  function finish(message,abort=false){
    const old=session;
    session=null;
    clearTimeout(old?.timer);
    if(abort)old?.abort();
    voiceUI(false,message);
  }
  function cancelVoice(){
    if(session)finish(defaultHint,true);
  }
  window.addEventListener('pagehide',cancelVoice);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelVoice()});
  input.addEventListener('input',()=>{hint.textContent=defaultHint});
  mic.onclick=()=>{
    if(pending)return;
    if(session){
      const current=session;
      hint.textContent='Finishing dictation…';
      clearTimeout(current.timer);
      current.timer=setTimeout(cancelVoice,3500);
      current.stop();
      return;
    }
    if(!Speech){
      hint.textContent='Voice unavailable here. Try Chrome or your keyboard mic.';
      return;
    }
    const prefix=input.value.trimStart();
    if(prefix.length>=250){hint.textContent='Shorten your question first (250 characters max).';return}
    try{
      const rec=session=new Speech();
      rec.lang=navigator.languages?.find(l=>/^en\b/i.test(l))||'en-IN';
      rec.continuous=false;
      rec.interimResults=true;
      let heard=false,clipped=false;
      voiceUI(true,'Allow microphone access to dictate in English.');
      rec.onstart=()=>{if(session===rec)hint.textContent='Listening… Tap the square to stop.'};
      rec.onresult=e=>{
        if(session!==rec)return;
        const words=Array.from(e.results,r=>r[0].transcript.trim()).join(' ').trim();
        if(!words)return;
        heard=true;
        const draft=[prefix.trimEnd(),words].filter(Boolean).join(' ');
        clipped=draft.length>250;
        input.value=draft.slice(0,250);
        input.scrollLeft=input.scrollWidth;
      };
      rec.onerror=e=>{
        if(session!==rec)return;
        const errors={
          'not-allowed':'Mic blocked. Allow microphone access in site settings.',
          'service-not-allowed':'Speech service blocked. Try your keyboard mic.',
          'no-speech':'No speech heard. Tap the mic to try again.',
          'audio-capture':'No microphone available. Check your device.',
          network:'Speech service unavailable. Try again or type.'
        };
        finish(errors[e.error]||'Dictation stopped. Try again or type.');
      };
      rec.onend=()=>{
        if(session!==rec)return;
        finish(clipped?'Trimmed to 250 characters. Review before sending.':
          heard?'Review your question, then tap Send.':'No speech heard. Tap the mic to try again.');
      };
      rec.timer=setTimeout(()=>finish('Dictation timed out. Review your question.',true),30000);
      rec.start();
    }catch{finish('Couldn’t start dictation. Try again or type.',true)}
  };
  voiceUI(false,defaultHint);
  async function ask(q){
    if(!q || pending)return;
    if(root.activeElement?.closest('nav')) el('#close').focus();
    hint.textContent=defaultHint;
    pending=true;
    const buttons=root.querySelectorAll('form button,nav button');
    buttons.forEach(b=>b.disabled=true);
    const user=document.createElement('p'), reply=document.createElement('p');
    user.className='user';
    user.textContent=q;
    let sources=[];
    reply.textContent='Thinking…';
    el("#intro").hidden=true;reply.className="waiting";
    log.append(user,reply);
    main.scrollTop=main.scrollHeight;
    try {
      const response=await fetch('/api/chat',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question:q,previous}),signal:AbortSignal.timeout(22000)
      });
      const data=await response.json();
      if(!response.ok || !data.answer)throw Error();
      reply.textContent=data.answer;
      sources=data.sources||[];
    } catch {
      const [,text,url,label]=answer(q);
      if(url)sources=[{title:label,href:url}];
      reply.textContent='AI unavailable · Saved answer — '+text;
    }
    reply.className="";
    previous=q;
    pending=false;
    buttons.forEach(b=>b.disabled=false);
    if(sources.length){
      const row=document.createElement('div');
      row.className='refs';
      row.textContent='Sources ';
      for(const {href:url,title:label} of sources){
      if(!['#top','#work','#contact','#about','https://github.com/aaravch14','https://github.com/aaravch14/Eat-2-Fit'].includes(url) &&
         !/^https:\/\/github\.com\/aaravch14\/(?!\.{1,2}$)[a-zA-Z0-9_.-]+$/.test(url))continue;
      const link=document.createElement('a');
      link.href=url;
      link.textContent=label;
      link.onclick=()=>toggle(false);
      row.append(link);
      }
      reply.append(row);
    }
    while(log.children.length>41) log.firstChild.remove();
    main.scrollTop=main.scrollHeight;
  }
  el('form').onsubmit=e=>{e.preventDefault();if(pending||session)return;ask(input.value.trim());input.value=''};
  root.querySelectorAll('nav button').forEach(b=>b.onclick=()=>ask(b.textContent));
})();
