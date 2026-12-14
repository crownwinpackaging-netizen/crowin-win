/* ===== Cookie preferences and GA4 ===== */
;(function(){
  var measurementId='G-6QG5RYS7SK';
  var choiceKey='cw_analytics_consent_v1';
  var disableKey='ga-disable-'+measurementId;
  var choice;
  try{choice=localStorage.getItem(choiceKey)}catch(e){}

  function enableAnalytics(){
  window[disableKey]=false;
  if(window.__crownwinGa4Initialized)return;
  window.__crownwinGa4Initialized=true;
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
  window.gtag('js',new Date());
  window.gtag('config',measurementId);
  var script=document.createElement('script');
  script.async=true;
  script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(measurementId);
  document.head.appendChild(script);
  }

  function disableAnalytics(){
    window[disableKey]=true;
    for(const name of ['_ga','_ga_'+measurementId.slice(2)]){
      document.cookie=name+'=; Max-Age=0; Path=/';
      document.cookie=name+'=; Max-Age=0; Path=/; Domain=cwpackingbox.com';
    }
  }

  if(choice==='accepted')enableAnalytics();
  else disableAnalytics();

  const panel=document.createElement('section');
  panel.className='cw-cookie-banner';
  panel.setAttribute('aria-labelledby','cw-cookie-title');
  panel.hidden=choice==='accepted'||choice==='rejected';
  panel.innerHTML=`<h2 id="cw-cookie-title" tabindex="-1">Cookie preferences</h2>
    <p>Optional Google Analytics cookies measure site and quote-page use. You can reject them and still request a quote. <a href="/privacy.html#cookies">Privacy Policy</a></p>
    <div class="cw-cookie-actions"><button type="button" data-choice="rejected">Reject optional cookies</button><button type="button" data-choice="accepted">Accept analytics cookies</button></div>`;
  const ar = document.documentElement.lang === 'ar';
  if (ar) {
    panel.querySelector('h2').textContent = 'تفضيلات ملفات تعريف الارتباط';
    panel.querySelector('p').innerHTML = 'نستخدم ملفات Google Analytics الاختيارية لقياس استخدام الموقع وصفحة طلب السعر. يمكنك رفضها وطلب عرض سعر. <a href="/privacy.html#cookies">سياسة الخصوصية</a>';
    panel.querySelector('[data-choice="rejected"]').textContent = 'رفض الملفات الاختيارية';
    panel.querySelector('[data-choice="accepted"]').textContent = 'قبول ملفات التحليلات';
  }
  const styles=document.createElement('style');
  styles.textContent=`
    .cw-cookie-banner[hidden]{display:none}
    .cw-cookie-banner{position:fixed;z-index:1100;left:1rem;bottom:calc(1rem + env(safe-area-inset-bottom, 0px));box-sizing:border-box;width:min(29rem, calc(100% - 2rem));max-height:75vh;overflow:auto;padding:1rem 1.125rem;background:#fff;color:#222;border:1px solid #d4d1ca;border-radius:12px;box-shadow:0 6px 24px #0003;font:400 .9375rem/1.45 system-ui,sans-serif}
    .cw-cookie-banner h2{font:700 1.125rem/1.3 system-ui,sans-serif;color:inherit;margin:0 0 .4rem}
    .cw-cookie-banner p{margin:0 0 .75rem;color:inherit}
    .cw-cookie-banner a{color:#714b13;text-decoration:underline}
    .cw-cookie-actions{display:flex;flex-wrap:wrap;gap:.5rem}
    .cw-cookie-actions button{flex:1 1 auto;min-height:44px;border:1px solid #706b61;border-radius:6px;padding:.4rem .65rem;background:#fff;color:#222;font:600 .875rem/1.3 system-ui,sans-serif;cursor:pointer}
    @media (max-width:600px){
      .cw-cookie-banner{left:.75rem;bottom:calc(.75rem + env(safe-area-inset-bottom, 0px));width:calc(100% - 1.5rem);max-height:calc(100dvh - 1.5rem);padding:.625rem .75rem;font-size:.8125rem;line-height:1.35}
      .cw-cookie-banner h2{font-size:.9375rem;margin-bottom:.25rem}
      .cw-cookie-banner p{margin-bottom:.5rem}
      .cw-cookie-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.375rem}
      .cw-cookie-actions button{padding:.25rem;font-size:.75rem}
    }
    @media (max-width: 600px) {
      body:has(.cw-cookie-banner:not([hidden])) :is(a.floating-wa,a.cw-floating-whatsapp) {
        top: 10px !important; bottom: auto !important; right: 76px !important; left: auto !important;
        width: 44px !important; height: 44px !important; min-width: 0 !important;
        padding: 0 !important; z-index: 1090 !important; border-radius: 50% !important;
      }
      html[dir="rtl"] body:has(.cw-cookie-banner:not([hidden])) :is(a.floating-wa,a.cw-floating-whatsapp) {
        left: 76px !important; right: auto !important;
      }
      body:has(.cw-cookie-banner:not([hidden])) :is(a.floating-wa,a.cw-floating-whatsapp) svg {
        width: 26px !important; height: 26px !important;
      }
    }
    @media (max-width: 359px) {
      body:has(.cw-cookie-banner:not([hidden])) :is(nav,.landing-header) .logo img {max-width:46vw !important;height:auto !important}
      body:has(.cw-cookie-banner:not([hidden])) .landing-logo img {max-width:45vw !important;height:auto !important}
    }
    .cw-cookie-actions button:hover{background:#f1ede5}
    .cw-cookie-banner :focus-visible,.cw-cookie-settings:focus-visible{outline:2px solid #946200;outline-offset:2px}
    .cw-cookie-settings{margin:0;padding:0;border:0;background:none;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;white-space:nowrap}
    .cw-cookie-settings-row{margin-top:.5rem;color:inherit;font:inherit}
  `;
  document.head.appendChild(styles);
  document.body.appendChild(panel);

  const settings=document.createElement('button');
  settings.type='button';
  settings.className='cw-cookie-settings';
  settings.textContent=ar ? 'إعدادات ملفات تعريف الارتباط' : 'Cookie Settings';
  const footer=document.querySelector('footer');
  const policyLink=footer?.querySelector('.footer-bottom a[href$="terms.html"], .footer-bottom a[href$="privacy.html"]');
  if(policyLink){
    const termsLink=policyLink.parentElement.querySelector('a[href$="terms.html"]');
    (termsLink||policyLink).after(document.createTextNode(' · '),settings);
  }else{
    const settingsRow=document.createElement('div');
    settingsRow.className='cw-cookie-settings-row';
    settingsRow.appendChild(settings);
    (footer||document.body).appendChild(settingsRow);
  }
  settings.addEventListener('click',function(){
    panel.hidden=false;
    panel.querySelector('h2').focus({preventScroll:true});
  });
  for(const button of panel.querySelectorAll('button')){
    button.addEventListener('click',function(){
      choice=button.dataset.choice;
      try{localStorage.setItem(choiceKey,choice)}catch(e){}
      if(choice==='accepted')enableAnalytics();
      else disableAnalytics();
      panel.hidden=true;
      settings.focus({preventScroll:true});
    });
  }
  window.addEventListener('storage',function(event){
    if(event.key!==choiceKey&&event.key!==null)return;
    if(event.newValue==='accepted')enableAnalytics();
    else disableAnalytics();
    panel.hidden=event.newValue==='accepted'||event.newValue==='rejected';
  });
})();
if(location.pathname.endsWith('/thank-you.html')){
 const submittedForm=new URLSearchParams(location.search).get('form_id');
 try{
  if((submittedForm==='homepage_quote'||submittedForm==='quote_page')&&sessionStorage.getItem('cw_pending_quote')===submittedForm){
   window.gtag&&window.gtag('event','generate_lead',{form_id:submittedForm,method:'formsubmit'});
   sessionStorage.removeItem('cw_pending_quote');
  }
 }catch(e){}
}

