import fs from 'node:fs';
import assert from 'node:assert/strict';
import {machine} from '../public/linux/runtime.mjs';
import {prepare,parse} from '../public/linux/jobs.mjs';
const run=await machine(n=>new Uint8Array(fs.readFileSync('public/linux/'+n)).buffer);
let failed=0;
const all=JSON.parse(fs.readFileSync('content/discovery.json'));
for(const q of all.sort((a,b)=>Number(b.id==='usage')-Number(a.id==='usage'))){
 const cases=q.id==='usage'?q.cases:[q.cases[0]];
 for(const sample of cases){
 const args={code:q.solution,files:sample.files,target:q.target,archive:Object.keys(sample.files).filter(x=>x.endsWith('.tar'))};
 const r=parse(await run(prepare(args)));
 const norm=s=>["counts","space"].includes(q.normal)?s?.trim().replace(/\s+/g," "):s?.trimEnd();
 const ok=norm(r.actual)===norm(sample.expected)&&!r.stderr&&r.exit===(q.id==="changes"?1:0);
 if(!ok)failed++;
 console.log(q.id,ok?'PASS':JSON.stringify([r,sample.expected]).slice(0,180));
 }
}
assert.equal(failed,0);
process.exit(0);
