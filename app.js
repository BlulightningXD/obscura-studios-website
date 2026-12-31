(function () {
  'use strict';

  /* =========================================================================
     EASY-TO-EDIT STUDIO TEAM ROSTER
     Update names, handles, roles, bios, or links below — the grid renders automatically.
     ========================================================================= */
  var STUDIO_TEAM = [
    {
      code: '01',
      name: 'BlulightningXD',
      role: 'Founder // Lead Systems',
      bio: 'Architects multiuser engines, local-first AI pipelines, and cross-platform developer tools.',
      handle: '@BlulightningXD',
      url: 'https://github.com/BlulightningXD'
    },
    {
      code: '02',
      name: 'SniperScript',
      role: 'Co-Founder // Tooling Lead',
      bio: 'Drives VS Code integration, Cyberproof security protocols, and continuous release engineering.',
      handle: '@SniperScript',
      url: 'https://github.com/SniperScript/workspace-gc-vscode'
    },
    {
      code: '03',
      name: 'World & Game Systems',
      role: 'Game Design // L.O.S.T.',
      bio: 'Crafts atmospheric mechanics, noir lighting contrast, and tactile gameplay loops for Obscura titles.',
      handle: 'Editable Roster Slot',
      url: '#contact'
    },
    {
      code: '04',
      name: 'Visuals & Interface',
      role: 'Design Systems // Motion',
      bio: 'Shapes tactical UI systems, custom shaders, and 120fps interactive studio experiences.',
      handle: 'Editable Roster Slot',
      url: '#contact'
    }
  ];

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Render Team Roster */
  var teamGrid = document.getElementById('teamGrid');
  if (teamGrid) {
    teamGrid.innerHTML = STUDIO_TEAM.map(function (m, idx) {
      var ext = m.url && m.url.indexOf('http') === 0;
      var attrs = ext ? ' target="_blank" rel="noopener noreferrer"' : '';
      return '<article class="team-card hud-frame reveal-on-scroll" style="--stagger:' + idx + '">'
        + '<div>'
        + '<div class="avatar-tag" aria-hidden="true">' + m.code + '</div>'
        + '<h3 class="team-name">' + m.name + '</h3>'
        + '<div class="team-role">' + m.role + '</div>'
        + '<p class="team-bio">' + m.bio + '</p>'
        + '</div>'
        + '<a class="team-link" href="' + m.url + '"' + attrs + '>'
        + '<span>' + m.handle + '</span>'
        + '<i class="fa-solid fa-arrow-right" aria-hidden="true" style="font-size:10px;"></i>'
        + '</a>'
        + '</article>';
    }).join('');
  }

  /* 2. Mobile Navigation Drawer + Focus Restoration */
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobileMenu');
  var overlay = document.getElementById('overlay');

  function setMenu(open) {
    if (!burger || !mobileMenu || !overlay) return;
    burger.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
    overlay.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) {
      var first = mobileMenu.querySelector('a');
      if (first) first.focus();
    }
  }

  if (burger && mobileMenu && overlay) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    overlay.addEventListener('click', function () {
      setMenu(false);
      burger.focus();
    });
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 760 && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
      }
    }, { passive: true });
  }

  /* 3. Frame-Rate-Independent Exponential-Decay Butter Smooth Scroller */
  var scrollProgressEl = document.getElementById('scrollProgress');
  var hasCssScrollTimeline = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: scroll()');

  function syncProgressFallback() {
    if (hasCssScrollTimeline || !scrollProgressEl) return;
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgressEl.style.setProperty('--scroll-p', String(Math.min(1, Math.max(0, window.scrollY / maxScroll))));
  }

  var smoothScrollTo = null;
  if (!reduceMotion && finePointer) {
    document.documentElement.classList.add('js-smooth-scroll');
    var currentY = window.scrollY || 0;
    var targetY = currentY;
    var scrollRaf = 0;
    var lastFrame = 0;

    function maxScrollY() {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function clampY(y) {
      return Math.min(maxScrollY(), Math.max(0, y));
    }

    function canNestedScroll(node, deltaY) {
      var el = node;
      while (el && el !== document.body && el !== document.documentElement) {
        if (el.nodeType === 1) {
          var oy = window.getComputedStyle(el).overflowY;
          if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
            if ((deltaY < 0 && el.scrollTop > 0) || (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1)) {
              return true;
            }
          }
        }
        el = el.parentElement;
      }
      return false;
    }

    function stepSmoothScroll(now) {
      if (!lastFrame) lastFrame = now;
      var dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;
      var diff = targetY - currentY;
      if (Math.abs(diff) < 0.35) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        syncProgressFallback();
        scrollRaf = 0;
        lastFrame = 0;
        return;
      }
      currentY += diff * (1 - Math.exp(-11.5 * dt));
      window.scrollTo(0, currentY);
      syncProgressFallback();
      scrollRaf = requestAnimationFrame(stepSmoothScroll);
    }

    function kickSmoothScroll() {
      if (!scrollRaf) {
        lastFrame = 0;
        scrollRaf = requestAnimationFrame(stepSmoothScroll);
      }
    }

    smoothScrollTo = function (destY) {
      currentY = window.scrollY || 0;
      targetY = clampY(destY);
      kickSmoothScroll();
    };

    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.metaKey || document.body.classList.contains('menu-open')) return;
      if (canNestedScroll(e.target, e.deltaY)) return;
      e.preventDefault();
      var mult = e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? window.innerHeight * 0.85 : 1;
      if (!scrollRaf) currentY = window.scrollY || 0;
      targetY = clampY(targetY + e.deltaY * mult);
      kickSmoothScroll();
    }, { passive: false });

    window.addEventListener('scroll', function () {
      if (!scrollRaf) {
        currentY = window.scrollY || 0;
        targetY = currentY;
        syncProgressFallback();
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      targetY = clampY(targetY);
      currentY = clampY(window.scrollY || 0);
      syncProgressFallback();
    }, { passive: true });
  } else if (!hasCssScrollTimeline) {
    window.addEventListener('scroll', syncProgressFallback, { passive: true });
    syncProgressFallback();
  }

  /* Eased Anchor Link Navigation */
  Array.prototype.slice.call(document.querySelectorAll('a[href^="#"]')).forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = anchor.getAttribute('href');
      if (!href || href.length < 2) return;
      var target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      var dest = href === '#home' ? 0 : Math.max(0, target.getBoundingClientRect().top + (window.scrollY || 0) - 76);
      if (smoothScrollTo) {
        smoothScrollTo(dest);
      } else {
        window.scrollTo({ top: dest, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', href);
      }
    });
  });

  /* 4. Zero-Polling Scrolled Header Sentinel & Gliding Crimson Nav Bar */
  var headerEl = document.getElementById('siteHeader');
  var scrollSentinel = document.getElementById('scrollSentinel');
  if (headerEl && scrollSentinel && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        headerEl.classList.toggle('is-scrolled', !entry.isIntersecting);
      });
    }, { threshold: 0 }).observe(scrollSentinel);
  }

  var desktopNav = document.getElementById('desktopNav');
  var navDot = document.getElementById('navDot');
  var allNavLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var desktopNavLinks = desktopNav ? Array.prototype.slice.call(desktopNav.querySelectorAll('a[data-nav]')) : [];
  var dotCenters = {};
  var activeNavId = 'home';

  function measureNavDot() {
    if (!desktopNav || !navDot || desktopNavLinks.length === 0) return;
    var next = {};
    desktopNavLinks.forEach(function (a) {
      var key = a.getAttribute('data-nav');
      if (key) next[key] = a.offsetLeft + a.offsetWidth / 2;
    });
    dotCenters = next;
    if (typeof dotCenters[activeNavId] === 'number' && dotCenters[activeNavId] > 0) {
      navDot.style.setProperty('--dot-x', dotCenters[activeNavId].toFixed(1) + 'px');
      navDot.classList.add('ready');
    }
  }

  function setActiveNav(id) {
    activeNavId = id;
    allNavLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === id);
    });
    if (navDot && typeof dotCenters[id] === 'number' && dotCenters[id] > 0) {
      navDot.style.setProperty('--dot-x', dotCenters[id].toFixed(1) + 'px');
    }
  }

  measureNavDot();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measureNavDot);
  }
  window.addEventListener('resize', measureNavDot, { passive: true });

  var sectionIds = ['home', 'works', 'divisions', 'team', 'contact'];
  if ('IntersectionObserver' in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      });
    }, { rootMargin: '-36% 0px -54% 0px', threshold: 0 });
    sectionIds.forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) navObs.observe(sec);
    });
  }

  /* 5. Staggered Scroll Reveals + Surgical Layer Cleanup */
  ['#worksGrid', '#divStack', '#teamGrid'].forEach(function (sel) {
    var parent = document.querySelector(sel);
    if (!parent) return;
    Array.prototype.slice.call(parent.querySelectorAll('.reveal-on-scroll')).forEach(function (el, idx) {
      el.style.setProperty('--stagger', String(idx));
    });
  });

  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal-on-scroll'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add('in-view');
          el.addEventListener('transitionend', function onEnd(ev) {
            if (ev.target === el && ev.propertyName === 'transform') {
              el.classList.add('settled');
              el.removeEventListener('transitionend', onEnd);
            }
          });
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -28px 0px' });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view', 'settled'); });
  }

  /* 6. Interactive Crimson Sweep + Live HUD Coordinates + Card Spotlight (rAF-Gated) */
  var apertureBg = document.getElementById('apertureBg');
  var hudCoords = document.getElementById('hudCoords');
  if (finePointer && !reduceMotion) {
    var spotRaf = 0;
    var lastEv = null;
    document.addEventListener('pointermove', function (e) {
      lastEv = e;
      if (!spotRaf) {
        spotRaf = requestAnimationFrame(function () {
          spotRaf = 0;
          if (!lastEv) return;
          var ev = lastEv;
          if (ev.clientY < window.innerHeight) {
            if (apertureBg) {
              var nx = (ev.clientX / window.innerWidth - 0.5) * 64;
              var ny = (ev.clientY / window.innerHeight - 0.5) * 42;
              apertureBg.style.setProperty('--px', nx.toFixed(1) + 'px');
              apertureBg.style.setProperty('--py', ny.toFixed(1) + 'px');
            }
            if (hudCoords) {
              var rx = ((ev.clientX / Math.max(1, window.innerWidth)) * 100).toFixed(2);
              var ry = ((ev.clientY / Math.max(1, window.innerHeight)) * 100).toFixed(2);
              hudCoords.textContent = 'PTR // ' + rx + ' : ' + ry;
            }
          }
          var card = ev.target && ev.target.closest ? ev.target.closest('.work-card, .team-card, .contact-card') : null;
          if (card) {
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (ev.clientX - r.left).toFixed(1) + 'px');
            card.style.setProperty('--my', (ev.clientY - r.top).toFixed(1) + 'px');
          }
        });
      }
    }, { passive: true });
  }

  /* 7. Filterable Selected Works */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var workCards = Array.prototype.slice.call(document.querySelectorAll('#worksGrid .work-card'));
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      workCards.forEach(function (card) {
        var match = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.classList.toggle('is-hidden', !match);
        if (match) card.classList.add('in-view', 'settled');
      });
    });
  });

  /* 8. Interactive Contact Signal Form */
  var signalForm = document.getElementById('signalForm');
  var formStatus = document.getElementById('formStatus');
  if (signalForm && formStatus) {
    signalForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('sigName').value || '').trim();
      var topic = (document.getElementById('sigTopic').value || '').trim();
      var msg = (document.getElementById('sigMessage').value || '').trim();
      if (!name || !msg) {
        formStatus.style.color = '#ff4d6a';
        formStatus.textContent = 'ERR // Enter your name and transmission message.';
        return;
      }
      var summary = '[OBSCURA STUDIOS // ' + topic + '] From ' + name + ': ' + msg;
      formStatus.style.color = '#34d399';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(function () {
          formStatus.textContent = 'OK // Signal copied to clipboard — ready to send.';
        }).catch(function () {
          formStatus.textContent = 'OK // Signal prepared for ' + name + '.';
        });
      } else {
        formStatus.textContent = 'OK // Signal prepared for ' + name + '.';
      }
      signalForm.reset();
    });
  }
})();