// Use the landing page's WhatsApp button on pages without a dedicated floating link.
if (!document.querySelector('a.floating-wa, a.cw-floating-whatsapp')) {
  const whatsapp = document.createElement('a');
  whatsapp.className = 'cw-floating-whatsapp';
  whatsapp.href = 'https://wa.me/85270251822';
  whatsapp.target = '_blank';
  whatsapp.rel = 'noopener noreferrer';
  whatsapp.setAttribute('aria-label', 'Chat with Crown Win on WhatsApp');
  whatsapp.innerHTML = '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16.02 3a12.8 12.8 0 0 0-10.9 19.5L3.4 29l6.66-1.69A12.9 12.9 0 1 0 16.02 3Zm0 23.5c-1.92 0-3.8-.51-5.45-1.49l-.39-.23-3.96 1 .99-3.86-.25-.4a10.55 10.55 0 1 1 9.06 4.98Zm5.79-7.9c-.32-.16-1.9-.94-2.2-1.05-.3-.11-.52-.16-.74.16-.22.33-.85 1.05-1.04 1.27-.19.22-.38.24-.7.08-.33-.17-1.38-.51-2.62-1.62-.97-.86-1.63-1.93-1.82-2.26-.19-.33-.02-.5.14-.66.15-.14.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.74-1.79-1.02-2.45-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.72s1.17 3.16 1.33 3.38c.16.22 2.3 3.51 5.58 4.92.78.34 1.39.54 1.87.69.79.25 1.51.21 2.08.13.64-.1 1.9-.78 2.17-1.54.27-.76.27-1.41.19-1.54-.08-.14-.3-.22-.62-.38Z"/></svg>';

  const styles = document.createElement('style');
  styles.textContent = `
    .cw-floating-whatsapp {
      position: fixed;
      right: max(28px, env(safe-area-inset-right));
      bottom: calc(133px + env(safe-area-inset-bottom));
      z-index: 46;
      display: grid;
      place-items: center;
      box-sizing: border-box;
      width: 58px;
      height: 58px;
      border: 1px solid rgba(255, 255, 255, .45);
      border-radius: 50%;
      background: #20bf64;
      color: #fff;
      box-shadow: 0 8px 24px rgba(0, 0, 0, .38);
    }
    .cw-floating-whatsapp:hover { background: #19ad59; color: #fff; }
    .cw-floating-whatsapp:focus-visible { outline: 3px solid #f0c85b; outline-offset: 3px; }
    @media (max-width: 650px) {
      .cw-floating-whatsapp {
        right: max(18px, env(safe-area-inset-right));
        bottom: calc(121px + env(safe-area-inset-bottom));
        width: 54px;
        height: 54px;
      }
    }
  `;
  document.head.append(styles);
  document.body.append(whatsapp);
}

