/* RevXForge — homepage interactions (index.html only).
   Decorative enhancements: scroll progress, card spotlight, FAQ accordion
   and the content-area explorer. Content and CTAs work without it. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Scroll progress bar */
  var bar = document.querySelector('.hm-progress span');
  if (bar) {
    var ticking = false;
    var update = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* Hero console: subtle pointer parallax (mouse only) */
  var consoleWrap = document.querySelector('.hx-console-wrap');
  var heroSection = document.querySelector('.hx-hero');
  if (consoleWrap && heroSection && !reduced) {
    var layers = [
      [consoleWrap.querySelector('.hx-console'), 10],
      [consoleWrap.querySelector('.hx-float--flag'), -16],
      [consoleWrap.querySelector('.hx-float--photo'), 18]
    ];
    heroSection.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = heroSection.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach(function (l) { if (l[0]) l[0].style.translate = (px * l[1]).toFixed(1) + 'px ' + (py * l[1]).toFixed(1) + 'px'; });
    });
    heroSection.addEventListener('pointerleave', function () {
      layers.forEach(function (l) { if (l[0]) l[0].style.translate = ''; });
    });
  }

  /* "Built for the Way Revenue Leaders Actually Decide": interactive
     bottleneck finder. Choose a challenge → explore it (accordion + quick
     check) → recommended next step → existing contact popup (pre-filled).
     All informational copy below is reused verbatim from existing site content
     (Core Content Areas, Diagnostic, Topics and Frameworks pages). */
  var tool = document.querySelector('.hd-tool');
  if (tool) {
    var DIMS = {
      pipeline: {
        name: 'Pipeline', captures: ['Coverage ratio', 'source mix', 'stage distribution'],
        why: 'Reveals whether there’s genuinely enough opportunity in motion',
        cluster: ['Pipeline', 'brings together the Pipeline Sufficiency Framework, the Pipeline Coverage Calculator, the Pipeline Recovery Playbook, the State of B2B Pipeline Report, and every relevant benchmark on coverage ratios and stage distribution.'],
        next: 'Start with the Pipeline Sufficiency Framework if a target feels unreachable and you’re not sure whether it’s a volume or quality issue.'
      },
      conversion: {
        name: 'Conversion', captures: ['Stage-to-stage win rates', 'cycle length'],
        why: 'Shows where deals are actually being lost',
        cluster: ['Conversion', 'groups the Conversion Diagnosis Framework, the Conversion Improvement Playbook, the Conversion Benchmark Report, and stage-by-stage conversion benchmarks segmented by deal size and lead source.'],
        next: 'The Conversion Diagnosis Framework breaks a funnel into discrete stage transitions and provides a structured way to identify which specific transition is underperforming, instead of treating “conversion rate” as one number that hides where the actual leak is.'
      },
      capacity: {
        name: 'Capacity', captures: ['Rep count', 'ramp time', 'activity volume'],
        why: 'Tests whether the team can process the pipeline that exists',
        cluster: ['Capacity', 'connects the Capacity Planning Framework, the Sales Capacity Calculator, the Capacity Rebalancing Playbook, the New Rep Ramp Playbook, and the Sales Capacity Report.'],
        next: 'Start with the Capacity Planning Framework if you’re deciding whether to hire before hiring against revenue math alone.'
      },
      economics: {
        name: 'Economics', captures: ['CAC', 'payback period', 'deal-size mix'],
        why: 'Checks whether growth is efficient enough to sustain',
        cluster: ['Economics', 'links the Unit Economics Framework, the CAC Payback Calculator, CAC and payback benchmarks by ACV band, and the GTM Economics Report.'],
        next: 'The Unit Economics Framework connects CAC, payback period and deal-size mix to growth sustainability, so a company can tell the difference between growing efficiently and growing in a way that’s quietly increasing the cost of every new dollar of revenue.'
      },
      market: {
        name: 'Market', captures: ['ICP fit', 'segment selection', 'GTM-motion choices'],
        why: null,
        cluster: ['GTM Motion', 'ties together the GTM-Motion Fit Framework, the GTM-Motion Transition Playbook, and comparative research on inbound, outbound, channel and hybrid performance.'],
        next: 'Start with the GTM-Motion Fit Framework if you’re questioning whether your current acquisition channel actually fits your buyer, rather than assuming the motion itself is fixed.'
      },
      predictability: {
        name: 'Predictability', captures: ['Forecast accuracy over recent periods'],
        why: 'Flags whether inputs are even measured consistently enough to trust',
        cluster: ['Forecasting', 'groups the Forecast Confidence Framework, the Forecast Accuracy Calculator, and the Forecast Accuracy Playbook.'],
        next: 'The Forecast Confidence Framework distinguishes between a forecast built on verified stage criteria and one built on rep optimism, and gives a structured way to weight pipeline by actual confidence level rather than face value.'
      }
    };

    var state = { dim: null, picks: [] };
    var panels = tool.querySelectorAll('.hd-panel');
    var steps = tool.querySelectorAll('.hd-steps li');
    var acc = tool.querySelector('.hd-accordion');
    var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };

    var goTo = function (n, focus) {
      tool.setAttribute('data-step', n);
      panels.forEach(function (p) {
        var on = p.getAttribute('data-panel') === String(n);
        p.hidden = !on; p.classList.toggle('is-active', on);
      });
      steps.forEach(function (li) {
        var s = +li.getAttribute('data-step');
        li.classList.toggle('is-active', s === n); li.classList.toggle('is-done', s < n);
      });
      if (focus) {
        var target = tool.querySelector('.hd-panel[data-panel="' + n + '"] button, .hd-panel[data-panel="' + n + '"] a');
        if (target) target.focus({ preventScroll: true });
      }
      var r = tool.getBoundingClientRect();
      if (r.top < 60) window.scrollBy({ top: r.top - 90, behavior: reduced ? 'auto' : 'smooth' });
    };

    var accItem = function (id, title, html, open) {
      return '<div class="hd-acc' + (open ? ' is-open' : '') + '">' +
        '<button type="button" class="hd-acc-btn" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="hd-acc-' + id + '">' +
        esc(title) + '<span class="hd-acc-toggle" aria-hidden="true"></span></button>' +
        '<div class="hd-acc-panel" id="hd-acc-' + id + '"><div class="hd-acc-inner"><div class="hd-acc-content">' + html + '</div></div></div></div>';
    };

    var renderDim = function (key) {
      var d = DIMS[key];
      var icon = tool.querySelector('.hd-challenge[data-dim="' + key + '"] .hd-ch-icon').outerHTML;
      tool.querySelectorAll('.hd-chosen').forEach(function (el) { el.innerHTML = icon + esc(d.name); });
      var chips = '<div class="hd-chips" role="group" aria-label="What it captures">' + d.captures.map(function (c) {
        return '<button type="button" class="hd-chip" aria-pressed="false" data-chip="' + esc(c) + '"><span>' + esc(c) + '</span></button>';
      }).join('') + '</div>';
      var html = accItem('captures', 'What it captures', chips, true);
      if (d.why) html += accItem('why', 'Why it matters', '<p>' + esc(d.why) + '</p>', false);
      html += accItem('reading', 'Related Reading', '<p><strong>' + esc(d.cluster[0]) + '</strong> ' + esc(d.cluster[1]) + '</p><p><a href="topics.html">Topics / Resource Hub</a></p>', false);
      acc.innerHTML = html;
      tool.querySelector('.hd-next-framework').textContent = d.next;
    };

    var renderSummary = function () {
      var d = DIMS[state.dim];
      tool.querySelector('.hd-summary').innerHTML = '<span class="is-dim">' + esc(d.name) + '</span>' +
        state.picks.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('');
    };

    tool.querySelectorAll('.hd-challenge').forEach(function (btn) {
      btn.addEventListener('click', function () {
        tool.querySelectorAll('.hd-challenge').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        state.dim = btn.getAttribute('data-dim'); state.picks = [];
        renderDim(state.dim);
        setTimeout(function () { goTo(2, true); }, reduced ? 0 : 180);
      });
    });

    acc.addEventListener('click', function (e) {
      var chip = e.target.closest('.hd-chip');
      if (chip) {
        var on = chip.getAttribute('aria-pressed') !== 'true';
        chip.setAttribute('aria-pressed', on ? 'true' : 'false');
        var v = chip.getAttribute('data-chip');
        state.picks = on ? state.picks.concat(v) : state.picks.filter(function (p) { return p !== v; });
        return;
      }
      var head = e.target.closest('.hd-acc-btn');
      if (!head) return;
      var item = head.parentElement, open = !item.classList.contains('is-open');
      acc.querySelectorAll('.hd-acc').forEach(function (it) {
        var o = it === item && open;
        it.classList.toggle('is-open', o);
        it.querySelector('.hd-acc-btn').setAttribute('aria-expanded', o ? 'true' : 'false');
      });
    });

    tool.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = +b.getAttribute('data-go');
        if (n === 3) renderSummary();
        if (n === 1) tool.querySelectorAll('.hd-challenge').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        goTo(n, true);
      });
    });

    /* Pre-fill the existing contact popup's message with the selection
       (the popup itself is opened by the site's existing modal script). */
    var lead = tool.querySelector('[data-hd-lead]');
    if (lead) lead.addEventListener('click', function () {
      var msg = document.getElementById('mcf-message');
      if (!msg || !state.dim) return;
      var line = DIMS[state.dim].name + (state.picks.length ? ' — ' + state.picks.join(', ') : '');
      if (!msg.value.trim() || msg.getAttribute('data-hd-prefill') === msg.value) {
        msg.value = line;
        msg.setAttribute('data-hd-prefill', line);
      }
    });
  }

  /* "The Problem With Revenue Dashboards": dashboard-vs-context console.
     The toggle flips every tile between what the dashboard shows and the
     context behind it; it auto-alternates while in view until the visitor
     interacts. Hovering (or tapping) a single tile flips just that tile. */
  var hpDash = document.querySelector('.hp-dash');
  if (hpDash) {
    var hpButtons = hpDash.querySelectorAll('.hp-toggle button');
    var hpTimer = null, hpVisible = false, hpHover = false, hpManual = false;
    var hpSet = function (mode) {
      hpDash.setAttribute('data-mode', mode);
      hpButtons.forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-mode') === mode); });
    };
    var hpStop = function () { clearInterval(hpTimer); hpTimer = null; };
    var hpStart = function () {
      if (reduced || hpManual || hpHover || !hpVisible || hpTimer) return;
      hpTimer = setInterval(function () {
        hpSet(hpDash.getAttribute('data-mode') === 'shows' ? 'needs' : 'shows');
      }, 4200);
    };
    hpButtons.forEach(function (b) {
      b.addEventListener('click', function () { hpManual = true; hpStop(); hpSet(b.getAttribute('data-mode')); });
    });
    hpDash.addEventListener('mouseenter', function () { hpHover = true; hpStop(); });
    hpDash.addEventListener('mouseleave', function () {
      hpHover = false; hpStart();
      hpDash.querySelectorAll('.hp-tile.is-peek').forEach(function (t) { t.classList.remove('is-peek'); });
    });
    hpDash.querySelectorAll('.hp-tile').forEach(function (t) {
      t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') t.classList.add('is-peek'); });
      t.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') t.classList.remove('is-peek'); });
      t.addEventListener('click', function (e) { if (e.pointerType === 'mouse') return; hpManual = true; hpStop(); t.classList.toggle('is-peek'); });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        hpVisible = entries[0].isIntersecting;
        if (hpVisible) { hpStart(); } else { hpStop(); }
      }, { threshold: 0.4 }).observe(hpDash);
    }
  }

  /* Cursor spotlight on cards */
  document.querySelectorAll('.hm-spot').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* FAQ accordion: animated open/close, one item open at a time, and a
     progress rail that fills down to the open question. Without JS the
     native <details> behaviour still works. */
  var faqList = document.querySelector('.home-faq .faq-list');
  if (faqList) {
    var faqItems = Array.prototype.slice.call(faqList.querySelectorAll('details.faq-item'));
    var ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    var updateRail = function () {
      var open = faqItems.filter(function (d) { return d.open && !d.classList.contains('is-closing'); })[0];
      var y = open ? open.offsetTop + open.querySelector('summary').offsetHeight / 2 : 0;
      faqList.style.setProperty('--fill', y + 'px');
    };
    var closeItem = function (d) {
      var body = d.querySelector('.hm-q-body');
      if (reduced || !body || !body.animate) { d.open = false; return; }
      d.classList.add('is-closing');
      var anim = body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: ease });
      var done = function () {
        if (!d.classList.contains('is-closing')) return;
        d.open = false; d.classList.remove('is-closing'); updateRail();
      };
      anim.onfinish = done;
      setTimeout(done, 360); // fallback if the animation's finish event is throttled
    };
    var openItem = function (d) {
      var body = d.querySelector('.hm-q-body');
      d.classList.remove('is-closing'); // cancels a pending close (its done() checks this flag)
      if (body && body.getAnimations) body.getAnimations().forEach(function (a) { a.cancel(); });
      d.open = true;
      if (reduced || !body || !body.animate) return;
      body.animate([{ height: '0px', opacity: 0 }, { height: body.offsetHeight + 'px', opacity: 1 }], { duration: 420, easing: ease });
    };
    faqItems.forEach(function (d) {
      d.querySelector('summary').addEventListener('click', function (e) {
        e.preventDefault();
        if (d.open && !d.classList.contains('is-closing')) {
          closeItem(d);
        } else {
          faqItems.forEach(function (o) { if (o !== d && o.open) closeItem(o); });
          openItem(d);
        }
        updateRail();
      });
      d.addEventListener('toggle', updateRail);
    });
    window.addEventListener('resize', updateRail, { passive: true });
    window.addEventListener('load', updateRail);
    updateRail();
  }

  /* Core Content Areas explorer: the six dimension cards drive a stage of
     crossfading imagery and charts. Auto-advances while in view (paused on
     hover/focus, off for reduced motion or when the stage is hidden). */
  var ex = document.querySelector('.hm-explorer');
  if (ex) {
    var dims = Array.prototype.slice.call(ex.querySelectorAll('.hm-dim'));
    var visual = ex.querySelector('.hm-stage-visual');
    var DUR = 6000, cur = 1, timer = null, inView = false, paused = false;
    ex.style.setProperty('--hm-dur', DUR + 'ms');

    var canAuto = function () {
      return !reduced && inView && !paused && visual && visual.offsetParent !== null;
    };
    var runProgress = function () {
      ex.querySelectorAll('.hm-dim-progress i').forEach(function (i) { i.classList.remove('run'); });
      var bar = ex.querySelector('.hm-dim.is-active .hm-dim-progress i');
      if (bar && canAuto()) { void bar.offsetWidth; bar.classList.add('run'); }
    };
    var schedule = function () {
      clearTimeout(timer);
      ex.classList.toggle('is-auto', canAuto());
      runProgress();
      if (canAuto()) timer = setTimeout(function () { setDim(cur % 6 + 1); }, DUR);
    };
    var setDim = function (n) {
      cur = n;
      ex.setAttribute('data-active', n);
      ex.querySelectorAll('[data-dim]').forEach(function (el) {
        el.classList.toggle('is-active', el.getAttribute('data-dim') === String(n));
      });
      schedule();
    };

    dims.forEach(function (d) {
      var n = +d.getAttribute('data-dim');
      d.addEventListener('click', function (e) { if (!e.target.closest('a')) setDim(n); });
      d.addEventListener('focus', function () { setDim(n); });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDim(n); }
      });
      d.addEventListener('mouseenter', function () {
        if (window.matchMedia('(hover: hover)').matches && visual && visual.offsetParent !== null) setDim(n);
      });
    });
    ex.addEventListener('mouseenter', function () { paused = true; schedule(); });
    ex.addEventListener('mouseleave', function () { paused = false; schedule(); });
    ex.addEventListener('focusin', function () { paused = true; schedule(); });
    ex.addEventListener('focusout', function (e) { if (!ex.contains(e.relatedTarget)) { paused = false; schedule(); } });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; schedule(); }, { threshold: 0.35 }).observe(ex);
    }
    window.addEventListener('resize', schedule, { passive: true });
    setDim(1);
  }
})();
