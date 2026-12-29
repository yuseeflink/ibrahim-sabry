/* Ibrahim Sabry — interactions
   reveals, scroll progress, parallax, active nav. No dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* year */
  var y = $('#year'); if (y) y.textContent = String(new Date().getFullYear());

  /* split .reveal-words into animated words */
  $$('.reveal-words').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.style.setProperty('--i', String(i));
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* reveal on scroll */
  var targets = $$('.reveal, .reveal-words');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-in'); });
  }

  /* stagger siblings */
  $$('.pillars, .path__lines').forEach(function (list) {
    $$('.reveal', list).forEach(function (el, i) { el.style.setProperty('--d', String(i)); });
  });

  /* topbar + progress + parallax in one rAF loop */
  var bar = $('#progressBar');
  var barEl = $('.progress');
  var topbar = $('#topbar');
  var pars = $$('[data-par]');
  var navLinks = $$('.nav a');
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var ticking = false;

  function onScroll() {
    var doc = document.documentElement;
    var top = window.pageYOffset || doc.scrollTop;
    var max = (doc.scrollHeight - window.innerHeight) || 1;
    if (bar) bar.style.width = Math.min(100, (top / max) * 100).toFixed(2) + '%';
    if (topbar) topbar.classList.toggle('is-stuck', top > 40);
    if (barEl) barEl.style.opacity = top > 8 ? '1' : '0';

    if (!reduce.matches) {
      var vh = window.innerHeight;
      for (var i = 0; i < pars.length; i++) {
        var el = pars[i];
        var host = el.parentElement || el;
        var r = host.getBoundingClientRect();
        if (r.bottom < -240 || r.top > vh + 240) continue;
        var speed = parseFloat(el.getAttribute('data-par')) || 0;
        var center = r.top + r.height / 2 - vh / 2;
        el.style.transform = 'translate3d(0,' + (-center * speed).toFixed(2) + 'px,0)';
      }
    }

    var heroMedia = document.querySelector('.hero__media');
    var heroPhoto = document.querySelector('.hero__photo');
    if (heroMedia && heroPhoto && !reduce.matches) {
      var hr = heroMedia.getBoundingClientRect();
      var prog = Math.min(1, Math.max(0, -hr.top / (hr.height || 1)));
      var amt = window.innerWidth < 900 ? 0.07 : 0.06;
      heroPhoto.style.transform = 'scale(' + (1 + prog * amt).toFixed(4) + ')';
    }

    var marker = window.innerHeight * 0.45;
    for (var j = 0; j < sections.length; j++) {
      var sec = sections[j];
      if (!sec) continue;
      var sr = sec.getBoundingClientRect();
      navLinks[j].classList.toggle('is-active', sr.top <= marker && sr.bottom > marker);
    }
    ticking = false;
  }

  function request() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  window.addEventListener('load', request);
  onScroll();
})();

