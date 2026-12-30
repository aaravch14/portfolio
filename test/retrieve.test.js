const test=require('node:test');
const assert=require('node:assert/strict');
const retrieve=require('../lib/retrieve');
for(const [q,title] of [['Who is Aarav?','Profile'],['Where does he study?','Education'],['What are his technical skills?','Skills'],['What has Aarav built?','Eat-2-Fit'],['How can I contact him?','Contact'],['What is his GPA?',undefined],['List his certifications',undefined]]){
  test(q,()=>assert.equal(retrieve(q)[0]?.title,title));
}
test('follow-up retains project',()=>assert.equal(retrieve('What tools did he use for it?','What has Aarav built?')[0].title,'Eat-2-Fit'));