// Include the page address in the floating WhatsApp enquiry.
{
  const page = new URL(location.pathname, location.origin);
  for (const link of document.querySelectorAll('a.floating-wa, a.cw-floating-whatsapp')) {
    const chat = new URL(link.href);
    if (chat.hostname !== 'wa.me') continue;

    const message = chat.searchParams.get('text') ||
      'Hi Crown Win, could you send me a quote for custom packaging?';
    const pageLine = 'Page: ' + page.href;
    const pageLinePattern = /^Page: https?:\/\/[^\r\n]+/m;
    chat.searchParams.set('text', pageLinePattern.test(message)
      ? message.replace(pageLinePattern, () => pageLine)
      : message.trimEnd() + '\n\n' + pageLine);
    link.href = chat.href;
  }
}

const toggle=document.querySelector('.nav-toggle'), links=document.querySelector('#navLinks');
let hoveredBlogToggle;
const blog = links?.querySelector(':scope > li > a[href="blog.html"]');
if (blog) {
  const blogItem = blog.parentElement;
  const faq = links.querySelector('.dropdown-menu a[href="support.html"]');
  if (faq && !links.querySelector(':scope > li > a[href="support.html"]')) {
    faq.textContent = 'FAQ';
    blogItem.after(faq.parentElement);
  }

  const blogToggle = document.createElement('button');
  blogToggle.type = 'button';
  blogToggle.className = 'dropdown-toggle';
  blogToggle.setAttribute('aria-controls', 'drop-blog');
  blogToggle.setAttribute('aria-expanded', 'false');
  blogToggle.innerHTML = 'Blog <span aria-hidden="true">⌄</span>';

  const blogMenu = document.createElement('ul');
  blogMenu.id = 'drop-blog';
  blogMenu.className = 'dropdown-menu';
  blogMenu.hidden = true;
  blogMenu.innerHTML = `
    <li><a href="/blog.html">Packaging Guides</a></li>
    <li><a href="/packaging-solution-case-studies.html">Packaging Solution Case Studies</a></li>
  `;
  blogItem.classList.add('nav-dropdown', 'cw-blog-dropdown');
  blogItem.replaceChildren(blogToggle, blogMenu);

  const desktopNav = matchMedia('(min-width: 769px)');
  blogItem.addEventListener('pointerenter', (event) => {
    if (desktopNav.matches && event.pointerType === 'mouse' && blogMenu.hidden) {
      hoveredBlogToggle = blogToggle;
      closeDropdowns(blogToggle);
      setDropdownOpen(blogToggle, true);
    }
  });
  blogItem.addEventListener('pointerleave', (event) => {
    if (desktopNav.matches && event.pointerType === 'mouse' && !blogItem.contains(document.activeElement)) {
      setDropdownOpen(blogToggle, false);
    }
  });
}
const dropdowns=[...document.querySelectorAll('.dropdown-toggle')];
function setDropdownOpen(toggle, open) {
  if (!open && toggle === hoveredBlogToggle) hoveredBlogToggle = undefined;
  toggle.setAttribute('aria-expanded', String(open));
  document.getElementById(toggle.getAttribute('aria-controls')).hidden = !open;
}
function closeDropdowns(except){dropdowns.forEach(b=>{if(b!==except)setDropdownOpen(b,false)})}
if(toggle&&links&&!toggle.hasAttribute('onclick')){toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));links.classList.toggle('open',open);if(!open)closeDropdowns()})}
if(toggle&&links){links.querySelectorAll('a[href]').forEach(link=>link.addEventListener('click',()=>{toggle.setAttribute('aria-expanded','false');links.classList.remove('open');links.style.removeProperty('display')}))}
dropdowns.forEach(button => button.addEventListener('click', (event) => {
  const openedByHover = button === hoveredBlogToggle;
  const open = button.getAttribute('aria-expanded') !== 'true' || (openedByHover && event.detail > 0);
  if (openedByHover) hoveredBlogToggle = undefined;
  closeDropdowns(button);
  setDropdownOpen(button, open);
}));
document.addEventListener('click',e=>{if(!e.target.closest('.nav-dropdown'))closeDropdowns()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const open=dropdowns.find(b=>b.getAttribute('aria-expanded')==='true');if(open){closeDropdowns();open.focus()}else if(toggle.getAttribute('aria-expanded')==='true'){toggle.setAttribute('aria-expanded','false');links.classList.remove('open');toggle.focus()}});
const catalogPagination = document.querySelector('.catalog-pagination');
if (catalogPagination) {
  const status = document.querySelector('#filter-count');
  const filters = [...document.querySelectorAll('.filter-bar [data-filter]')];
  const cards = [...document.querySelectorAll('.products-grid .product-card')];
  const pageSelect = catalogPagination.querySelector('select');
  const previous = catalogPagination.querySelector('[data-catalog-step="-1"]');
  const next = catalogPagination.querySelector('[data-catalog-step="1"]');
  const mobile = matchMedia('(max-width: 600px)');
  let pageSize = mobile.matches ? 6 : 12;
  let currentPage = 1;
  let activeFilter = 'all';

  function renderCatalog() {
    const matching = cards.filter(card => activeFilter === 'all' || card.dataset.category === activeFilter);
    const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
    currentPage = Math.min(currentPage, pageCount);
    const start = (currentPage - 1) * pageSize;
    const visible = new Set(matching.slice(start, start + pageSize));
    cards.forEach(card => { card.hidden = !visible.has(card); });
    const total = matching.length;
    status.textContent = total ? `Showing ${start + 1}–${start + visible.size} of ${total} packaging examples` : 'No packaging examples';
    catalogPagination.hidden = pageCount < 2;
    previous.disabled = currentPage === 1;
    next.disabled = currentPage === pageCount;
    if (pageSelect.options.length !== pageCount) {
      pageSelect.replaceChildren(...Array.from({ length: pageCount }, (_, index) =>
        new Option(`${index + 1} of ${pageCount}`, String(index + 1))));
    }
    pageSelect.value = String(currentPage);
  }

  function goToPage(page) {
    currentPage = page;
    renderCatalog();
    status.focus({ preventScroll: true });
    status.scrollIntoView({ block: 'start' });
  }

  filters.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filters.forEach(filter => {
      filter.classList.toggle('active', filter === button);
      filter.setAttribute('aria-pressed', String(filter === button));
    });
    currentPage = 1;
    renderCatalog();
  }));
  previous.addEventListener('click', () => goToPage(currentPage - 1));
  next.addEventListener('click', () => goToPage(currentPage + 1));
  pageSelect.addEventListener('change', () => goToPage(Number(pageSelect.value)));
  mobile.addEventListener('change', () => {
    const firstVisible = (currentPage - 1) * pageSize;
    pageSize = mobile.matches ? 6 : 12;
    currentPage = Math.floor(firstVisible / pageSize) + 1;
    renderCatalog();
  });
  renderCatalog();
}
const back = document.querySelector('.back-top');
if (back) {
  const updateBackButton = () => { back.hidden = window.scrollY < 600; };
  updateBackButton();
  window.addEventListener('scroll', updateBackButton, {passive: true});
  back.addEventListener('click', () => {
    window.scrollTo({top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    document.querySelector('.logo, .landing-logo')?.focus({preventScroll: true});
  });
}
document.querySelectorAll('#quoteForm, #rfq').forEach(function(form){
 const formId=form.id==='quoteForm'?'homepage_quote':'quote_page';
 form.addEventListener('submit',function(){try{sessionStorage.setItem('cw_pending_quote',formId)}catch(e){}});
 form.addEventListener('focusin',function(){window.gtag&&window.gtag('event','form_start',{form_id:formId})},{once:true});
});
document.addEventListener('click',function(event){
 const link=event.target.closest('a[href]');
 if(!link)return;
 const params = {
  link_url: link.protocol === 'mailto:' ? 'mailto:' : (link.origin + link.pathname),
  link_text: link.protocol === 'mailto:' ? 'Email' : (link.textContent.trim() || link.getAttribute('aria-label') || '').slice(0, 100),
  page_location: location.origin + location.pathname
 };
 if(link.href.indexOf('mailto:')===0)window.gtag&&window.gtag('event','email_click',params);
 if (link.hostname === 'wa.me') {
  params.contact_placement = link.matches('.floating-wa,.cw-floating-whatsapp') ? 'floating'
    : link.closest('header,nav') ? 'navigation' : link.closest('footer') ? 'footer'
    : link.closest('.hero-actions,.pdp-hero-cta') ? 'hero' : 'content';
  window.gtag?.('event','whatsapp_click',params);
 }
 if(link.hasAttribute('download')||/\.(pdf|zip|docx?|xlsx?|csv)$/i.test(link.pathname))window.gtag&&window.gtag('event','file_download',params);
});
document.querySelectorAll('.zoom-image').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();const modal=document.createElement('dialog');modal.className='lightbox';const image=document.createElement('img');image.src=link.href;image.alt=link.querySelector('img').alt;const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','Close image');modal.append(image,close);document.body.append(modal);modal.showModal();close.focus();const dismiss=()=>{modal.close();modal.remove();link.focus()};close.addEventListener('click',dismiss);modal.addEventListener('click',e=>{if(e.target===modal)dismiss()});modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()})}));
const form=document.querySelector('#rfq');
if(form){
 const quoteParams = new URLSearchParams(location.search);
 const p = quoteParams.get('product');
 if (p) form.elements.namedItem('product').value = p.slice(0,300);
 const enquirySource = quoteParams.get('from');
 if (enquirySource && /^[a-z0-9-]{1,80}$/.test(enquirySource)) {
  const sourceField = document.createElement('input');
  sourceField.type = 'hidden';
  sourceField.name = 'content_source';
  sourceField.value = enquirySource;
  form.appendChild(sourceField);
 }
 let draftSubject = 'Packaging enquiry';
 document.querySelector('#email-draft')?.addEventListener('click', () => {
  const body = document.querySelector('#draft-text').value;
  if (!body) return;
  window.gtag?.('event', 'email_click', {
   link_url: 'mailto:', link_text: 'Email draft', page_location: location.origin + location.pathname
  });
  location.href = 'mailto:kevinlu@box-label.com?subject='+encodeURIComponent(draftSubject)+'&body='+encodeURIComponent(body);
 });
 function prepare(){if(!form.reportValidity())return null;const d=new FormData(form);const brief=`Hello Crown Win,\n\nI would like to discuss custom packaging.\n\nName: ${d.get('name')}\nWork email: ${d.get('email')}\nCompany: ${d.get('company')}\nDelivery country: ${d.get('country')}\nPackaging: ${d.get('product')}\nQuantity: ${d.get('quantity')}\nProduct dimensions: ${d.get('dimensions')}\nMatching paper bags: ${d.has('bags')?'Yes':'Not requested'}\nAssess foldable structure: ${d.has('foldable')?'Yes':'Not requested'}\n\nProject details:\n${d.get('details')}\n\nPlease advise suitable options and the next steps.`;document.querySelector('#draft').hidden=false;document.querySelector('#draft-text').value=brief;draftSubject = 'Packaging enquiry: '+d.get('product');document.querySelector('#form-status').textContent='Brief ready. You can also copy it or send it directly using the form.';return brief}
 document.querySelector('#copy-brief').addEventListener('click',async()=>{const brief=prepare();if(!brief)return;try{await navigator.clipboard.writeText(brief);document.querySelector('#form-status').textContent='Brief copied. Paste it into an email to kevinlu@box-label.com.'}catch{const text=document.querySelector('#draft-text');text.focus();text.select();document.querySelector('#form-status').textContent='Your brief is selected below. Copy it into your email.'}});
}
/* ===== 首页报价表单 #quoteForm（2026-09-20，照 xinhua site.js）===== */
;(function(){
 var TAG='[crownwin quote-form v1]';
 try{
  var form=document.querySelector('#quoteForm.quote-form');
  if(!form)return;
  var wa=form.getAttribute('data-wa')||'';
  var status=form.querySelector('.form-status');
  function fieldError(f,show){var g=f.closest('.form-group');if(g)g.classList.toggle('invalid',show);f.setAttribute('aria-invalid',show?'true':'false');var err=g&&g.querySelector('.field-error');if(err)err.hidden=!show}
  function validate(f){if(!f.required)return true;var v=(f.value||'').trim();var ok=v.length>0;if(ok&&f.type==='email')ok=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);fieldError(f,!ok);return ok}
  form.querySelectorAll('[required]').forEach(function(f){
   f.addEventListener('blur',function(){if(f.value)validate(f)});
   f.addEventListener('input',function(){var g=f.closest('.form-group');if(g&&g.classList.contains('invalid'))validate(f)});
   f.addEventListener('change',function(){validate(f)});
  });
  var fileInput=form.querySelector('#fileInput'),fileLabel=form.querySelector('#fileLabel'),drop=form.querySelector('#fileDropZone');
  if(fileInput){fileInput.addEventListener('change',function(){
   var file=fileInput.files&&fileInput.files[0];
   if(file&&file.size>10*1024*1024){fileInput.value='';fileLabel.textContent='File is larger than 10MB - please choose a smaller file';drop.classList.remove('has-file');return}
   fileLabel.textContent=file?file.name:'No file selected';drop.classList.toggle('has-file',!!file);
  })}
  function showStatus(text,waHref,linkText){
   if(!status)return;status.hidden=false;status.textContent=text+' ';
   if(waHref){var a=document.createElement('a');a.href=waHref;a.target='_blank';a.rel='noopener';a.textContent=linkText;status.appendChild(a)}
  }
  form.addEventListener('submit',function(ev){
   var file=fileInput&&fileInput.files&&fileInput.files[0];
   if(file&&file.size>10*1024*1024){ev.preventDefault();showStatus('The selected file is over 10MB. Choose a smaller file before sending.', 'https://wa.me/'+wa, 'Contact us on WhatsApp');return}
   var btn=form.querySelector('button[type="submit"]');if(btn){btn.disabled=true;btn.textContent='Sending...'}
  });
  console.info(TAG,'ready');
 }catch(e){console.error(TAG,'init failed',e)}
})();
/* ===== /首页报价表单 ===== */
/* ===== 客户评价卡 Watch 跳转（2026-09-20）===== */
;(function(){
 var TAG='[crownwin feedback-watch v1]';
 try{
  var v=document.querySelector('.cw-video');
  if(!v)return;
  document.querySelectorAll('.cw-fb-play').forEach(function(btn){
   btn.addEventListener('click',function(){
    try{
     var t=Number(btn.getAttribute('data-seek'))||0;
     var go=function(){v.currentTime=t;v.scrollIntoView({behavior:'smooth',block:'center'});var p=v.play();if(p&&p.catch)p.catch(function(e){console.error(TAG,'play blocked',e)})};
     if(v.readyState>=1){go()}else{v.addEventListener('loadedmetadata',go,{once:true});v.load()}
    }catch(e){console.error(TAG,'click failed',e)}
   });
  });
  console.info(TAG,'ready');
 }catch(e){console.error(TAG,'init failed',e)}
})();
/* ===== /客户评价卡 Watch 跳转 ===== */
