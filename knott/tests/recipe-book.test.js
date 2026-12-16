import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,cp,mkdtemp,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {publish} from '../publish.mjs';
import {parse,stringify} from '../core/yaml.js';
import {scaleRecipe} from '../../fabric/themes/recipe-book/model.js';
import {resolveInternalReference,formatStructuredItem} from '../core/structured-list.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const fixture=path.join(root,'knott/tests/fixtures/recipe-book');
const read=async name=>parse(await readFile(path.join(fixture,name),'utf8'));
test('Recipe Book scales the same source values in ingredients and method without modifying source',async()=>{
 const [recipe]=await read('data/strings/recipes.yaml'),schema=await read('data/schemas/recipes.yaml'),pantry=await read('data/strings/ingredients.yaml');
 const refs={'ingredients.ingredient':Object.fromEntries(pantry.map(r=>[r.id,r.title]))},field=schema.fields.find(f=>f.name==='ingredients'),snapshot=structuredClone(recipe),scaled=scaleRecipe(recipe,8);
 assert.deepEqual(recipe,snapshot);assert.equal(scaled.servings,8);assert.equal(scaled.ingredients.find(r=>r.id==='flour').quantity,400);assert.equal(scaled.ingredients.find(r=>r.id==='salt').quantity,1);assert.equal(scaled.ingredients.find(r=>r.id==='butter-pan').quantity,undefined);
 assert.equal(formatStructuredItem(field,scaled.ingredients[0],refs),resolveInternalReference('ingredients.id=flour',schema,scaled,refs).text);assert.equal(resolveInternalReference('ingredients.id=flour.quantity',schema,scaled,refs).text,'400');assert.throws(()=>scaleRecipe(recipe,0));assert.throws(()=>scaleRecipe(recipe,1.5));assert.deepEqual(scaleRecipe(recipe,4),recipe);
});
test('starter builds clean prefixed recipe routes, connected shelf and resolved method markers',async t=>{
 const temporary=await mkdtemp(path.join(os.tmpdir(),'knott-recipe-'));t.after(()=>rm(temporary,{recursive:true,force:true}));
 for(const file of ['fabric','knott','docs','README.md','LICENSE'])await cp(path.join(root,file),path.join(temporary,file),{recursive:true});
 for(const file of ['index.html','knott.yaml','data','fabric/weaves/saved.yaml'])await cp(path.join(fixture,file),path.join(temporary,file),{recursive:true});
 const recipesPath=path.join(temporary,'data/strings/recipes.yaml');const recipes=parse(await readFile(recipesPath,'utf8'));recipes[0].image='https://example.test/dish.jpg';await writeFile(recipesPath,stringify(recipes));
 const manifestPath=path.join(temporary,'knott.yaml'),manifest=parse(await readFile(manifestPath,'utf8'));manifest.fabric.themeSettings={'recipe-book':{chrome:{'site-name':{label:'My recipes'},workbench:{visible:false,label:'Workspace'}}}};await writeFile(manifestPath,stringify(manifest));
 const build=await publish({root:temporary,baseURL:'https://example.test/recipes-fork/'});assert.equal(build.knots,3);
 const html=await readFile(path.join(temporary,'dist/index.html'),'utf8'),detail=await readFile(path.join(temporary,'dist/recipes/sunday-pancakes/index.html'),'utf8');
 assert.match(html,/href="\/recipes-fork\/recipes\/sunday-pancakes\/"/);assert.match(html,/data-knott-thread="recipe-shelf"/);assert.match(html,/data-knott-weave="recipe-filters"/);assert.match(html,/data-knott-weave="recipe-picker"/);
 assert.match(html,/class="book-button"/);assert.match(html,/data-knott-chrome-label="site-name">My recipes/);assert.match(html,/data-knott-chrome="workbench" hidden="" aria-hidden="true"/);assert.match(html,/class="card-photo"/);assert.match(html,/class="book-sr-only">Recipes/);assert.doesNotMatch(html,/class="book-intro"|class="shelf-heading"|class="card-description"/);assert.match(html,/style\.css\?v=01\.3/);assert.match(html,/embed\.js\?v=04\.15/);assert.match(detail,/class="recipe-photo-frame"/);assert.match(detail,/<img[^>]*class="recipe-photo"[^>]*src="https:\/\/example.test\/dish.jpg"/);assert.match(detail,/<img[^>]*alt="Sunday pancakes"/);assert.match(detail,/class="book-button secondary"/);assert.match(detail,/data-knott-item="ingredients.id=flour"/);assert.match(detail,/data-knott-reference="ingredients.id=flour"[^>]*>200 g plain flour/);assert.match(detail,/data-knott-reference="ingredients.id=butter-pan.ingredient"[^>]*>butter/);assert.doesNotMatch(detail,/knott-reference-missing|\[object Object\]|\[\[ingredients/);assert.match(detail,/src="\/recipes-fork\/fabric\/themes\/recipe-book\/recipe.js\?v=01\.3"/);
});

test('Recipe Book palette uses a neutral base with only restrained sage and butter accents',async()=>{
 const css=await readFile(path.join(root,'fabric/themes/recipe-book/style.css'),'utf8');
 assert.match(css,/--background:#fafaf7/);assert.match(css,/--surface:#fff/);assert.match(css,/--sage:/);assert.match(css,/--butter:/);
 assert.doesNotMatch(css,/--peach|--lavender|#f2dcd2|#e0e1ee/i);
});


test('editorial recipe templates retain bindings and place notes after both columns',async()=>{
 const theme=path.join(root,'fabric/themes/recipe-book');
 const index=await readFile(path.join(theme,'index.html'),'utf8'),detail=await readFile(path.join(theme,'knot.html'),'utf8'),css=await readFile(path.join(theme,'style.css'),'utf8'),script=await readFile(path.join(theme,'recipe.js'),'utf8');
 assert.doesNotMatch(index,/book-intro|shelf-heading|card-description/);
 assert.match(index,/data-knott-thread="recipe-shelf"/);assert.match(index,/data-knott-repeat/);assert.match(index,/data-knott-link/);
 assert.match(detail,/<h1 data-knott-field="title"><\/h1><p class="category-tag"/);
 assert.match(detail,/<\/section><\/div><aside class="recipe-notes">/);
 assert.match(detail,/data-recipe-controls hidden/);assert.match(detail,/data-knott-field="ingredients"/);assert.match(detail,/data-knott-field="method"/);
 assert.match(css,/@media \(max-width:760px\)/);assert.match(css,/grid-template-areas:\s*"copy photo"/);assert.match(css,/grid-area:\s*photo/);assert.match(css,/--heading:Georgia/);
 assert.match(script,/Decrease servings/);assert.match(script,/Increase servings/);assert.match(script,/input.stepDown\(\)/);assert.match(script,/input.stepUp\(\)/);
});
