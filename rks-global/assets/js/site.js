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
})();
