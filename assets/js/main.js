/* Kapil Saini — Editorial Portfolio Interactions (< 6KB, zero dependencies) */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia &&
    window.matchMedia('(pointer: fine)').matches;

  /* 1. Accessible Mobile Navigation */
  var navToggle = document.getElementById('navToggle');
  var mobileNav = document.getElementById('mobileNav');
  if (navToggle && mobileNav) {
    var setNavOpen = function (open) {
      navToggle.setAttribute('aria-expanded', String(open));
      mobileNav.classList.toggle('is-open', open);
      mobileNav.setAttribute('aria-hidden', String(!open));
    };

    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setNavOpen(!isOpen);
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setNavOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setNavOpen(false);
        navToggle.focus();
      }
    });
  }

  /* 2. Accessible Chart Tabs (WAI-ARIA Tab Pattern) */
  var tabLists = document.querySelectorAll('[role="tablist"]');
  tabLists.forEach(function (tabList) {
    var tabs = Array.prototype.slice.call(tabList.querySelectorAll('[role="tab"]'));
    var activateTab = function (tab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
        var panelId = t.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        if (panel) {
          panel.hidden = !selected;
          if (selected) {
            panel.querySelectorAll('[data-chart-draw]').forEach(function (path) {
              path.classList.add('is-visible');
            });
          }
        }
      });
    };

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        activateTab(tab);
      });
      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          var next = tabs[(idx + 1) % tabs.length];
          next.focus();
          activateTab(next);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          var prev = tabs[(idx - 1 + tabs.length) % tabs.length];
          prev.focus();
          activateTab(prev);
        }
      });
    });
  });

  /* 3. Keyboard & Pointer Interactive SVG Chart Tooltips */
  document.querySelectorAll('[data-chart-container]').forEach(function (container) {
    var readout = container.querySelector('[data-chart-readout]');
    if (!readout) return;
    var points = container.querySelectorAll('[data-point-label]');
    var updateReadout = function (el) {
      var label = el.getAttribute('data-point-label') || '';
      var value = el.getAttribute('data-point-value') || '';
      var note = el.getAttribute('data-point-note') || '';
      readout.innerHTML =
        '<span>' + label + (note ? ' — ' + note : '') + '</span>' +
        '<strong>' + value + '</strong>';
    };

    points.forEach(function (pt) {
      pt.addEventListener('mouseenter', function () { updateReadout(pt); });
      pt.addEventListener('focus', function () { updateReadout(pt); });
      pt.addEventListener('click', function () { updateReadout(pt); });
    });
  });

  /* 4. Purposeful Scroll Reveals & Count-Ups (Reduced-Motion Respected) */
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion');

    var animateCount = function (el) {
      var target = parseFloat(el.getAttribute('data-count-to'));
      if (isNaN(target)) return;
      var prefix = el.getAttribute('data-count-prefix') || '';
      var suffix = el.getAttribute('data-count-suffix') || '';
      var decimals = parseInt(el.getAttribute('data-count-decimals') || '0', 10);
      var duration = 680;
      var start = performance.now();

      var tick = function (now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 4);
        var val = (target * eased).toFixed(decimals);
        el.textContent = prefix + val + suffix;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = prefix + target.toFixed(decimals) + suffix;
        }
      };
      requestAnimationFrame(tick);
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-visible');
        if (el.hasAttribute('data-count-to')) {
          animateCount(el);
        }
        observer.unobserve(el);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -32px 0px' });

    document.querySelectorAll('[data-reveal], [data-chart-draw], [data-count-to]').forEach(function (el) {
      observer.observe(el);
    });
  }

  /* 5. Restrained Magnetic Primary CTA (Desktop Fine Pointer Only) */
  if (!prefersReducedMotion && finePointer) {
    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
        var dy = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

  /* 6. Privacy-Friendly CTA Event Tracking (GA4 if loaded) */
  document.querySelectorAll('[data-track]').forEach(function (el) {
    el.addEventListener('click', function () {
      var eventName = el.getAttribute('data-track');
      if (typeof window.gtag === 'function' && eventName) {
        window.gtag('event', eventName, {
          event_category: 'portfolio_cta',
          event_label: el.getAttribute('href') || eventName
        });
      }
    });
  });

  /* 7. Brief Inquiry Form -> Structured Mailto Draft (No Popups, Static-Host Safe) */
  var inquiryForm = document.getElementById('inquiryForm');
  var formStatus = document.getElementById('formStatus');
  if (inquiryForm && formStatus) {
    inquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('senderName').value || '').trim();
      var role = (document.getElementById('inquiryType').value || 'Recruiter / Role Inquiry').trim();
      var message = (document.getElementById('senderMessage').value || '').trim();
      if (!name || !message) {
        formStatus.textContent = 'Please provide your name and a brief note before opening your email client.';
        return;
      }
      var subject = encodeURIComponent('[' + role + '] Inquiry from ' + name);
      var body = encodeURIComponent(
        'Hello Kapil,\n\n' +
        message +
        '\n\nRegards,\n' + name
      );
      formStatus.textContent = 'Opening email draft to kapilsaini.dm@gmail.com...';
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'contact_form_draft', { event_category: 'portfolio_cta', event_label: role });
      }
      window.location.href = 'mailto:kapilsaini.dm@gmail.com?subject=' + subject + '&body=' + body;
    });
  }
})();
