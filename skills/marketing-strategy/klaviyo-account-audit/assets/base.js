/* base.js — shared helpers for ECD audit dashboards.
   Part of skills/marketing-strategy/klaviyo-account-audit. Load it before the
   page's own app.js: <script src="base.js"></script><script src="app.js"></script>.
   It gives window.AU (formatters, chart frame, tooltip, axes, bars, reveal-on-
   scroll), the `fact` draw for single figures from the `facts` dataset, and the
   page plumbing: chapter nav, reveal animation, segment buttons (.au-seg with
   data-set/data-target), stage steps (.au-step / .au-panel), and the opportunity
   filter (.au-filter). The page's app.js registers its charts with dash.draw and
   may set AU.onStage = ['chartId', ...] for draws to refresh when a stage opens.
   Derived from the MAC Collection audit (December 2026). */
const M = window.AU = {salesMode: 'both', sessMode: 'sessions', audMode: 'click_rate'};
const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: no-preference)') : null;
M.motion = !!(mq && mq.matches);
M.C = {blue: '#4B3AFF', indigo: '#0F0FA3', lav: '#D9D6FF', fu: '#EF2B93', gray: '#9A9AB0'};
M.clean = (r) => { const o = {}; Object.keys(r).forEach((k) => { const v = r[k]; o[String(k).trim()] = typeof v === 'string' ? v.trim() : v; }); return o; };
M.rows = (id) => { const g = dash.data(id); return g.status === 'ok' && Array.isArray(g.data) ? g.data.map(M.clean) : null; };
M.blank = (el, id) => { el.replaceChildren(); el.textContent = dash.data(id).status === 'error' ? 'Failed to load' : '\u2014'; };
M.int = d3.format(',.0f');
M.money = (v) => (v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : v >= 10000 ? '$' + d3.format(',.0f')(v / 1000) + 'K' : '$' + d3.format(',.0f')(v));
M.mon = (s) => { const p = String(s).split('-'); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1] + ' \u2019' + p[0].slice(2); };
M.day = (s) => { const p = String(s).split('-'); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1] + ' ' + (+p[2]); };
M.take = (el) => { const p = !!el._play; el._play = false; return p && M.motion; };

/* one observer for everything that waits to be seen */
const seen = new WeakMap();
let io = null;
const onIo = (es) => es.forEach((e) => { if (e.isIntersecting) { const f = seen.get(e.target); io.unobserve(e.target); seen.delete(e.target); if (f) f(); } });
try { io = new IntersectionObserver(onIo, {root: document, rootMargin: '0px 0px -8% 0px', threshold: 0}); }
catch (e1) { try { io = new IntersectionObserver(onIo, {threshold: 0}); } catch (e2) { io = null; } }
M.onSeen = (el, fn) => { if (el._watch) return; el._watch = true; if (!io) { fn(); return; } seen.set(el, fn); io.observe(el); };

