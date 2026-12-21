(() => {
  'use strict';
  const root = document.querySelector('.cw-lab');
  const controls = root?.querySelector('.lab-controls');
  if (!controls) return;
  const fields = [...controls.querySelectorAll('input,select,textarea')];
  const result = controls.querySelector('.lab-result');
  const fmt = (n, digits = 2) => n.toLocaleString('en-US', {maximumFractionDigits: digits});
  const qty = n => fmt(n, 0);
  const number = el => el.type === 'number' ? el.valueAsNumber : el.value;
  const fixed = n => n.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const volume = n => n > 0 && n < 0.0001 ? '<0.0001' : fmt(n, 4);
  function compareCosts([needed, ...data]) {
    const lines = [0,4].map((i,j) => {
      const [units,price,setup,freight] = data.slice(i,i+4);
      const total = units * price + setup + freight;
      const label = j ? 'B' : 'A';
      const text = units < needed ? 'Short by ' + qty(needed-units) + ' boxes.' :
        fmt(total/needed, 6) + ' per box needed · ' + qty(units-needed) + ' surplus.';
      return {total, units, line:label + '  ·  ' + fixed(total) + ' total. ' + text};
    });
    let summary = 'Both quotes must cover the run before comparing spend.';
    if (lines.every(x => x.units >= needed)) {
      const diff = lines[0].total - lines[1].total;
      summary = Math.abs(diff) < 0.005 ? 'Same spend to the nearest cent.' :
        (diff < 0 ? 'A' : 'B') + ' costs ' + fixed(Math.abs(diff)) + ' less for this run.';
    }
    return [...lines.map(x=>x.line),summary].join('\n');
  }
  function compareCartons([units,...data]) {
    const rows = [0,4].map((i,j) => {
      const [per,l,w,h] = data.slice(i,i+4);
      const n = Math.ceil(units/per);
      const cbm = n*l*w*h/1000000;
      return {cbm,line:(j ? 'Flat-packed' : 'Assembled') + '  ·  ' + qty(n) +
        (n === 1 ? ' carton' : ' cartons') + ' · ' + volume(cbm) + ' m³'};
    });
    const delta = rows[0].cbm - rows[1].cbm;
    const percent = Math.abs(delta/rows[0].cbm)*100;
    const text = percent < 0.000001 ? 'Both layouts use the same volume.' :
      'Flat-packed uses ' + volume(Math.abs(delta)) + ' m³ ' + (delta>0?'less':'more') +
      ' space (' + (percent<0.1?'<0.1':fmt(percent,1)) + '%).';
    return [...rows.map(x=>x.line),text].join('\n');
  }
  function insert() {
    const [shape,goal] = fields.map(x=>x.selectedIndex);
    const ideas = [
      ['Start with folded dividers. Leave one short edge exposed so the first carton can be lifted out.','Test a folded paperboard grid. Check the slots after the creases spring back.','Use a shallow folded tray. Set the front wall below the product name.'],
      ['Compare a die-cut foam cradle with a folded support. Leave a finger recess beside the bottle body.','Sample a folded base and shoulder collar. Check for board deflection under the filled weight.','Place supports above and below the label. Check the bottle cannot rotate out of view.'],
      ['Trace each item on a fitted tray and test removal in both orders.','Prototype locked paperboard partitions with separate supports for tall items. Check movement between cells.','Mock up a stepped insert. Check that the front row does not hide the labels behind it.'],
      ['Try a lined cradle with a ribbon lift. Check that the lift does not mark the product.','Sample a wrapped paperboard tray. Verify the lining and adhesive separately against your material requirements.','Use a shallow lined tray. Check the fabric at the corners with the box open and closed.']
    ];
    return ideas[shape][goal];
  }
  function log([rev,board,inside,packed,...rest]) {
    const gap = inside-packed;
    const clearance = !Number.isFinite(gap) ? 'Enter both heights in mm.' :
      (gap === 0 ? 'No spare height.' :
       (Math.abs(gap)<0.001?'<0.001':fmt(Math.abs(gap),3)) + (gap<0?' mm too tall.':' mm of clearance.'));
    const checks=rest.slice(0,3);
    return clearance + '\n' + checks.filter(x=>x==='Pass').length + ' of 3 checks passed · ' +
      checks.filter(x=>x==='Revise').length + ' marked for revision.';
  }
  function update(){
    if (fields.some(el=>!el.validity.valid)) {
      result.textContent = 'Check the highlighted values. Counts must be positive whole numbers. Use positive dimensions and non-negative charges.';
      return false;
    }
    const values=fields.map(number);
    if(root.id !== 'sample-log' && values.some(Number.isNaN)) {
      result.textContent = root.id==='cost-per-box' ? 'Enter both unit prices and all applicable costs.' : 'Enter a value for every carton measurement and count.';
      return false;
    }
    result.textContent = ({'cost-per-box':compareCosts,'carton-volume':compareCartons,'insert-choice':insert,'sample-log':log})[root.id](values);
    return true;
  }
  controls.addEventListener('input',update);
  controls.addEventListener('change',update);
  controls.querySelector('.lab-reset').addEventListener('click',()=>{
    for (const f of fields) {
      if(f.tagName==='SELECT') f.selectedIndex=0;
      else f.value=f.defaultValue;
    }
    update();
  });
  controls.querySelector('.lab-download')?.addEventListener('click',()=>{
    if(!update()) { fields.find(f=>!f.validity.valid)?.reportValidity(); return; }
    const body = ['Crown Win | Packaging sample review', location.origin+location.pathname,
      ...fields.map(f=>f.parentElement.firstChild.textContent+': '+(f.value.trim()||'Not recorded')),
      result.textContent,'Review notes only. Confirm final approval separately.'].join('\r\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
    a.download='packaging-sample-review.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  });
  controls.hidden=false;
  window.addEventListener('pageshow',update);
  update();
})();
