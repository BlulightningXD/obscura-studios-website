(function () {
  'use strict';

  /* =========================================================================
     EASY-TO-EDIT STUDIO TEAM ROSTER
     Update names, handles, roles, bios, or links below — the grid updates automatically.
     ========================================================================= */
  var STUDIO_TEAM = [
    {
      initials: 'B',
      name: 'BlulightningXD',
      role: 'Game Dev',
      bio: 'Builds atmospheric game mechanics, interactive worlds, and real-time engine experiences for Obscura Studios.',
      handle: '@BlulightningXD',
      url: 'https://github.com/BlulightningXD'
    },
    {
      initials: 'S',
      name: 'SniperScript',
      role: 'Systems & AI',
      bio: 'Architects multiuser sync systems, Shared Local AI pipelines, and VS Code developer tooling.',
      handle: '@SniperScript',
      url: 'https://github.com/SniperScript/workspace-gc-vscode'
    },
    {
      initials: 'D',
      name: 'DareConduit',
      role: 'Tester & Indie Game Environment Engineer',
      bio: 'Leads playtesting, QA verification, and atmospheric indie game environment engineering.',
      handle: '@DareConduit',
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
      return '<article class="team-card reveal-on-scroll" style="--stagger:' + idx + '">'
        + '<div>'
        + '<div class="av-badge" aria-hidden="true">' + m.initials + '</div>'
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

  /* 2. Living 3D Game-Engine Wireframe Terrain + Particles Hero Canvas (Auto-Pauses Off-Screen) */
  var terrainCanvas = document.getElementById('terrainCanvas');
  var heroSection = document.getElementById('home');
  var pointerNX = 0;
  var pointerNY = 0;

  if (terrainCanvas && terrainCanvas.getContext) {
    var ctx = terrainCanvas.getContext('2d');
    var tw = 0, th = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
    var heroVisible = true;
    var terrainRaf = 0;
    var particles = [];
    for (var pi = 0; pi < 48; pi += 1) {
      particles.push({
        x: Math.random(),
        y: Math.random() * 0.72,
        r: 0.9 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.00022,
        vy: -0.00018 - Math.random() * 0.00028,
        hue: pi % 2 === 0 ? '56, 189, 248' : '167, 139, 250',
        a: 0.25 + Math.random() * 0.5
      });
    }

    function resizeTerrain() {
      var rect = terrainCanvas.getBoundingClientRect();
      tw = Math.max(300, Math.floor(rect.width));
      th = Math.max(300, Math.floor(rect.height));
      terrainCanvas.width = Math.floor(tw * dpr);
      terrainCanvas.height = Math.floor(th * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawTerrain(timeMs) {
      var t = (timeMs || 0) * 0.00045;
      ctx.clearRect(0, 0, tw, th);

      /* Floating ambient dust particles */
      for (var i = 0; i < particles.length; i += 1) {
        var pt = particles[i];
        if (!reduceMotion) {
          pt.x = (pt.x + pt.vx + 1) % 1;
          pt.y += pt.vy;
          if (pt.y < 0.02) { pt.y = 0.72; pt.x = Math.random(); }
        }
        var px = pt.x * tw + pointerNX * 16;
        var py = pt.y * th + pointerNY * 10;
        ctx.fillStyle = 'rgba(' + pt.hue + ',' + pt.a.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(px, py, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      /* 3D Perspective Wireframe Terrain Horizon */
      var horizonY = th * 0.56 + pointerNY * 14;
      var cols = 26;
      var rows = 16;
      var fov = Math.min(tw, th) * 0.85;
      var camX = pointerNX * 1.4;
      var pts = [];

      for (var r = 0; r < rows; r += 1) {
        var zBase = 1.6 + r * 0.92;
        var rowPts = [];
        for (var c = 0; c <= cols; c += 1) {
          var wx = (c - cols / 2) * 1.08 - camX;
          var wz = zBase - ((t * 1.8) % 0.92);
          var elev = Math.sin(wx * 0.55 + t * 1.6) * 0.45
            + Math.cos((wz + t * 1.8) * 0.55) * 0.42
            + Math.sin((wx + wz) * 0.35 - t) * 0.28;
          var scale = fov / Math.max(0.8, wz);
          var sx = tw * 0.5 + wx * scale;
          var sy = horizonY + (2.35 - elev) * scale * 0.46;
          rowPts.push([sx, sy, r / rows]);
        }
        pts.push(rowPts);
      }

      ctx.lineWidth = 1;
      /* Horizontal wave ridges */
      for (var r2 = 0; r2 < rows; r2 += 1) {
        var depthFade = Math.max(0, 1 - r2 / (rows - 1));
        var alpha = 0.05 + depthFade * 0.26;
        ctx.strokeStyle = r2 % 3 === 0
          ? 'rgba(56, 189, 248,' + alpha.toFixed(3) + ')'
          : 'rgba(167, 139, 250,' + (alpha * 0.85).toFixed(3) + ')';
        ctx.beginPath();
        for (var c2 = 0; c2 <= cols; c2 += 1) {
          var p0 = pts[r2][c2];
          if (c2 === 0) ctx.moveTo(p0[0], p0[1]);
          else ctx.lineTo(p0[0], p0[1]);
        }
        ctx.stroke();
      }
      /* Perspective longitudinal grid lines */
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.11)';
      for (var c3 = 0; c3 <= cols; c3 += 2) {
        ctx.beginPath();
        for (var r3 = 0; r3 < rows; r3 += 1) {
          var p1 = pts[r3][c3];
          if (r3 === 0) ctx.moveTo(p1[0], p1[1]);
          else ctx.lineTo(p1[0], p1[1]);
        }
        ctx.stroke();
      }
    }

    function loopTerrain(now) {
      if (!heroVisible || reduceMotion) {
        terrainRaf = 0;
        return;
      }
      drawTerrain(now);
      terrainRaf = requestAnimationFrame(loopTerrain);
    }

    resizeTerrain();
    drawTerrain(0);
    window.addEventListener('resize', function () {
      resizeTerrain();
      drawTerrain(performance.now());
    }, { passive: true });

    if (!reduceMotion) {
      if (heroSection && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            heroVisible = entry.isIntersecting;
            if (heroVisible && !terrainRaf) terrainRaf = requestAnimationFrame(loopTerrain);
          });
        }, { threshold: 0 }).observe(heroSection);
      }
      terrainRaf = requestAnimationFrame(loopTerrain);
    }
  }

  /* 3. Mobile Navigation Drawer + Focus Restoration */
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
      if (window.innerWidth > 720 && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
    }, { passive: true });
  }

  /* 4. Animated Hero Stats Counters */
  var statVals = Array.prototype.slice.call(document.querySelectorAll('.val'));
  function runCounter(el, idx) {
    var target = parseFloat(el.dataset.t || '0');
    var prefix = el.dataset.p || '';
    var suffix = el.dataset.s || '';
    var dur = 1200 + idx * 90;
    function fmt(v) { return prefix + Math.round(v) + suffix; }
    if (reduceMotion || target === 0) {
      el.textContent = fmt(target);
      return;
    }
    setTimeout(function () {
      var st = performance.now();
      (function tick(now) {
        var p = Math.min(1, (now - st) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      })(st);
    }, 420 + idx * 80);
  }
  statVals.forEach(runCounter);

  /* 5. Frame-Rate-Independent Butter Smooth Scroller */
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

  Array.prototype.slice.call(document.querySelectorAll('a[href^="#"]')).forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = anchor.getAttribute('href');
      if (!href || href.length < 2) return;
      var target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      var dest = href === '#home' ? 0 : Math.max(0, target.getBoundingClientRect().top + (window.scrollY || 0) - 86);
      if (smoothScrollTo) smoothScrollTo(dest);
      else window.scrollTo({ top: dest, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (window.history && window.history.replaceState) window.history.replaceState(null, '', href);
    });
  });

  /* 6. Header Sentinel, Gliding Nav Indicator & Scroll Reveals */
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
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureNavDot);
  window.addEventListener('resize', measureNavDot, { passive: true });

  var sectionIds = ['home', 'craft', 'works', 'roadmap', 'team', 'contact'];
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

  ['#craftGrid', '#worksGrid', '#teamGrid'].forEach(function (sel) {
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

  /* 7. Fine-Pointer Parallax & Card Spotlight Sheen (rAF-Gated, Zero Idle Loop) */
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
          pointerNX = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
          pointerNY = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
          var card = ev.target && ev.target.closest ? ev.target.closest('.craft-card, .bento-card, .team-card, .contact-card') : null;
          if (card) {
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (ev.clientX - r.left).toFixed(1) + 'px');
            card.style.setProperty('--my', (ev.clientY - r.top).toFixed(1) + 'px');
          }
        });
      }
    }, { passive: true });
  }

  /* 9. Live GitHub Release Sync + Curated Studio Devlog */
  var devlogFeed = document.getElementById('devlogFeed');
  var roadmapLiveTag = document.getElementById('roadmapLiveTag');
  var activeDlogFilter = 'all';

  var curatedEntries = [
    {
      cat: 'lost',
      badge: 'L.O.S.T. · ENV PASS',
      date: 'Active Milestone',
      title: 'Dark-Noir Environment & Lighting Iteration',
      summary: 'DareConduit & BlulightningXD are refining atmospheric level geometry, moody fog shaders, and playtest collision passes.',
      url: '#contact',
      linkText: 'Request Playtest Access →'
    },
    {
      cat: 'workspace',
      badge: 'WORKSPACE · v1.0.2',
      date: 'Latest Release',
      title: 'Shared Local AI Streaming & Smart Fallback',
      summary: 'Real-time NDJSON streaming for Host-shared Local AI with automatic HTTP 400 fallback so remote teammates prompt seamlessly.',
      url: 'https://github.com/SniperScript/workspace-gc-vscode/releases/latest',
      linkText: 'View Release on GitHub ↗'
    },
    {
      cat: 'workspace',
      badge: 'WORKSPACE · v1.0.0',
      date: 'Major Release',
      title: '3-Way Merge, AI Checkpoints & Co-Host Failover',
      summary: 'Launched LCS 3-Way File Merge, 1-Click Checkpoints & Rollback, Follow Mode, /recap, and Host-Offline Co-Host Continuity.',
      url: 'https://github.com/SniperScript/workspace-gc-vscode/releases',
      linkText: 'Full Changelog ↗'
    }
  ];

  var devlogItems = curatedEntries.slice();

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderDevlog() {
    if (!devlogFeed) return;
    var list = devlogItems.filter(function (it) {
      return activeDlogFilter === 'all' || it.cat === activeDlogFilter;
    });
    devlogFeed.innerHTML = list.map(function (it) {
      var ext = it.url && it.url.indexOf('http') === 0;
      var attrs = ext ? ' target="_blank" rel="noopener noreferrer"' : '';
      return '<article class="dlog-item">'
        + '<div class="dlog-meta">'
        + '<span class="dlog-badge' + (it.cat === 'lost' ? ' lost' : '') + '">' + esc(it.badge) + '</span>'
        + '<span>' + esc(it.date) + '</span>'
        + '</div>'
        + '<h4>' + esc(it.title) + '</h4>'
        + '<p>' + esc(it.summary) + '</p>'
        + (it.url ? '<a class="dlog-link" href="' + it.url + '"' + attrs + '>' + esc(it.linkText || 'Inspect →') + '</a>' : '')
        + '</article>';
    }).join('');
  }

  Array.prototype.slice.call(document.querySelectorAll('[data-dlog]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeDlogFilter = btn.getAttribute('data-dlog') || 'all';
      Array.prototype.slice.call(document.querySelectorAll('[data-dlog]')).forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderDevlog();
    });
  });

  renderDevlog();

  /* Auto-sync latest Workspace GitHub Releases (graceful offline fallback) */
  fetch('https://api.github.com/repos/SniperScript/workspace-gc-vscode/releases?per_page=2', {
    headers: { Accept: 'application/vnd.github+json' }
  })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (releases) {
      if (!Array.isArray(releases) || releases.length === 0) return;
      var latest = releases[0];
      if (roadmapLiveTag && latest.tag_name) roadmapLiveTag.textContent = latest.tag_name;
      var liveMapped = releases.map(function (rel) {
        var dt = rel.published_at ? new Date(rel.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'GitHub Release';
        var cleanTitle = ('Workspace ' + (rel.tag_name || '') + ' — Live Release').trim();
        return {
          cat: 'workspace',
          badge: 'WORKSPACE · ' + (rel.tag_name || 'LIVE'),
          date: dt,
          title: cleanTitle,
          summary: 'Published to GitHub Releases with packaged .vsix and automatic in-editor update delivery.',
          url: rel.html_url || 'https://github.com/SniperScript/workspace-gc-vscode/releases',
          linkText: 'View ' + (rel.tag_name || 'Release') + ' on GitHub ↗'
        };
      });
      devlogItems = [curatedEntries[0]].concat(liveMapped);
      renderDevlog();
    })
    .catch(function () {});

  /* 10. Project Filter Tabs */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var workCards = Array.prototype.slice.call(document.querySelectorAll('#worksGrid .bento-card'));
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

  /* 10. Interactive Contact Form */
  var signalForm = document.getElementById('signalForm');
  var formStatus = document.getElementById('formStatus');
  if (signalForm && formStatus) {
    signalForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('sigName').value || '').trim();
      var topic = (document.getElementById('sigTopic').value || '').trim();
      var msg = (document.getElementById('sigMessage').value || '').trim();
      if (!name || !msg) {
        formStatus.style.color = '#fb7185';
        formStatus.textContent = 'Please enter your name and a message first.';
        return;
      }
      var summary = '[Obscura Studios · ' + topic + '] From ' + name + ': ' + msg;
      formStatus.style.color = '#34d399';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(function () {
          formStatus.textContent = 'Message copied to clipboard — ready to share!';
        }).catch(function () {
          formStatus.textContent = 'Message prepared for ' + name + '.';
        });
      } else {
        formStatus.textContent = 'Message prepared for ' + name + '.';
      }
      signalForm.reset();
    });
  }
})();
