import {createKnott} from '../../../knott/core/knott.js?v=0.6.0-rc.5&patch=04.14.3';
import {pageKnotContext} from '../../../knott/core/routes.js';
import {applyThemeChromeSettings} from '../../../knott/core/theme-chrome.js?v=04.14.3';
import {bindingData} from '../../../knott/core/fabric-bindings.js?v=04.14.1';
import {formatStructuredItem,resolveInternalReference} from '../../../knott/core/structured-list.js';
import {scaleRecipe} from './model.js';
const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
async function enhance(root){
  const base=new URL('../../../',import.meta.url),client=createKnott({base,storage:null});
  const config=await client.config();applyThemeChromeSettings(document,config,config.fabric?.theme||'recipe-book');
  const context=await pageKnotContext(client,location.pathname,base.pathname);
  if(context.stringId!=='recipes'||!context.knotId)return;
  const {schema,records,refs}=await bindingData(client,context.stringId),original=records.find(r=>r.id===context.knotId),field=schema.fields.find(f=>f.name==='ingredients');
  if(!original||field?.type!=='structured-list')return;
  const rows=new Map();
  for(const li of root.querySelectorAll('[data-knott-item]')){
    const text=li.querySelector('[data-knott-item-text]');if(!text)continue;
    const target=li.dataset.knottItem,item=original.ingredients.find(r=>`ingredients.id=${r.id}`===target);if(!item)continue;
    li.id=`ingredient-${item.id}`;const checkbox=node('input');checkbox.type='checkbox';const label=node('label');text.replaceWith(label);label.append(checkbox,text);rows.set(target,{li,text});
  }
  const referenceNodes=[];
  for(const span of root.querySelectorAll('[data-knott-reference]')){
    const token=span.dataset.knottReference,target=span.dataset.knottTarget,match=rows.get(target);let element=span;
    if(match&&!span.closest('a')){element=node('a',span.textContent);element.className='knott-reference';element.href=`#${match.li.id}`;element.dataset.knottReference=token;element.dataset.knottTarget=target;span.replaceWith(element);element.addEventListener('click',()=>{for(const row of rows.values())row.li.classList.toggle('is-highlighted',row===match);});}
    referenceNodes.push({element,token});
  }
  const controls=root.querySelector('[data-recipe-controls]');if(!controls||!Number.isInteger(original.servings)||original.servings<1||original.servings>100)return;
  const label=node('label','Servings');const input=node('input');input.type='number';input.id='recipe-serving-count';label.htmlFor=input.id;input.min='1';input.max='100';input.step='1';input.value=String(original.servings);
  const reset=node('button','Reset');reset.type='button';const note=node('p','Scaled estimates; adjust seasoning, pan size and cooking time yourself.');note.className='scale-note';note.setAttribute('aria-live','polite');controls.className='recipe-controls';controls.append(label,input,reset,note);controls.hidden=false;
  function update(){const count=input.valueAsNumber;if(!Number.isInteger(count)||count<1||count>100){input.setAttribute('aria-invalid','true');note.textContent='Choose 1–100 whole servings.';return;}
    const recipe=scaleRecipe(original,count);input.removeAttribute('aria-invalid');for(const item of recipe.ingredients){const row=rows.get(`ingredients.id=${item.id}`);if(row)row.text.textContent=formatStructuredItem(field,item,refs);}
    for(const {element,token} of referenceNodes){const result=resolveInternalReference(token,schema,recipe,refs);if(result)element.textContent=result.text;}
    for(const label of root.querySelectorAll('[data-recipe-servings]'))label.textContent=String(count);
    note.textContent=count===original.servings?'Original quantities.':'Scaled estimates; adjust seasoning, pan size and cooking time yourself.';
  }
  input.addEventListener('input',update);reset.addEventListener('click',()=>{input.value=String(original.servings);update();});
  root.querySelector('.recipe-tip').textContent='Tick ingredients as you go. Adjusting servings never changes the saved recipe.';
  update();
}
const root=document.querySelector('[data-recipe-detail]');if(root)enhance(root).catch(error=>{console.warn('Recipe controls unavailable:',error);const status=root.querySelector('[data-recipe-status]');if(status)status.textContent='Interactive controls are unavailable. The original recipe is shown.';});
