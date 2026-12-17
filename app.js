const $ = id => document.getElementById(id);
const STORAGE_KEY = 'zbakes-full-v1';
const defaults = [
  {id:'biscuits',name:'Biscuits',category:'Biscuits',notes:'',icon:'🍪',recipe:[],records:[]},
  {id:'normal-bun',name:'Normal Bun',category:'Buns',notes:'',icon:'🥯',recipe:[],records:[]},
  {id:'cream-bun',name:'Cream Bun',category:'Cream buns',notes:'',icon:'🧁',recipe:[],records:[]},
  {id:'bread',name:'Bread',category:'Bread',notes:'',icon:'🍞',recipe:[],records:[]},
  {id:'cakes',name:'Cakes',category:'Cakes',notes:'',icon:'🎂',recipe:[],records:[]}
];
let state = loadState();
let activeId = null, editingId = null, lastProduction = null, lastCost = null, deferredPrompt = null;

function loadState(){
  try { const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)); if(saved && Array.isArray(saved.products)) return saved; } catch(e){}
  return {products:structuredClone(defaults)};
}
function persist(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); renderAll(); }
function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function makeId(){return 'p-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);}
function activeProduct(){return state.products.find(p=>p.id===activeId);}
function showResult(id,title,value,note){$(id).innerHTML=`<span>${escapeHTML(title)}</span><b>${escapeHTML(value)}</b><small>${escapeHTML(note)}</small>`;}
function numeric(id){return Number($(id).value);}
function positive(...v){return v.every(x=>Number.isFinite(x)&&x>0);}
function unitOptions(selected){return ['g','kg','ml','L'].map(u=>`<option value="${u}" ${u===selected?'selected':''}>${u}</option>`).join('');}
function iconFor(category){return ({Biscuits:'🍪',Buns:'🥯','Cream buns':'🧁',Bread:'🍞',Cakes:'🎂',Other:'＋'})[category]||'🥐';}

function renderAll(){
  $('summaryProducts').textContent=state.products.length;
  $('summaryRecipes').textContent=state.products.filter(p=>p.recipe?.length).length;
  $('summaryLogs').textContent=state.products.reduce((n,p)=>n+(p.records?.length||0),0);
  $('productGrid').innerHTML=state.products.map(p=>`<button class="product-card" data-product="${escapeHTML(p.id)}"><div class="product-icon">${iconFor(p.category)}</div><strong>${escapeHTML(p.name)}</strong><small>${p.recipe?.length||0} recipe ingredients · ${p.records?.length||0} production logs</small></button>`).join('')+
    `<button class="product-card add-card" id="gridAdd"><span style="font-size:27px">＋</span><span>Add another product</span></button>`;
  document.querySelectorAll('[data-product]').forEach(b=>b.addEventListener('click',()=>openProduct(b.dataset.product)));
  $('gridAdd').onclick=openAddDialog;
  if(activeId && activeProduct()) renderProduct();
}
function openProduct(id){
  activeId=id; $('productWorkspace').hidden=false; renderProduct();
  $('productWorkspace').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderProduct(){
  const p=activeProduct(); if(!p)return;
  $('activeProductName').textContent=p.name;
  $('activeProductMeta').textContent=p.category+(p.notes?' · '+p.notes:'');
  $('recipeRows').innerHTML=''; (p.recipe||[]).forEach(r=>addRecipeRow(r));
  $('recordsList').innerHTML=(p.records||[]).length ? p.records.slice().reverse().map(r=>`<div class="record"><span><b>${escapeHTML(r.output)} items</b><br>${escapeHTML(r.date)} · ${escapeHTML(r.mixture)}</span><span>${escapeHTML(r.loss)}% loss</span></div>`).join('') : '<p class="empty">No production records saved for this product yet.</p>';
  $('costRows').innerHTML=''; addCostRow();
  lastProduction=null; $('saveProduction').disabled=true;
  document.querySelectorAll('.tool-tab').forEach(b=>b.classList.toggle('active',b.dataset.tool==='weight'));
  document.querySelectorAll('.tool-panel').forEach(p=>p.classList.toggle('active',p.id==='tool-weight'));
}
document.querySelectorAll('.tool-tab').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.tool-tab').forEach(t=>t.classList.toggle('active',t===b));
  document.querySelectorAll('.tool-panel').forEach(p=>p.classList.toggle('active',p.id==='tool-'+b.dataset.tool));
}));

