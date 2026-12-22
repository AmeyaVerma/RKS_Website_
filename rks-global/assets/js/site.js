/* Small site behaviour: portal links from config, mobile menu, enquiry forms. No dependencies. */
(function () {
  var C = window.SITE_CONFIG || {};

  // Portal links: one setting in config.js controls every link with data-link="..."
  document.querySelectorAll('[data-link]').forEach(function (a) {
    var url = C[a.getAttribute('data-link')];
    if (url) a.setAttribute('href', url);
  });

  // Mobile menu
  var btn = document.querySelector('.menu');
  var panel = document.getElementById('mnav');
  function setMenu(open) {
    if (!btn || !panel) return;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.hidden = !open;
  }
  if (btn && panel) {
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { setMenu(false); btn.focus(); }
    });
    var mq = window.matchMedia('(min-width: 961px)');
    var onChange = function (e) { if (e.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }

  // Enquiry and newsletter forms
  function statusFor(form) {
    var s = form.querySelector('.form-status');
    if (!s && form.nextElementSibling && form.nextElementSibling.classList.contains('form-status')) s = form.nextElementSibling;
    return s;
  }
  function labelFor(form, el) {
    var l = el.id ? form.querySelector('label[for="' + el.id + '"]') : null;
    return l ? l.textContent.trim() : el.name;
  }
  document.querySelectorAll('form[data-enquiry]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.reportValidity && !form.reportValidity()) return;
      var status = statusFor(form);
      var say = function (t) { if (status) status.textContent = t; };
      var hp = form.querySelector('[name="website"]');
      if (hp && hp.value) return; // spam trap
      var subject = form.getAttribute('data-enquiry');
      var to = C.enquiryEmail || '';

      if (C.formEndpoint) {
        var data = new FormData(form);
        data.append('_subject', subject);
        data.append('page', location.href);
        var b = form.querySelector('button[type="submit"]');
        if (b) b.disabled = true;
        say('Sending…');
        fetch(C.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error(r.status);
            form.reset();
            say('Thank you. Your message has been sent and we will reply within 24 hours.');
          })
          .catch(function () { say('Sorry, the message could not be sent. Please email ' + to + ' instead.'); })
          .then(function () { if (b) b.disabled = false; });
        return;
      }

      // No form service yet: open the visitor's email app with the enquiry filled in.
      var lines = [];
      form.querySelectorAll('input, textarea, select').forEach(function (el) {
        if (!el.name || el.name === 'website' || el.type === 'hidden') return;
        if (el.value.trim()) lines.push(labelFor(form, el) + ': ' + el.value.trim());
      });
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      say('Your email app should open with this message filled in. If it does not, please write to ' + to + '.');
    });
  });
  // ---- Motion layer: shrinking sticky header, scroll reveal, number counters ----
  var root = document.documentElement;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header shrinks after the visitor scrolls a little
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset || root.scrollTop;
      if (y > 60) root.classList.add('is-scrolled'); else if (y < 10) root.classList.remove('is-scrolled');
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (still || !('IntersectionObserver' in window)) return;

  // Scroll reveal. Only content that starts below the fold is hidden first, so nothing flashes on load.
  var vh = window.innerHeight || root.clientHeight;
  var groups = ['.index > a', '.cols3 > .col', '.stats > div', '.subs > div', '.faq > div', '.vals > div', '.pn > a',
    '.cinfo > div', 'footer .g > div', '.cta .wrap > *', '.f2 > .fld', '.form > .fld'];
  var singles = [['section > .wrap > .eyebrow', ''], ['.shead', ''], ['.split > .l', 'rv-l'], ['.split > .r', 'rv-r'],
    ['.mapbox', 'rv-s'], ['.band', 'rv-s'], ['.sister', ''], ['.quote', ''], ['.svc .intro', ''], ['.facts', 'rv-r'], ['.form', ''], ['.quote + .by', '']];
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  function below(el) { return el.getBoundingClientRect().top > vh * 0.92; }
  function arm(el, extra, delay) {
    el.classList.add('rv');
    if (extra) el.classList.add(extra);
    if (delay) el.style.setProperty('--d', delay + 's');
    el.addEventListener('transitionend', function done(ev) {
      if (ev.target !== el || ev.propertyName !== 'opacity' || !el.classList.contains('in')) return;
      el.classList.remove('rv', 'in', 'rv-l', 'rv-r', 'rv-s');
      el.style.removeProperty('--d');
      el.removeEventListener('transitionend', done);
    });
    io.observe(el);
  }
  groups.forEach(function (sel) {
    var seen = new Map();
    document.querySelectorAll(sel).forEach(function (el) {
      if (!below(el) || (el.parentElement && el.parentElement.closest('.rv'))) return;
      var i = seen.get(el.parentElement) || 0;
      seen.set(el.parentElement, i + 1);
      var step = el.parentElement.children.length > 6 ? 0.05 : 0.09;
      arm(el, '', Math.min(i, 9) * step);
    });
  });
  singles.forEach(function (pair) {
    document.querySelectorAll(pair[0]).forEach(function (el) {
      if (!below(el) || el.closest('.rv') || el.querySelector('.rv')) return;
      arm(el, pair[1], 0);
    });
  });

  // Count-up numbers (25+, 5,000+ ...). The final text is exactly the original text.
  function countUp(b) {
    var orig = b.textContent;
    var m = orig.match(/^(\D*)([\d,]+)(.*)$/);
    if (!m) return;
    var target = parseInt(m[2].replace(/,/g, ''), 10);
    var comma = m[2].indexOf(',') > -1;
    var fmt = function (n) { var t = String(n); return comma ? t.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : t; };
    var t0 = null, dur = 1600;
    b.textContent = m[1] + fmt(0) + m[3];
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      b.textContent = p < 1 ? m[1] + fmt(Math.round(target * e)) + m[3] : orig;
      if (p < 1) requestAnimationFrame(step);
    }
    return function () { requestAnimationFrame(step); };
  }
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      if (e.target._go) setTimeout(e.target._go, 150);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stats b').forEach(function (b) {
    b._go = countUp(b);
    cio.observe(b);
  });
  // Gentle parallax on wide photos (hero and photo band)
  var pxs = [].slice.call(document.querySelectorAll('.photo .px'));
  if (pxs.length) {
    var pxTick = false;
    var movePx = function () {
      pxTick = false;
      var h = window.innerHeight;
      pxs.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > h) return;
        var p = (r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2); // -1..1
        el.style.transform = 'translate3d(0,' + (p * r.height * 0.05).toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () { if (!pxTick) { pxTick = true; requestAnimationFrame(movePx); } }, { passive: true });
    movePx();
  }
})();