/* ================= scroll hint (first screen) ================= */
(function () {
  var hint = document.getElementById('scrollHint');
  if (!hint) return;
  var toggle = function () {
    hint.classList.toggle('is-hidden', (window.pageYOffset || 0) > 110);
  };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
  hint.addEventListener('click', function (e) {
    e.preventDefault();
    var t = document.getElementById('journey');
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();

/* ================= birthday surprise ================= */
(function () {
  var sec = document.getElementById('birthday');
  if (!sec) return;
  var intro = document.getElementById('bdayIntro');
  var stage = document.getElementById('bdayStage');
  var openBtn = document.getElementById('bdayOpen');
  var blowBtn = document.getElementById('bdayBlow');
  var wish = document.getElementById('bdayWish');
  var cake = document.getElementById('cake');
  var canvas = document.getElementById('bdayFx');
  var floatHint = document.getElementById('bdayHint');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var opened = false;
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, parts = [], raf = null, flash = 0, rainTimer = null;

  var COLORS = ['#f2a9b8', '#e8798b', '#c94b5c', '#fff7ef', '#e9d3a0', '#c8a24a', '#f7ccd6'];

  function size() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(x, y, n, power) {
    var cap = window.innerWidth < 700 ? 150 : 240;
    for (var i = 0; i < n && parts.length < cap; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = (0.3 + Math.random()) * power;
      parts.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.6,
        r: 2.4 + Math.random() * 5, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
        c: COLORS[(Math.random() * COLORS.length) | 0], t: Math.random() < 0.6 ? 'p' : 'c',
        life: 1, fade: 0.007 + Math.random() * 0.01
      });
    }
  }

  function rain(n) {
    for (var i = 0; i < n; i++) {
      parts.push({
        x: Math.random() * W, y: -20 - Math.random() * 90,
        vx: (Math.random() - 0.5) * 1.1, vy: 0.9 + Math.random() * 1.9,
        r: 3 + Math.random() * 4, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.18,
        c: COLORS[(Math.random() * COLORS.length) | 0], t: 'p', life: 1, fade: 0.0045
      });
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    if (flash > 0) {
      ctx.fillStyle = 'rgba(255,238,200,' + (flash * 0.5).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
      flash -= 0.075;
    }
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vy += 0.085; p.vx *= 0.995; p.vy *= 0.995;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.fade;
      if (p.life <= 0 || p.y > H + 80) { parts.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.fillStyle = p.c;
      if (p.t === 'p') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.3, p.r * 0.68, 0, 0, 6.2832);
        ctx.fill();
      } else {
        ctx.fillRect(-p.r * 0.62, -p.r * 0.34, p.r * 1.24, p.r * 0.68);
      }
      ctx.restore();
    }
    if (parts.length || flash > 0) raf = window.requestAnimationFrame(loop);
    else { raf = null; ctx.clearRect(0, 0, W, H); }
  }

  function kick() { if (!raf) raf = window.requestAnimationFrame(loop); }

  function celebrate(x, y) {
    if (reduce.matches) return;
    size();
    flash = 1;
    spawn(x, y, window.innerWidth < 700 ? 70 : 110, 9);
    kick();
    var t0 = Date.now();
    clearInterval(rainTimer);
    rainTimer = setInterval(function () {
      rain(window.innerWidth < 700 ? 2 : 3);
      kick();
      if (Date.now() - t0 > 2600) clearInterval(rainTimer);
    }, 60);
  }

  openBtn.addEventListener('click', function (e) {
    if (opened) return;
    opened = true;
    var cx = e.clientX, cy = e.clientY;
    sec.classList.add('is-open');
    intro.classList.add('is-out');
    if (floatHint) floatHint.classList.add('is-hidden');
    window.setTimeout(function () {
      intro.hidden = true;
      stage.hidden = false;
      size();
      var r = canvas.getBoundingClientRect();
      celebrate(cx - r.left, cy - r.top);
      window.requestAnimationFrame(function () { stage.classList.add('is-in'); });
      stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 320);
  });

  blowBtn.addEventListener('click', function () {
    if (cake.classList.contains('is-out')) return;
    cake.classList.add('is-out');
    blowBtn.classList.add('is-out');
    if (!reduce.matches) {
      size();
      var r = cake.getBoundingClientRect();
      var cr = canvas.getBoundingClientRect();
      spawn(r.left - cr.left + r.width / 2, r.top - cr.top + r.height * 0.1, 16, 3);
      kick();
    }
    window.setTimeout(function () {
      blowBtn.hidden = true;
      wish.hidden = false;
      window.requestAnimationFrame(function () { wish.classList.add('is-in'); });
    }, 950);
  });

  /* floating "اضغط هنا" hint while scrolling toward the surprise */
  if (floatHint) {
    var top = 0;
    var measure = function () {
      var r = sec.getBoundingClientRect();
      top = r.top + (window.pageYOffset || 0);
    };
    var check = function () {
      var vh = window.innerHeight, y = window.pageYOffset || 0;
      var show = !opened && y > top - vh * 1.5 && y < top - vh * 0.35;
      floatHint.classList.toggle('is-hidden', !show);
    };
    floatHint.hidden = false;
    floatHint.classList.add('is-hidden');
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', function () { measure(); check(); });
    window.addEventListener('load', function () { measure(); check(); });
    measure(); check();
    floatHint.addEventListener('click', function (e) {
      e.preventDefault();
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  window.addEventListener('resize', function () { if (opened) size(); });
})();
