import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const theme = new URL('../../fabric/themes/recipe-book/',import.meta.url);
const read = name => readFile(new URL(name,theme),'utf8');
test('Recipe Book 01.4 back link retains route and chrome without button styling',async()=>{
 const html=await read('knot.html'),css=await read('style.css');
 assert.match(html,/<nav class="recipe-back"><a class="recipe-back-link" href="\{\{backHref\}\}" data-knott-chrome="home"/);
 assert.match(html,/style\.css\?v=01\.4/);
 assert.match(css,/\.recipe-back-link\s*\{/);
 assert.doesNotMatch(css,/\.recipe-back \.book-button/);
});
test('optional matcher styles target actual core-generated classes, with responsive layout',async()=>{
 const css=await read('ingredient-finder.css');
 const runtime=await readFile(new URL('../../fabric/weaves/runtime.js',import.meta.url),'utf8');
 for(const name of ['knott-weave-match-controls','knott-weave-match-selected','knott-weave-match-remove','knott-weave-match-list','knott-weave-match-summary']) {
  assert.ok(runtime.includes(name)); assert.ok(css.includes(name));
 }
 assert.match(css, /@media\s*\(\s*max-width:\s*760px\s*\)/);
 assert.match(css, /accent-color:\s*var\(--sage-ink\)/);
});
