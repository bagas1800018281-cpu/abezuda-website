    (function () {
      var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function inView(el) {
        if (!el) return false;
        var r = el.getBoundingClientRect();
        return r.bottom > -40 && r.top < (window.innerHeight || 800) + 40;
      }
      /* Theme Toggle */
      var themeBtn = document.getElementById('themeToggle');
      var mobThemeBtn = document.getElementById('mobileThemeToggle');
      function syncThemeBtn() {
        var isLight = document.documentElement.getAttribute('data-theme') === 'light';
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', isLight ? '#F3F6F4' : '#05080A');
        if (themeBtn) themeBtn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      }
      function toggleTheme() {
        var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('ajk-theme', next); } catch (e) {}
        syncThemeBtn();
        drawHeroBg();
        drawEngineChart();
      }
      syncThemeBtn();
      if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
      if (mobThemeBtn) mobThemeBtn.addEventListener('click', toggleTheme);

      /* Mobile Drawer */
      var menuBtn = document.getElementById('mobileMenuBtn');
      var drawer = document.getElementById('mobileDrawer');
      if (menuBtn && drawer) {
        menuBtn.addEventListener('click', function () {
          var open = drawer.classList.toggle('open');
          menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        drawer.querySelectorAll('a').forEach(function (a) {
          a.addEventListener('click', function () { drawer.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
        });
      }

      /* =====================================================================
         1. DecryptedText Reveal on Hero Headline (Equomatic Signature)
         ===================================================================== */
      (function runDecrypt() {
        var el = document.getElementById('heroDecrypt');
        if (!el) return;
        var target = el.getAttribute('data-text') || el.textContent || '';
        var chars = '0123456789';
        if (REDUCED) return;
        var revealed = 0;
        var step = 0;
        var timer = setInterval(function () {
          step++;
          if (revealed < target.length) revealed++;
          var html = '';
          for (var i = 0; i < target.length; i++) {
            var ch = target[i];
            if (ch === ' ') { html += ' '; continue; }
            if (i < revealed) {
              html += ch;
            } else {
              var rnd = chars[Math.floor(Math.random() * chars.length)];
              html += '<span class="dec-enc">' + rnd + '</span>';
            }
          }
          el.innerHTML = html;
          if (revealed >= target.length) {
            clearInterval(timer);
            el.textContent = target;
          }
        }, 24);
      })();

      /* =====================================================================
         2. 3D Cursor Tilt + Radial Glare & Scroll Reveal
         ===================================================================== */
      var finePtr = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (finePtr) {
        document.querySelectorAll('.tilt').forEach(function (el) {
          var max = Number(el.getAttribute('data-tilt-max') || 4);
          var raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, th = 0, ch = 0, px = 0.5, py = 0.5;
          function tick() {
            cx += (tx - cx) * 0.12;
            cy += (ty - cy) * 0.12;
            ch += (th - ch) * 0.12;
            el.style.transform = 'perspective(1100px) rotateX(' + cy.toFixed(3) + 'deg) rotateY(' + cx.toFixed(3) + 'deg) translateY(' + (-4 * ch).toFixed(2) + 'px)';
            el.style.setProperty('--px', px.toFixed(3));
            el.style.setProperty('--py', py.toFixed(3));
            el.style.setProperty('--hover', ch.toFixed(3));
            var settled = Math.abs(tx - cx) < 0.01 && Math.abs(ty - cy) < 0.01 && Math.abs(th - ch) < 0.005;
            raf = settled ? 0 : requestAnimationFrame(tick);
          }
          el.addEventListener('pointermove', function (e) {
            var r = el.getBoundingClientRect();
            px = (e.clientX - r.left) / r.width;
            py = (e.clientY - r.top) / r.height;
            tx = (px - 0.5) * 2 * max;
            ty = -(py - 0.5) * 2 * max;
            th = 1;
            if (!raf) raf = requestAnimationFrame(tick);
          });
          el.addEventListener('pointerleave', function () {
            tx = 0; ty = 0; th = 0; px = 0.5; py = 0.5;
            if (!raf) raf = requestAnimationFrame(tick);
          });
        });
      }

      var revEls = document.querySelectorAll('[data-reveal]');
      if ('IntersectionObserver' in window) {
        var revIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              en.target.classList.add('in');
              revIo.unobserve(en.target);
            }
          });
        }, { rootMargin: '0px 0px -8% 0px' });
        revEls.forEach(function (el) { revIo.observe(el); });
      } else {
        revEls.forEach(function (el) { el.classList.add('in'); });
      }

      /* =====================================================================
         3. Equomatic 60fps RealtimeChartHero (EMA + Glow + Sub-Tick Breathing + Price Tag)
         ===================================================================== */
      var heroCv = document.getElementById('heroChartCanvas');
      var heroBars = [];
      var heroServerPrice = 2642.50;
      var heroCurrPrice = 2642.50;
      (function seedHero() {
        var base = 2628.0;
        for (var i = 0; i < 48; i++) {
          var o = base;
          var chg = (Math.sin(i * 0.38) * 1.1 + (Math.random() - 0.47) * 1.8);
          var c = o + chg;
          base = c;
          heroBars.push({
            o: o, c: c,
            h: Math.max(o, c) + Math.random() * 1.6,
            l: Math.min(o, c) - Math.random() * 1.6
          });
        }
        heroServerPrice = heroBars[heroBars.length - 1].c;
        heroCurrPrice = heroServerPrice;
      })();

      function getPal() {
        var isLight = document.documentElement.getAttribute('data-theme') === 'light';
        return isLight
          ? { bull: '#059669', bear: '#DC2626', gold: '#A86A12', grid: 'rgba(15,23,42,0.07)', axis: 'rgba(15,23,42,0.12)', label: '#475569', ink: '#0F172A', light: true }
          : { bull: '#00F59B', bear: '#EF4444', gold: '#F5B524', grid: 'rgba(255,255,255,0.06)', axis: 'rgba(255,255,255,0.10)', label: 'rgba(148,163,184,0.78)', ink: '#E2E8F0', light: false };
      }

      var heroTickCount = 0;
      setInterval(function () {
        if (!heroBars.length) return;
        heroTickCount++;
        var last = heroBars[heroBars.length - 1];
        var noise = (Math.random() - 0.495) * 0.22;
        var drift = Math.sin(heroTickCount * 0.28) * 0.14;
        var restoring = -(heroCurrPrice - heroServerPrice) * 0.14;
        heroCurrPrice = Number((heroCurrPrice + drift + noise + restoring).toFixed(2));
        last.c = heroCurrPrice;
        if (heroCurrPrice > last.h) last.h = heroCurrPrice;
        if (heroCurrPrice < last.l) last.l = heroCurrPrice;
        if (heroTickCount % 22 === 0) {
          var nextO = last.c;
          var nextC = nextO + (Math.random() - 0.47) * 1.4;
          heroServerPrice = nextC;
          heroCurrPrice = nextC;
          heroBars.shift();
          heroBars.push({ o: nextO, c: nextC, h: Math.max(nextO, nextC) + 0.8, l: Math.min(nextO, nextC) - 0.8 });
        }
      }, 180);

      function drawHeroBg() {
        if (!heroCv) return;
        var ctx = heroCv.getContext('2d');
        if (!ctx) return;
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        var w = heroCv.clientWidth;
        var h = heroCv.clientHeight;
        if (!w || !h) return;
        if (heroCv.width !== Math.round(w * dpr) || heroCv.height !== Math.round(h * dpr)) {
          heroCv.width = Math.round(w * dpr);
          heroCv.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        var pal = getPal();
        var count = heroBars.length;
        if (!count) return;

        var minP = Infinity, maxP = -Infinity;
        for (var i = 0; i < count; i++) {
          if (heroBars[i].l < minP) minP = heroBars[i].l;
          if (heroBars[i].h > maxP) maxP = heroBars[i].h;
        }
        var rawRange = Math.max(maxP - minP, 2);
        var adjMin = minP - rawRange * 0.12;
        var adjMax = maxP + rawRange * 0.12;
        var pRange = adjMax - adjMin;
        var topPad = h * 0.14;
        var botPad = h * 0.16;
        var usableH = h - topPad - botPad;
        var getY = function (p) { return (h - botPad) - ((p - adjMin) / pRange) * usableH; };
        var isMob = w < 768;
        var rightM = isMob ? 32 : 96;
        var leftM = isMob ? 12 : 32;
        var chartW = Math.max(w - rightM - leftM, 120);
        var spacing = chartW / (count + 1);

        // 1. Price Axis & Horizontal Grid
        if (!isMob) {
          ctx.strokeStyle = pal.axis;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(w - rightM, topPad - 16);
          ctx.lineTo(w - rightM, h - botPad + 10);
          ctx.stroke();
        }
        ctx.strokeStyle = pal.grid;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        for (var g = 0; g <= 5; g++) {
          var gp = adjMin + pRange * (g / 5);
          var gy = getY(gp);
          ctx.beginPath(); ctx.moveTo(leftM, gy); ctx.lineTo(w - rightM, gy); ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';

        // 2. 9-Period EMA Trendline + Gradient Fill
        var emaPts = [];
        var ema = heroBars[0].c;
        var k = 2 / 10;
        for (var j = 0; j < count; j++) {
          ema = (heroBars[j].c * k) + (ema * (1 - k));
          emaPts.push({ x: leftM + (j + 1) * spacing, y: getY(ema), val: ema });
        }
        var currEma = emaPts[count - 1].val;
        var isBullTrend = heroCurrPrice >= currEma;
        var trendCol = isBullTrend ? pal.bull : pal.bear;

        var fillGrad = ctx.createLinearGradient(0, topPad, 0, h - botPad);
        fillGrad.addColorStop(0, isBullTrend ? (pal.light ? 'rgba(5,150,105,0.14)' : 'rgba(0,245,155,0.18)') : (pal.light ? 'rgba(220,38,38,0.14)' : 'rgba(239,68,68,0.18)'));
        fillGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.moveTo(emaPts[0].x, h - botPad);
        for (var a = 0; a < emaPts.length; a++) ctx.lineTo(emaPts[a].x, emaPts[a].y);
        ctx.lineTo(emaPts[emaPts.length - 1].x, h - botPad);
        ctx.closePath();
        ctx.fillStyle = fillGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(emaPts[0].x, emaPts[0].y);
        for (var b = 1; b < emaPts.length; b++) {
          var xc = (emaPts[b].x + emaPts[b - 1].x) / 2;
          var yc = (emaPts[b].y + emaPts[b - 1].y) / 2;
          ctx.quadraticCurveTo(emaPts[b - 1].x, emaPts[b - 1].y, xc, yc);
        }
        ctx.strokeStyle = trendCol;
        ctx.shadowColor = trendCol;
        ctx.shadowBlur = pal.light ? 5 : 14;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // 3. Glowing Candlesticks
        var cw = Math.max(Math.min(spacing * 0.65, 16), 6);
        for (var cIdx = 0; cIdx < count; cIdx++) {
          var kc = heroBars[cIdx];
          var cx = leftM + (cIdx + 1) * spacing;
          var isB = kc.c >= kc.o;
          var col = isB ? pal.bull : pal.bear;
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(cx, getY(kc.h)); ctx.lineTo(cx, getY(kc.l)); ctx.stroke();

          var yO = getY(kc.o), yC = getY(kc.c);
          var bY = Math.min(yO, yC), bH = Math.max(Math.abs(yC - yO), 3.5);
          ctx.fillStyle = col;
          ctx.shadowColor = col;
          ctx.shadowBlur = pal.light ? 3 : (isB ? 10 : 6);
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(cx - cw / 2, bY, cw, bH, 2.5);
          else ctx.rect(cx - cw / 2, bY, cw, bH);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // 4. Live Price Dotted Line & Glowing Price Pill on Right Axis
        var curY = getY(heroCurrPrice);
        ctx.strokeStyle = trendCol;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.moveTo(leftM, curY); ctx.lineTo(w - rightM, curY); ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = trendCol;
        ctx.beginPath(); ctx.arc(w - rightM, curY, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }

      /* =====================================================================
         4. Interactive 30fps Scrolling Engine Candlestick Stage (#mesin-equomatic)
         ===================================================================== */
      var engCv = document.getElementById('engineCandleCanvas');
      var tipEl = document.getElementById('candleTip');
      var engTitle = document.getElementById('engTitle');
      var engDesc = document.getElementById('engDesc');
      var currentEng = 'v6';
      var hoverPt = null;

      var ENG_INFO = {
        v6: {
          title: 'V6 Balanced Council — Multi-AI Consensus',
          desc: 'Lima model kecerdasan buatan mengevaluasi struktur pasar secara paralel dengan lapisan Anti-FOMO Veto untuk menghasilkan parameter Entry, Stop Loss, dan Take Profit yang disiplin tanpa emosi manusia.',
          drift: 0.35, vol: 2.2
        },
        v7: {
          title: 'V7 Smart Money Concepts — Institutional Orderblock',
          desc: 'Memetakan zona likuiditas, Fair Value Gap, dan Break of Structure untuk pendekatan konservatif dengan penyaringan volatilitas ketat.',
          drift: 0.22, vol: 1.5
        },
        v8: {
          title: 'V8 Quantum Harmonic — Adaptive Volatility',
          desc: 'Menganalisis rasio harmonik multi-gelombang dengan kalibrasi ukuran lot dinamis serta batas keras Drawdown Guardrail bagi nasabah berpengalaman.',
          drift: 0.48, vol: 2.9
        }
      };

      var engCandles = [];
      function seedEng(mode) {
        var cfg = ENG_INFO[mode] || ENG_INFO.v6;
        engCandles = [];
        var p = 2640;
        for (var i = 0; i < 42; i++) {
          var o = p;
          var c = o + (i > 22 ? cfg.drift : -0.06) + (Math.random() - 0.47) * cfg.vol;
          engCandles.push({ o: o, h: Math.max(o, c) + Math.random() * 1.4, l: Math.min(o, c) - Math.random() * 1.4, c: c });
          p = c;
        }
      }
      seedEng('v6');

      function drawEngineChart() {
        if (!engCv) return;
        var ctx = engCv.getContext('2d');
        if (!ctx) return;
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        var w = engCv.clientWidth;
        var h = engCv.clientHeight;
        if (!w || !h) return;
        if (engCv.width !== Math.round(w * dpr) || engCv.height !== Math.round(h * dpr)) {
          engCv.width = Math.round(w * dpr);
          engCv.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        var pal = getPal();

        var hi = -Infinity, lo = Infinity;
        engCandles.forEach(function (k) { if (k.h > hi) hi = k.h; if (k.l < lo) lo = k.l; });
        var pad = 14;
        var mapY = function (v) { return pad + (1 - (v - lo) / (hi - lo || 1)) * (h - pad * 2); };

        ctx.strokeStyle = pal.grid;
        ctx.setLineDash([3, 6]);
        for (var g = 1; g < 4; g++) {
          ctx.beginPath(); ctx.moveTo(0, (h * g) / 4); ctx.lineTo(w, (h * g) / 4); ctx.stroke();
        }
        ctx.setLineDash([]);

        var step = w / engCandles.length;
        var hiIdx = hoverPt ? Math.max(0, Math.min(engCandles.length - 1, Math.floor(hoverPt.x / step))) : -1;
        engCandles.forEach(function (k, i) {
          var cx = i * step + step / 2;
          var up = k.c >= k.o;
          ctx.globalAlpha = (hiIdx === -1 || hiIdx === i) ? 1 : 0.45;
          ctx.strokeStyle = ctx.fillStyle = up ? pal.bull : pal.bear;
          ctx.lineWidth = 1.25;
          ctx.beginPath(); ctx.moveTo(cx, mapY(k.h)); ctx.lineTo(cx, mapY(k.l)); ctx.stroke();
          var top = mapY(Math.max(k.o, k.c));
          var bh = Math.max(2, mapY(Math.min(k.o, k.c)) - top);
          ctx.fillRect(cx - step * 0.3, top, step * 0.6, bh);
        });
        ctx.globalAlpha = 1;

        var lastK = engCandles[engCandles.length - 1];
        if (lastK) {
          var ly = mapY(lastK.c);
          ctx.strokeStyle = lastK.c >= lastK.o ? pal.bull : pal.bear;
          ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(w, ly); ctx.stroke();
          ctx.setLineDash([]);
        }

        if (hoverPt && hiIdx >= 0 && tipEl) {
          var k = engCandles[hiIdx];
          var cxp = hiIdx * step + step / 2;
          ctx.strokeStyle = pal.ink;
          ctx.globalAlpha = 0.55;
          ctx.setLineDash([2, 4]);
          ctx.beginPath(); ctx.moveTo(cxp, 0); ctx.lineTo(cxp, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, hoverPt.y); ctx.lineTo(w, hoverPt.y); ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;

          var pct = ((k.c - k.o) / k.o) * 100;
          tipEl.style.display = 'block';
          tipEl.style.color = k.c >= k.o ? pal.bull : pal.bear;
          tipEl.textContent = (k.c >= k.o ? '▲ NAIK ' : '▼ TURUN ') + (pct >= 0 ? '+' : '') + pct.toFixed(2) + '%';
          var tx = Math.min(w - 130, Math.max(6, cxp + 10));
          var ty = Math.max(6, Math.min(h - 32, hoverPt.y - 30));
          tipEl.style.transform = 'translate(' + tx + 'px, ' + ty + 'px)';
        } else if (tipEl) {
          tipEl.style.display = 'none';
        }
      }

      if (engCv) {
        engCv.addEventListener('pointermove', function (e) {
          var r = engCv.getBoundingClientRect();
          hoverPt = { x: e.clientX - r.left, y: e.clientY - r.top };
        });
        engCv.addEventListener('pointerleave', function () { hoverPt = null; });
      }

      document.querySelectorAll('.eng-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var mode = btn.getAttribute('data-eng') || 'v6';
          currentEng = mode;
          document.querySelectorAll('.eng-btn').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-selected', 'false'); });
          btn.classList.add('on');
          btn.setAttribute('aria-selected', 'true');
          var info = ENG_INFO[mode] || ENG_INFO.v6;
          if (engTitle) engTitle.textContent = info.title;
          if (engDesc) engDesc.textContent = info.desc;
          seedEng(mode);
          drawEngineChart();
        });
      });

      /* Unified 60fps Animation Loop (Hero Live Chart + 30fps Engine Stage) */
      var lastEngFrame = 0;
      var engTick = 0;
      var heroSec = document.getElementById('beranda');
      var engSec = engCv ? engCv.closest('.chart-stage') : null;
      var lastHeroFrame = 0;
      function animLoop(ts) {
        requestAnimationFrame(animLoop);
        if (document.hidden) return;
        if (ts - lastHeroFrame >= 32 && inView(heroSec)) { lastHeroFrame = ts; drawHeroBg(); }
        if (ts - lastEngFrame >= 34 && inView(engSec)) {
          lastEngFrame = ts;
          engTick++;
          var cfg = ENG_INFO[currentEng] || ENG_INFO.v6;
          var last = engCandles[engCandles.length - 1];
          if (last) {
            last.c += (Math.random() - 0.46) * (cfg.vol * 0.16);
            if (last.c > last.h) last.h = last.c;
            if (last.c < last.l) last.l = last.c;
            if (engTick % 24 === 0) {
              var o = last.c;
              var c = o + cfg.drift * 0.55 + (Math.random() - 0.48) * cfg.vol;
              engCandles.shift();
              engCandles.push({ o: o, h: Math.max(o, c) + Math.random() * 1.2, l: Math.min(o, c) - Math.random() * 1.2, c: c });
            }
          }
          drawEngineChart();
        }
      }
      drawHeroBg(); drawEngineChart();
      if (REDUCED) { setTimeout(function () { drawHeroBg(); drawEngineChart(); }, 300); }
      else requestAnimationFrame(animLoop);
      window.addEventListener('resize', function () { drawHeroBg(); drawEngineChart(); });

      /* =====================================================================
         5. Equomatic 3D Virtual Trading Floor (Three.js WebGL + 2D Fallback)
         ===================================================================== */
      (function initVirtualFloor3D() {
        var host = document.getElementById('floorGlHost');
        var labelHost = document.getElementById('floorLabels');
        if (!host || !labelHost) return;

        var AI = [
          { name: 'Claude', color: 0x00f59b, hex: '#00F59B', rgb: '0, 245, 155' },
          { name: 'GPT', color: 0x22d3ee, hex: '#22D3EE', rgb: '34, 211, 238' },
          { name: 'DeepSeek', color: 0x8b9cff, hex: '#8B9CFF', rgb: '139, 156, 255' },
          { name: 'Gemini', color: 0xf5b524, hex: '#F5B524', rgb: '245, 181, 36' },
          { name: 'LLaMA', color: 0xc084fc, hex: '#C084FC', rgb: '192, 132, 252' }
        ];
        var BG = 0x05090c;
        var MINT = 0x00f59b;
        var GOLD = 0xf5b524;
        var HUBS = [
          { lat: 51.51, lng: -0.13 },
          { lat: 40.71, lng: -74.0 },
          { lat: 35.68, lng: 139.69 },
          { lat: -33.87, lng: 151.21 }
        ];
        var NODE = { lat: 1.35, lng: 103.82 };
        var SCREENS = ['XAUUSD · V7 SMC', '5-AI COUNCIL · CONSENSUS', 'RISK GUARDRAIL · ACTIVE', 'MT5 BRIDGE · NODE #42'];

        function startFallback2D() {
          var cv = document.createElement('canvas');
          cv.style.cssText = 'width:100%;height:100%;display:block;cursor:grab;touch-action:none;position:absolute;inset:0;';
          host.innerHTML = '';
          host.appendChild(cv);
          var ctx = cv.getContext('2d');
          if (!ctx) return;

          var W = 1, H = 1, yaw = 0.6, vel = 0, dragging = false, lastX = 0;
          var t0 = performance.now();
          labelHost.innerHTML = '';
          var labels = AI.map(function (ai) {
            var el = document.createElement('div');
            el.className = 'floor-label';
            el.style.setProperty('--c', ai.hex);
            el.textContent = ai.name;
            labelHost.appendChild(el);
            return el;
          });

          cv.addEventListener('pointerdown', function (e) { dragging = true; lastX = e.clientX; cv.style.cursor = 'grabbing'; });
          window.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            var dx = e.clientX - lastX; lastX = e.clientX;
            vel = -dx * 0.005; yaw += vel;
          });
          window.addEventListener('pointerup', function () { dragging = false; cv.style.cursor = 'grab'; });

          function resize2D() {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = host.clientWidth || 540; H = host.clientHeight || 460;
            cv.width = W * dpr; cv.height = H * dpr;
          }
          resize2D();
          window.addEventListener('resize', resize2D);

          function frame2D(now) {
            if (document.hidden || !inView(host)) { requestAnimationFrame(frame2D); return; }
            var t = (now - t0) / 1000;
            if (!dragging) { vel *= 0.94; yaw += vel + 0.0022; }
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.fillStyle = '#05090C';
            ctx.fillRect(0, 0, W, H);
            var cx = W / 2, cy = H / 2 + 24;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(1, 0.44);
            var maxR = Math.min(W * 0.45, 240);
            for (var r = 40; r <= maxR; r += 36) {
              ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(0,245,155,0.22)'; ctx.lineWidth = 1.2; ctx.stroke();
            }
            ctx.restore();

            // Globe
            var globeY = cy - 42, globeR = 36;
            ctx.save();
            ctx.translate(cx, globeY);
            for (var i = 0; i < 72; i++) {
              var phi = Math.acos(-1 + (2 * i) / 72);
              var th = Math.sqrt(72 * Math.PI) * phi + t * 0.4;
              var gx = Math.cos(th) * Math.sin(phi) * globeR;
              var gy = Math.cos(phi) * globeR;
              var gz = Math.sin(th) * Math.sin(phi) * globeR;
              ctx.fillStyle = 'rgba(0,245,155,' + Math.max(0.12, 0.2 + ((gz / globeR) + 1) * 0.38) + ')';
              ctx.beginPath(); ctx.arc(gx, gy, 1.4, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();

            // 5 AI Nodes
            var orbitRX = Math.min(W * 0.36, 175), orbitRY = orbitRX * 0.45;
            var speakerIdx = Math.floor((t * 1000) / 2400) % AI.length;
            var nodes = AI.map(function (ai, idx) {
              var angle = (idx / AI.length) * Math.PI * 2 + yaw;
              var depth = Math.sin(angle);
              return { ai: ai, idx: idx, nx: cx + Math.cos(angle) * orbitRX, ny: cy + depth * orbitRY, depth: depth };
            }).sort(function (a, b) { return a.depth - b.depth; });

            nodes.forEach(function (n) {
              var isSp = n.idx === speakerIdx;
              var sc = 0.85 + (n.depth + 1) * 0.15;
              var pH = 52 * sc;
              ctx.beginPath();
              ctx.ellipse(n.nx, n.ny + 24, 20 * sc, 8 * sc, 0, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(' + n.ai.rgb + ',' + (isSp ? 0.35 : 0.15) + ')'; ctx.fill();
              ctx.strokeStyle = n.ai.hex; ctx.lineWidth = isSp ? 2.2 : 1.2; ctx.stroke();

              var grad = ctx.createLinearGradient(n.nx, n.ny + 24, n.nx, n.ny + 24 - pH);
              grad.addColorStop(0, 'rgba(' + n.ai.rgb + ',' + (isSp ? 0.5 : 0.25) + ')');
              grad.addColorStop(1, 'rgba(' + n.ai.rgb + ',0.02)');
              ctx.fillStyle = grad;
              ctx.fillRect(n.nx - 11 * sc, n.ny + 24 - pH, 22 * sc, pH);

              var hy = n.ny + 24 - pH - 14 + Math.sin(t * 2.8 + n.idx) * 5;
              var crW = 11 * sc * Math.abs(Math.cos(t * 1.8 + n.idx)) + 4;
              var crH = 15 * sc;
              ctx.save(); ctx.translate(n.nx, hy);
              ctx.fillStyle = n.ai.hex;
              ctx.beginPath(); ctx.moveTo(0, -crH); ctx.lineTo(crW, 0); ctx.lineTo(0, crH); ctx.lineTo(-crW, 0); ctx.closePath(); ctx.fill();
              ctx.restore();

              var lbl = labels[n.idx];
              if (lbl) {
                lbl.style.transform = 'translate(' + n.nx.toFixed(1) + 'px,' + (hy - 22).toFixed(1) + 'px) translate(-50%,-100%) scale(' + sc.toFixed(2) + ')';
                lbl.classList.toggle('on', isSp);
                lbl.textContent = isSp ? '• ' + n.ai.name : n.ai.name;
              }
            });
            requestAnimationFrame(frame2D);
          }
          requestAnimationFrame(frame2D);
        }

        if (typeof window.THREE === 'undefined') {
          startFallback2D();
          return;
        }

        var renderer = null;
        var cfgs = [
          { antialias: true, alpha: false, powerPreference: 'high-performance' },
          { antialias: true, alpha: false },
          { antialias: false, alpha: false }
        ];
        for (var ci = 0; ci < cfgs.length; ci++) {
          try {
            var r = new THREE.WebGLRenderer(cfgs[ci]);
            if (r && r.getContext()) { renderer = r; break; }
          } catch (e) {}
        }
        if (!renderer || !renderer.getContext()) {
          startFallback2D();
          return;
        }

        var dpr = Math.min(1.5, window.devicePixelRatio || 1);
        renderer.setPixelRatio(dpr);
        renderer.setClearColor(BG, 1);
        host.appendChild(renderer.domElement);

        function applySRGB(tex) {
          if ('SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
          else if ('sRGBEncoding' in THREE) tex.encoding = THREE.sRGBEncoding;
        }
        function glowTex() {
          var c = document.createElement('canvas'); c.width = c.height = 128;
          var g = c.getContext('2d');
          var grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
          grd.addColorStop(0, 'rgba(255,255,255,1)');
          grd.addColorStop(0.25, 'rgba(255,255,255,.55)');
          grd.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
          var t = new THREE.CanvasTexture(c); applySRGB(t); return t;
        }
        function beamTexFn() {
          var c = document.createElement('canvas'); c.width = 4; c.height = 128;
          var g = c.getContext('2d');
          var grd = g.createLinearGradient(0, 0, 0, 128);
          grd.addColorStop(0, 'rgba(255,255,255,0)');
          grd.addColorStop(0.6, 'rgba(255,255,255,.35)');
          grd.addColorStop(1, 'rgba(255,255,255,.9)');
          g.fillStyle = grd; g.fillRect(0, 0, 4, 128);
          return new THREE.CanvasTexture(c);
        }
        function latLngVec(lat, lng, rad) {
          var phi = ((90 - lat) * Math.PI) / 180;
          var th = ((lng + 180) * Math.PI) / 180;
          return new THREE.Vector3(-rad * Math.sin(phi) * Math.cos(th), rad * Math.cos(phi), rad * Math.sin(phi) * Math.sin(th));
        }
        function makeHoloScreen(title, seed) {
          var W = 512, H = 288;
          var c = document.createElement('canvas'); c.width = W; c.height = H;
          var g = c.getContext('2d');
          var tex = new THREE.CanvasTexture(c);
          applySRGB(tex);
          tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = -1;
          var price = 100 + seed * 7;
          var ks = [];
          for (var i = 0; i < 32; i++) {
            var o = price;
            price += (Math.sin(i * 0.45 + seed) * 0.6 + (Math.random() - 0.45)) * 1.6;
            ks.push({ o: o, c: price, h: Math.max(o, price) + Math.random() * 1.2, l: Math.min(o, price) - Math.random() * 1.2 });
          }
          function drawSc() {
            g.clearRect(0, 0, W, H);
            g.fillStyle = 'rgba(4,14,18,0.78)'; g.fillRect(0, 0, W, H);
            g.strokeStyle = 'rgba(0,245,155,0.55)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3);
            g.fillStyle = 'rgba(0,245,155,0.95)'; g.font = '700 22px "JetBrains Mono", monospace';
            g.fillText(title, 22, 40);
            g.fillStyle = 'rgba(148,163,184,0.7)'; g.font = '500 16px "JetBrains Mono", monospace';
            g.fillText('SIM', W - 62, 40);
            g.fillStyle = '#00F59B'; g.beginPath(); g.arc(W - 84, 34, 5, 0, Math.PI * 2); g.fill();
            var hi = -Infinity, lo = Infinity;
            ks.forEach(function (k) { hi = Math.max(hi, k.h); lo = Math.min(lo, k.l); });
            var mapY = function (v) { return 70 + (1 - (v - lo) / (hi - lo || 1)) * (H - 100); };
            var st = (W - 40) / ks.length;
            g.lineWidth = 2;
            ks.forEach(function (k, idx) {
              var x = 20 + idx * st + st / 2;
              var up = k.c >= k.o;
              g.strokeStyle = g.fillStyle = up ? '#00F59B' : '#FF4D5E';
              g.beginPath(); g.moveTo(x, mapY(k.h)); g.lineTo(x, mapY(k.l)); g.stroke();
              var tp = mapY(Math.max(k.o, k.c));
              g.fillRect(x - st * 0.3, tp, st * 0.6, Math.max(2, mapY(Math.min(k.o, k.c)) - tp));
            });
            tex.needsUpdate = true;
          }
          drawSc();
          return {
            tex: tex,
            tick: function () {
              var last = ks[ks.length - 1];
              last.c += (Math.random() - 0.46) * 0.8;
              last.h = Math.max(last.h, last.c); last.l = Math.min(last.l, last.c);
              if (Math.random() < 0.18) { var o = last.c; ks.push({ o: o, c: o, h: o, l: o }); ks.shift(); }
              drawSc();
            }
          };
        }

        var scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(BG, 0.055);
        var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
        var world = new THREE.Group();
        scene.add(world);

        var glow = glowTex();
        var beamTex = beamTexFn();

        scene.add(new THREE.AmbientLight(0x9fb8c0, 0.4));
        var key = new THREE.DirectionalLight(0xcfefff, 0.9);
        key.position.set(5, 9, 6);
        scene.add(key);
        var coreLight = new THREE.PointLight(MINT, 6, 9, 1.6);
        coreLight.position.set(0, 2.7, 0);
        scene.add(coreLight);

        // Floor Grid
        var floorMat = new THREE.ShaderMaterial({
          uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(MINT) }, uGold: { value: new THREE.Color(GOLD) } },
          vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
          fragmentShader:
            'varying vec2 vUv; uniform float uTime; uniform vec3 uColor; uniform vec3 uGold;' +
            'float grid(vec2 p){ vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p); return 1.0 - min(min(g.x, g.y), 1.0); }' +
            'void main(){' +
            '  vec2 p = (vUv - 0.5) * 18.0; float d = length(p); float fade = smoothstep(9.0, 2.5, d);' +
            '  float g = grid(p) * 0.28 + grid(p / 3.0) * 0.5;' +
            '  float wave = mod(uTime * 1.5, 10.0);' +
            '  float ring = smoothstep(0.35, 0.0, abs(d - wave)) * smoothstep(10.0, 1.0, d);' +
            '  float inner = smoothstep(2.6, 2.45, d) * smoothstep(2.3, 2.45, d);' +
            '  vec3 col = uColor * (g * 0.5 * fade + ring * 0.55) + uGold * inner * 0.38;' +
            '  col += vec3(0.012, 0.03, 0.035) * fade;' +
            '  gl_FragColor = vec4(col, 1.0);' +
            '}'
        });
        var floor = new THREE.Mesh(new THREE.CircleGeometry(9, 96), floorMat);
        floor.rotation.x = -Math.PI / 2;
        world.add(floor);

        // Podium + Globe
        var metal = new THREE.MeshStandardMaterial({ color: 0x0f1a20, roughness: 0.35, metalness: 0.8 });
        var podium = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 0.5, 64), metal);
        podium.position.y = 0.25; world.add(podium);
        var podiumRing = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.03, 8, 96), new THREE.MeshBasicMaterial({ color: MINT }));
        podiumRing.rotation.x = Math.PI / 2; podiumRing.position.y = 0.5; world.add(podiumRing);

        var globe = new THREE.Group();
        globe.position.y = 2.7; world.add(globe);
        var R = 1.45, N = 1100, pts = new Float32Array(N * 3);
        for (var i = 0; i < N; i++) {
          var yy = 1 - (i / (N - 1)) * 2;
          var rr = Math.sqrt(1 - yy * yy);
          var th = i * Math.PI * (3 - Math.sqrt(5));
          pts[i * 3] = Math.cos(th) * rr * R;
          pts[i * 3 + 1] = yy * R;
          pts[i * 3 + 2] = Math.sin(th) * rr * R;
        }
        var dotGeo = new THREE.BufferGeometry();
        dotGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
        globe.add(new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: MINT, size: 0.038, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false })));
        globe.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(R * 1.02, 2)), new THREE.LineBasicMaterial({ color: MINT, transparent: true, opacity: 0.08 })));
        var globeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: MINT, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
        globeGlow.scale.setScalar(4.6); globe.add(globeGlow);

        var nodePos = latLngVec(NODE.lat, NODE.lng, R);
        var nodeDot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: GOLD }));
        nodeDot.position.copy(nodePos); globe.add(nodeDot);

        var arcs = HUBS.map(function (hb, idx) {
          var end = latLngVec(hb.lat, hb.lng, R);
          var mid = nodePos.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.55);
          var curve = new THREE.QuadraticBezierCurve3(nodePos.clone(), mid, end);
          globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })));
          var hub = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: MINT }));
          hub.position.copy(end); globe.add(hub);
          var pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: GOLD, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
          pulse.scale.setScalar(0.28); globe.add(pulse);
          return { curve: curve, pulse: pulse, offset: idx * 0.25 };
        });
        globe.rotation.z = 0.35;

        // Hologram Screens
        var screens = SCREENS.map(function (title, idx) {
          var sc = makeHoloScreen(title, idx);
          var a = (idx / SCREENS.length) * Math.PI * 2 + Math.PI / 4;
          var mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(5.2, 5.2, 1.45, 32, 1, true, -0.28, 0.56),
            new THREE.MeshBasicMaterial({ map: sc.tex, side: THREE.BackSide, transparent: true, opacity: 0.92 })
          );
          mesh.position.y = 2.45;
          mesh.rotation.y = a + Math.PI;
          world.add(mesh);
          return { tick: sc.tick };
        });

        // 5 AI Pillars + Crystals
        labelHost.innerHTML = '';
        var cores = AI.map(function (ai, idx) {
          var a = (idx / AI.length) * Math.PI * 2;
          var pos = new THREE.Vector3(Math.sin(a) * 4.2, 0, Math.cos(a) * 4.2);
          var grp = new THREE.Group();
          grp.position.copy(pos);
          world.add(grp);

          var base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 0.25, 48), metal);
          base.position.y = 0.125; grp.add(base);
          var ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.02, 8, 48), new THREE.MeshBasicMaterial({ color: ai.color }));
          ring.rotation.x = Math.PI / 2; ring.position.y = 0.25; grp.add(ring);

          var col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.55, 0.55, 2.1, 32, 1, true),
            new THREE.MeshBasicMaterial({ map: beamTex, color: ai.color, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
          );
          col.position.y = 1.3; grp.add(col);

          var crystal = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.42, 0),
            new THREE.MeshStandardMaterial({ color: ai.color, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.92 })
          );
          crystal.position.y = 2.45; grp.add(crystal);

          var cGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: ai.color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
          cGlow.position.y = 2.45; cGlow.scale.setScalar(1.6); grp.add(cGlow);

          var light = new THREE.PointLight(ai.color, 0, 3.5, 1.8);
          light.position.y = 2.45; grp.add(light);

          var lbl = document.createElement('div');
          lbl.className = 'floor-label';
          lbl.style.setProperty('--c', ai.hex);
          lbl.textContent = ai.name;
          labelHost.appendChild(lbl);

          return { group: grp, crystal: crystal, light: light, glow: cGlow, beam: col, label: lbl, color: ai.color };
        });

        var packets = cores.map(function (c) {
          var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c.color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
          s.scale.setScalar(0.45); world.add(s);
          return { s: s, t: -1, mat: s.material, curve: null };
        });

        // Floating Light Dust
        var DN = 240, dust = new Float32Array(DN * 3);
        for (var dIdx = 0; dIdx < DN; dIdx++) {
          var da = Math.random() * Math.PI * 2, dr = Math.random() * 8.5;
          dust[dIdx * 3] = Math.sin(da) * dr;
          dust[dIdx * 3 + 1] = Math.random() * 4.5;
          dust[dIdx * 3 + 2] = Math.cos(da) * dr;
        }
        var dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
        world.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x9ff7d6, size: 0.04, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })));

        var W = 1, H = 1, yaw = 0.6, vel = 0, dragging = false, lastX = 0, hovered = -1;
        var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

        function resize3D() {
          W = host.clientWidth || 1;
          H = host.clientHeight || 1;
          renderer.setSize(W, H, false);
          renderer.domElement.style.width = '100%';
          renderer.domElement.style.height = '100%';
          camera.aspect = W / H;
          camera.fov = W / H < 1.2 ? 48 : 36;
          camera.updateProjectionMatrix();
        }
        resize3D();
        if ('ResizeObserver' in window) new ResizeObserver(resize3D).observe(host);
        else window.addEventListener('resize', resize3D);

        host.addEventListener('pointerdown', function (e) {
          dragging = true; lastX = e.clientX;
          try { host.setPointerCapture(e.pointerId); } catch (err) {}
          host.style.cursor = 'grabbing';
        });
        host.addEventListener('pointermove', function (e) {
          var r = host.getBoundingClientRect();
          ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
          if (dragging) {
            var dx = e.clientX - lastX; lastX = e.clientX;
            vel = -dx * 0.005; yaw += vel;
          }
          ray.setFromCamera(ndc, camera);
          var hits = ray.intersectObjects(cores.map(function (c) { return c.crystal; }));
          hovered = hits.length ? cores.findIndex(function (c) { return c.crystal === hits[0].object; }) : -1;
          if (!dragging) host.style.cursor = hovered >= 0 ? 'pointer' : 'grab';
        });
        host.addEventListener('pointerup', function (e) {
          dragging = false; host.style.cursor = 'grab';
          try { host.releasePointerCapture(e.pointerId); } catch (err) {}
        });
        host.addEventListener('pointerleave', function () { hovered = -1; });

        var t0 = performance.now(), lastSpeaker = -1, lastScreen = 0;
        var tmp = new THREE.Vector3(), globeTarget = new THREE.Vector3(0, 2.7, 0);

        var tPaused = 0, pauseStart = 0;
        function frame3D(now) {
          if (document.hidden || !inView(host)) {
            if (!pauseStart) pauseStart = now;
            requestAnimationFrame(frame3D);
            return;
          }
          if (pauseStart) { tPaused += now - pauseStart; pauseStart = 0; }
          var t = Math.max(0, now - t0 - tPaused) / 1000;
          if (!dragging) { vel *= 0.94; yaw += vel + 0.0022; }
          var dist = 12.6;
          camera.position.set(Math.sin(yaw) * dist, 6.1 + Math.sin(t * 0.25) * 0.25, Math.cos(yaw) * dist);
          camera.lookAt(0, 1.45, 0);

          floorMat.uniforms.uTime.value = t;
          globe.rotation.y = t * 0.12;
          coreLight.intensity = 5 + Math.sin(t * 2);

          var speaker = Math.floor((t * 1000) / 2400) % cores.length;
          var phase = ((t * 1000) % 2400) / 2400;
          if (speaker !== lastSpeaker) {
            lastSpeaker = speaker;
            var src = cores[speaker].group.position.clone().setY(2.45);
            var mid = src.clone().add(globeTarget).multiplyScalar(0.5).add(new THREE.Vector3(0, 1.2, 0));
            packets[speaker].curve = new THREE.QuadraticBezierCurve3(src, mid, globeTarget);
            packets[speaker].t = 0;
          }

          cores.forEach(function (c, idx) {
            var isSp = idx === speaker, isHov = idx === hovered;
            var k = isSp ? Math.sin(phase * Math.PI) : 0;
            c.crystal.rotation.y = t * (0.8 + idx * 0.15);
            c.crystal.rotation.x = Math.sin(t * 1.2 + idx) * 0.18;
            var y = 2.45 + Math.sin(t * 2 + idx) * 0.08 + (isSp ? 0.2 * k : 0);
            c.crystal.position.y = y; c.glow.position.y = y; c.light.position.y = y;
            c.light.intensity = isSp ? 3.5 + k * 4 : isHov ? 2.5 : 0.4;
            c.glow.scale.setScalar(1.5 + (isSp ? 0.9 * k : 0) + (isHov ? 0.4 : 0));
            c.beam.material.opacity = 0.25 + (isSp ? 0.45 * k : 0) + (isHov ? 0.2 : 0);

            c.group.getWorldPosition(tmp);
            tmp.y = y + 0.72; tmp.project(camera);
            var x = (tmp.x * 0.5 + 0.5) * W;
            var yy = (-tmp.y * 0.5 + 0.5) * H;
            c.label.style.transform = 'translate(' + x.toFixed(1) + 'px,' + yy.toFixed(1) + 'px) translate(-50%,-100%) scale(' + (0.9 + k * 0.15).toFixed(3) + ')';
            c.label.classList.toggle('on', isSp);
            c.label.classList.toggle('hot', isHov);
          });

          packets.forEach(function (p) {
            if (p.t >= 1 || !p.curve) { p.mat.opacity = 0; return; }
            p.t += 0.018;
            var s = Math.min(1, p.t);
            p.curve.getPoint(s, p.s.position);
            p.mat.opacity = Math.sin(s * Math.PI) * 0.95;
          });

          arcs.forEach(function (a) {
            var s = (t * 0.35 + a.offset) % 1;
            a.curve.getPoint(s, a.pulse.position);
            a.pulse.material.opacity = Math.sin(s * Math.PI);
          });

          var posAttr = dustGeo.attributes.position;
          for (var di = 0; di < DN; di++) {
            var yv = posAttr.getY(di) + 0.004;
            if (yv > 4.5) yv = 0;
            posAttr.setY(di, yv);
          }
          posAttr.needsUpdate = true;

          if (now - lastScreen > 160) {
            lastScreen = now;
            screens.forEach(function (sc) { sc.tick(); });
          }

          renderer.render(scene, camera);
          requestAnimationFrame(frame3D);
        }
        requestAnimationFrame(frame3D);
      })();

      /* Risk Profiling */
      var profiles = {
        conservative: {
          title: 'Preset: Equomatic V7 SMC Guarded (Konservatif)',
          dd: '15% – 20% Ekuitas',
          lot: '0.01 lot per $1,000 (Cent/Micro)',
          desc: 'Mengutamakan filter Anti-FOMO ketat, pengurangan eksposur saat rilis berita makro berdampak tinggi, dan prioritas preservasi modal.'
        },
        moderate: {
          title: 'Preset: Equomatic V6 + V7 Balanced (Moderat)',
          dd: '25% – 35% Ekuitas',
          lot: 'Dinamis (R:R 1 : 2.4)',
          desc: 'Menyeimbangkan frekuensi peluang harian pada sesi London & New York dengan pembatasan risiko otomatis berbasis Stop Loss wajib.'
        },
        aggressive: {
          title: 'Preset: Equomatic V8 Quantum Harmonic (Agresif Terukur)',
          dd: 'Batas Keras 50% Ekuitas',
          lot: 'Adaptif dengan Auto-Halt Veto',
          desc: 'Diperuntukkan khusus bagi trader berpengalaman yang memahami volatilitas tinggi XAUUSD serta fluktuasi ekuitas yang lebih lebar.'
        }
      };

      var currentRisk = 'moderate';
      var rpTitle = document.getElementById('rpTitle');
      var rpDd = document.getElementById('rpDd');
      var rpLot = document.getElementById('rpLot');
      var rpDesc = document.getElementById('rpDesc');
      var rpAck = document.getElementById('rpAck');
      var rpCta = document.getElementById('rpCta');
      var rpResult = document.getElementById('rpResult');

      function syncCta() {
        if (!rpCta || !rpAck) return;
        if (rpAck.checked) {
          rpCta.classList.remove('btn-disabled');
          rpCta.setAttribute('aria-disabled', 'false');
        } else {
          rpCta.classList.add('btn-disabled');
          rpCta.setAttribute('aria-disabled', 'true');
          if (rpResult) rpResult.classList.remove('show');
        }
      }

      document.querySelectorAll('.risk-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-risk') || 'moderate';
          var data = profiles[key] || profiles.moderate;
          currentRisk = key;
          document.querySelectorAll('.risk-btn').forEach(function (b) {
            b.classList.remove('active');
            b.setAttribute('aria-checked', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-checked', 'true');
          if (rpTitle) rpTitle.textContent = data.title;
          if (rpDd) rpDd.textContent = data.dd;
          if (rpLot) rpLot.textContent = data.lot;
          if (rpDesc) rpDesc.textContent = data.desc;
          if (rpResult) rpResult.classList.remove('show');
          syncCta();
        });
      });

      if (rpAck) rpAck.addEventListener('change', syncCta);
      if (rpCta) {
        rpCta.addEventListener('click', function () {
          if (!rpAck || !rpAck.checked || !rpResult) { if (rpAck) rpAck.focus(); return; }
          var labelMap = { conservative: 'Konservatif', moderate: 'Moderat', aggressive: 'Agresif Terukur' };
          rpResult.innerHTML = '<strong>Simulasi Kecocokan Tercatat:</strong> Profil <b>' +
            (labelMap[currentRisk] || 'Moderat') + '</b> (' + (profiles[currentRisk] ? profiles[currentRisk].title : '') +
            ') sesuai ketentuan pencocokan Pasal 5 ayat (1) Perba No. 12/2022 untuk layanan PT. ABEZUDA JAYA KAPITAL.';
          rpResult.classList.add('show');
        });
      }

      /* FAQ */
      document.querySelectorAll('.faq-q').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var item = btn.closest('.faq-item');
          if (!item) return;
          var open = item.classList.toggle('open');
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      });

      /* Document Modal */
      var DOCS = {
        company: {
          title: 'Dokumen 01 — Keterangan Perusahaan PT. ABEZUDA JAYA KAPITAL',
          html: '<p><strong>Nama Badan Usaha:</strong> PT. ABEZUDA JAYA KAPITAL</p>' +
                '<p><strong>NPWP / Status Modal:</strong> 1000000012288016 (PMDN)</p>' +
                '<p><strong>Alamat Kantor Resmi:</strong> JL. WIJAYA KUSUMA 1 NO. 1, Desa/Kelurahan Munggut, Kec. Wungu, Kab. Madiun, Provinsi Jawa Timur, Kode Pos 61381</p>' +
                '<p><strong>Kontak Resmi:</strong> Telp. 0851 1131 9168 • Email: abezuda@gmail.com</p>' +
                '<p><strong>Klasifikasi Usaha:</strong> KBLI 66173 / 66152 — Aktivitas Penasihat Berjangka / Advisori Perdagangan Berjangka Komoditas</p>' +
                '<h4>1. Ruang Lingkup Usaha &amp; Teknologi</h4>' +
                '<ul><li>Pemberian nasihat, riset, analisis pasar, dan edukasi perdagangan berjangka komoditi oleh Wakil Penasihat Berjangka (WPA).</li><li>Penyelenggaraan penyampaian nasihat berbasis teknologi informasi menggunakan mesin kuantitatif Equomatic sesuai Perba No. 12 Tahun 2022.</li></ul>' +
                '<h4>2. Pernyataan Non-Custodial &amp; Susunan Pengurus</h4>' +
                '<ul><li>Perusahaan tidak menerima setoran dana margin nasabah. Rekening transaksi nasabah berada di Pialang Berjangka berizin Bappebti.</li><li>Susunan Direksi, Komisaris, Pemegang Saham Pengendali, dan WPA tercantum dalam akta perusahaan untuk proses verifikasi Bappebti.</li></ul>'
        },
        agreement: {
          title: 'Dokumen 02 — Draft Perjanjian Pemberian Jasa Penasihat Berjangka',
          html: '<p>Perjanjian tertulis ini menjadi dasar hubungan hukum antara <strong>PT. ABEZUDA JAYA KAPITAL</strong> sebagai Penasihat Berjangka dengan <strong>Nasabah</strong>.</p>' +
                '<h4>Pokok-Pokok Klausul Perjanjian</h4>' +
                '<ul><li><strong>Objek Jasa:</strong> Penyampaian riset pasar, edukasi, dan/atau akses lisensi perangkat lunak mesin Equomatic sesuai profil risiko Nasabah.</li><li><strong>Skema Biaya Jasa (Fee-Based):</strong> Nasabah membayar biaya langganan tetap sesuai paket (30/90/180 hari). Tidak ada pemotongan saldo broker maupun bagi hasil (profit sharing).</li><li><strong>Kendali Eksekusi:</strong> Nasabah memiliki hak mutlak untuk mengaktifkan, menjeda, menyesuaikan risiko, atau menghentikan EA pada akun MT5 miliknya sendiri.</li><li><strong>Penyelesaian Sengketa:</strong> Mengutamakan musyawarah internal melalui kontak resmi 0851 1131 9168 / abezuda@gmail.com (maks. 1×24 jam respon awal), dilanjutkan mekanisme Bursa Berjangka, Bappebti, atau BAKTI.</li></ul>'
        },
        risk: {
          title: 'Dokumen 03 — Pemberitahuan Adanya Risiko (Risk Disclosure & Pasal 9 Perba 12/2022)',
          html: '<p><strong>PERHATIAN:</strong> Dokumen ini wajib dibaca, dipahami, dan disetujui sebelum Nasabah menggunakan jasa PT. ABEZUDA JAYA KAPITAL maupun perangkat Expert Advisor Equomatic.</p>' +
                '<h4>Poin Pengungkapan Risiko Utama</h4>' +
                '<ul><li>Perdagangan berjangka dengan sistem margin/leverage berisiko tinggi dan dapat mengakibatkan kerugian sebagian atau seluruh modal.</li><li>Hasil pengujian historis (backtest) maupun simulasi algoritma bukan merupakan jaminan kinerja di masa depan.</li><li>Penggunaan Expert Advisor dapat dipengaruhi risiko latensi jaringan, gangguan perangkat keras, pelebaran spread pasar, dan slippage eksekusi di sisi pialang.</li><li>Segala risiko akibat modifikasi parameter atau penggunaan EA di luar ketentuan resmi merupakan tanggung jawab Nasabah sendiri (Pasal 9 ayat 3 Perba 12/2022).</li></ul>'
        },
        aml: {
          title: 'Dokumen 04 — Kebijakan APU-PPT (KYC/CDD) & Pelindungan Data Pribadi',
          html: '<p>Dalam rangka memenuhi ketentuan Anti Pencucian Uang dan Pencegahan Pendanaan Terorisme (APU-PPT) di sektor Perdagangan Berjangka Komoditi serta UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP):</p>' +
                '<h4>Penerapan Kepatuhan PT. ABEZUDA JAYA KAPITAL</h4>' +
                '<ul><li><strong>Customer Due Diligence (CDD / KYC):</strong> Verifikasi identitas resmi (KTP/Paspor, NPWP, sumber dana biaya langganan, dan kesesuaian profil risiko) wajib dilakukan sebelum aktivasi layanan.</li><li><strong>Pencegahan Transaksi Mencurigakan:</strong> Pembayaran biaya jasa hanya diterima melalui transfer rekening perbankan atas nama Nasabah sendiri yang terverifikasi.</li><li><strong>Keamanan &amp; Privasi Data:</strong> Data profil risiko, log persetujuan, dan kredensial API disimpan terenkripsi tanpa akses penarikan dana dan hanya digunakan untuk kepatuhan regulasi.</li></ul>'
        },
        terms: {
          title: 'Syarat & Ketentuan Layanan (Draf)',
          html: '<p><em>Draf ringkas — versi final mengikuti Perjanjian Pemberian Jasa dan ditinjau konsultan hukum.</em></p>' +
                '<h4>Ketentuan Pokok</h4>' +
                '<ul><li>Layanan hanya diberikan kepada nasabah yang telah lolos verifikasi identitas (KYC/APU-PPT) dan uji profil risiko.</li><li>Seluruh rekomendasi, riset, dan edukasi bersifat informasi dan alat bantu; keputusan serta risiko transaksi menjadi tanggung jawab nasabah.</li><li>Akses layanan bersifat pribadi dan tidak boleh dialihkan, dibagikan, atau diperjualbelikan.</li><li>Materi riset dan edukasi dilindungi hak cipta dan tidak boleh disebarluaskan tanpa izin tertulis PT. ABEZUDA JAYA KAPITAL.</li><li>PT dapat menghentikan akses apabila terjadi pelanggaran ketentuan atau indikasi transaksi mencurigakan sesuai kebijakan APU-PPT.</li></ul>'
        },
        refund: {
          title: 'Kebijakan Pembatalan & Pengembalian Biaya (Draf)',
          html: '<p><em>Draf ringkas — besaran dan syarat pengembalian ditetapkan sebelum layanan diluncurkan.</em></p>' +
                '<h4>Ketentuan Umum</h4>' +
                '<ul><li>Biaya langganan dibayar di muka sesuai paket dan dicantumkan dalam faktur resmi PT.</li><li>Ketentuan pembatalan dan pengembalian biaya diatur dalam Perjanjian Pemberian Jasa yang ditandatangani kedua pihak.</li><li>Permohonan pembatalan diajukan melalui email atau WhatsApp resmi dan ditanggapi maksimal 1×24 jam kerja.</li><li>Pengembalian biaya hanya dilakukan ke rekening atas nama nasabah yang terdaftar.</li></ul>'
        }
      };

      /* Panel Tanya Tim */
      var chatPanel = document.getElementById('chatPanel');
      var chatToggle = document.getElementById('chatToggle');
      var chatClose = document.getElementById('chatClose');
      function setChat(open) {
        if (!chatPanel || !chatToggle) return;
        chatPanel.hidden = !open;
        chatToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (chatToggle) chatToggle.addEventListener('click', function () { setChat(chatPanel.hidden); });
      if (chatClose) chatClose.addEventListener('click', function () { setChat(false); chatToggle.focus(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && chatPanel && !chatPanel.hidden) setChat(false); });

      var modal = document.getElementById('docModal');
      var modalTitle = document.getElementById('docModalTitle');
      var modalBody = document.getElementById('docModalBody');
      var closeBtn = document.getElementById('docModalClose');
      var okBtn = document.getElementById('docModalOk');
      var printBtn = document.getElementById('docPrintBtn');

      var lastFocus = null;
      function closeModal() {
        if (!modal || !modal.classList.contains('open')) return;
        modal.classList.remove('open');
        modal.hidden = true;
        document.body.classList.remove('modal-open');
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          closeModal();
          if (drawer && drawer.classList.contains('open')) { drawer.classList.remove('open'); if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false'); }
        }
      });

      document.querySelectorAll('[data-doc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var doc = DOCS[btn.getAttribute('data-doc')];
          if (!doc || !modal || !modalTitle || !modalBody) return;
          modalTitle.textContent = doc.title;
          modalBody.innerHTML = doc.html;
          lastFocus = btn;
          modal.hidden = false;
          modal.classList.add('open');
          document.body.classList.add('modal-open');
          modalBody.scrollTop = 0;
          if (closeBtn) closeBtn.focus();
        });
      });

      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      if (okBtn) okBtn.addEventListener('click', closeModal);
      if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
      if (modal) {
        modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
      }


      /* Formulir pendaftaran awal */
      var regForm = document.getElementById('regForm');
      var RISK_LABEL = { conservative: 'Konservatif', moderate: 'Moderat', aggressive: 'Agresif Terukur', '': 'Belum tahu — mohon dibantu' };
      document.querySelectorAll('.risk-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var sel = document.getElementById('fProfil');
          if (sel) sel.value = btn.getAttribute('data-risk') || '';
        });
      });
      if (regForm) {
        var pm = location.search.match(/[?&]paket=(\d+)/);
        if (pm) { var pr = regForm.querySelector('input[name="paket"][value="' + pm[1] + '"]'); if (pr) pr.checked = true; }
        var regStatus = document.getElementById('regStatus');
        var buildMsg = function () {
          var f = new FormData(regForm);
          var g = function (k) { return (f.get(k) || '').toString().trim() || '-'; };
          var paket = g('paket'); paket = paket === 'x' ? 'Belum menentukan' : paket + ' hari';
          return [
            'PENDAFTARAN AWAL — PT. ABEZUDA JAYA KAPITAL',
            'Nama: ' + g('nama'),
            'WhatsApp: ' + g('wa'),
            'Email: ' + g('email'),
            'Kota domisili: ' + g('kota'),
            'Paket diminati: ' + paket,
            'Pengalaman transaksi: ' + g('pengalaman'),
            'Profil risiko (perkiraan): ' + (RISK_LABEL[f.get('profil') || ''] || '-'),
            'Catatan: ' + g('catatan'),
            '',
            'Saya telah membaca Pemberitahuan Risiko dan setuju dihubungi untuk proses verifikasi.'
          ].join('\n');
        };
        var done = function (via) {
          if (!regStatus) return;
          regStatus.innerHTML = '<strong>Data pendaftaran siap dikirim via ' + via + '.</strong> Setelah pesan terkirim, tim kami akan menghubungi Anda untuk verifikasi identitas (KYC), uji profil risiko, dan penjelasan perjanjian. Tidak ada setoran dana apa pun pada tahap ini.';
          regStatus.classList.add('show');
        };
        regForm.addEventListener('submit', function (e) {
          e.preventDefault();
          if (!regForm.reportValidity()) return;
          window.open('https://wa.me/6285111319168?text=' + encodeURIComponent(buildMsg()), '_blank', 'noopener');
          done('WhatsApp');
        });
        var regMail = document.getElementById('regEmail');
        if (regMail) regMail.addEventListener('click', function () {
          if (!regForm.reportValidity()) return;
          location.href = 'mailto:abezuda@gmail.com?subject=' + encodeURIComponent('Pendaftaran Awal Layanan') + '&body=' + encodeURIComponent(buildMsg());
          done('email');
        });
        if (rpCta) rpCta.addEventListener('click', function () {
          if (!rpAck || !rpAck.checked) return;
          var sel = document.getElementById('fProfil'); if (sel) sel.value = currentRisk;
          var top = regForm.getBoundingClientRect().top + window.scrollY - 90;
          window.scrollTo({ top: top, behavior: 'smooth' });
        });
      }
    })();

    /* =====================================================================
       HARGA PASAR & BERITA PENTING
       Urutan sumber: api/*.php (server hosting, seperti pola VistaMaju)
       -> ambil langsung dari penyedia publik (gold-api.com, ExchangeRate-API, CoinGecko)
       -> pita informasi statis bila semuanya gagal.
       ===================================================================== */
    (function () {
      var track = document.getElementById('mktTrack');
      var view = track ? track.parentElement : null;
      var isHttp = /^https?:$/.test(location.protocol);
      var lastPrice = {};
      var staticHTML = track ? track.innerHTML : '';

      function getJSON(url, ms) {
        return new Promise(function (resolve, reject) {
          var done = false;
          var timer = setTimeout(function () { if (!done) { done = true; reject(new Error('timeout')); } }, ms || 8000);
          fetch(url, { credentials: 'omit', cache: 'no-store' }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          }).then(function (j) { if (!done) { done = true; clearTimeout(timer); resolve(j); } })
            .catch(function (e) { if (!done) { done = true; clearTimeout(timer); reject(e); } });
        });
      }

      /* ---------------- harga ---------------- */
      function fromServer() {
        if (!isHttp) return Promise.reject(new Error('no server'));
        return getJSON('api/pasar.php', 7000).then(function (j) {
          if (!j || !j.ok || !j.harga || !j.harga.length) throw new Error('empty');
          return j.harga;
        });
      }
      function fromProviders() {
        var out = {};
        var jobs = [];
        [['XAU', 'XAUUSD'], ['XAG', 'XAGUSD']].forEach(function (s) {
          jobs.push(getJSON('https://api.gold-api.com/price/' + s[0]).then(function (j) {
            if (j && typeof j.price === 'number') out[s[1]] = { n: s[1], p: j.price, d: 2, c: null };
          }).catch(function () {}));
        });
        jobs.push(getJSON('https://open.er-api.com/v6/latest/USD').then(function (j) {
          if (!j || j.result !== 'success') return;
          var r = j.rates;
          [['EURUSD', 'EUR', 1, 5], ['GBPUSD', 'GBP', 1, 5], ['USDJPY', 'JPY', 0, 3], ['AUDUSD', 'AUD', 1, 5], ['USDCHF', 'CHF', 0, 5], ['USDIDR', 'IDR', 0, 0]].forEach(function (f) {
            if (r[f[1]]) out[f[0]] = { n: f[0], p: f[2] ? 1 / r[f[1]] : r[f[1]], d: f[3], c: null };
          });
        }).catch(function () {}));
        var ids = { bitcoin: 'BTCUSD', ethereum: 'ETHUSD', solana: 'SOLUSD', binancecoin: 'BNBUSD', ripple: 'XRPUSD', dogecoin: 'DOGEUSD' };
        jobs.push(getJSON('https://api.coingecko.com/api/v3/simple/price?ids=' + Object.keys(ids).join(',') + '&vs_currencies=usd&include_24hr_change=true').then(function (j) {
          Object.keys(ids).forEach(function (id) {
            if (j && j[id] && typeof j[id].usd === 'number') {
              var p = j[id].usd;
              out[ids[id]] = { n: ids[id], p: p, d: p < 1 ? 5 : 2, c: typeof j[id].usd_24h_change === 'number' ? Math.round(j[id].usd_24h_change * 100) / 100 : null };
            }
          });
        }).catch(function () {}));
        return Promise.all(jobs).then(function () {
          var order = ['XAUUSD', 'XAGUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCHF', 'USDIDR', 'BTCUSD', 'ETHUSD', 'SOLUSD', 'BNBUSD', 'XRPUSD', 'DOGEUSD'];
          var list = order.filter(function (k) { return out[k]; }).map(function (k) { return out[k]; });
          if (!list.length) throw new Error('no data');
          return list;
        });
      }
      function fmt(p, d) {
        try { return new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(p); }
        catch (e) { return Number(p).toFixed(d); }
      }
      function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
      function itemHTML(it) {
        var ch = '';
        if (typeof it.c === 'number') {
          var cls = it.c > 0 ? 'up' : it.c < 0 ? 'dn' : 'fl';
          ch = '<span class="ch ' + cls + '">' + (it.c > 0 ? '▲' : it.c < 0 ? '▼' : '■') + Math.abs(it.c).toFixed(2) + '%</span>';
        }
        var prev = lastPrice[it.n];
        var flash = prev == null ? '' : it.p > prev ? ' flash-up' : it.p < prev ? ' flash-dn' : '';
        lastPrice[it.n] = it.p;
        return '<span class="mkt-item"><b>' + esc(it.n) + '</b><span class="px' + flash + '">' + fmt(it.p, it.d) + '</span>' + ch + '</span>';
      }
      function setDuration() {
        if (!track) return;
        var half = track.scrollWidth / 2;
        track.style.setProperty('--dur', Math.max(30, Math.round(half / 55)) + 's');
      }
      function render(list) {
        if (!track) return;
        var html = list.map(itemHTML).join('');
        track.innerHTML = html + html.replace(/<span class="mkt-item">/g, '<span class="mkt-item" aria-hidden="true">');
        setDuration();
      }
      function renderStatic() {
        if (!track) return;
        track.innerHTML = staticHTML + staticHTML.replace(/<span class="mkt-item info">/g, '<span class="mkt-item info" aria-hidden="true">');
        setDuration();
      }
      var mode = null;
      function refresh() {
        if (document.hidden) return;
        var p = mode === 'provider' ? fromProviders() : fromServer().then(function (l) { mode = 'server'; return l; }, function () { mode = 'provider'; return fromProviders(); });
        p.then(render, function () { if (!track.querySelector('.px')) renderStatic(); });
      }
      if (track) {
        renderStatic();
        refresh();
        setInterval(refresh, 60000);
        document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
      }

      /* ---------------- berita penting ---------------- */
      var bar = document.getElementById('newsBar');
      if (!bar) return;
      var NEGARA = { USD: 'AS', EUR: 'Zona Euro', GBP: 'Inggris', JPY: 'Jepang', AUD: 'Australia', NZD: 'Selandia Baru', CAD: 'Kanada', CHF: 'Swiss', CNY: 'Tiongkok' };
      var LABEL = [
        [/press conference/i, 'Konferensi Pers'], [/economic projections/i, 'Proyeksi Ekonomi'],
        [/rate statement|monetary policy (statement|assessment|report)|fomc statement|policy statement/i, 'Pernyataan Kebijakan Moneter'],
        [/speaks|testifies/i, 'Pidato Pejabat Bank Sentral'],
        [/funds rate|cash rate|overnight rate|policy rate|bank rate|refinancing rate|interest rate|deposit rate/i, 'Suku Bunga'],
        [/core cpi|core pce/i, 'Inflasi Inti'], [/cpi|inflation|pce/i, 'Inflasi'], [/ppi/i, 'Harga Produsen'],
        [/non-farm|employment change/i, 'Data Tenaga Kerja'], [/unemployment|claimant/i, 'Pengangguran'],
        [/gdp/i, 'Pertumbuhan Ekonomi (PDB)'], [/retail sales/i, 'Penjualan Ritel'], [/pmi/i, 'Indeks PMI'],
        [/trade balance/i, 'Neraca Perdagangan'], [/election|vote/i, 'Pemilu'], [/.*/, 'Data Ekonomi']
      ];
      var PRIORITY = /rate$|cpi|non-farm|gdp|employment|unemployment|retail|pmi/i;
      function label(t) { for (var i = 0; i < LABEL.length; i++) if (LABEL[i][0].test(t)) return LABEL[i][1]; return 'Data Ekonomi'; }
      var tz = 'Asia/Jakarta';
      function dayKey(ts) { return new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date(ts * 1000)); }
      function whenText(ts) {
        var jam = new Intl.DateTimeFormat('id-ID', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ts * 1000)).replace('.', ':');
        var now = Date.now() / 1000;
        var d = dayKey(ts), today = dayKey(now), tomorrow = dayKey(now + 86400);
        var hari = d === today ? 'Hari ini' : d === tomorrow ? 'Besok' : new Intl.DateTimeFormat('id-ID', { timeZone: tz, weekday: 'long' }).format(new Date(ts * 1000));
        return hari + ' ' + jam + ' WIB';
      }
      function pad(n) { return (n < 10 ? '0' : '') + n; }
      var items = [], current = null, tick = null;
      var KEY = 'ajk-berita-tutup';
      function dismissed(ts) { try { return sessionStorage.getItem(KEY) === String(ts); } catch (e) { return false; } }
      function pick() {
        var now = Date.now() / 1000;
        var groups = {};
        items.forEach(function (e) { if (e.ts + 1800 > now) (groups[e.ts] = groups[e.ts] || []).push(e); });
        var keys = Object.keys(groups).map(Number).sort(function (a, b) { return a - b; }).filter(function (k) { return !dismissed(k); });
        if (!keys.length) return null;
        var g = groups[keys[0]];
        var main = g.filter(function (e) { return PRIORITY.test(e.judul); })[0] || g[0];
        return { ts: keys[0], main: main, more: g.length - 1 };
      }
      function show() {
        current = pick();
        if (!current) { bar.hidden = true; return; }
        var e = current.main;
        document.getElementById('newsCur').textContent = e.mata_uang;
        document.getElementById('newsTitle').textContent = label(e.judul) + (NEGARA[e.mata_uang] ? ' ' + NEGARA[e.mata_uang] : '');
        document.getElementById('newsOrig').textContent = '(' + e.judul + ')' + (current.more ? ' +' + current.more + ' agenda' : '');
        document.getElementById('newsWhen').textContent = whenText(current.ts);
        var fc = [];
        if (e.perkiraan) fc.push('Perkiraan ' + e.perkiraan);
        if (e.sebelumnya) fc.push('Sebelumnya ' + e.sebelumnya);
        document.getElementById('newsFc').textContent = fc.join(' · ');
        bar.hidden = false;
        countdown();
      }
      function countdown() {
        if (!current) return;
        var left = Math.round(current.ts - Date.now() / 1000);
        var cd = document.getElementById('newsCd'), val = document.getElementById('newsCdVal');
        if (left <= 0) {
          cd.classList.add('live');
          val.textContent = 'SEDANG RILIS';
          if (left < -1800) show();
          return;
        }
        cd.classList.remove('live');
        var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
        val.textContent = (d ? d + ' hari ' : '') + pad(h) + ':' + pad(m) + ':' + pad(s);
      }
      document.getElementById('newsClose').addEventListener('click', function () {
        try { if (current) sessionStorage.setItem(KEY, String(current.ts)); } catch (e) {}
        bar.hidden = true;
      });
      function fallbackCal() {
        var c = window.AJK_KALENDER_CADANGAN;
        return c && c.items ? c.items : [];
      }
      var calP = isHttp ? getJSON('api/kalender.php', 7000).then(function (j) {
        if (!j || !j.ok) throw new Error('no data');
        return j.items || [];
      }).catch(fallbackCal) : Promise.resolve(fallbackCal());
      calP.then(function (list) {
        items = (list || []).filter(function (e) { return e && e.ts && e.judul; });
        show();
        if (!tick) tick = setInterval(countdown, 1000);
      });
    })();
