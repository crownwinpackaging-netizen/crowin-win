(() => {
  'use strict';
  const key = 'cw_quote_measurements_v1';
  const box = document.querySelector('.cw-check');
  const join = v => v.join(' × ');
  const round = x => Number(x.toFixed(3));
  if (box) {
    const bag = box.dataset.fit === 'bag';
    const fields = [...box.querySelectorAll('input')];
    const action = box.querySelector('.cw-action');
    const initial = action.textContent;
    const answer = box.querySelector('.cw-answer');
    const unit = box.querySelector('#cw-unit');
    const kind = box.querySelector('#cw-kind');
    const style = bag ? 'bag-fit' : 'size-check';
    let dimensions = '';
    function calculate() {
      dimensions = '';
      action.textContent = initial;
      const values = fields.map(e => e.valueAsNumber);
      if (fields.some(e => e.validity.badInput) || values.some(n => n <= 0 || n > 1000000)) {
        answer.textContent = 'Enter positive measurements up to 1,000,000 in each field.';
        return;
      }
      if (!values.every(Number.isFinite)) {
        answer.textContent = bag ? 'Enter all six dimensions to see the clearance.' : 'Enter all three measurements to convert the size.';
        return;
      }
      if (bag) {
        const d = values.slice(3).map((v, i) => round(v - values[i]));
        const names = ['width', 'depth', 'height'];
        const issues = d.flatMap((v,i) => v < 0 ? [names[i] + ' is ' + Math.abs(v) + ' mm short'] : v === 0 ? ['no spare ' + names[i]] : []);
        answer.textContent = issues.length ? 'Check the bag size in this orientation. ' + issues.join(' · ') + '.' :
          'With the box centred, you have ' + round(d[0]/2) + ' mm on each side, ' + round(d[1]/2) + ' mm at the front and back, and ' + d[2] + ' mm above the box.';
        dimensions = 'Packed box (W × D × H) ' + join(values.slice(0,3)) + ' mm. Bag space under review (W × D × H) ' + join(values.slice(3)) + ' mm.';
      } else {
        const mm = values.map(v => v * Number(unit.value));
        const display = scale => join(mm.map(v => v/scale < 0.0005 ? '<0.001' : round(v/scale)));
        answer.textContent = display(1) + ' mm  ·  ' + display(10) + ' cm  ·  ' + display(25.4) + ' in (rounded)';
        dimensions = kind.value + ' (L × W × H) ' + join(values) + ' ' + unit.selectedOptions[0].textContent;
      }
      action.textContent = 'Use sizes in quote →';
    }
    box.addEventListener('input', calculate);
    box.addEventListener('change', calculate);
    window.addEventListener('pageshow', calculate);
    calculate();
    box.classList.add('cw-active');
    action.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      calculate();
      try {
        sessionStorage.removeItem(key);
        if (dimensions) sessionStorage.setItem(key, JSON.stringify({style, dimensions, time: Date.now()}));
      } catch { /* The ordinary quote link also works with storage disabled. */ }
    });
    return;
  }
  const form = document.getElementById('rfq');
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const style = params.get('style');
  const prompts = {
    'cosmetic-skincare': 'Include closed dimensions and the number of items per box. For bottles, measure with caps or pumps fitted.',
    'cosmetic-makeup': 'Include the size of each item, shades per set and quantity per design.',
    'cosmetic-serum': 'Include the full bottle height with the dropper fitted, collar width and filled weight.',
    'single-perfume': 'For one perfume bottle, include the capped height, widest point and filled weight if known.',
    'vial-set': 'For a discovery set, include the number of vials, capped length and diameter of each vial.',
    'tool-set': 'For a fitted tray, include the roller head width and the widest point of the gua sha stone.',
    'flat-magnetic': 'For a flat-pack quote, include the assembled size, filled weight and where you will assemble the box.',
    'stepped': 'For a stepped insert, include the item’s footprint, thickness and how much of its edge should show.',
    'diecut': 'For a die-cut insert, include the item sizes and the number of pieces in each set.',
    'size-check': 'Tell us whether your measurements refer to the product or the box.',
    'retail-bag': 'Include the bag width, gusset depth, body height and preferred handles if known.',
    'bag-fit': 'For a matching bag, include the packed box size and weight.'
  };
  if (!Object.hasOwn(prompts, style)) return;
  const field = (name, value) => {
    const el = document.createElement('input');
    el.type = 'hidden';
    el.name = name;
    el.value = value;
    form.append(el);
  };
  field('packaging_option', style);
  const item = params.get('item');
  const cosmeticPages = ["lipstick-set-hinged-box", "lip-gloss-set-box", "eyeliner-window-carton", "mascara-tuck-carton", "eyelash-hinged-insert-box", "cosmetic-counter-display-box", "sheet-mask-carton", "face-cleanser-tuck-carton"];
  if (cosmeticPages.includes(item) || /^product-[a-z0-9-]{1,90}$/.test(item || '')) field('reference_page', item + '.html');
  const hint = document.createElement('p');
  hint.className = 'cw-context';
  hint.textContent = prompts[style];
  const details = form.querySelector('#quote-optional-details');
  details.before(hint);
  const fitPrompts = {
  "product-black-slim-tuck-top-cartons-for-bottles": [
    "Capped height, body and collar diameter (mm)",
    "Filled weight, bottle material and number of designs"
  ],
  "lipstick-set-hinged-box": [
    "Closed tube length and widest cap (mm)",
    "Shades per set, artwork versions and units per shade"
  ],
  "mascara-tuck-carton": [
    "Closed length and widest diameter (mm)",
    "Tube profile, preferred opening end and quantity per formula"
  ],
  "lip-gloss-set-box": [
    "Tube length, barrel width and cap width (mm)",
    "Tubes per box, shade order and quantity per design"
  ],
  "product-teal-magnetic-skincare-set-box": [
    "Each bottle, jar and tube size with cap (mm)",
    "Items per routine, filled weights and number of sets per version"
  ]
};
  if (Object.hasOwn(fitPrompts, item)) {
    const [sizes, brief] = fitPrompts[item];
    const dimensions = form.elements.dimensions;
    const label = dimensions.closest('label');
    label.firstChild.textContent = sizes + ' (optional)';
    label.classList.add('wide','form-full');
    dimensions.placeholder = 'Add sizes if known';
    form.elements.quantity.closest('label').parentElement.append(label);
    form.elements.details.placeholder = brief;
    hint.textContent = 'Useful details to add below · ' + brief;
    details.querySelector('summary').textContent = 'Add project details or company name';
  }
  if (style !== 'size-check' && style !== 'bag-fit') return;
  if (params.get('from') !== (style === 'size-check' ? 'blog-how-to-measure-box-dimensions' : 'blog-gift-bag-sizes-for-gift-boxes')) return;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
    sessionStorage.removeItem(key);
    if (!saved || saved.style !== style || Date.now() - saved.time > 300000 ||
        typeof saved.dimensions !== 'string' || saved.dimensions.length > 300) return;
    if (form.elements.dimensions.value) return;
    form.elements.dimensions.value = saved.dimensions;
    details.open = true;
    hint.textContent = 'Measurements added. Review or edit them before sending your enquiry.';
  } catch { /* If storage is unavailable, the fields can still be filled manually. */ }
})();