M.frame = (el, h, m) => {
  const w = Math.max(260, el.clientWidth || 600);
  el.replaceChildren();
  const svg = d3.select(el).append('svg').attr('width', '100%').attr('viewBox', '0 0 ' + w + ' ' + h).attr('role', 'img').attr('aria-label', el.getAttribute('aria-label') || 'Chart');
  const g = svg.append('g').attr('transform', 'translate(' + m.l + ',' + m.t + ')');
  const tip = document.createElement('div'); tip.className = 'au-tip'; tip.hidden = true; el.append(tip);
  return {svg, g, w, h, iw: w - m.l - m.r, ih: h - m.t - m.b, tip, m};
};
M.tipShow = (f, el, ev, title, lines) => {
  const t = f.tip; t.replaceChildren();
  const b = document.createElement('b'); b.textContent = title; t.append(b);
  lines.forEach((l) => { const d = document.createElement('div'); d.textContent = l; t.append(d); });
  t.hidden = false;
  const r = el.getBoundingClientRect();
  let x = ev.clientX - r.left + 14, y = ev.clientY - r.top + 14;
  if (x + t.offsetWidth > r.width) x = Math.max(0, ev.clientX - r.left - t.offsetWidth - 14);
  if (y + t.offsetHeight > r.height) y = Math.max(0, ev.clientY - r.top - t.offsetHeight - 14);
  t.style.left = x + 'px'; t.style.top = y + 'px';
};
M.axes = (f, x, y, fy, fx) => {
  const ga = f.g.append('g').attr('class', 'au-ax'), t = y.ticks(4);
  ga.selectAll('line').data(t).join('line').attr('x1', 0).attr('x2', f.iw).attr('y1', (d) => y(d)).attr('y2', (d) => y(d));
  ga.selectAll('text.y').data(t).join('text').attr('class', 'y').attr('x', -8).attr('y', (d) => y(d)).attr('dy', '0.32em').attr('text-anchor', 'end').text(fy);
  const dom = x.domain(), step = Math.max(1, Math.ceil(dom.length * 50 / Math.max(1, f.iw)));
  const xc = (v) => x(v) + (x.bandwidth ? x.bandwidth() / 2 : 0);
  ga.selectAll('text.x').data(dom.filter((d, i) => (dom.length - 1 - i) % step === 0)).join('text').attr('class', 'x').attr('x', xc).attr('y', f.ih + 18).attr('text-anchor', 'middle').text(fx);
};
M.grow = (sel, yf, hf, base, play) => {
  if (play) sel.attr('y', base).attr('height', 0).transition().duration(700).delay((d, i) => i * 40).ease(d3.easeCubicOut).attr('y', yf).attr('height', hf);
  else sel.attr('y', yf).attr('height', hf);
};
M.sweep = (path, play) => {
  if (!play) return;
  const n = path.node(); if (!n || !n.getTotalLength) return;
  const L = n.getTotalLength();
  path.attr('stroke-dasharray', L + ' ' + L).attr('stroke-dashoffset', L).transition().duration(1100).ease(d3.easeCubicOut).attr('stroke-dashoffset', 0).on('end', () => path.attr('stroke-dasharray', path.attr('data-dash') || null));
};
M.hover = (f, el, d, xpos, fn) => {
  const line = f.g.append('line').attr('class', 'au-focus').attr('y1', 0).attr('y2', f.ih).style('display', 'none');
  const ov = f.g.append('rect').attr('width', f.iw).attr('height', f.ih).attr('fill', 'transparent');
  const mv = (ev) => {
    const px = d3.pointer(ev, f.g.node())[0]; let bi = 0, bd = Infinity;
    d.forEach((e, i) => { const dd = Math.abs(xpos(i) - px); if (dd < bd) { bd = dd; bi = i; } });
    line.attr('x1', xpos(bi)).attr('x2', xpos(bi)).style('display', null);
    const o = fn(d[bi]); M.tipShow(f, el, ev, o[0], o.slice(1));
  };
  ov.on('pointermove', mv).on('pointerdown', mv).on('pointerleave', () => { line.style('display', 'none'); f.tip.hidden = true; });
};
M.hbar = (el, items, play, opt) => {
  opt = opt || {}; el.replaceChildren();
  const max = opt.max || d3.max(items, (d) => d.value) || 1;
  items.forEach((d, i) => {
    const row = document.createElement('div'); row.className = 'au-hb';
    const l = document.createElement('span'); l.className = 'au-hb-l'; l.textContent = d.label;
    const t = document.createElement('span'); t.className = 'au-hb-t';
    const fl = document.createElement('i'); fl.style.background = d.color || M.C.blue;
    const wv = Math.min(100, Math.max(0.6, d.value / max * 100)) + '%';
    if (play) { fl.style.width = '0%'; setTimeout(() => { fl.style.width = wv; }, 80 + i * 80); } else fl.style.width = wv;
    t.append(fl);
    if (opt.ref != null && opt.ref <= max) { const rf = document.createElement('em'); rf.style.left = (opt.ref / max * 100) + '%'; t.append(rf); }
    const v = document.createElement('span'); v.className = 'au-hb-v'; v.textContent = d.text;
    if (d.sub) { const s = document.createElement('small'); s.textContent = d.sub; v.append(s); }
    row.append(l, t, v); el.append(row);
  });
};

dash.calc('funnel_totals', {
  inputs: ['sessions_daily'],
  title: 'Online funnel, 30-day totals',
  description: 'Adds up the daily Shopify session counts for each step of the online funnel.',
  fn: (days) => {
    const total = (col) => days.reduce((sum, d) => sum + (Number(d[col]) || 0), 0);
    return [
      {step: 'Sessions', count: total('sessions')},
      {step: 'Added to cart', count: total('cart')},
      {step: 'Reached checkout', count: total('checkout')},
      {step: 'Completed an order', count: total('orders')},
    ];
  },
});

