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
    if (bag && unit) {
      let previous = Number(unit.value);
      const measurements = new WeakMap();
      function convertFields() {
        const scale = Number(unit.value);
        if (scale === previous) return;
        fields.forEach(field => {
          if (Number.isFinite(field.valueAsNumber)) {
            const last = measurements.get(field);
            const mm = last && last.display === field.value ? last.mm : field.valueAsNumber * previous;
            field.value = Number((mm / scale).toFixed(6));
            measurements.set(field, { mm, display: field.value });
          }
          field.placeholder = round(Number(field.dataset.mmPlaceholder) / scale);
        });
        previous = scale;
      }
      fields.forEach(field => { field.dataset.mmPlaceholder = field.placeholder; });
      unit.addEventListener('input', convertFields);
      unit.addEventListener('change', convertFields);
    }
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
        const suffix = unit && unit.value === '25.4' ? ' in' : ' mm';
        const d = values.slice(3).map((v, i) => round(v - values[i]));
        const names = ['width', 'depth', 'height'];
        const issues = d.flatMap((v,i) => v < 0 ? [names[i] + ' is ' + Math.abs(v) + suffix + ' short'] : v === 0 ? ['no spare ' + names[i]] : []);
        answer.textContent = issues.length ? 'Check the bag size in this orientation. ' + issues.join(' · ') + '.' :
          'With the box centred, you have ' + round(d[0]/2) + suffix + ' on each side, ' + round(d[1]/2) + suffix + ' at the front and back, and ' + d[2] + suffix + ' above the box.';
        dimensions = 'Packed box (W × D × H) ' + join(values.slice(0,3)) + suffix + '. Bag space under review (W × D × H) ' + join(values.slice(3)) + suffix + '.';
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
  // The same product example can lead to two different orders.
  const formats = {
    'product-black-slim-tuck-top-cartons-for-bottles': [
      'Capped height, body and collar diameter (mm)',
      ['Serum bottle carton', 'Total cartons', 'Bottle material, filled weight and cartons per design'],
      ['Serum carton with paper support', 'Total cartons', 'Filled weight, shoulder height and where the support should sit']
    ],
    'lipstick-set-hinged-box': [
      'Closed tube length and widest cap (mm)',
      ['Hinged lipstick set box', 'Total gift boxes', 'Tubes per set, shade order and sets per version'],
      ['Single lipstick carton', 'Total cartons', 'Cartons per shade and where to print the shade code']
    ],
    'mascara-tuck-carton': [
      'Closed length and widest diameter (mm)',
      ['Printed mascara tuck carton', 'Total cartons', 'Opening end, artwork versions and cartons per formula'],
      ['Mascara carton with paper locator', 'Total cartons', 'Tube profile, position of the widest point and label orientation']
    ],
    'lip-gloss-set-box': [
      'Tube length, barrel width and cap width (mm)',
      ['Multi-shade lip gloss tray box', 'Total gift boxes', 'Tubes per tray, shade order and sets per version'],
      ['Individual lip gloss carton', 'Total cartons', 'Cartons per shade, cap shape and preferred print finish']
    ],
    'product-teal-magnetic-skincare-set-box': [
      'Each bottle, jar and tube size with cap (mm)',
      ['Magnetic skincare set with fitted tray', 'Total gift boxes', 'Items per set, filled weights and preferred layout'],
      ['Shared skincare box with two insert layouts', 'Total outer boxes', 'Box count for each tray layout, items per version and filled weights']
    ]
  };
  if (Object.hasOwn(formats, item)) {
    const [sizes, ...options] = formats[item];
    const { dimensions, quantity, product } = form.elements;
    const label = dimensions.closest('label');
    label.firstChild.textContent = sizes + ' (optional)';
    label.classList.add('wide','form-full');
    dimensions.placeholder = 'Add sizes if known';
    const quantityLabel = quantity.closest('label');
    quantityLabel.parentElement.append(label);
    const intro = form.querySelector('.form-intro');
    if (intro) intro.textContent = 'Name, email and product are required. Add the total box count and delivery country if known.';
    const updateFormat = value => {
      const match = options.find(([name]) => name === value.trim());
      const [, units, brief] = match || ['', 'Total boxes', 'Product type, box count per design and preferred finish'];
      quantityLabel.firstChild.textContent = units + ' (optional)';
      form.elements.details.placeholder = brief;
      hint.textContent = 'Optional project details · ' + brief;
      label.firstChild.textContent = (match ? sizes : 'Dimensions and units') + ' (optional)';
    };
    updateFormat(product.value || params.get('product') || '');
    product.addEventListener('input', () => updateFormat(product.value));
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
