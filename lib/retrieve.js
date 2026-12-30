const docs = require('./portfolio.json');
const stop = new Set('aarav chaudhary a an the is at in of or with his this he and for how to on it about using uses can'.split(' '));
function words(s) {
  return (s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!stop.has(w));
}
// BM25 over the small public collection. Search terms are never sent as evidence.
const index=docs.map(doc=>words(doc.terms+' '+doc.text));
const avg=index.flat().length/index.length;
function rank(q){
  const terms=new Set(words(q));
  if(/who is aarav|tell me about aarav$|what does (aarav|he) do\b|introduce yourself/i.test(q.trim().replace(/[?.!]+$/,''))) terms.add('introduction');
  const scores=index.map(()=>0);
  for(const term of terms){
    const counts=index.map(tokens=>tokens.filter(t=>t===term).length);
    const n=counts.filter(Boolean).length;
    const idf=Math.log(1+(index.length-n+.5)/(n+.5));
    counts.forEach((tf,i)=>scores[i]+=idf*tf*2.2/(tf+1.2*(.25+.75*index[i].length/avg)));
  }
  return scores.map((score,i)=>({score,i})).sort((a,b)=>b.score-a.score)
    .filter(({score})=>score>0 && score>=Math.max(...scores)*.45).map(({i})=>docs[i]);
}
module.exports=function retrieve(q,previous=''){
  const hits=rank(q);
  if(previous && /\b(it|that|those|there|this|more|these|used|its)\b/i.test(q)){
    const prior=rank(previous)[0];
    if(prior)hits.unshift(prior);
  }
  return [...new Set(hits)].slice(0,3);
};
