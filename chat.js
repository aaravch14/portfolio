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
  root.innerHTML=`<style>
  :host{position:fixed;right:16px;bottom:16px;z-index:1000;color:var(--ink);font:15px/1.45 Arial,sans-serif}
  *{box-sizing:border-box}
  button,input{font:inherit;color:inherit;border:1px solid var(--line);background:transparent;border-radius:24px;padding:8px 13px}
  button{cursor:pointer;font-weight:600}
  button:hover,input:focus{border-color:var(--accent)}
  #open,form button{background:var(--accent);color:var(--bg)}
  #open{padding:12px 18px;box-shadow:0 6px 24px #0003}
  section{background:var(--panel);border:1px solid var(--line);border-radius:22px;width:min(365px,100vw - 32px);height:min(480px,100dvh - 32px);box-shadow:0 14px 60px #0005;display:flex;flex-direction:column}
  [hidden]{display:none}
  header,form,nav{display:flex;align-items:center;gap:6px;padding:14px}
  header{justify-content:space-between;border-bottom:1px solid var(--line);font-size:17px}
  small{display:block;color:var(--muted);font-size:12px}
  nav{padding-block:0;flex-wrap:wrap}
  nav button{color:var(--accent);font-size:13px;padding:6px 9px}
  input{min-width:0;flex:1;font-size:16px}
  main{flex:1;overflow:auto;padding:14px;overscroll-behavior:contain}
  p{border-radius:15px;padding:11px 14px;background:var(--bg);width:fit-content;max-width:93%;margin:0 0 10px;overflow-wrap:anywhere}
  .user{margin-left:auto;background:var(--accent);color:var(--bg)}
  a{display:block;margin-top:5px;color:var(--accent)}
  </style>
  <button id="open" aria-expanded="false" aria-controls="chat">✦ Ask about Aarav</button>
  <section hidden id="chat" role="dialog" aria-label="Ask about Aarav">
  <header><div><b>Ask about Aarav</b><small>AI chat · Cloudflare Workers AI</small></div><button aria-label="Close chat">✕</button></header>
  <main role="log" aria-label="Conversation"><p>Hi! I can answer questions using Aarav’s portfolio. Your questions go to an AI provider. Please leave out private details.</p></main>
  <nav><button>Skills</button><button>Projects</button><button>Education</button></nav>
  <form><input aria-label="Your question" placeholder="Ask a question…" maxlength="250" required autocomplete="off"><button>Send</button></form></section>`;
  const el=s=>root.querySelector(s);
  const log=el('main'), input=el('input');
  function toggle(open){
    el('#chat').hidden=!open;
    el('#open').hidden=open;
    el('#open').setAttribute('aria-expanded',String(open));
    (open?input:el('#open')).focus();
  }
  el('#open').onclick=()=>toggle(true);
  el('header button').onclick=()=>toggle(false);
  root.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
  let previous='', pending=false;
  async function ask(q){
    if(!q || pending)return;
    pending=true;
    const buttons=root.querySelectorAll('form button,nav button');
    buttons.forEach(b=>b.disabled=true);
    const user=document.createElement('p'), reply=document.createElement('p');
    user.className='user';
    user.textContent=q;
    const [,text,url,label]=answer(q);
    reply.textContent='Thinking…';
    log.append(user,reply);
    log.scrollTop=log.scrollHeight;
    try {
      const response=await fetch('/api/chat',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question:q,previous}),signal:AbortSignal.timeout(22000)
      });
      const data=await response.json();
      if(!response.ok || !data.answer)throw Error();
      reply.textContent=data.answer;
    } catch {
      reply.textContent='AI unavailable · Saved answer — '+text;
    }
    previous=q;
    pending=false;
    buttons.forEach(b=>b.disabled=false);
    if(url){
      const link=document.createElement('a');
      link.href=url;
      link.textContent=label;
      link.onclick=()=>toggle(false);
      reply.append(link);
    }
    while(log.children.length>41) log.firstChild.remove();
    log.scrollTop=log.scrollHeight;
    if(!el("#chat").hidden) input.focus();
  }
  el('form').onsubmit=e=>{e.preventDefault();if(pending)return;ask(input.value.trim());input.value=''};
  root.querySelectorAll('nav button').forEach(b=>b.onclick=()=>ask(b.textContent));
})();
