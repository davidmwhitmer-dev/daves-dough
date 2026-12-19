// Weights are grams until display. Percentages are relative to flour.
const styles = [
  { k:'nap', n:'Neapolitan', z:12, density:2.2, hours:48, flour:'00 flour', h:62, yeast:0.1, salt:2.8 },
  { k:'ny', n:'New York', z:16, hours:72, flour:'Bread flour', h:62, yeast:0.4, salt:2.5, sugar:2, oil:3.3 },
  { k:'pan', n:'Pan', z:12, density:4, hours:16, flour:'Bread flour', h:68, yeast:0.2, salt:2.2, sugar:1, oil:4 }
];
const thicknesses = ['Thin','Regular','Thick'];
const initial = {p:1,z:16,n:6,t:1,oz:false};
const valid = (x,lo,hi) => Number.isInteger(x) && x>=lo && x<=hi;
function settings(input={}) {
  const {p,z,n,t,oz} = input || {};
  if (!valid(p,0,2) || !valid(z,p===1?10:12,20) || !valid(n,1,40)) return {...initial};
  return { p,z,n,t:valid(t,0,2)?t:1,oz:oz===true };
}
function calculate(input) {
  const {p,z,n,t}=settings(input), style=styles[p], ny=style.k==='ny';
  const ingredients=[
    [style.flour,100,ny?'12–14% protein':''],
    ['Water',style.h,ny?'Below 60°F / 16°C':''],
    [ny?'Active dry yeast':'Instant yeast',style.yeast,'',3.1],
    ['Salt',style.salt],
    ['Sugar',style.sugar,'',4.2],
    ['Olive oil',style.oil,'',4.5]
  ].filter(row=>row[1]);
  const ratio=ingredients.reduce((s,[,pct])=>s+pct,0)/100;
  let ball, flour;
  if (ny) {
    // Calibrated independently against doughguy.co/pages/dough. The live
    // calculator allows a little extra mix. Don't backsolve from rounded balls.
    // Scale the batch against a 16-inch regular reference, then divide.
    // Order matters for half-gram ties (e.g. one 10-inch regular ball).
    const areaFactor = n*z*z*[0.072,0.0844,0.11][t];
    ball = areaFactor/(16*16*0.0844)*480/n;
    flour = areaFactor*(1.446872/0.11);
  } else {
    ball = 5*Math.round(Math.PI*(z/2)**2*style.density/5);
    flour = ball*n/ratio;
  }
  const rows=ingredients.map(([name,pct,hint,tsp])=>({
    name, pct, hint, tsp, grams:flour*pct/100,
    digits: pct===style.yeast ? (ny?1:2) : ny || pct>=50 ? 0:1
  }));
  return {style,ny,ball,total:flour*ratio,rows};
}
function weight(g,oz,digits=0) {
  if (oz) return (g/28.349523125).toFixed(g<3?3:digits||g<30?2:1)+' oz';
  return g.toFixed(digits)+' g';
}
function schedule(bake,hours) {
  // Elapsed hours, including across daylight saving boundaries.
  return [hours+4.25,hours+4,hours+2,2,1,0].map(h=>new Date(bake.getTime()-h*3600000));
}

// Dough Guy gives ratios per can. Our suggested portion is 1/4 of a
// 28 oz can for a 16-inch pie, scaled with surface area.
function sauceRecipe({n,z}, cans=1) {
  const portion=(z/16)**2/4;
  const scale=cans==='batch'?n*portion:cans;
  const ounces=scale*28;
  const tsp=value=>Number((scale*value).toFixed(2))+' tsp';
  return {
    cans:scale,
    perPie:28*28.349523125*portion,
    tomatoes:ounces*28.349523125,
    seasoning:[['Salt',tsp(2)],['Oregano',tsp(2)],['Basil',tsp(3)],['Sugar (optional)',tsp(1)]]
  };
}
function thawSchedule(bake) {
  // One day in the refrigerator, followed by up to two hours to relax.
  return [26,2,1,0].map(h=>new Date(bake.getTime()-h*3600000));
}
function calendarFile(times,steps,created=new Date()) {
  const utc=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Daves Dough//Pizza night//EN'];
  times.forEach((date,i)=>{
    const start=utc(date);
    lines.push('BEGIN:VEVENT','UID:'+start+'-'+i+'@daves-dough',
      'DTSTAMP:'+utc(created),'DTSTART:'+start,'DURATION:PT10M',
      'SUMMARY:Pizza - '+steps[i],'TRANSP:TRANSPARENT',
      'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:Pizza - '+steps[i],
      'END:VALARM','END:VEVENT');
  });
  return [...lines,'END:VCALENDAR',''].join('\r\n');
}
if (typeof module !== 'undefined') module.exports={calculate,settings,weight,schedule,sauceRecipe,thawSchedule,calendarFile};