function openAddDialog(){
  editingId=null; $('dialogTitle').textContent='Add product'; $('productNameInput').value=''; $('productCategoryInput').value='Other'; $('productNotesInput').value=''; $('productDialog').showModal();
}
function openEditDialog(){
  const p=activeProduct();if(!p)return;editingId=p.id;$('dialogTitle').textContent='Edit product';$('productNameInput').value=p.name;$('productCategoryInput').value=p.category;$('productNotesInput').value=p.notes||'';$('productDialog').showModal();
}
$('addProductBtn').onclick=openAddDialog;$('editProductBtn').onclick=openEditDialog;
$('closeDialog').onclick=$('cancelDialog').onclick=()=>$('productDialog').close();
$('productForm').addEventListener('submit',e=>{
  e.preventDefault();const name=$('productNameInput').value.trim();if(!name)return;
  const category=$('productCategoryInput').value,notes=$('productNotesInput').value.trim();
  if(editingId){const p=state.products.find(x=>x.id===editingId);p.name=name;p.category=category;p.notes=notes;}
  else{const p={id:makeId(),name,category,notes,recipe:[],records:[]};state.products.push(p);activeId=p.id;}
  $('productDialog').close();persist();if(activeId)openProduct(activeId);
});
$('deleteProductBtn').onclick=()=>{
  const p=activeProduct();if(!p)return;
  if(!confirm(`Delete ${p.name} and its saved recipe and records from this device?`))return;
  state.products=state.products.filter(x=>x.id!==activeId);activeId=null;$('productWorkspace').hidden=true;persist();
};

$('weightCalculate').onclick=()=>{
  const total=numeric('weightTotal'),count=numeric('weightCount'),unit=$('weightTotalUnit').value;
  if(!positive(total,count)){alert('Enter a batch weight and item count greater than zero.');return;}
  const grams=(unit==='kg'?total*1000:total)/count;
  showResult('weightResult','WEIGHT PER ITEM',`${grams>=1000?(grams/1000).toFixed(3)+' kg':grams.toFixed(2)+' g'}`,`${activeProduct()?.name||'Product'} · average of ${count} items`);
};
$('convertCalculate').onclick=()=>{
  const v=numeric('convertValue'),from=$('convertFrom').value,to=$('convertTo').value;
  if(!Number.isFinite(v)||v<0){alert('Enter a valid value.');return;}
  const mass=['g','kg'].includes(from),volume=['ml','L'].includes(from);
  if((mass&&['ml','L'].includes(to))||(volume&&['g','kg'].includes(to))){$('convertResult').textContent='Cannot convert weight to volume without the ingredient density.';return;}
  const base=from==='kg'?v*1000:from==='L'?v*1000:v;
  const result=to==='kg'||to==='L'?base/1000:base;
  $('convertResult').textContent=`${v} ${from} = ${Number(result.toFixed(4))} ${to}`;
};

function addRecipeRow(data={name:'',qty:'',unit:'g'}){
  const row=document.createElement('div');row.className='dynamic-row recipe-row';
  row.innerHTML=`<input class="r-name" placeholder="Ingredient" aria-label="Ingredient name" value="${escapeHTML(data.name)}"><input class="r-qty" type="number" min="0" step="any" placeholder="Qty" aria-label="Ingredient quantity" value="${escapeHTML(data.qty)}"><select class="r-unit" aria-label="Ingredient unit">${unitOptions(data.unit||'g')}</select><button class="remove-row" type="button" aria-label="Remove ingredient">×</button>`;
  row.querySelector('.remove-row').onclick=()=>row.remove();$('recipeRows').append(row);
}
$('addRecipeRow').onclick=()=>addRecipeRow();
$('saveRecipe').onclick=()=>{
  const base=numeric('recipeBase'),target=numeric('recipeTarget');if(!positive(base,target)){alert('Enter standard and required batch quantities above zero.');return;}
  const rows=[...$('recipeRows').querySelectorAll('.recipe-row')];
  const recipe=rows.map(row=>({name:row.querySelector('.r-name').value.trim(),qty:Number(row.querySelector('.r-qty').value),unit:row.querySelector('.r-unit').value})).filter(r=>r.name);
  if(!recipe.length||recipe.some(r=>!Number.isFinite(r.qty)||r.qty<0)){alert('Add at least one ingredient and check its quantity.');return;}
  const factor=target/base, scaled=recipe.map(r=>`${r.name}: ${Number((r.qty*factor).toFixed(3))} ${r.unit}`).join(' · ');
  activeProduct().recipe=recipe;persist();
  showResult('recipeResult','SAVED & SCALED RECIPE',`${recipe.length} ingredients`,`Batch multiplier ${factor.toFixed(3)}×. ${scaled}`);
};

