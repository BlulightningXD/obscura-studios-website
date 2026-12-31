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
      role: 'Founder · Systems & AI',
      bio: 'Builds multiuser collaboration engines, local-first AI architectures, and cross-platform developer tools.',
      handle: '@BlulightningXD',
      url: 'https://github.com/BlulightningXD'
    },
    {
      initials: 'S',
      name: 'SniperScript',
      role: 'Co-Founder · Tooling Lead',
      bio: 'Leads VS Code extension engineering, Cyberproof sync protocols, and seamless release tooling.',
      handle: '@SniperScript',
      url: 'https://github.com/SniperScript/workspace-gc-vscode'
    },
    {
      initials: 'G',
      name: 'Game Systems Lead',
      role: 'Game Dev · L.O.S.T.',
      bio: 'Designs moody lighting, tactile game feel, and original atmospheric mechanics for Obscura worlds.',
      handle: 'Editable Roster Slot',
      url: '#contact'
    },
    {
      initials: 'D',
      name: 'Visuals & Motion',
      role: 'Design Systems · Shaders',
      bio: 'Crafts dark-glass product interfaces, real-time shaders, and 120fps interactive experiences.',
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

  var sectionIds = ['home', 'lab', 'works', 'team', 'contact'];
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

  ['#worksGrid', '#teamGrid'].forEach(function (sel) {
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

  /* 7. Interactive 3-Tab Studio Lab (Game Dev 3D Viewport / Productivity IDE / AI Labs Spiral) */
  var labCanvas = document.getElementById('labCanvas');
  var labCodePane = document.getElementById('labCodePane');
  var labStatus = document.getElementById('labStatus');
  var inspKicker = document.getElementById('inspKicker');
  var inspTitle = document.getElementById('inspTitle');
  var inspDesc = document.getElementById('inspDesc');
  var labControls = document.getElementById('labControls');
  var inspLog = document.getElementById('inspLog');
  var labSection = document.getElementById('lab');

  var labState = {
    mode: 'gamedev',
    wireframe: true,
    palette: 'violet', // violet | cyan | amber
    fog: true,
    aiPatched: false,
    pulsePhase: 0,
    visible: false
  };

  var labCtx = labCanvas && labCanvas.getContext ? labCanvas.getContext('2d') : null;
  var lw = 600, lh = 380, labRaf = 0;

  function resizeLab() {
    if (!labCanvas || !labCtx) return;
    var r = labCanvas.getBoundingClientRect();
    if (r.width < 10) return;
    var ratio = Math.min(2, window.devicePixelRatio || 1);
    lw = Math.floor(r.width);
    lh = Math.max(340, Math.floor(r.height));
    labCanvas.width = Math.floor(lw * ratio);
    labCanvas.height = Math.floor(lh * ratio);
    labCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function renderLabFrame(now) {
    if (!labCtx || labState.mode === 'productivity') return;
    var t = (now || 0) * 0.001;
    labCtx.clearRect(0, 0, lw, lh);

    var pal = labState.palette === 'cyan'
      ? { a: '56, 189, 248', b: '52, 211, 153' }
      : labState.palette === 'amber'
        ? { a: '251, 191, 36', b: '251, 113, 133' }
        : { a: '167, 139, 250', b: '56, 189, 248' };

    /* Subtle atmospheric glow */
    var grad = labCtx.createRadialGradient(lw * 0.5, lh * 0.5, 10, lw * 0.5, lh * 0.5, Math.min(lw, lh) * 0.55);
    grad.addColorStop(0, 'rgba(' + pal.a + ',' + (labState.fog ? '0.22' : '0.09') + ')');
    grad.addColorStop(1, 'rgba(6, 6, 11, 0)');
    labCtx.fillStyle = grad;
    labCtx.fillRect(0, 0, lw, lh);

    if (labState.mode === 'gamedev') {
      /* 3D Rotating Octahedron Monolith + Orbital Ring */
      var angY = reduceMotion ? 0.6 : t * 0.65;
      var angX = 0.35 + (reduceMotion ? 0 : Math.sin(t * 0.5) * 0.14);
      var verts = [
        [0, -1.35, 0], [0, 1.35, 0],
        [0.95, 0, 0], [-0.95, 0, 0],
        [0, 0, 0.95], [0, 0, -0.95]
      ];
      var edges = [
        [0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],
        [2,4],[4,3],[3,5],[5,2]
      ];
      var proj = verts.map(function (v) {
        var x1 = v[0] * Math.cos(angY) - v[2] * Math.sin(angY);
        var z1 = v[0] * Math.sin(angY) + v[2] * Math.cos(angY);
        var y2 = v[1] * Math.cos(angX) - z1 * Math.sin(angX);
        var z2 = v[1] * Math.sin(angX) + z1 * Math.cos(angX);
        var s = 260 / (4.2 - z2);
        return [lw * 0.5 + x1 * s, lh * 0.5 + y2 * s];
      });

      if (!labState.wireframe) {
        labCtx.fillStyle = 'rgba(' + pal.a + ', 0.22)';
        [[0,2,4],[0,4,3],[1,2,4],[1,4,3]].forEach(function (tri) {
          labCtx.beginPath();
          labCtx.moveTo(proj[tri[0]][0], proj[tri[0]][1]);
          labCtx.lineTo(proj[tri[1]][0], proj[tri[1]][1]);
          labCtx.lineTo(proj[tri[2]][0], proj[tri[2]][1]);
          labCtx.closePath();
          labCtx.fill();
        });
      }
      labCtx.strokeStyle = 'rgba(' + pal.a + ', 0.92)';
      labCtx.lineWidth = labState.wireframe ? 1.6 : 1.1;
      edges.forEach(function (e) {
        labCtx.beginPath();
        labCtx.moveTo(proj[e[0]][0], proj[e[0]][1]);
        labCtx.lineTo(proj[e[1]][0], proj[e[1]][1]);
        labCtx.stroke();
      });
      /* Ground horizon ring */
      labCtx.strokeStyle = 'rgba(' + pal.b + ', 0.35)';
      labCtx.beginPath();
      labCtx.ellipse(lw * 0.5, lh * 0.5 + 88, 130, 26, 0, 0, Math.PI * 2);
      labCtx.stroke();
    } else if (labState.mode === 'ailabs') {
      /* Spiral Neural Network Topology Visualization */
      var nodes = 34;
      var cx = lw * 0.5, cy = lh * 0.5;
      var pts = [];
      for (var n = 0; n < nodes; n += 1) {
        var frac = n / nodes;
        var a = frac * Math.PI * 5.2 + (reduceMotion ? 0 : t * 0.35);
        var rad = 22 + frac * Math.min(lw, lh) * 0.36;
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, frac]);
      }
      labCtx.strokeStyle = 'rgba(' + pal.b + ', 0.25)';
      labCtx.lineWidth = 1.2;
      labCtx.beginPath();
      pts.forEach(function (p, idx) {
        if (idx === 0) labCtx.moveTo(p[0], p[1]);
        else labCtx.lineTo(p[0], p[1]);
      });
      labCtx.stroke();

      pts.forEach(function (p, idx) {
        var pulse = Math.max(0, 1 - Math.abs(idx / nodes - labState.pulsePhase) * 6);
        labCtx.fillStyle = pulse > 0.2 ? '#ffffff' : 'rgba(' + pal.a + ', 0.85)';
        labCtx.beginPath();
        labCtx.arc(p[0], p[1], 3.2 + pulse * 4.5, 0, Math.PI * 2);
        labCtx.fill();
      });
      if (!reduceMotion && labState.pulsePhase > 0) {
        labState.pulsePhase += 0.025;
        if (labState.pulsePhase > 1.2) labState.pulsePhase = 0;
      }
    }
  }

  function loopLab(now) {
    if (!labState.visible || reduceMotion || labState.mode === 'productivity') {
      labRaf = 0;
      return;
    }
    renderLabFrame(now);
    labRaf = requestAnimationFrame(loopLab);
  }

  function renderLabUI() {
    if (!labCanvas || !labCodePane || !labControls || !inspLog) return;
    if (labState.mode === 'gamedev') {
      labCanvas.hidden = false;
      labCodePane.hidden = true;
      labStatus.textContent = 'VIEWPORT · 60 FPS';
      inspKicker.textContent = 'GAME ENGINE INSPECTOR';
      inspTitle.textContent = 'L.O.S.T. — 3D Shader Viewport';
      inspDesc.textContent = 'Toggle wireframe mesh rendering, switch real-time atmospheric lighting palettes, or toggle fog glow directly inside the viewport.';
      labControls.innerHTML = ''
        + '<button type="button" class="ctrl-btn' + (labState.wireframe ? ' active' : '') + '" data-act="wire">Wireframe: ' + (labState.wireframe ? 'ON' : 'SOLID') + '</button>'
        + '<button type="button" class="ctrl-btn' + (labState.palette === 'violet' ? ' active' : '') + '" data-act="pal-violet">Violet</button>'
        + '<button type="button" class="ctrl-btn' + (labState.palette === 'cyan' ? ' active' : '') + '" data-act="pal-cyan">Ice Cyan</button>'
        + '<button type="button" class="ctrl-btn' + (labState.palette === 'amber' ? ' active' : '') + '" data-act="pal-amber">Ember</button>'
        + '<button type="button" class="ctrl-btn' + (labState.fog ? ' active' : '') + '" data-act="fog">Fog: ' + (labState.fog ? 'ON' : 'OFF') + '</button>';
      inspLog.innerHTML = '&gt; mesh: obscura_monolith.glb (320 tris)<br>&gt; mode: ' + (labState.wireframe ? 'Wireframe' : 'Lit Solid') + ' · palette: ' + labState.palette + ' · fog: ' + (labState.fog ? 'ON' : 'OFF');
      resizeLab();
      renderLabFrame(performance.now());
      if (labState.visible && !labRaf && !reduceMotion) labRaf = requestAnimationFrame(loopLab);
    } else if (labState.mode === 'productivity') {
      labCanvas.hidden = true;
      labCodePane.hidden = false;
      labStatus.textContent = 'WORKSPACE · 3/3 SYNCED';
      inspKicker.textContent = 'MULTIUSER PRODUCTIVITY';
      inspTitle.textContent = 'Workspace — Shared Local AI';
      inspDesc.textContent = 'Trigger a simulated Host-shared Local AI patch and watch Smart 3-Way Merge + 1-Click Checkpoints sync cleanly across teammates.';
      labControls.innerHTML = ''
        + '<button type="button" class="ctrl-btn' + (labState.aiPatched ? ' active' : '') + '" data-act="aifix">' + (labState.aiPatched ? '✓ Patched (22/22 PASS)' : 'Run Local AI Auto-Fix') + '</button>'
        + '<a class="ctrl-btn" href="https://workspacecoding.vercel.app/" target="_blank" rel="noopener noreferrer">Open Live Site ↗</a>';
      inspLog.innerHTML = labState.aiPatched
        ? '&gt; Local AI (Host Shared · $0 cost): BOM fix applied<br>&gt; Checkpoint #01 saved · PASS 22/22 cyberproof tests'
        : '&gt; Room #workspace-core active (3/3 peers online)<br>&gt; Click "Run Local AI Auto-Fix" to preview live sync';
    } else {
      labCanvas.hidden = false;
      labCodePane.hidden = true;
      labStatus.textContent = 'SPIRAL NET · 34 NODES';
      inspKicker.textContent = 'OBSCURA AI LABS';
      inspTitle.textContent = 'Spiral Neural Network Engine';
      inspDesc.textContent = 'Fire a forward-pass activation wave across a custom non-standard spiral topology and watch node weights illuminate in real time.';
      labControls.innerHTML = ''
        + '<button type="button" class="ctrl-btn active" data-act="pulse">Fire Forward Pass Pulse</button>'
        + '<a class="ctrl-btn" href="https://github.com/BlulightningXD/SpiralNeuralNetworkEngine" target="_blank" rel="noopener noreferrer">GitHub Source ↗</a>';
      inspLog.innerHTML = '&gt; topology: logarithmic_spiral (34 nodes)<br>&gt; status: ' + (labState.pulsePhase > 0 ? 'Forward activation propagating...' : 'Idle — click Fire Forward Pass Pulse');
      resizeLab();
      renderLabFrame(performance.now());
      if (labState.visible && !labRaf && !reduceMotion) labRaf = requestAnimationFrame(loopLab);
    }
  }

  Array.prototype.slice.call(document.querySelectorAll('[data-lab]')).forEach(function (tab) {
    tab.addEventListener('click', function () {
      labState.mode = tab.getAttribute('data-lab') || 'gamedev';
      Array.prototype.slice.call(document.querySelectorAll('[data-lab]')).forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderLabUI();
    });
  });

  if (labControls) {
    labControls.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      if (act === 'wire') labState.wireframe = !labState.wireframe;
      else if (act === 'pal-violet') labState.palette = 'violet';
      else if (act === 'pal-cyan') labState.palette = 'cyan';
      else if (act === 'pal-amber') labState.palette = 'amber';
      else if (act === 'fog') labState.fog = !labState.fog;
      else if (act === 'aifix') labState.aiPatched = !labState.aiPatched;
      else if (act === 'pulse') labState.pulsePhase = 0.02;
      renderLabUI();
    });
  }

  if (labSection && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        labState.visible = entry.isIntersecting;
        if (labState.visible && labState.mode !== 'productivity' && !labRaf && !reduceMotion) {
          resizeLab();
          labRaf = requestAnimationFrame(loopLab);
        }
      });
    }, { threshold: 0.05 }).observe(labSection);
  }
  window.addEventListener('resize', resizeLab, { passive: true });
  renderLabUI();

  /* 8. Fine-Pointer Parallax & Card Spotlight Sheen (rAF-Gated, Zero Idle Loop) */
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
          var card = ev.target && ev.target.closest ? ev.target.closest('.bento-card, .team-card, .contact-card') : null;
          if (card) {
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (ev.clientX - r.left).toFixed(1) + 'px');
            card.style.setProperty('--my', (ev.clientY - r.top).toFixed(1) + 'px');
          }
        });
      }
    }, { passive: true });
  }

  /* 9. Project Filter Tabs */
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