/* single figures, with a count-up on the headline tiles */

/* single figures, with a count-up on the headline tiles */
dash.draw('fact', (el) => {
  if (el._anim) return;
  const r = M.rows('facts');
  if (!r) { M.blank(el, 'facts'); return; }
  const row = r.find((d) => d.key === el.getAttribute('data-key'));
  if (!row) { el.textContent = '\u2014'; return; }
  const fin = row.display;
  el.textContent = fin;
  if (!M.motion || el._done || !el.hasAttribute('data-count')) return;
  const m = /^([^0-9]*)([0-9][0-9.,]*)(.*)$/.exec(fin);
  if (!m) return;
  const target = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, fmt = d3.format(',.' + dec + 'f');
  M.onSeen(el, () => {
    el._anim = true; const t0 = performance.now(), dur = 1200;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = p < 1 ? m[1] + fmt(target * e) + m[3] : fin;
      if (p < 1) requestAnimationFrame(step); else { el._anim = false; el._done = true; }
    };
    requestAnimationFrame(step);
  });
});

/* page plumbing */
const root = document.querySelector('.au');
if (root) {
  if (M.motion && io) root.classList.add('anim');
  root.querySelectorAll('.rv').forEach((el) => M.onSeen(el, () => el.classList.add('in')));
  root.querySelectorAll('[data-anim]').forEach((el) => {
    const fire = () => { el._play = true; dash.draw(el.getAttribute('data-draw')); };
    try {
      const w = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { o.disconnect(); fire(); } }), {root: document, threshold: 0.25});
      w.observe(el);
    } catch (e) { /* the chart is already drawn in full */ }
  });
  root.querySelectorAll('.au-seg').forEach((seg) => {
    const btns = seg.querySelectorAll('button');
    btns.forEach((b) => b.addEventListener('click', () => {
      M[seg.getAttribute('data-set')] = b.getAttribute('data-val');
      btns.forEach((o) => { const on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      dash.draw(seg.getAttribute('data-target'));
    }));
  });
  const steps = Array.from(root.querySelectorAll('.au-step')), panels = Array.from(root.querySelectorAll('.au-panel'));
  const openStage = (k) => {
    steps.forEach((s) => { const on = s.getAttribute('data-stage') === k; s.classList.toggle('on', on); s.setAttribute('aria-selected', on ? 'true' : 'false'); });
    panels.forEach((p) => { p.hidden = p.getAttribute('data-panel') !== k; });
    dash.draw('fact'); (M.onStage || []).forEach((id) => dash.draw(id));
  };
  steps.forEach((s) => s.addEventListener('click', () => openStage(s.getAttribute('data-stage'))));
  root.querySelectorAll('.au-next').forEach((b) => b.addEventListener('click', () => {
    const k = b.getAttribute('data-next'); openStage(k);
    const s = steps.find((q) => q.getAttribute('data-stage') === k);
    if (s && s.scrollIntoView) s.scrollIntoView({behavior: M.motion ? 'smooth' : 'auto', block: 'nearest', inline: 'center'});
  }));
  const opps = root.querySelector('.au-opps');
  root.querySelectorAll('.au-filter button').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('.au-filter button').forEach((o) => { const on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (opps) { Array.from(opps.classList).filter((c) => c.indexOf('f-') === 0).forEach((c) => opps.classList.remove(c)); const v = b.getAttribute('data-val'); if (v) opps.classList.add('f-' + v); }
  }));
  const navs = Array.from(root.querySelectorAll('.au-nav button'));
  const go = (id, smooth) => { const t = document.getElementById(id); if (t && t.scrollIntoView) t.scrollIntoView({behavior: smooth && M.motion ? 'smooth' : 'auto', block: 'start'}); };
  navs.forEach((b) => b.addEventListener('click', () => { const id = b.getAttribute('data-go'); go(id, true); try { dash.setLink(id); } catch (e) { /* link is optional */ } }));
  try {
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) navs.forEach((b) => b.classList.toggle('on', b.getAttribute('data-go') === e.target.id)); }), {root: document, rootMargin: '-30% 0px -60% 0px', threshold: 0});
    root.querySelectorAll('.au-sec').forEach((s) => so.observe(s));
  } catch (e) { /* highlight is optional */ }
  const h = (window.location.hash || '').replace('#', '');
  if (h && document.getElementById(h)) setTimeout(() => go(h, false), 300);
}
