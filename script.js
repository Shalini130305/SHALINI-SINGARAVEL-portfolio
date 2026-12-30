// Shared behaviour for the homepage and project pages.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
    });
    menu.addEventListener('click', e => {
      if (e.target.tagName === 'A') {
        btn.setAttribute('aria-expanded', 'false');
        menu.classList.remove('open');
      }
    });
  }

  // Scroll reveal (shown immediately when reduced motion is requested)
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries, obs) => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); }
    }), { threshold: 0.12 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  // Active navigation state (homepage anchors only)
  const links = [...document.querySelectorAll('#menu a[href^="#"]')];
  if ('IntersectionObserver' in window && links.length) {
    const spy = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) {
        links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(a => {
      const section = document.querySelector(a.getAttribute('href'));
      if (section) spy.observe(section);
    });
  }

  // Back to top
  const toTop = document.getElementById('to-top');
  if (toTop) {
    const update = () => toTop.classList.toggle('show', window.scrollY > 500);
    window.addEventListener('scroll', update, { passive: true });
    update();
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Contact form: validate, then send silently via FormSubmit
  // (formsubmit.co/ajax/<owner email>); if that fails or the owner has
  // not yet activated the endpoint, fall back to the visitor's email app.
  const form = document.getElementById('contact-form');
  if (form) {
    const checks = {
      name: v => v.trim().length >= 2 || 'Please enter your name (at least 2 characters).',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Please enter a valid email address.',
      subject: v => v.trim().length >= 3 || 'Please enter a subject (at least 3 characters).',
      message: v => v.trim().length >= 1 || 'Please write a message.'
    };
    const out = document.getElementById('form-status');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      let firstBad = null;
      for (const [id, check] of Object.entries(checks)) {
        const input = form.elements[id];
        const result = check(input.value);
        const ok = result === true;
        input.setAttribute('aria-invalid', String(!ok));
        document.getElementById(id + '-err').textContent = ok ? '' : result;
        if (!ok && !firstBad) firstBad = input;
      }
      if (firstBad) {
        out.className = 'form-status error';
        out.textContent = 'Please fix the highlighted fields.';
        firstBad.focus();
        return;
      }
      const name = form.elements.name.value.trim();
      const senderEmail = form.elements.email.value.trim();
      const subject = form.elements.subject.value.trim();
      const message = form.elements.message.value.trim();
      const body = `Name: ${name}\nEmail: ${senderEmail}\n\n${message}`;
      const mailtoUrl = `mailto:ss4128@srmist.edu.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const openMailApp = () => {
        const mailtoLink = document.createElement('a');
        mailtoLink.href = mailtoUrl;
        document.body.appendChild(mailtoLink);
        mailtoLink.click();
        mailtoLink.remove();
        out.className = 'form-status success';
        out.textContent = 'Direct sending is unavailable right now, so your email app was opened with your message addressed to ss4128@srmist.edu.in — press Send there to deliver it. If nothing opened, ';
        const retryLink = document.createElement('a');
        retryLink.href = mailtoUrl;
        retryLink.textContent = 'tap here to send your email';
        out.appendChild(retryLink);
        out.appendChild(document.createTextNode('.'));
      };
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      out.className = 'form-status';
      out.textContent = 'Sending…';
      try {
        const response = await fetch('https://formsubmit.co/ajax/ss4128@srmist.edu.in', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ name, email: senderEmail, subject, message, _subject: subject, _captcha: 'false' })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === false || data.success === 'false') throw new Error('send failed');
        out.className = 'form-status success';
        out.textContent = 'Message sent to ss4128@srmist.edu.in. Thank you!';
        form.reset();
      } catch {
        openMailApp();
      } finally {
        submitBtn.disabled = false;
      }
    });
  }
})();
