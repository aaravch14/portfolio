const test=require('node:test');
const assert=require('node:assert/strict');
const chat=require('../api/chat');
process.env.LANGSMITH_TRACING='false';

async function ask(question,previous=''){
  return chat({method:'POST',headers:{'content-type':'application/json'},body:{question,previous}},
    {setHeader(){},json(data){return data}});
}

test('MCP lists only public owner projects and refreshes after five minutes',async t=>{
  let now=Date.now(),calls=0;
  t.mock.method(Date,'now',()=>now);
  const base={owner:{login:'aaravch14'},private:false,fork:false,language:'HTML',name:'Old-Site'};
  const rows=[base,{...base,name:'Secret',private:true},{...base,name:'Fork',fork:true},
    {...base,name:'Other',owner:{login:'other'}},{...base,name:'../unsafe'}];
  t.mock.method(global,'fetch',async (url,opts)=>{
    calls++;
    assert.equal(url.origin+url.pathname,'https://api.github.com/users/aaravch14/repos');
    assert.ok(!opts.headers.Authorization);
    if(calls>2) return new Response('',{status:403});
    return Response.json(rows);
  });
  const first=await ask('Show GitHub projects');
  assert.deepEqual(first.sources.map(r=>r.title),['Old-Site']);
  rows.unshift({...base,name:'Sky-Map',language:'TypeScript',description:'Maps stars'});
  assert.equal((await ask('Latest project?')).sources[0].title,'Old-Site');
  assert.equal(calls,1);
  now+=301000;
  const latest=await ask('What is his newest project?');
  assert.match(latest.answer,/Maps stars/);
  assert.equal(latest.sources[0].href,'https://github.com/aaravch14/Sky-Map');
  assert.match((await ask('What language was used for it?','Tell me about Sky-Map')).answer,/TypeScript/);
  now+=301000;
  assert.match((await ask('Show GitHub projects')).answer,/can’t refresh/);
});
