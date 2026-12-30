// Run with node tests/search.test.cjs. No test dependencies.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'../dist',file),'utf8');
const {companies,Directory}=vm.runInThisContext(read('companies.js')+'\n'+read('search.js')+'\n;({companies,Directory})');
const search=Directory.createIndex(companies);
const sorted=(query,opts={})=>Directory.select(search(query),opts);
assert.equal(companies.length,600);
assert.equal(new Set(companies.map(c=>c.company_number)).size,600);
assert.equal(companies.filter(c=>c.old_name).length,90);
assert.equal(search('   ').length,600);
assert.equal(search('xxzzfake').length,0);
assert.equal(search('!!!').length,0);
assert.equal(search('x'.repeat(50000)).length,0);
for (const state of new Set(companies.map(c=>c.state))) {
  for (const status of new Set(companies.map(c=>c.status))) {
    const matches=sorted('',{state,status});
    assert.equal(matches.length,companies.filter(c=>c.state===state&&c.status===status).length);
    assert.ok(matches.every(({company:c})=>c.state===state&&c.status===status));
  }
}
console.log('Dataset, input boundaries and 40 combinations of filters passed.');
const memo=new Map(), failures=[];
let checks=0;
function check(input,record,top,old=false){
  checks++;
  if(!memo.has(input))memo.set(input,sorted(input));
  let hit=memo.get(input).slice(0,top).find(h=>h.company===record);
  if(!hit || (old && !hit.byFormer && record.name!==record.old_name)) failures.push({input,name:record.name,former:record.old_name,cin:record.company_number});
}
for (const c of companies) {
  const cin=c.company_number;
  check(cin,c,1);
  check(cin.slice(0,17)+(cin[17]==='5'?'7':'5')+cin.slice(18),c,1);
  check(c.name,c,10);
  check(c.name.slice(0,2)+c.name[3]+c.name[2]+c.name.slice(4),c,10);
  if (c.old_name) {
    check(c.old_name,c,10,true);
    check(c.old_name.slice(0,2)+c.old_name.slice(3),c,10,true);
  }
}
const c=companies[5];
for(const q of ['manthan logstics','Manthn Logistics Pvt. Ltd.', 'logistics manthan','ManthanLogistics',
  'manthan logistics pvt ltd','Manthn Logistics PvtLtd','Harbourly Electricals','harbourly electrcals','CIN: u16488 tg 1997 ptc100685','100685']) check(q,c,10);
assert.deepEqual(failures.slice(0,8),[],failures.length+' missed checks');
console.log(checks+' current-name, former-name, CIN and variation checks passed.');
