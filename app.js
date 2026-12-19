'use strict';
const $ = id=>document.getElementById(id);
const icon = name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const read = (key, fallback)=>{
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
function write(key,value){
  try {localStorage.setItem(key,JSON.stringify(value));return true;}
  catch {return false;}
}
let messageTimer;
function notify(message){
  clearTimeout(messageTimer);
  $('toast').textContent=message;
  messageTimer=setTimeout(()=>$('toast').textContent='',3000);
}
const sheet=$('sheet'), content=$('content');
function openSheet(title,markup){
  $('dialogTitle').textContent=title;
  content.innerHTML=markup;
  if(!sheet.open) sheet.showModal();
  sheet.scrollTop=0;
}
$('close').onclick=()=>sheet.close();
sheet.addEventListener('click',e=>{
  if(e.target!==sheet) return;
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) sheet.close();
});
const savedKey='daves.saved.v1';
const signature=s=>[s.p,s.z,s.n,s.p===1?s.t:1].join('-');
function getSaved(){
  const list=read(savedKey,[]);
  return Array.isArray(list)?list.map(settings):[];
}
function linkSettings(){
  const a=location.hash.match(/^#pie=([012])-(\d{2})-(\d{1,2})-([012])-([01])$/);
  return a && settings({p:+a[1],z:+a[2],n:+a[3],t:+a[4],oz:a[5]==='1'});
}
let st=linkSettings() || settings(read('daves',initial));
let batch, checks=new Set(), planData=read('daves.plan',null);
const prior=read('daves.checks',null);
if(prior?.key===signature(st) && Array.isArray(prior.done)) checks=new Set(prior.done);
const count=(n,label)=>n+' '+label+(n===1?'':'s');
const label=s=>s.n+' × '+s.z+'″ '+styles[s.p].n+(s.p===1?' · '+thicknesses[s.t]:'');
const weigh=(g,d=0)=>weight(g,st.oz,d);
const describe=row=>weigh(row.grams,row.digits);
const dateLabel=d=>d.toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const phases=['Start mixing','Cover & rest','Ball & chill','Take dough out','Preheat oven','Bake'];
const thawPhases=['Move to fridge','Rest thawed dough','Preheat oven','Bake'];
function frozenPlan(){
  return !!currentPlan() && planData.frozen===true && st.p===1;
}
function currentPlan(){
  if(planData?.key!==signature(st) || !Number.isFinite(planData?.time))return null;
  const bake=new Date(planData.time);
  if(!Number.isFinite(bake.getTime())||![48,72,96,16].includes(planData.hours))return null;
  return planData.frozen===true && st.p===1?thawSchedule(bake):schedule(bake,planData.hours);
}
function hours(){return currentPlan()?planData.hours:batch.style.hours}
function methodSteps(){
  const split=st.n===1?'Shape one '+weigh(batch.ball)+' ball. ':'Divide into '+count(st.n,'ball')+' of '+weigh(batch.ball)+' each. ';
  const rest='Cover and rest for 1–3 hours. The planner allows 2 hours.';
  const chill='Seal each seam and put the balls in lightly oiled, covered containers. Refrigerate for '+hours()+' hours.';
  const warm='Take the dough out about 2 hours before baking. Let it warm up covered until relaxed and easy to stretch.';
  const high='Preheat your stone or steel for about an hour at your oven’s highest suitable pizza setting.';
  if(frozenPlan())return [
    ...thawSteps,
    'Stretch to '+st.z+' inches, add a light layer of sauce and toppings and bake until crisp and browned.'
  ];
  if(batch.ny)return [
    'Stir the active dry yeast into cold water below 60°F (16°C).',
    'Add bread flour and olive oil. Mix for 2 minutes, then work in sugar and salt on low speed. Mix about 10 minutes more, until smooth.',
    rest, split+chill+' A 2–4 day cold ferment works well, with 3 days as a starting point.',
    warm, high+' Stretch to '+st.z+' inches, top lightly and bake until the base is crisp and the rim is browned.'
  ];
  if(st.p===0)return [
    'Combine the 00 flour and instant yeast. Mix in water and salt, then knead until smooth and elastic.',
    rest, split+chill, warm, high+' Press from the center outward to keep air in the rim. Stretch to '+st.z+' inches, top sparingly and bake until the rim puffs and browns.'
  ];
  return [
    'Combine bread flour, instant yeast, sugar and salt. Add water, then olive oil. Mix until elastic. This dough will feel sticky.',
    'Cover for 2 hours. With damp hands, fold the dough over itself every 30 minutes for the first hour.',
    split+chill, 'About 2 hours before baking, transfer each ball to an oiled '+st.z+'-inch round pan. Cover and let the dough relax, pressing it gently to the edges in stages.',
    'Preheat the oven to 475°F if your pan allows. Top the puffy dough and bake on a lower rack until the edges are golden and the base is crisp.'
  ];
}
function instructions(){
  const tsp=batch.rows.filter(r=>r.tsp).map(r=>r.name+' ≈ '+(r.grams/r.tsp).toFixed(2)+' tsp');
  return (frozenPlan()?'From freezer\n':'Method\n')+methodSteps().map((step,i)=>(i+1)+'. '+step).join('\n')+
    (frozenPlan()?'':'\n\nApproximate measures • '+tsp.join(' · ')+'. Use a scale for small amounts.')+
    (currentPlan()?'\n\n'+timeText():'');
}
function timeText(){return currentPlan().map((d,i)=>(frozenPlan()?thawPhases:phases)[i]+' — '+dateLabel(d)).join('\n')}
function recipeText(){
  return ['Dave’s Dough • '+label(st),weigh(batch.ball)+' per ball · '+weigh(batch.total)+' total mix','',
    ...batch.rows.map(r=>r.name+' — '+describe(r)+' ('+r.pct+'%)'),'',
    instructions(),batch.ny?'NY formula: https://doughguy.co/pages/dough':''].join('\n');
}
function updateProgress(){
  const done=checks.size;
  $('reset').textContent=done?done+' of '+batch.rows.length+' weighed · Reset':'Check off as you weigh';
  $('reset').disabled=!done;
  write('daves.checks',{key:signature(st),done:[...checks]});
}
function updateSaved(){
  const saved=getSaved().some(s=>signature(s)===signature(st));
  $('save').setAttribute('aria-pressed',saved);
  $('save').setAttribute('aria-label',saved?'Remove from saved recipes':'Save recipe');
}
function draw(){
  batch=calculate(st);
  const {style,ny,ball,total,rows}=batch;
  for(const key of ['p','t'])document.querySelectorAll('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',+b.dataset[key]===st[key]));
  $('crust').hidden=!ny;
  $('grams').setAttribute('aria-pressed',!st.oz);
  $('ounces').setAttribute('aria-pressed',st.oz);
  $('nVal').textContent=st.n;
  $('zVal').textContent=st.z+'″';
  $('nMinus').disabled=st.n===1;
  $('nPlus').disabled=st.n===40;
  $('zMinus').disabled=st.z===(ny?10:12);
  $('zPlus').disabled=st.z===20;
  $('title').textContent=style.n;
  $('summary').textContent=st.n+' × '+st.z+'″'+(ny?' · '+thicknesses[st.t]:'')+(frozenPlan()?' · From freezer':' · '+hours()+' hr cold ferment');
  $('ball').textContent=weigh(ball);
  $('total').textContent=weigh(total);
  $('water').textContent=style.h+'%';
  $('lines').replaceChildren();
  rows.forEach((r,i)=>{
    const line=document.createElement('label');
    line.className='ingredient';
    line.innerHTML='<input type="checkbox"><span>'+r.name+(r.hint?'<small>'+r.hint+'</small>':'')+'</span><em>'+r.pct+'%</em><b>'+describe(r)+'</b>';
    const box=line.firstChild;
    box.checked=checks.has(i);
    box.onchange=()=>{if(box.checked)checks.add(i);else checks.delete(i);updateProgress()};
    $('lines').append(line);
  });
  $('extra').hidden=$('source').hidden=!ny;
  $('extra').textContent='The mix includes about '+weigh(total-st.n*ball,1)+' extra for handling. Weights are rounded.';
  const times=currentPlan();
  $('planCopy').textContent=times?(frozenPlan()?'Move to fridge '+dateLabel(times[0]):'Bake '+dateLabel(times.at(-1))):'Pick a bake time to see when to start';
  $('paper').textContent=instructions();
  updateProgress();
  updateSaved();
  write('daves',st);
}
function change(next){
  const prev=st;
  st=settings({...prev,...next});
  if(signature(st)!==signature(prev))checks.clear();
  if(location.hash.startsWith('#pie='))history.replaceState(null,'',location.pathname+location.search);
  draw();
  if(st.p!==prev.p||st.z!==prev.z||st.t!==prev.t)window.updatePreview?.();
}
window.addEventListener('hashchange',()=>{const next=linkSettings();if(next)change(next)});
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{
  const p=+b.dataset.p;
  if(p!==st.p)change({p,z:styles[p].z});
});
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>change({t:+b.dataset.t}));
for(const key of ['n','z']){
  $(key+'Minus').onclick=()=>change({[key]:st[key]-1});
  $(key+'Plus').onclick=()=>change({[key]:st[key]+1});
}
$('grams').onclick=()=>change({oz:false});
$('ounces').onclick=()=>change({oz:true});
$('reset').onclick=()=>{checks.clear();draw()};
$('save').onclick=()=>{
  const list=getSaved(), next=list.filter(s=>signature(s)!==signature(st));
  const add=next.length===list.length;
  if(add)next.unshift(st);
  if(!write(savedKey,next))return notify('Storage is unavailable. Copy the recipe instead.');
  updateSaved();
  notify(add?'Recipe saved on this device':'Removed from saved recipes');
};
$('saved').onclick=function library(){
  openSheet('Saved recipes','<p>Use the bookmark on a recipe to keep it on this device.</p>');
  getSaved().forEach((s,i,list)=>{
    const div=document.createElement('div');
    div.className='stored';
    div.innerHTML='<button></button><button>Remove</button>';
    div.firstChild.textContent=label(s);
    div.firstChild.onclick=()=>{change(s);sheet.close()};
    div.lastChild.onclick=()=>{
      if(write(savedKey,list.filter((_,j)=>j!==i))){library();updateSaved()}
      else div.lastChild.textContent='Unavailable';
    };
    content.append(div);
  });
};
$('method').onclick=()=>{
  openSheet(frozenPlan()?'From freezer':'Make the dough','<p><b>'+label(st)+'</b></p><ol>'+methodSteps().map(x=>'<li>'+x+'</li>').join('')+'</ol><p class="note">'+(frozenPlan()?timeText().split('\n').join('<br>'):instructions().split('\n\n')[1])+'</p><button id="toPlan" class="primary">'+icon('calendar')+'Plan pizza night</button>');
  $('toPlan').onclick=()=>planner();
};
const sauceVideo='https://www.youtube.com/watch?v=RqhzJWs7HsU';
const freezeSource='https://www.americastestkitchen.com/how-tos/9829-freezing-thin-crust-pizza-dough';
const sauceMethod='Stir the herbs and salt into the tomatoes. Taste before adding sugar. Spread a thin layer on the dough and let the sauce cook on the pizza.';
function sauceRows(recipe){
  return [['Crushed tomatoes',weigh(recipe.tomatoes)],...recipe.seasoning];
}
function sauceText(recipe){
  return ['Dough Guy’s no-cook NY sauce',...sauceRows(recipe).map(([name,amount])=>name+' — '+amount),sauceMethod,sauceVideo].join('\n');
}
function sauceSheet(){
  openSheet('NY pizza sauce',
    '<p>Dough Guy’s no-cook sauce uses one 28 oz can of crushed tomatoes. Choose a batch size or scale to your pizzas.</p>'+
    '<div class="switch" id="sauceScale" role="group" aria-label="Sauce quantity">'+
    '<button data-scale="1">1 can</button><button data-scale="0.5">½ can</button><button data-scale="batch">My pizzas</button></div>'+
    '<div class="timeline" id="sauceLines" aria-live="polite"></div><p class="tip sauceTip" id="portion"></p>'+
    '<p>'+sauceMethod+'</p><p class="note">Freeze extra sauce in single-pizza portions. Thaw in the fridge alongside your dough.</p>'+
    '<button class="primary" id="copySauce">'+icon('copy')+'Copy sauce recipe</button>'+
    '<p class="note"><a href="'+sauceVideo+'" target="_blank" rel="noopener">Dough Guy’s sauce video ↗</a></p>');
  const buttons=[...$('sauceScale').querySelectorAll('button')];
  function update(scale){
    const recipe=sauceRecipe(st,scale);
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.scale===String(scale)));
    $('sauceLines').innerHTML=sauceRows(recipe).map(([name,qty])=>'<div><span>'+name+'</span><b>'+qty+'</b></div>').join('');
    const hint='Our estimate is '+weigh(recipe.perPie)+' per '+st.z+'″ pizza.';
    const cans=Number(recipe.cans.toFixed(2));
    $('portion').textContent=scale==='batch'?'For '+count(st.n,'pizza')+', use about '+cans+' × 28 oz '+(cans===1?'can':'cans')+'. '+hint:hint+' Adjust to taste.';
    $('copySauce').onclick=()=>copy(sauceText(recipe));
  }
  buttons.forEach(b=>b.onclick=()=>update(b.dataset.scale==='batch'?'batch':Number(b.dataset.scale)));
  update(1);
}
$('sauceBtn').onclick=sauceSheet;
const freezeSteps=[
  'Mix and rest as usual. Shape the dough into balls. Chill the ones you want to freeze for 24 hours instead of finishing the full fresh ferment.',
  'Set the balls apart on parchment, cover loosely and freeze until firm, about 3 hours. Wrap each separately and seal in a freezer bag. Label with the date, weight and size. Aim to use within 2 weeks for best quality.'
];
const thawSteps=[
  'Unwrap only the balls you need. Put each in a lightly oiled, covered container with room to rise. Thaw in the fridge at 40°F (4°C) or colder for 12–24 hours. Allow the full day for a large ball.',
  'Check the center. If still icy, give it more time in the fridge. Once thawed, leave covered at room temperature until relaxed and easy to stretch, up to 2 hours. Preheat your stone or steel during the last hour.'
];
function freezerSheet(){
  const steps=[...freezeSteps,...thawSteps];
  openSheet('Freeze & thaw',
    '<p class="tip"><b>New York dough</b><br>For a 6 PM bake, move a ball to the fridge at 4 PM the day before. Take it out at 4 PM on bake day and preheat at 5 PM.</p>'+
    '<ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+
    '<button class="primary" id="thawPlan">'+icon('calendar')+(batch.ny?'Plan from freezer':'Switch to NY &amp; plan a thaw')+'</button>'+
    '<button id="freezeCopy">'+icon('copy')+'Copy freezer guide</button>'+
    '<p class="note">Adapted for NY dough from <a href="'+freezeSource+'" target="_blank" rel="noopener">America’s Test Kitchen ↗</a>. Timing depends on the dough size and fridge.</p>');
  $('freezeCopy').onclick=()=>copy(['NY dough • Freeze & thaw',...steps,freezeSource].join('\n\n'));
  $('thawPlan').onclick=()=>{
    if(!batch.ny)change({p:1,z:16});
    planner(true);
  };
}
$('freezeBtn').onclick=freezerSheet;
let downloadURL;
function clearCalendar(){
  if(downloadURL)URL.revokeObjectURL(downloadURL);
  downloadURL=null;
}
sheet.addEventListener('close',clearCalendar);
function planner(startFrozen=frozenPlan()){
  const options=batch.ny?[48,72,96]:[batch.style.hours];
  let frozen=batch.ny && startFrozen===true;
  function defaultTime(){
    const date=new Date();
    date.setHours(18,0,0,0);
    while((frozen?thawSchedule(date):schedule(date,hours()))[0]<=new Date())date.setDate(date.getDate()+1);
    return date;
  }
  const local=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
  const suggested=()=>local(currentPlan()&&frozen===frozenPlan()?currentPlan().at(-1):defaultTime());
  openSheet('Plan pizza night','<p>'+label(st)+'</p>'+
    (batch.ny?'<div class="switch" role="group" aria-label="Starting point"><button id="fresh">Fresh dough</button><button id="frozen">From freezer</button></div>':'')+
    '<label>Bake time<input type="datetime-local" id="bake" value="'+suggested()+'"></label>'+
    '<label id="ferment">Cold ferment<select id="hours" '+(batch.ny?'':'disabled')+'>'+options.map(h=>'<option value="'+h+'" '+(h===hours()?'selected':'')+'>'+h+' hours</option>').join('')+'</select></label>'+
    '<p class="tip note" id="thawNote">For dough frozen after a 24-hour chill. Thaw covered in the fridge for a full day, then allow up to 2 hours to relax before stretching.</p>'+
    '<div class="timeline" id="times" aria-live="polite"></div><p class="note" id="warning"></p>'+
    '<button class="primary" id="keep">Save bake plan</button>'+
    '<a id="calendarFile" download="pizza-night.ics">Download calendar reminders (.ics)</a>'+
    (currentPlan()?'<button id="clearPlan">Clear plan</button>':''));
  $('hours').value=String(hours());
  let edited=false;
  function refresh(){
    const date=new Date($('bake').value), valid=Number.isFinite(date.getTime());
    const times=frozen?thawSchedule(date):schedule(date,+$('hours').value);
    const steps=frozen?thawPhases:phases;
    $('ferment').hidden=frozen;
    $('thawNote').hidden=!frozen;
    if(batch.ny){
      $('fresh').setAttribute('aria-pressed',!frozen);
      $('frozen').setAttribute('aria-pressed',frozen);
    }
    const past=valid && times[0]<new Date();
    $('keep').disabled=!valid;
    $('times').innerHTML=valid?times.map((d,i)=>'<div><span>'+steps[i]+'</span><b>'+dateLabel(d)+'</b></div>').join(''):'';
    $('warning').className='note'+(past?' past':'');
    $('warning').textContent=!valid?'Choose a valid local time.':past?
      (frozen?'The planned thaw time has passed. If your dough is still frozen, pick a later bake time.':'The start time has passed. If you haven’t mixed yet, choose a later bake time.'):
      'Local times. Saving replaces your previous plan on this device. Import the calendar file separately for reminders.';
    clearCalendar();
    $('calendarFile').hidden=!valid;
    if(valid){
      downloadURL=URL.createObjectURL(new Blob([calendarFile(times,steps)],{type:'text/calendar;charset=utf-8'}));
      $('calendarFile').href=downloadURL;
    }
  }
  if(batch.ny){
    const switchMode=mode=>{
      frozen=mode;
      if(!edited)$('bake').value=suggested();
      refresh();
    };
    $('fresh').onclick=()=>switchMode(false);
    $('frozen').onclick=()=>switchMode(true);
  }
  $('bake').oninput=()=>{edited=true;refresh()};
  $('hours').onchange=refresh;
  refresh();
  $('keep').onclick=()=>{
    planData={key:signature(st),frozen,hours:+$('hours').value,time:new Date($('bake').value).getTime()};
    const ok=write('daves.plan',planData);
    const saved=getSaved();
    if(ok&&!saved.some(s=>signature(s)===signature(st)))write(savedKey,[st,...saved]);
    sheet.close();draw();notify(ok?'Plan saved with your recipe':'Plan available until you reload');
  };
  if($('clearPlan'))$('clearPlan').onclick=()=>{planData=null;write('daves.plan',null);sheet.close();draw()};
}
$('plan').onclick=()=>planner();
async function copy(text){
  try {await navigator.clipboard.writeText(text);sheet.close();notify('Copied to clipboard')}
  catch {
    openSheet('Copy manually','<textarea rows="10" aria-label="Recipe to copy" readonly></textarea>');
    content.firstChild.value=text;content.firstChild.select();
  }
}
$('copyBtn').onclick=()=>copy(recipeText());
$('shareBtn').onclick=()=>{
  const url=location.href.split('#')[0]+'#pie='+signature(st)+'-'+Number(st.oz);
  openSheet('Share recipe','<p>'+label(st)+'</p>'+(navigator.share?'<button id="native">Share recipe link</button>':'')+
    '<button id="linkBtn">'+icon('share')+'Copy recipe link</button><button id="textBtn">'+icon('copy')+'Copy ingredients & method</button><button id="printBtn">'+icon('print')+'Print or save PDF</button><p class="note">Links include pizza settings only. Your copied recipe and printout include any saved bake times.</p>');
  $('linkBtn').onclick=()=>copy(url);
  $('textBtn').onclick=()=>copy(recipeText());
  $('printBtn').onclick=()=>{sheet.close();window.print()};
  if($('native'))$('native').onclick=async()=>{
    try{await navigator.share({title:'Dave’s Dough',url});sheet.close()}
    catch(e){if(e.name!=='AbortError')await copy(url)}
  };
};
draw();
if ('serviceWorker' in navigator && location.protocol!=='file:'){
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('./dough-sw.js').catch(()=>{/* Online-only mode. */});
  });
}
