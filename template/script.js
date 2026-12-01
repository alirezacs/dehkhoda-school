/* =========================
   منوی موبایل
========================= */
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("active");
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("active");
    });
  });
}

/* =========================
   مدیریت اطلاعیه‌های مدرسه
   ذخیره محلی در مرورگر با localStorage
========================= */
const noticeList = document.getElementById("noticeList");
const noticeForm = document.getElementById("noticeForm");
const noticeStorageKey = "dekhoda-school-notices-v1";
const roleGate = document.getElementById("roleGate");
const noticeAdminPanel = document.getElementById("noticeAdminPanel");
const publishBar = document.getElementById("publishBar");
const publishStatus = document.getElementById("publishStatus");
const publishButton = document.getElementById("publishButton");
let activeSchoolRole = "";
try { activeSchoolRole = sessionStorage.getItem("dekhoda-school-role-v2") || ""; } catch (error) {}

/* نوار «انتشار برای همه» (فقط مدیر) */
function refreshPublishBar() {
  if (!publishBar || !publishStatus) return;
  const pending = SchoolData.hasUnpublished();
  publishBar.classList.toggle("has-changes", pending);
  publishStatus.textContent = pending
    ? "تغییرات ذخیره شد، اما هنوز برای بقیه منتشر نشده است."
    : "همه‌ی تغییرات منتشر شده‌اند.";
}
publishButton?.addEventListener("click", () => {
  SchoolData.publish();
  const note = document.getElementById("publishHelp");
  if (note) note.hidden = false;
});
window.addEventListener("dekhoda-data-changed", refreshPublishBar);
window.addEventListener("storage", refreshPublishBar);   // تغییرات انجام‌شده داخل پنجره‌ی دبیران
window.addEventListener("focus", refreshPublishBar);

function applySchoolRole(role) {
  activeSchoolRole = role;
  try { sessionStorage.setItem("dekhoda-school-role-v2", role); } catch (error) {}
  if (roleGate) roleGate.classList.add("role-gate-hidden");
  // بعد از انتخاب نقش، قفل اسکرول حتماً برداشته شود.
  document.body.classList.remove("role-gate-active");
  if (noticeAdminPanel) {
    noticeAdminPanel.hidden = role !== "manager";
    // مدیر که وارد شد، فرم نوشتن اطلاعیه همان لحظه باز باشد.
    noticeAdminPanel.open = role === "manager";
  }
  if (publishBar) publishBar.hidden = role !== "manager";
  refreshPublishBar();
  document.body.classList.toggle("student-view", role === "student");
  document.body.classList.toggle("manager-view", role === "manager");
  renderSchoolNotices();
}

if (roleGate) {
  const roleOptions = document.getElementById("roleOptions");
  const managerChoice = document.getElementById("managerChoice");
  const managerLogin = document.getElementById("managerLogin");
  const managerLoginBack = document.getElementById("managerLoginBack");
  const managerLoginError = document.getElementById("managerLoginError");

  // انتخاب مدیر ابتدا فرم ورود را نشان می‌دهد؛ دانش‌آموز بدون فرم وارد می‌شود.
  managerChoice?.addEventListener("click", () => {
    if (roleOptions) roleOptions.hidden = true;
    if (managerLogin) managerLogin.hidden = false;
    if (managerLoginError) managerLoginError.hidden = true;
    document.getElementById("managerName")?.focus();
  });

  managerLoginBack?.addEventListener("click", () => {
    if (managerLogin) managerLogin.hidden = true;
    if (roleOptions) roleOptions.hidden = false;
    managerLogin?.reset();
    if (managerLoginError) managerLoginError.hidden = true;
  });

  // یکسان‌سازی حروف فارسی/عربی و فاصله‌ها برای جلوگیری از خطای تایپ نام.
  function normalizeManagerName(value) {
    return String(value || "")
      .replace(/[يى]/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/\s+/g, " ")
      .trim();
  }

  managerLogin?.addEventListener("submit", (event) => {
    event.preventDefault();
    const enteredName = normalizeManagerName(document.getElementById("managerName")?.value);
    const enteredPassword = document.getElementById("managerPassword")?.value.trim();
    const correctName = normalizeManagerName("داریوش امیدی");

    if (enteredName === correctName && enteredPassword === "77777") {
      if (managerLoginError) managerLoginError.hidden = true;
      managerLogin.reset();
      applySchoolRole("manager");
    } else {
      if (managerLoginError) managerLoginError.hidden = false;
      const passwordField = document.getElementById("managerPassword");
      if (passwordField) {
        passwordField.setAttribute("aria-invalid", "true");
        passwordField.focus();
        passwordField.select();
      }
    }
  });

  document.getElementById("managerPassword")?.addEventListener("input", (event) => {
    event.currentTarget.removeAttribute("aria-invalid");
    if (managerLoginError) managerLoginError.hidden = true;
  });

  roleGate.querySelectorAll('[data-role="student"]').forEach(button => {
    button.addEventListener("click", () => applySchoolRole("student"));
  });
}

