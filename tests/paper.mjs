import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gradePaper } from "../lib/check-paper.mjs";
const bank = JSON.parse(readFileSync("content/practice-bank.json","utf8"));
assert.equal(new Set(bank.map(q=>q.id)).size,562);
assert.equal(new Set(bank.map(q=>q.topic)).size,20);
for (const {id,answer} of bank) {
  const score = value => gradePaper(bank,{ids:[id],answers:{[id]:value},penalty:0.5}).score;
  assert.equal(score(answer),1);
  assert.equal(score(""),0);
  assert.equal(score("invalid-answer-test"),-0.5);
}
for (const ids of [[],["absent"],[bank[0].id,bank[0].id]]) {
  assert.throws(()=>gradePaper(bank,{ids,answers:{},penalty:0}));
}
console.log("562 item keys across 20 modules, blanks, penalties and invalid selections passed.");
