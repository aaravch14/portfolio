const {Client}=require('@modelcontextprotocol/sdk/client/index.js');
const {McpServer}=require('@modelcontextprotocol/sdk/server/mcp.js');
const {InMemoryTransport}=require('@modelcontextprotocol/sdk/inMemory.js');

const owner='aaravch14';
const profile='https://github.com/'+owner;
const toolName='list_public_projects';
const info={name:'portfolio-projects',version:'1.0.0'};

// Never forward chat text, credentials or visitor-selected URLs to GitHub.
async function loadProjects(){
  const signal=AbortSignal.timeout(4000);
  const projects=new Map();
  for(let page=1;page<=5;page++){
    const url=new URL('https://api.github.com/users/'+owner+'/repos');
    url.search=new URLSearchParams({type:'owner',sort:'created',direction:'desc',per_page:100,page});
    const response=await fetch(url,{signal,redirect:'error',headers:{'User-Agent':'AaravPortfolio','Accept':'application/vnd.github+json'}});
    if(!response.ok) throw new Error('GitHub unavailable');
    const rows=await response.json();
    if(!Array.isArray(rows)) throw new Error('Invalid repository response');
    for(const repo of rows){
      if(repo.private!==false || repo.fork || repo.owner?.login!==owner ||
        !/^[a-z0-9_.-]+$/i.test(repo.name) || /^\.+$/.test(repo.name)) continue;
      projects.set(repo.name,{
        name:repo.name,href:profile+'/'+repo.name,
        description:(repo.description||'').slice(0,280),
        language:repo.language,topics:(repo.topics||[]).slice(0,6),
        updated:repo.pushed_at?.slice(0,10),stars:repo.stargazers_count
      });
    }
    if(rows.length<100) break;
  }
  return [...projects.values()];
}

let cache,refresh,expires=0;
async function catalog(){
  if(Date.now()<expires) return cache;
  refresh??=loadProjects().then(rows=>{
    cache=rows;
    expires=Date.now()+300000;
    return rows;
  }).catch(()=>{
    expires=Date.now()+30000;
    cache=null;
    return null;
  }).finally(()=>{refresh=null});
  return refresh;
}

// A linked MCP transport keeps the tool private to this serverless function.
async function listProjects(){
  const server=new McpServer(info);
  server.registerTool(toolName,{
    description:'List Aarav’s own public GitHub projects, newest first',
    annotations:{readOnlyHint:true}
  },async()=>{
    const rows=await catalog();
    return {content:[{type:'text',text:JSON.stringify(rows)}],isError:rows===null};
  });
  const client=new Client({name:'aarav-chat',version:'1.0.0'});
  const [a,b]=InMemoryTransport.createLinkedPair();
  try {
    await server.connect(b);
    await client.connect(a);
    const result=await client.callTool({name:toolName,arguments:{}});
    return result.isError?null:JSON.parse(result.content[0].text);
  } finally {
    await Promise.allSettled([client.close(),server.close()]);
  }
}

const projectWords=/\b(projects?|repos?|repositories|repository|github|built|made|created|developed|eat[ -]?2[ -]?fit|source code|portfolio)\b/i;
const followUp=/\b(it|that|those|them|its|more|used|these|one)\b/i;
function named(rows,q){
  const tokens=' '+q.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ';
  return rows.filter(r=>{
    const name=r.name.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    return name && (tokens.includes(' '+name+' ') || (name.includes(' ') && tokens.includes(' '+name.replaceAll(' ','')+' ')));
  });
}

async function projectReply({question:q,previous='',hits}){
  const related=followUp.test(q) && projectWords.test(previous);
  if(/\b(contact|hire|email|gpa|certifications?)\b/i.test(q)) return;
  const requested=projectWords.test(q)||related;
  if(!requested && (/^(hi|hey|hello)[!. ]*$/i.test(q.trim()) ||
    (hits.length && !followUp.test(q) && !/\b(about|explain|describe|details|what is|show)\b/i.test(q)))) return;
  const rows=await listProjects().catch(()=>null);
  const github={title:'GitHub',href:profile};
  if(!rows){
    if(requested) return {answer:'I can’t refresh GitHub right now. Aarav’s featured project is Eat-2-Fit, a menu built with HTML and CSS.',sources:[github]};
    return;
  }
  let matches=named(rows,q);
  if(/\b(projects|repositories|repos)\b/i.test(q) && matches.length===1 && matches[0].name==='portfolio') matches=[];
  if(!matches.length && followUp.test(q)) matches=named(rows,previous);
  if(!requested && !matches.length) return;
  if(!rows.length) return {answer:'I found no public projects on Aarav’s GitHub.',sources:[github]};
  const latest=/\b(newest|latest|most recent)\b/i.test(q);
  const selected=matches.length?matches.slice(0,5):rows.slice(0,latest?1:5);
  const detailed=selected.length===1;
  const lines=selected.map(r=>{
    const desc=r.description || (r.name==='portfolio'?'Personal website with an AI chatbot.':'');
    const details=[r.language,...r.topics];
    if(detailed){
      if(r.updated) details.push('Last push '+r.updated);
      if(Number.isInteger(r.stars)) details.push(r.stars+' stars');
    }
    return [r.name,desc,details.filter(Boolean).join(' · ')].filter(Boolean).join('\n');
  });
  const sources=selected.map(({name:title,href})=>({title,href}));
  if(!matches.length && rows.length>selected.length) sources.push(github);
  return {answer:lines.join('\n\n'),sources};
}
module.exports={projectReply,listProjects};
