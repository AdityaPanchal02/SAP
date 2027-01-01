/* Siddharth Auto Products — Shared Animations & Interactive Components (v4) */
(function () {
  // 1. Mobile Navigation Drawer
  var toggle = document.getElementById('mobile-menu-toggle');
  var drawer = document.getElementById('mobile-nav-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      var isHidden = drawer.hasAttribute('hidden');
      if (isHidden) {
        drawer.removeAttribute('hidden');
        toggle.setAttribute('aria-expanded', 'true');
      } else {
        drawer.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 2. Scroll Progress Bar & Sticky Header Elevation
  var progressBar = document.createElement('div');
  progressBar.id = 'scroll-progress';
  document.body.appendChild(progressBar);
  var header = document.querySelector('.ref-header');

  function onScroll() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = pct + '%';
    if (header) {
      if (scrollTop > 16) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Scroll-Reveal Observer
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length > 0) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // 4. Animated Numeric Counters ([data-count-to])
  var counters = document.querySelectorAll('[data-count-to]');
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count-to'));
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    var dur = 1200;
    var start = performance.now();
    function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased);
      el.textContent = prefix + val.toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && counters.length > 0) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          runCounter(e.target);
          cio.unobserve(e.target);
        }
      });
    }, { threshold: 0.35 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  // 5. FAQ Accordion ([data-faq])
  document.querySelectorAll('.faq-item .faq-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var wasOpen = item.classList.contains('open');
      var group = item.parentElement;
      if (group) {
        group.querySelectorAll('.faq-item.open').forEach(function (o) {
          o.classList.remove('open');
          o.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
        });
      }
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 6. Toast Notification Helper & Click-to-Copy
  window.sapToast = function (msg) {
    var t = document.getElementById('sap-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'sap-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window.__sapToastT);
    window.__sapToastT = setTimeout(function () { t.classList.remove('show'); }, 2600);
  };

  document.querySelectorAll('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function () {
      var val = el.getAttribute('data-copy');
      if (navigator.clipboard && val) {
        navigator.clipboard.writeText(val).then(function () {
          window.sapToast('Copied: ' + val);
        });
      }
    });
  });
})();