// باید بعد از تعریف اطلاعیه‌ها اجرا شود (قبلاً باعث خطای TDZ و توقف کل اسکریپت می‌شد)
function initRoleGateState() {
  if (!roleGate) return;
  if (activeSchoolRole === "manager" || activeSchoolRole === "student") {
    applySchoolRole(activeSchoolRole);
  } else {
    document.body.classList.add("role-gate-active");
  }
}

const roleSwitch = document.createElement("button");
roleSwitch.type = "button";
roleSwitch.className = "role-switch";
roleSwitch.textContent = "تغییر نوع ورود";
roleSwitch.addEventListener("click", () => {
  try { sessionStorage.removeItem("dekhoda-school-role-v2"); } catch (error) {}
  if (noticeAdminPanel) {
    noticeAdminPanel.hidden = true;
    noticeAdminPanel.open = false;
  }
  if (publishBar) publishBar.hidden = true;
  roleGate?.classList.remove("role-gate-hidden");
  document.body.classList.add("role-gate-active");
});
document.querySelector(".topbar-content")?.appendChild(roleSwitch);

const defaultNotices = [
  { id: "default-1", title: "برنامه امتحانات", description: "برنامه امتحانات پس از تأیید مدرسه در این قسمت منتشر می‌شود.", date: "آموزشی" },
  { id: "default-2", title: "اطلاعیه ثبت‌نام", description: "اطلاعات مربوط به ثبت‌نام و مراحل آن از این بخش اطلاع‌رسانی می‌شود.", date: "اداری" },
  { id: "default-3", title: "فعالیت‌های فرهنگی", description: "اخبار و برنامه‌های فرهنگی و پرورشی مدرسه را دنبال کنید.", date: "پرورشی" }
];

function loadSchoolNotices() {
  // داده‌ی منتشرشده (site-data.js) یا آخرین تغییر مدیر در این مرورگر؛ هر کدام تازه‌تر باشد
  return SchoolData.get("notices", defaultNotices);
}

let schoolNotices = loadSchoolNotices();

function saveSchoolNotices() {
  if (!SchoolData.set("notices", schoolNotices)) {
    alert("ذخیره اطلاعیه در این مرورگر ممکن نیست.");
  }
}

function renderSchoolNotices() {
  if (!noticeList) return;
  noticeList.replaceChildren();

  if (!schoolNotices.length) {
    const empty = document.createElement("p");
    empty.className = "notice-empty-state";
    empty.textContent = "در حال حاضر اطلاعیه‌ای ثبت نشده است.";
    noticeList.appendChild(empty);
    return;
  }

  schoolNotices.forEach((notice) => {
    const item = document.createElement("article");
    item.className = "notice-item notice-item-managed";

    const date = document.createElement("div");
    date.className = "notice-item-date";
    date.textContent = notice.date || "اطلاعیه مدرسه";

    const content = document.createElement("div");
    content.className = "notice-item-content";
    const title = document.createElement("h3");
    title.textContent = notice.title;
    const description = document.createElement("p");
    description.textContent = notice.description;
    content.append(title, description);

    item.append(date, content);

    if (activeSchoolRole === "manager") {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "notice-delete";
      remove.textContent = "حذف";
      remove.setAttribute("aria-label", `حذف اطلاعیه ${notice.title}`);
      remove.addEventListener("click", () => {
        schoolNotices = schoolNotices.filter((itemNotice) => itemNotice.id !== notice.id);
        saveSchoolNotices();
        renderSchoolNotices();
      });
      item.appendChild(remove);
    }
    noticeList.appendChild(item);
  });
}

