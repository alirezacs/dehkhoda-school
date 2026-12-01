(() => {
  const form = document.getElementById('donorForm');
  if (!form) return;
  const status = document.getElementById('donorStatus');
  const submit = document.getElementById('donorSubmit');
  const digits = value => String(value || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    status.className = 'donors-status';
    status.textContent = '';
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    data.phone = digits(data.phone).replace(/[\s-]/g, '');
    if (!/^(?:\+98|0098|0)?9\d{9}$/.test(data.phone)) {
      status.classList.add('error'); status.textContent = 'شماره همراه را به شکل درست وارد کنید؛ مانند 09123456789.'; return;
    }
    if (!form.elements.consent.checked) {
      status.classList.add('error'); status.textContent = 'برای ارسال فرم، تأیید متن محرمانگی لازم است.'; return;
    }
    submit.disabled = true;
    submit.querySelector('span').textContent = 'در حال ارسال…';
    try {
      const response = await fetch('/api/donors', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: data.name.trim(), phone: data.phone, supportType: data.supportType, amount: (data.amount || '').trim(), message: (data.message || '').trim(), consent: true })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.message || 'ارسال انجام نشد.');
      form.reset(); status.classList.add('success');
      status.textContent = 'اطلاعات شما با موفقیت ارسال شد. از همراهی شما سپاسگزاریم.';
    } catch (error) {
      status.classList.add('error');
      status.textContent = error.message === 'Failed to fetch' ? 'ارتباط با سرور برقرار نشد. لطفاً بعداً دوباره تلاش کنید.' : (error.message || 'ارسال ناموفق بود.');
    } finally {
      submit.disabled = false; submit.querySelector('span').textContent = 'ارسال مشخصات';
    }
  });
})();