$('productionCalculate').onclick=()=>{
  const mix=numeric('productionMixture'),each=numeric('productionEach'),loss=numeric('productionLoss');
  const mixUnit=$('productionMixtureUnit').value,eachUnit=$('productionEachUnit').value;
  if(!positive(mix,each)||!Number.isFinite(loss)||loss<0||loss>100){alert('Check mixture, item weight and loss percentage (0–100).');return;}
  const mixG=mix*(mixUnit==='kg'?1000:1),eachG=each*(eachUnit==='kg'?1000:1);
  const usable=mixG*(1-loss/100),output=Math.floor(usable/eachG),left=usable-output*eachG;
  lastProduction={output,mixture:`${mix} ${mixUnit}`,loss,date:new Date().toLocaleString(),left};
  showResult('productionResult','ESTIMATED OUTPUT',`${output} items`,`${usable.toFixed(1)} g usable mixture · ${left.toFixed(1)} g remaining after portions`);
  $('saveProduction').disabled=false;
};
$('saveProduction').onclick=()=>{
  if(!lastProduction)return;const p=activeProduct();p.records=p.records||[];p.records.push(lastProduction);persist();renderProduct();alert('Production record saved on this device.');
};

function addCostRow(data={name:'',qty:'',unit:'g',price:''}){
  const row=document.createElement('div');row.className='dynamic-row cost-row';
  row.innerHTML=`<input class="c-name" placeholder="Ingredient" aria-label="Ingredient name" value="${escapeHTML(data.name)}"><input class="c-qty" type="number" min="0" step="any" placeholder="Qty" aria-label="Quantity used" value="${escapeHTML(data.qty)}"><select class="c-unit" aria-label="Ingredient unit">${unitOptions(data.unit||'g')}</select><input class="c-price" type="number" min="0" step="any" placeholder="₹/kg or L" aria-label="Price per kg or litre" value="${escapeHTML(data.price)}"><button class="remove-row" type="button" aria-label="Remove cost item">×</button>`;
  row.querySelector('.remove-row').onclick=()=>row.remove();$('costRows').append(row);
}
$('addCostRow').onclick=()=>addCostRow();
$('costCalculate').onclick=()=>{
  const rows=[...$('costRows').querySelectorAll('.cost-row')],yieldCount=numeric('costYield'),extra=numeric('extraCosts'),margin=numeric('profitMargin');
  if(!positive(yieldCount)||!Number.isFinite(extra)||extra<0||!Number.isFinite(margin)||margin<0||margin>=100){alert('Check saleable items, extra costs and profit margin (0 to less than 100%).');return;}
  let ingredientTotal=0,count=0;
  for(const row of rows){
    const name=row.querySelector('.c-name').value.trim();if(!name)continue;
    const qty=Number(row.querySelector('.c-qty').value),unit=row.querySelector('.c-unit').value,price=Number(row.querySelector('.c-price').value);
    if(!Number.isFinite(qty)||qty<0||!Number.isFinite(price)||price<0){alert('Check every ingredient quantity and price.');return;}
    const normalized=unit==='g'?qty/1000:unit==='ml'?qty/1000:qty;
    ingredientTotal+=normalized*price;count++;
  }
  if(!count){alert('Add at least one ingredient with quantity and price.');return;}
  const batch=ingredientTotal+extra,per=batch/yieldCount,selling=margin===0?per:per/(1-margin/100);
  lastCost={batch,per,selling,yieldCount};
  showResult('costResult','INGREDIENT + EXTRA COST',`₹ ${batch.toFixed(2)} per batch`,`Cost per item ₹${per.toFixed(2)} · suggested price at ${margin}% margin: ₹${selling.toFixed(2)} · ${yieldCount} saleable items`);
};

window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').hidden=false;});
$('installBtn').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').hidden=true;};
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'))window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
$('year').textContent=new Date().getFullYear();
renderAll();