if (noticeForm) {
  noticeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const titleInput = document.getElementById("noticeTitle");
    const descriptionInput = document.getElementById("noticeDescription");
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    if (!title || !description) return;

    schoolNotices.unshift({
      id: `notice-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title,
      description,
      date: new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date())
    });
    saveSchoolNotices();
    renderSchoolNotices();
    noticeForm.reset();
    titleInput.focus();
  });
}

renderSchoolNotices();
initRoleGateState();


/* =========================
   فیلتر محصولات فروشگاه
========================= */
const filterButtons = document.querySelectorAll(".store-filter");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const selectedFilter = button.dataset.filter;

    filterButtons.forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    productCards.forEach(card => {
      const category = card.dataset.category;
      const shouldShow =
        selectedFilter === "all" || category === selectedFilter;

      card.style.display = shouldShow ? "block" : "none";
    });
  });
});

/* =========================
   سبد خرید
========================= */
let cart = [];

const cartPanel = document.getElementById("cartPanel");
const cartBackdrop = document.getElementById("cartBackdrop");
const viewCart = document.getElementById("viewCart");
const closeCart = document.getElementById("closeCart");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const checkoutButton = document.getElementById("checkoutButton");

const addButtons = document.querySelectorAll(".add-to-cart");

const moneyFormat = new Intl.NumberFormat("fa-IR");

function formatPrice(price) {
  return moneyFormat.format(price) + " تومان";
}

function openCart() {
  cartPanel?.classList.add("open");
  cartBackdrop?.classList.add("show");
}

function hideCart() {
  cartPanel?.classList.remove("open");
  cartBackdrop?.classList.remove("show");
}

viewCart?.addEventListener("click", openCart);
closeCart?.addEventListener("click", hideCart);
cartBackdrop?.addEventListener("click", hideCart);

addButtons.forEach(button => {
  button.addEventListener("click", () => {
    const productName = button.dataset.product;
    const productPrice = Number(button.dataset.price);

    if (!productName || !Number.isFinite(productPrice)) return;

    const existingProduct = cart.find(
      item => item.name === productName
    );

    if (existingProduct) {
      existingProduct.quantity += 1;
    } else {
      cart.push({
        name: productName,
        price: productPrice,
        quantity: 1
      });
    }

    renderCart();

    const originalText = button.textContent;
    button.textContent = "اضافه شد ✓";

    setTimeout(() => {
      button.textContent = originalText;
    }, 900);
  });
});

function renderCart() {
  if (!cartItems || !cartCount || !cartTotal) return;

  cartItems.innerHTML = "";

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  cartCount.textContent = moneyFormat.format(totalQuantity);
  cartTotal.textContent = formatPrice(totalPrice);

  if (cart.length === 0) {
    cartItems.innerHTML =
      '<p class="empty-cart">سبد خرید شما خالی است.</p>';
    return;
  }

  cart.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "cart-item";

    const info = document.createElement("div");

    const title = document.createElement("h4");
    title.textContent = item.name;

    const price = document.createElement("p");
    price.textContent =
      formatPrice(item.price) + " × " +
      moneyFormat.format(item.quantity);

    info.append(title, price);

    const removeButton = document.createElement("button");
    removeButton.className = "remove-item";
    removeButton.textContent = "حذف";

    removeButton.addEventListener("click", () => {
      cart.splice(index, 1);
      renderCart();
    });

    row.append(info, removeButton);
    cartItems.appendChild(row);
  });
}

/* =========================
   ثبت سفارش آزمایشی
========================= */
checkoutButton?.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("سبد خرید شما خالی است!");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  alert(
    "سفارش آزمایشی شما ثبت شد.\n" +
    "مبلغ کل: " + formatPrice(total) +
    "\nبرای ثبت سفارش واقعی باید سامانه سفارش و پرداخت به سایت متصل شود."
  );

  cart = [];
  renderCart();
  hideCart();
});

/* =========================
   انیمیشن هنگام اسکرول
========================= */
const revealElements = document.querySelectorAll(
  ".section-heading, .person-card, .major-card, " +
  ".education-card, .achievement-card, .honor-card, .product-card, .sample-entry"
);

revealElements.forEach(element => {
  element.classList.add("reveal");
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12
    }
  );

  revealElements.forEach(element => {
    observer.observe(element);
  });
} else {
  revealElements.forEach(element => {
    element.classList.add("visible");
  });
}

/* =========================
   پایان اجرای سایت
========================= */
renderCart();

console.log("وب‌سایت دبیرستان دهخدا آماده است 🌟");
/* ==============================
   DEHKHODA FIREWORKS ENGINE
============================== */

document.addEventListener("DOMContentLoaded", () => {

    const container = document.createElement("div");
    container.id = "fireworks-container";
    document.body.appendChild(container);

    const colors = [
        "#38bdf8",
        "#a78bfa",
        "#38bdf8",
        "#facc15",
        "#34d399",
        "#38bdf8",
        "#ffffff"
    ];

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // ساخت انفجار فشفشه
    function createFirework(x, y) {

        if (reducedMotion) return;

        const particleCount = 42;

        for (let i = 0; i < particleCount; i++) {

            const particle = document.createElement("span");
            particle.className = "firework-particle";

            const angle = Math.random() * Math.PI * 2;
            const distance = 45 + Math.random() * 115;

            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;

            const color =
                colors[Math.floor(Math.random() * colors.length)];

            particle.style.left = x + "px";
            particle.style.top = y + "px";
            particle.style.color = color;
            particle.style.background = color;

            particle.style.setProperty("--x", dx + "px");
            particle.style.setProperty("--y", dy + "px");

            container.appendChild(particle);

            setTimeout(() => particle.remove(), 1200);
        }
    }

    // فشفشه با کلیک روی فضای خالی صفحه
    document.addEventListener("click", (event) => {

        const target = event.target;

        // روی دکمه‌ها فشفشه اجرا نمی‌شود
        if (
            target.closest("button, a, input, textarea, select, label")
        ) return;

        createFirework(event.clientX, event.clientY);
    });

    // فشفشه‌های خوش‌آمدگویی هنگام ورود
    if (!reducedMotion) {
        setTimeout(() => {
            createFirework(
                window.innerWidth * .25,
                window.innerHeight * .3
            );

            setTimeout(() => {
                createFirework(
                    window.innerWidth * .75,
                    window.innerHeight * .35
                );
            }, 500);

        }, 700);
    }

});

/* DEHKHODA INTERACTIVE BUTTON ENGINE */

document.querySelectorAll(
    "button, .btn, a.button, .shop-btn"
).forEach((button) => {

    // موج هنگام کلیک
    button.addEventListener("click", (event) => {
        if (window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches) return;

        const rect = button.getBoundingClientRect();
        const ripple = document.createElement("span");

        ripple.className = "button-ripple";
        ripple.style.left = (event.clientX - rect.left) + "px";
        ripple.style.top = (event.clientY - rect.top) + "px";

        button.appendChild(ripple);

        setTimeout(() => ripple.remove(), 750);
    });

    // حرکت سه‌بعدی با موس
    button.addEventListener("mousemove", (event) => {
        if (window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches) return;

        const rect = button.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;

        button.style.transform =
            `perspective(600px)
             translateY(-5px)
             rotateX(${-y * 9}deg)
             rotateY(${x * 9}deg)
             scale(1.035)`;
    });

    // بازگشت به حالت عادی
    button.addEventListener("mouseleave", () => {
        button.style.transform = "";
    });

});

/* =========================================
   DEHKHODA — IMMERSIVE GALAXY ENGINE
   Full-page cosmic atmosphere + motion layers
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  const space = document.createElement("div");
  space.id = "space-background";
  space.setAttribute("aria-hidden", "true");
  space.innerHTML = `
    <div class="cosmic-haze haze-one"></div>
    <div class="cosmic-haze haze-two"></div>
    <div class="cosmic-haze haze-three"></div>
    <div class="galaxy-band"></div>
    <div class="galaxy-band galaxy-band-two"></div>
    <div class="space-nebula nebula-blue"></div>
    <div class="space-nebula nebula-purple"></div>
    <div class="space-nebula nebula-gold"></div>
    <div class="space-planet planet-one"><div class="planet-ring"></div></div>
    <div class="space-planet planet-two"></div>
    <div class="space-planet planet-three"><span class="planet-moon"></span></div>
    <div class="space-planet planet-four"></div>
    <div class="space-ship ship-one"><span class="ship-dome"></span><span class="ship-body"></span><span class="ship-light"></span></div>
    <div class="space-ship ship-two"><span class="ship-dome"></span><span class="ship-body"></span><span class="ship-light"></span></div>
    <div class="space-ship ship-three"><span class="ship-dome"></span><span class="ship-body"></span><span class="ship-light"></span></div>
    <div class="space-ship ship-four"><span class="ship-dome"></span><span class="ship-body"></span><span class="ship-light"></span></div>
    <div class="cosmic-orbit orbit-one"></div>
    <div class="cosmic-orbit orbit-two"></div>
    <div class="cosmic-orbit orbit-three"></div>
    <div class="constellation constellation-one"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="constellation constellation-two"><i></i><i></i><i></i><i></i></div>
    <div class="cosmic-dust"></div>
  `;
  document.body.prepend(space);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 650;
  const starCount = isMobile ? 115 : 280;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < starCount; i++) {
    const star = document.createElement("span");
    const chance = Math.random();
    star.className = "space-star" + (chance > .965 ? " star-super" : chance > .82 ? " star-medium" : "");
    const size = chance > .965 ? Math.random() * 3.2 + 2.4 : chance > .82 ? Math.random() * 1.8 + 1.3 : Math.random() * 1.25 + .45;
    star.style.width = size + "px";
    star.style.height = size + "px";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.setProperty("--duration", (1.8 + Math.random() * 5.5) + "s");
    star.style.setProperty("--delay", (-Math.random() * 7) + "s");
    star.style.setProperty("--drift", (Math.random() * 24 - 12) + "px");
    fragment.appendChild(star);
  }
  space.appendChild(fragment);

  // پس‌زمینه بدون ردیابی موس؛ برای مصرف کمتر CPU و روان‌تر ماندن اسکرول

  if (!reduceMotion) {
    const launchMeteor = () => {
      const meteor = document.createElement("span");
      meteor.className = Math.random() > .72 ? "shooting-star meteor-gold" : "shooting-star";
      meteor.style.top = (Math.random() * 72 + 3) + "%";
      meteor.style.left = (Math.random() * 75 + 25) + "%";
      meteor.style.setProperty("--meteor-duration", (1.15 + Math.random() * 1.1) + "s");
      space.appendChild(meteor);
      window.setTimeout(() => meteor.remove(), 2600);
    };
    window.setTimeout(launchMeteor, 900);
    window.setInterval(() => { if (Math.random() > .48) launchMeteor(); }, 4200);

    // ذرات نورانی شناور در عمق فضا
    const dust = space.querySelector(".cosmic-dust");
    for (let i = 0; i < (isMobile ? 7 : 14); i++) {
      const mote = document.createElement("span");
      mote.className = "dust-mote";
      mote.style.left = Math.random() * 100 + "%";
      mote.style.top = Math.random() * 100 + "%";
      mote.style.setProperty("--float-time", (8 + Math.random() * 15) + "s");
      mote.style.setProperty("--float-delay", (-Math.random() * 15) + "s");
      mote.style.setProperty("--float-x", (Math.random() * 100 - 50) + "px");
      dust.appendChild(mote);
    }
  }

  // افکت ورود نرم و ظاهر شدن المان‌ها هنگام اسکرول
  document.body.classList.add("galaxy-ready");
});

/* تصویر ناموجود: به‌جای نمایش متن alt داخل کادر، یک جایگاه مرتب نشان داده می‌شود */
(() => {
  function placeholder(img) {
    if (img.dataset.fallback) return;
    img.dataset.fallback = "1";
    const cs = getComputedStyle(img);
    const box = document.createElement("span");
    box.className = "img-placeholder";
    box.textContent = img.closest(".honor-card") ? "🏅" : img.closest(".achievement-card") ? "🎓" : "👤";
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", img.alt || "");
    Object.assign(box.style, { width: cs.width, height: cs.height, margin: cs.margin, border: cs.border, borderRadius: cs.borderRadius });
    img.replaceWith(box);
  }
  const check = () => document.querySelectorAll("img").forEach(i => { if (i.complete && i.naturalWidth === 0) placeholder(i); });
  document.addEventListener("error", e => { if (e.target instanceof HTMLImageElement) placeholder(e.target); }, true);
  check();
  window.addEventListener("load", check);
})();
