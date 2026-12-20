/* Add to every page:  <script src="http://localhost:3000/cms.js"></script>  (or just /cms.js when served by the backend)
   Text:   <h1 data-cms-text="heroTitle">Old text stays if nothing is set</h1>
   Link:   <a data-cms-href="whatsapp" data-cms-prefix="https://wa.me/">  /  <a data-cms-href="email" data-cms-prefix="mailto:">
   List:   <div data-cms-list="gallery"><template><img src="{{image}}" alt="{{title}}"></template></div>
   Form:   <form data-cms-contact> with inputs named name, email, phone, message                          */
(async () => {
  const base = (document.currentScript?.src || location.href).replace(/\/cms\.js.*$/, '').replace(/^(https?:\/\/[^/]+).*/, '$1');
  const get = p => fetch(base + '/api/' + p).then(r => r.json());
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  try {
    const s = await get('settings');
    document.querySelectorAll('[data-cms-text]').forEach(e => { const v = s[e.dataset.cmsText]; if (v) e.textContent = v; });
    document.querySelectorAll('[data-cms-href]').forEach(e => { const v = s[e.dataset.cmsHref]; if (v) e.href = (e.dataset.cmsPrefix || '') + v; });
    for (const box of document.querySelectorAll('[data-cms-list]')) {
      const items = await get(box.dataset.cmsList), tpl = box.querySelector('template');
      if (!items.length || !tpl) continue; // keep the existing static content until you add items
      box.querySelectorAll(':scope > :not(template)').forEach(n => n.remove());
      items.forEach(it => box.insertAdjacentHTML('beforeend', tpl.innerHTML.replace(/\{\{(\w+)\}\}/g, (_, k) => k === 'image' ? (it.image ? base + it.image : '') : esc(it[k]))));
    }
  } catch (e) { console.warn('CMS offline, showing static content', e); }
  document.querySelectorAll('form[data-cms-contact]').forEach(f => f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const r = await fetch(base + '/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    const d = await r.json(); alert(r.ok ? 'Thank you! We will contact you soon.' : d.error); if (r.ok) f.reset();
  }));
})();
