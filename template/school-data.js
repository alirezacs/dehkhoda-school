/* ============================================================
   school-data.js — ذخیره و بارگذاری داده‌های سایت (اطلاعیه‌ها و دبیران)

   جریان کار:
   1) مدیر وارد می‌شود و تغییری می‌دهد  →  SchoolData.set(...)
      تغییر فوراً در مرورگر خودش ذخیره می‌شود.
   2) مدیر روی «انتشار برای همه» می‌زند  →  SchoolData.publish()
      فایل site-data.js با تمام داده‌ها دانلود می‌شود.
   3) آن فایل جایگزین site-data.js در پوشه‌ی سایت/هاست می‌شود  →
      هر کسی (دانش‌آموز، بازدیدکننده، مدیر) سایت را باز کند داده‌ی جدید را می‌بیند.

   هنگام نمایش، برای هر بخش «تازه‌ترین» نسخه بین داده‌ی ذخیره‌شده در
   مرورگر و داده‌ی منتشرشده انتخاب می‌شود.
   ============================================================ */
(() => {
  const LOCAL_KEY = 'dekhoda-school-data-v2';
  const LEGACY_KEYS = { notices: 'dekhoda-school-notices-v1', teachers: 'dekhoda-teachers-v1' };
  const COLLECTIONS = ['notices', 'teachers'];
  const published = window.SITE_DATA || {};

  const clone = v => JSON.parse(JSON.stringify(v));
  const isList = v => Array.isArray(v);

  function readLocal() {
    let data = {};
    try { data = JSON.parse(localStorage.getItem(LOCAL_KEY)) || {}; } catch (e) { data = {}; }
    // انتقال داده‌های نسخه‌ی قبلی (فقط یک‌بار)
    let migrated = false;
    COLLECTIONS.forEach(name => {
      if (data[name] && isList(data[name].items)) return;
      try {
        const old = JSON.parse(localStorage.getItem(LEGACY_KEYS[name]));
        if (isList(old)) { data[name] = { updatedAt: Date.now(), items: old }; migrated = true; }
      } catch (e) {}
    });
    if (migrated) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch (e) {} }
    return data;
  }

  function pubStamp(name) { return (published[name] && published[name].updatedAt) || 0; }
  function pubItems(name) { return published[name] && isList(published[name].items) ? published[name].items : null; }

  /* تازه‌ترین نسخه‌ی یک بخش: { updatedAt, items } یا null */
  function effective(name) {
    const local = readLocal()[name];
    const localOk = local && isList(local.items);
    const pItems = pubItems(name);
    if (localOk && (!pItems || (local.updatedAt || 0) >= pubStamp(name))) return { updatedAt: local.updatedAt || 0, items: local.items };
    if (pItems) return { updatedAt: pubStamp(name), items: pItems };
    return null;
  }

  function announce() {
    window.dispatchEvent(new CustomEvent('dekhoda-data-changed'));
  }

  const SchoolData = {
    /* خواندن: همیشه برای همه‌ی نقش‌ها یکسان است */
    get(name, fallback = []) {
      const e = effective(name);
      return e ? clone(e.items) : clone(fallback);
    },

    /* ذخیره‌ی تغییرات مدیر. true = موفق */
    set(name, items) {
      if (!COLLECTIONS.includes(name) || !isList(items)) return false;
      const data = readLocal();                       // دوباره خوانده می‌شود تا بخش دیگر پاک نشود
      data[name] = { updatedAt: Date.now(), items: clone(items) };
      try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); }
      catch (e) { console.warn('ذخیره در این مرورگر ممکن نیست.', e); return false; }
      announce();
      return true;
    },

    /* آیا تغییری هست که هنوز در site-data.js منتشر نشده؟ */
    hasUnpublished() {
      const data = readLocal();
      return COLLECTIONS.some(n => data[n] && isList(data[n].items) && (data[n].updatedAt || 0) > pubStamp(n));
    },

    /* ساخت و دانلود فایل site-data.js از تازه‌ترین داده‌ها */
    publish() {
      const out = {};
      COLLECTIONS.forEach(n => { const e = effective(n); out[n] = e ? { updatedAt: e.updatedAt, items: e.items } : { updatedAt: 0, items: null }; });
      const text =
`/* site-data.js — منتشرشده در ${new Date().toISOString()}
   این فایل را جایگزین site-data.js در پوشه‌ی سایت/هاست کنید. */
window.SITE_DATA = ${JSON.stringify(out, null, 2)};
`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript;charset=utf-8' }));
      a.download = 'site-data.js';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      return text.length;
    }
  };

  window.SchoolData = SchoolData;
})();
