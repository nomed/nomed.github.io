import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import test from "node:test";

const root = new URL("../public/loyai/", import.meta.url);
test("Loyai public preview: relative assets and no private source references", async () => {
  const html = await readFile(new URL("index.html", root), "utf8");
  assert.match(html, /Public product preview/);
  assert.match(html, /Synthetic examples only/);
  for (const file of ["index.html","style.css","preview.js","wordmark.svg","signal-to-value.svg"]) {
    const content = await readFile(new URL(file, root), "utf8");
    assert.doesNotMatch(content, /github\.com\/nomed\/loyai|\/srv\/|\.internal\b|\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage/i, file);
  }
  for (const match of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) {
    assert.ok((await readFile(new URL(match[1],root))).length > 0);
  }
});
test("Loyai synthetic decision: eligible, budget and no-action paths", async () => {
  const script = await readFile(new URL("preview.js", root), "utf8");
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id,{value:"",checked:false,textContent:"",events:{},addEventListener(name,fn){this.events[name]=fn;}});
    return elements.get(id);
  };
  element("scenario").value="retail";
  element("objective").value="engage";
  element("budget").value="100";
  element("permission").checked=true;
  vm.runInNewContext(script,{document:{getElementById:element}});
  assert.equal(element("state").textContent,"Proposed");
  assert.equal(element("cost").textContent,"40");
  element("budget").value="0";
  element("evaluate").events.click();
  assert.equal(element("recommendation").textContent,"No action");
  assert.equal(element("cost").textContent,"0");
  element("budget").value="200";
  element("permission").checked=false;
  element("evaluate").events.click();
  assert.equal(element("state").textContent,"Withheld");
  element("permission").checked=true;
  element("scenario").value="hospitality";
  element("objective").value="recognize";
  element("evaluate").events.click();
  assert.equal(element("cost").textContent,"30");
});
