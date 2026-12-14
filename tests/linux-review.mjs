import {machine} from "../public/linux/runtime.mjs";
import {verify} from "../public/linux/verify.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const run=await machine(n=>new Uint8Array(fs.readFileSync("public/linux/"+n)).buffer);
const q=JSON.parse(fs.readFileSync("content/discovery.json"))[0];
for(const [code,pass] of [['wc --lines < inventory.txt > count.txt',true],['wc -l inventory.txt; echo 5 >count.txt',false],['wc -l < inventory.txt > count.txt; echo 1 >inventory.txt',false],['wc -l < inventory.txt > count.txt; echo 5 >count.txt',false]]){
 const r=await verify(run,q,code,console.log);
 assert.equal(!!r,pass);
}
console.log("Linux verification passed");
process.exit();
