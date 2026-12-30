import test from "node:test";
import assert from "node:assert/strict";
import {scan} from "../extension/scripts/scan.mjs";
import {readFileSync} from "node:fs";

const demo = readFileSync(new URL("../demo/index.html",import.meta.url),"utf8");
const samples = [...demo.matchAll(/<p(?: hidden)?>(.*?)<\/p>/g)].map(m=>m[1]);
for (const [i, risk] of ["High","Medium","Low","Unknown"].entries()) {
  test(risk, () => assert.equal(scan(samples[i]).risk,risk));
}
test("source sentences and priority",()=>{
  const items = scan(samples[0]).findings;
  assert.equal(items.length,3);
  assert.equal(items[0].quote,"We share your browsing history with advertising partners.");
});
test("negations",()=>assert.equal(scan("We do not sell your data. We don't share information with third parties.").risk,"Unknown"));
test("deduplication",()=>assert.equal(scan("We use analytics. We use analytics.").findings.length,1));
