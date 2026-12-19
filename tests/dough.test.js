const test = require('node:test');
const assert = require('node:assert/strict');
const {calculate,settings,weight,schedule} = require('../dough.js');

// Live, post-JavaScript values at doughguy.co/pages/dough, 2026-12-19.
// Columns: ball, flour, water, ADY, salt, sugar, oil (g).
const expected = [
  [[160,947,587,3.8,24,19,31],[188,1110,688,4.4,28,22,37],[244,1447,897,5.8,36,29,48]], // 10"
  [[194,1146,710,4.6,29,23,38],[227,1343,833,5.4,34,27,44],[296,1751,1085,7,44,35,58]], // 11"
  [[230,1364,846,5.5,34,27,45],[270,1599,991,6.4,40,32,53],[352,2083,1292,8.3,52,42,69]], // 12"
  [[270,1601,992,6.4,40,32,53],[317,1876,1163,7.5,47,38,62],[413,2445,1516,9.8,61,49,81]], // 13"
  [[314,1856,1151,7.4,46,37,61],[368,2176,1349,8.7,54,44,72],[479,2836,1758,11.3,71,57,94]], // 14"
  [[360,2131,1321,8.5,53,43,70],[422,2498,1549,10,62,50,82],[550,3255,2018,13,81,65,107]], // 15"
  [[409,2424,1503,9.7,61,48,80],[480,2842,1762,11.4,71,57,94],[626,3704,2296,14.8,93,74,122]], // 16"
  [[462,2737,1697,10.9,68,55,90],[542,3208,1989,12.8,80,64,106],[706,4181,2593,16.7,105,84,138]], // 17"
  [[518,3068,1902,12.3,77,61,101],[608,3597,2230,14.4,90,72,119],[792,4688,2906,18.8,117,94,155]], // 18"
  [[577,3419,2120,13.7,85,68,113],[677,4008,2485,16,100,80,132],[882,5223,3238,20.9,131,104,172]], // 19"
  [[640,3788,2349,15.2,95,76,125],[750,4441,2753,17.8,111,89,147],[977,5787,3588,23.1,145,116,191]], // 20"
];
function grams(z,n,t) {
  const {ball,rows}=calculate({p:1,z,n,t});
  return [parseFloat(weight(ball,false)),...rows.map(r=>parseFloat(weight(r.grams,false,r.digits)))];
}
test('10 pizzas, every diameter in thin, regular and thick',()=>{
  expected.forEach((row,i)=>row.forEach((reference,t)=>{
    assert.deepEqual(grams(i+10,10,t),reference);
  }));
});
test('six 16-inch pies and smaller batches',()=>{
  assert.deepEqual(grams(16,6,0),[409,1455,902,5.8,36,29,48]);
  assert.deepEqual(grams(16,6,1),[480,1705,1057,6.8,43,34,56]);
  assert.deepEqual(grams(16,6,2),[626,2222,1378,8.9,56,44,73]);
  assert.deepEqual(grams(14,2,1),[368,435,270,1.7,11,9,14]);
  assert.deepEqual(grams(20,1,1),[750,444,275,1.8,11,9,15]);
  assert.deepEqual(grams(10,1,0),[160,95,59,0.4,2,2,3]);
  assert.deepEqual(grams(10,1,1),[187,111,69,0.4,3,2,4]);
  assert.deepEqual(grams(10,1,2),[244,145,90,0.6,4,3,5]);
  assert.deepEqual([1,2,3,4,5,6].map(n=>grams(10,n,1)[0]),[187,187,188,187,188,188]);
});
test('all batches have usable weights and conserve ingredient mass',()=>{
  for(let p=0;p<3;p++)for(let n=1;n<=40;n++)for(let z=p===1?10:12;z<=20;z++)for(let t=0;t<3;t++){
    const {ball,total,rows}=calculate({p,n,z,t});
    assert.ok(Math.abs(total-rows.reduce((s,r)=>s+r.grams,0))<1e-8);
    const extra=total/(n*ball)-1;
    assert.ok(p===1 ? extra>0&&extra<0.01 : Math.abs(extra)<1e-10);
    assert.ok(rows.every(r=>parseFloat(weight(r.grams,true,r.digits))>0));
    assert.equal(rows[2].name,p===1?'Active dry yeast':'Instant yeast');
  }
});
test('original styles and saved settings remain compatible',()=>{
  assert.equal(calculate({p:0,n:2,z:12}).ball,250);
  assert.equal(calculate({p:2,n:3,z:12}).ball,450);
  assert.deepEqual(settings({p:0,n:2,z:12,oz:true}),{p:0,n:2,z:12,oz:true,t:1});
  for(const bad of [null,{}, {p:9,z:12,n:3},{p:0,n:-1,z:15},{p:1,z:'16',n:2}]){
    assert.deepEqual(settings(bad),settings());
  }
});
test('schedule works backward in elapsed hours',()=>{
  const bake=new Date('2027-03-15T18:00:00-07:00');
  for(const hrs of [16,48,72,96]){
    const times=schedule(bake,hrs);
    assert.deepEqual(times.map(d=>(bake-d)/3600000),[hrs+4.25,hrs+4,hrs+2,2,1,0]);
  }
});

const {sauceRecipe,thawSchedule,calendarFile}=require('../dough.js');
test('one-can sauce recipe and optional half batch',()=>{
  const st={n:6,z:16};
  assert.deepEqual(sauceRecipe(st).seasoning,[['Salt','2 tsp'],['Oregano','2 tsp'],['Basil','3 tsp'],['Sugar (optional)','1 tsp']]);
  assert.equal(weight(sauceRecipe(st).tomatoes,false),'794 g');
  assert.equal(weight(sauceRecipe(st,0.5).tomatoes,true),'14.0 oz');
  assert.equal(sauceRecipe(st,0.5).seasoning[2][1],'1.5 tsp');
});
test('sauce estimate scales with pizza area and count',()=>{
  const ref=sauceRecipe({n:6,z:16},'batch');
  assert.equal(ref.cans,1.5);
  assert.equal(ref.seasoning[2][1],'4.5 tsp');
  const small=sauceRecipe({n:3,z:12},'batch');
  assert.equal(small.perPie/ref.perPie,0.5625);
  assert.equal(small.tomatoes,small.perPie*3);
});
test('frozen plan skips mixing and allows 24 hours in the fridge across DST',()=>{
  const bake=new Date('2027-03-14T18:00:00-07:00');
  const times=thawSchedule(bake);
  assert.deepEqual(times.map(d=>(bake-d)/3600000),[26,2,1,0]);
  assert.equal(times[1]-times[0],86400000);
  const file=calendarFile(times,['Move to fridge','Rest','Preheat','Bake']);
  assert.equal(file.match(/BEGIN:VEVENT/g).length,4);
  assert.equal(file.match(/BEGIN:VALARM/g).length,4);
  assert.equal(new Set(file.match(/^UID:.*$/gm)).size,4);
  assert.ok(file.includes('DTSTART:20270313T230000Z'));
  assert.ok(file.includes('DTSTART:20270315T010000Z'));
  assert.ok(file.endsWith('END:VCALENDAR\r\n'));
});
