/* دليل صلاتك — إضافات نسخة الويب (PWA) — متوافقة مع 3.37 */
(function(){
  try { if (!__LS.tourDone) __LS.tourDone = '1'; } catch (e) {}
  const SITE_URL = 'https://ahogroup253.github.io/dalil-salatak/iphone/';
  window.__SITE_URL = SITE_URL;

  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => (window.navigator.standalone === true) ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);

  const LS = {
    get: k => { try { return __LS.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { __LS.setItem(k, v); } catch (e) {} }
  };

  function mk(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function msg(t) { try { updMsg(t); } catch (e) {} }

  /* ---------- ورقة «أضف للشاشة الرئيسية» ---------- */
  function sheet() {
    if (document.getElementById('wsheet')) return;
    const steps = isIOS
      ? `<div class="ws"><b>١</b><span>افتح الرابط في <b>Safari</b> — مش من جوه فيسبوك أو واتساب.</span></div>
         <div class="ws"><b>٢</b><span>اضغط زر المشاركة <span class="wico">&#8679;</span> اللي تحت في النص — في iOS 26 ممكن تلاقيه جوه زر «⋯» جنب شريط العنوان.</span></div>
         <div class="ws"><b>٣</b><span>اختار «إضافة إلى الشاشة الرئيسية» <span class="wico">&#43;</span></span></div>
         <div class="ws"><b>٤</b><span>سيب «فتح كتطبيق ويب» شغال، واضغط «إضافة»، وبعدها افتح التطبيق من الأيقونة الجديدة.</span></div>`
      : `<div class="ws"><b>١</b><span>افتح الرابط في متصفح الموبايل (Chrome مثلًا).</span></div>
         <div class="ws"><b>٢</b><span>من قائمة المتصفح &#8942; اختار «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».</span></div>
         <div class="ws"><b>٣</b><span>أكّد، وبعدها افتح التطبيق من الأيقونة الجديدة.</span></div>`;
    const s = mk('div', 'wsheet', `
      <div class="wcard">
        <div class="whead">أضف «دليل صلاتك» على شاشتك الرئيسية</div>
        <div class="wsub">عشان يفتح على طول زي أي تطبيق، من غير ما تدور على الرابط تاني.</div>
        <div class="wsteps">${steps}</div>
        <div class="wlimit">على الآيفون: الأذان بيتشغل والتطبيق مفتوح بس. نسخة كاملة بإشعارات وأذان في الخلفية جاية على App Store.</div>
        <button class="wbtn" id="wclose">تمام</button>
      </div>`);
    s.id = 'wsheet';
    document.body.appendChild(s);
    s.addEventListener('click', e => { if (e.target === s || e.target.id === 'wclose') s.classList.remove('open'); });
  }
  function openSheet() {
    sheet();
    const s = document.getElementById('wsheet');
    if (!s) return;
    requestAnimationFrame(() => s.classList.add('open'));
  }

  /* ---------- كارت «عن نسخة الويب» في الإعدادات ---------- */
  function webCard() {
    const c = mk('div', 'wcard2 wwebcard', `
      <div class="wt">عن نسخة الويب</div>
      <div class="wl">شغال هنا: المواقيت (٢١ مدينة أو موقعك)، مواقيت الشهر، الأذكار، المصحف كامل، القراء، التسجيلات النادرة، المكتبة الإسلامية، مكتبة الصور، نصائح للشباب، الأحاديث، القبلة، المسبحة، التقويم، ومؤقت الإيقاف.</div>
      <div class="wl warn">اللي مش زي تطبيق الأندرويد: الأذان بيتشغل والتطبيق مفتوح بس. لو قفلت التطبيق أو الشاشة، الآيفون مش هيشغّل صوت ولا إشعار في الخلفية، والتنزيلات أوفلاين مش موجودة.</div>
      <div class="wl">نسخة كاملة بالأذان والإشعارات في الخلفية جاية على App Store — <b>قريبًا</b>.</div>
      <button class="wbtn" id="wadd">طريقة الإضافة للشاشة الرئيسية</button>
      <button class="wbtn ghost" id="wnot">🔔 فعّل تنبيه المتصفح (والتطبيق مفتوح)</button>
      <div class="wmsg" id="wmsg"></div>`);
    c.querySelector('#wadd').onclick = openSheet;
    c.querySelector('#wnot').onclick = () => {
      const m = c.querySelector('#wmsg');
      if (!('Notification' in window)) {
        m.textContent = 'الآيفون مش بيدعم تنبيهات الويب من المتصفح. هتيجي مع نسخة App Store.';
        return;
      }
      try {
        Notification.requestPermission().then(p => {
          m.textContent = p === 'granted' ? 'تمام، هنبهك والتطبيق مفتوح.' : 'التنبيهات مقفولة من إعدادات المتصفح.';
        }).catch(() => { m.textContent = 'الآيفون مش بيدعم تنبيهات الويب من المتصفح. هتيجي مع نسخة App Store.'; });
      } catch (e) {
        m.textContent = 'الآيفون مش بيدعم تنبيهات الويب من المتصفح. هتيجي مع نسخة App Store.';
      }
    };
    return c;
  }

  /* ---------- الإعدادات: إخفاء اللي محتاج أندرويد ---------- */
  const HIDE_TITLES = ['وضع الصامت', 'تنبيه الإقامة', 'دعاء بعد الأذان', 'تذكير الورد', 'تنبيه قبل الصلاة'];

  let pvAudio = null;
  function webPreview(i, btn) {
    try { if (pvAudio) { pvAudio.pause(); pvAudio = null; } } catch (e) {}
    const wasOn = btn.dataset.on === '1';
    document.querySelectorAll('#tab-set .pvb').forEach(b => { b.dataset.on = '0'; b.textContent = '▶'; });
    if (wasOn) return;
    if (i < 1 || i > 4) { msg('الملف من التليفون متاح في تطبيق الأندرويد بس'); return; }
    pvAudio = new Audio('audio/adhan-' + i + '.mp3');
    pvAudio.play().catch(() => { msg('اضغط تاني عشان تسمع الأذان'); });
    btn.dataset.on = '1';
    btn.textContent = '⏹';
    pvAudio.addEventListener('ended', () => { btn.dataset.on = '0'; btn.textContent = '▶'; });
  }

  function tidySet() {
    const tab = document.getElementById('tab-set');
    if (!tab) return;
    /* الشاشة بتترسم من الأول مع كل تغيير، فالإخفاء بيتكرر كل مرة */
    const hs = [...tab.querySelectorAll('h3.sh')];
    hs.forEach(h => {
      if (!HIDE_TITLES.some(t => h.textContent.trim().indexOf(t) === 0)) return;
      let n = h.nextElementSibling;
      h.style.display = 'none';
      while (n && !(n.tagName === 'H3')) { n.style.display = 'none'; n = n.nextElementSibling; }
    });
    ['updb', 'firb', 'firlog'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
    const cf = document.getElementById('cf');
    if (cf && cf.closest('label')) cf.closest('label').style.display = 'none';
    const custom = tab.querySelector('.rec[data-i="5"]');
    if (custom) custom.style.display = 'none';
    if (!tab.querySelector('.wwebcard')) {
      const date = tab.querySelector('h2');
      if (date) date.insertAdjacentElement('afterend', webCard());
    }
    const sub = tab.querySelector('.date');
    if (sub && sub.dataset.wt !== '1') { sub.dataset.wt = '1'; sub.textContent = 'الأذان والمظهر وطريقة حساب المواقيت'; }

    tab.querySelectorAll('.rec .pvb').forEach(b => {
      if (b.dataset.wpv === '1') return;
      b.dataset.wpv = '1';
      b.onclick = e => { e.stopPropagation(); webPreview(+b.dataset.i, b); };
    });
    const tst = document.getElementById('tst');
    if (tst && tst.dataset.wpv !== '1') {
      tst.dataset.wpv = '1';
      tst.onclick = e => { e.stopPropagation(); e.preventDefault(); showAdhan('الظهر', 'Dhuhr'); };
    }
  }

  /* ---------- القراء: إخفاء التنزيل أوفلاين ---------- */
  function tidyListen() {
    ['dlopen', 'gdl'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
  }

  /* ---------- المزيد ---------- */
  function tidyMore() {
    const tiles = document.querySelector('#tab-more .tiles');
    if (!tiles || tiles.dataset.wt) return;
    tiles.dataset.wt = '1';
    const b = mk('button', 'tile', '<span class="ti">📲</span><b>أضف للشاشة الرئيسية</b><small>خطوات سريعة</small>');
    b.onclick = openSheet;
    tiles.appendChild(b);
  }

  /* ---------- الإذاعة: تنبيه لو المتصفح منع البث ---------- */
  function tidyLive() {
    const tab = document.getElementById('tab-live');
    if (!tab || tab.querySelector('.wlivenote')) return;
    const card = tab.querySelector('.abcard');
    if (!card) return;
    const note = mk('div', 'date wlivenote', 'الإذاعة صوتها جاي من سيرفر خارجي. لو مش بتشتغل عندك على المتصفح، اسمعها من تطبيق الأندرويد.');
    note.style.marginTop = '14px';
    note.style.lineHeight = '1.9';
    card.appendChild(note);
  }

  /* ---------- المساعدة ---------- */
  function tidyHelp() {
    const tab = document.getElementById('tab-help');
    if (!tab || tab.querySelector('.whelp')) return;
    const h2 = tab.querySelector('h2');
    if (!h2) return;
    const c = mk('div', 'wcard2 whelp', `
      <div class="wt">دي مساعدة نسخة الويب</div>
      <div class="wl">على الآيفون في نسخة الويب: المواقيت، المصحف، الأذكار، القراء، التسجيلات النادرة، المكتبة، الصور، الأحاديث، والقبلة شغالين. الأذان والتنبيهات بيشتغلوا والتطبيق مفتوح بس — مفيش صوت ولا إشعار في الخلفية.</div>
      <div class="wl">التنزيل أوفلاين وتغيير صوت الأذان من ملف تليفونك: في تطبيق الأندرويد بس.</div>
      <div class="wl">لو محتاج تثبّت التطبيق على شاشتك الرئيسية، فيه خطوات تحت.</div>
      <button class="wbtn" id="wadd2">طريقة الإضافة للشاشة الرئيسية</button>`);
    const b = c.querySelector('#wadd2');
    if (b) b.onclick = openSheet;
    h2.insertAdjacentElement('afterend', c);
  }

  /* ---------- حول التطبيق: سطر النسخة ---------- */
  function tidyAbout() {
    const tab = document.getElementById('tab-about');
    if (!tab || tab.querySelector('.wabout')) return;
    if (!tab.querySelector('h2')) return;
    const d = mk('div', 'date wabout', 'نسخة الويب — مطابقة لتطبيق الأندرويد 3.37');
    d.style.marginTop = '10px';
    tab.appendChild(d);
  }

  window.__webTidy = function () {
    try { tidySet(); } catch (e) {}
    try { tidyListen(); } catch (e) {}
    try { tidyMore(); } catch (e) {}
    try { tidyHelp(); } catch (e) {}
    try { tidyLive(); } catch (e) {}
    try { tidyAbout(); } catch (e) {}
  };

  /* ---------- ربط بعد كل رسم ---------- */
  window.__webPatch = function () {
    ['renderSet', 'renderListen', 'renderSurahGrid', 'renderMore', 'renderHelp', 'renderQibla',
     'renderLive', 'renderAbout', 'renderRare', 'renderLibrary', 'renderImgLib', 'renderAdvice',
     'renderMonthTimes', 'renderNames'].forEach(name => {
      const f = window[name];
      if (typeof f !== 'function' || f.__wrapped) return;
      const w = function () {
        const r = f.apply(this, arguments);
        try { window.__webTidy(); } catch (e) {}
        return r;
      };
      w.__wrapped = 1;
      window[name] = w;
    });
  };

  /* ---------- شاشة الأذان ---------- */
  const PN_W = [['Fajr', 'الفجر'], ['Sunrise', 'الشروق'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
  function opts() { try { return JSON.parse(__LS.opts || '{}') || {}; } catch (e) { return {}; } }
  let adhanAudio = null;
  function showAdhan(name, key) {
    if (document.querySelector('.adhanov')) return;
    const o = opts();
    let bg = +o.bg || 1;
    if (bg < 0 || bg > 14) bg = 1;
    const ov = mk('div', 'adhanov', `
      <div class="adbg" style="background-image:url('bg/${bg}.jpg')"></div>
      <div class="adin">
        <div class="adlbl">حان الآن وقت صلاة</div>
        <div class="adnm">${name}</div>
        <button class="wbtn" id="adplay">▶ تشغيل الأذان</button>
        <button class="wbtn ghost" id="adclose">إغلاق</button>
        <div class="admsg" id="admsg"></div>
      </div>`);
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('open'));

    let n = +o.adhan || 1;
    if (n < 1 || n > 4) n = 1;
    adhanAudio = new Audio('audio/adhan-' + n + '.mp3');
    adhanAudio.preload = 'auto';

    const play = () => {
      if (!adhanAudio) return;
      adhanAudio.currentTime = 0;
      const p = adhanAudio.play();
      if (p && p.catch) p.catch(() => {
        const m = document.getElementById('admsg');
        if (m) m.textContent = 'اضغط «تشغيل الأذان» عشان تسمعه.';
      });
    };
    ov.querySelector('#adplay').onclick = play;
    const close = () => {
      try { adhanAudio && adhanAudio.pause(); } catch (e) {}
      ov.classList.remove('open');
      setTimeout(() => { try { ov.remove(); } catch (e) {} }, 350);
      adhanAudio = null;
    };
    ov.querySelector('#adclose').onclick = close;
    play();

    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification('حان الآن وقت صلاة ' + name, { body: 'دليل صلاتك', icon: 'icons/icon-192.png', tag: 'adhan-' + key }); } catch (e) {}
    }
  }

  function adhanCheck() {
    if (typeof window.times !== 'function') return;
    let t;
    try { t = window.times(new Date()); } catch (e) { return; }
    const now = Date.now();
    for (const pair of PN_W) {
      const k = pair[0], n = pair[1];
      if (k === 'Sunrise') continue;
      const d = t[k.toLowerCase()];
      if (!d) continue;
      const diff = now - d.getTime();
      if (diff >= 0 && diff < 90000) {
        const stamp = new Date().toDateString() + '|' + k;
        if (LS.get('wAdhanFired') === stamp) return;
        LS.set('wAdhanFired', stamp);
        showAdhan(n, k);
        return;
      }
    }
  }

  /* ---------- التشغيل ---------- */
  window.__webBoot = function () {
    try { window.__webPatch(); } catch (e) {}
    try { window.__webTidy(); } catch (e) {}

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', async () => {
        const hadController = !!navigator.serviceWorker.controller;
        let reloaded = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!hadController || reloaded) return;
          reloaded = true;
          try { location.reload(); } catch (e) {}
        });
        try {
          const reg = await navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' });
          try { await reg.update(); } catch (e) {}
        } catch (e) {}
      });
    }

    if (!standalone() && LS.get('wInst') !== '1') {
      setTimeout(() => { if (!standalone()) { LS.set('wInst', '1'); openSheet(); } }, 2200);
    }

    setTimeout(adhanCheck, 4000);
    setInterval(adhanCheck, 20000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) adhanCheck(); });
  };
})();
