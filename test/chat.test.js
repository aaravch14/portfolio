const test=require('node:test');
const assert=require('node:assert/strict');
const http=require('node:http');
const chat=require('../api/chat');

async function ask(question){
  const res={setHeader(){},status(code){this.code=code;return this},json(data){return data}};
  return chat({method:'POST',headers:{'content-type':'application/json'},body:{question}},res);
}

test('chat works without tracing and sends private traces to a local collector',async t=>{
  process.env.LANGSMITH_TRACING='false';
  assert.match((await ask('hi')).answer,/Hi!/);
  assert.equal((await ask(' ')).error,'invalid_question');
  const payloads=[];
  const server=http.createServer(async(req,res)=>{
    const chunks=[];
    for await(const chunk of req) chunks.push(chunk);
    payloads.push(Buffer.concat(chunks).toString());
    res.setHeader('Content-Type','application/json');
    res.end('{}');
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  Object.assign(process.env,{
    LANGSMITH_ENDPOINT:'http://127.0.0.1:'+server.address().port,
    LANGSMITH_PROJECT:'aarav-portfolio-ai',LANGSMITH_API_KEY:'local-test',LANGSMITH_TRACING:'true',
    CLOUDFLARE_ACCOUNT_ID:'a'.repeat(32),CLOUDFLARE_API_TOKEN:'mock'
  });
  const original=global.fetch;
  t.mock.method(global,'fetch',(url,options)=>{
    if(String(url).startsWith('https://api.cloudflare.com/'))
      return Response.json({result:{response:'mock-answer-123'}});
    assert.match(String(url),/^http:\/\/127\.0\.0\.1:/);
    return original(url,options);
  });
  const result=await ask('Where does he study? private-456');
  assert.equal(result.answer,'mock-answer-123');
  assert.equal(result.sources[0].title,'Education');
  for(let i=0;i<50&&!payloads.join('').includes('Attach sources');i++)
    await new Promise(resolve=>setTimeout(resolve,50));
  const traces=payloads.join('');
  assert.ok(traces.includes('Aarav AI') && traces.includes('Search portfolio') && traces.includes('Attach sources'));
  assert.ok(traces.includes('lrn:agents/portfolio-chatbox-longsmith/environments/local'));
  assert.ok(!traces.includes('private-456')&&!traces.includes('mock-answer-123'));
});
