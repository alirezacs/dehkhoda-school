(() => {
  const majors = { math: 'ریاضی و فیزیک', experimental: 'علوم تجربی', humanities: 'علوم انسانی' };
  const major = new URLSearchParams(location.search).get('major');
  const panel = document.getElementById('teacherResults');
  if (!major || !majors[major] || !panel) return;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  // فقط مدیری که در صفحه اصلی وارد شده، فرم را می‌بیند (حافظه نشست بین صفحه و پنجره مشترک است)
  let manager = false;
  try { manager = sessionStorage.getItem('dekhoda-school-role-v2') === 'manager'; } catch (e) {}

  // دبیران منتشرشده (site-data.js) + تغییرات مدیر؛ تازه‌ترین نسخه نمایش داده می‌شود
  let local = SchoolData.get('teachers', []);
  const save = () => {
    if (SchoolData.set('teachers', local)) return true;
    alert('حافظه مرورگر پر است. تصویر کوچک‌تری انتخاب کنید.');
    return false;
  };
  const fixed = (window.TEACHERS || []).map(t => ({ ...t, fixed: true }));

  $('teacherTitle').textContent = `دبیران رشته ${majors[major]}`;
  const grid = $('teacherCards');

  function card(t) {
    const art = el('article', 'teacher-card');
    const av = el('div', 'person-avatar');
    if (t.photo) {
      const img = document.createElement('img');
      img.src = t.photo; img.alt = `تصویر ${t.name}`;
      img.onerror = () => { img.remove(); av.textContent = (t.name || 'دب').trim().charAt(0); };
      av.appendChild(img);
    } else av.textContent = (t.name || 'دب').trim().charAt(0);
    const info = el('div', 'teacher-info');
    info.append(el('h3', '', t.name));
    const line = (label, value) => { const p = el('p'); p.append(el('b', '', label + ' '), document.createTextNode(value)); info.append(p); };
    line('درس:', t.subject);
    line('رشته:', majors[t.major]);
    if (t.bio) line('سابقه و توضیحات:', t.bio);
    if (manager && !t.fixed) {
      const act = el('div', 'teacher-actions');
      const edit = el('button', '', 'ویرایش'), del = el('button', 'danger', 'حذف');
      edit.type = del.type = 'button';
      edit.onclick = () => startEdit(t);
      del.onclick = () => { if (confirm(`«${t.name}» حذف شود؟`)) { local = local.filter(x => x.id !== t.id); save(); render(); } };
      act.append(edit, del); info.append(act);
    }
    art.append(av, info);
    return art;
  }

  function render() {
    const list = [...fixed, ...local].filter(t => t.major === major);
    grid.replaceChildren();
    if (!list.length) {
      grid.append(el('p', 'directory-data-note', manager
        ? 'هنوز دبیری برای این رشته ثبت نشده است. از فرم بالا اولین دبیر را اضافه کنید.'
        : 'اطلاعات دبیران این رشته به‌زودی ثبت می‌شود.'));
      return;
    }
    list.forEach(t => grid.append(card(t)));
  }

  /* ---------- پنل مدیریت ---------- */
  const admin = $('teacherAdmin');
  admin.hidden = !manager;
  if (manager) {
    const form = $('teacherForm');
    $('subjectList').replaceChildren(...(window.TEACHER_DATA?.[major] || []).map(s => { const o = document.createElement('option'); o.value = s; return o; }));
    let editing = null;

    const toJpeg = file => new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onerror = reject;
      r.onload = () => {
        const im = new Image();
        im.onerror = reject;
        im.onload = () => {
          const k = Math.min(1, 360 / Math.max(im.width, im.height));
          const c = document.createElement('canvas');
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', .82));
        };
        im.src = r.result;
      };
      r.readAsDataURL(file);
    });

    function reset() {
      editing = null; form.reset();
      $('teacherSubmit').textContent = 'افزودن دبیر';
      $('teacherCancel').hidden = true;
      $('teacherPhotoHint').textContent = 'تصویر اختیاری است و خودکار کوچک می‌شود.';
    }
    window.startEdit = startEdit;
    function startEdit(t) {
      editing = t; admin.open = true;
      $('tName').value = t.name; $('tSubject').value = t.subject; $('tBio').value = t.bio || '';
      $('teacherSubmit').textContent = 'ذخیره تغییرات';
      $('teacherCancel').hidden = false;
      $('teacherPhotoHint').textContent = t.photo ? 'تصویر فعلی حفظ می‌شود مگر تصویر تازه انتخاب کنید.' : 'تصویر اختیاری است.';
      admin.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    $('teacherCancel').onclick = reset;

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const name = $('tName').value.trim(), subject = $('tSubject').value.trim();
      if (!name || !subject) return;
      let photo = editing?.photo || '';
      const file = $('tPhoto').files[0];
      if (file) {
        if (!file.type.startsWith('image/')) { alert('فقط فایل تصویر انتخاب کنید.'); return; }
        try { photo = await toJpeg(file); } catch (err) { alert('خواندن تصویر ممکن نشد.'); return; }
      }
      const data = { id: editing?.id || `t-${Date.now()}-${Math.random().toString(16).slice(2)}`, major, name, subject, bio: $('tBio').value.trim(), photo };
      const i = editing ? local.findIndex(x => x.id === editing.id) : -1;
      if (i >= 0) local[i] = data; else local.push(data);
      if (save()) { reset(); render(); }
    });

    $('teacherPublish').onclick = () => { SchoolData.publish(); $('teacherPublishHelp').hidden = false; };
    $('teacherExport').onclick = () => {
      const blob = new Blob([JSON.stringify(local.map(({ id, ...t }) => t), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'dekhoda-teachers-backup.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $('teacherImport').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const arr = JSON.parse(await f.text());
        if (!Array.isArray(arr)) throw 0;
        local = arr.filter(t => t && majors[t.major] && t.name && t.subject)
          .map(t => ({ id: `t-${Date.now()}-${Math.random().toString(16).slice(2)}`, major: t.major, name: String(t.name), subject: String(t.subject), bio: String(t.bio || ''), photo: String(t.photo || '') }));
        if (save()) render();
      } catch (err) { alert('فایل پشتیبان معتبر نیست.'); }
      e.target.value = '';
    });
  }
  render();
  panel.hidden = false;
  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
})();
