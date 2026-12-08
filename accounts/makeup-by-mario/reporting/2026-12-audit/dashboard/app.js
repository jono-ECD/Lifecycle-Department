/* app.js — Makeup By Mario audit charts. Loads after base.js (window.AU). */
const A = window.AU;
A.audMode = 'rpr';
A.flowWin = '90';
A.campWin = '30';
A.BENCH_CLICK = 1.2;
A.onStage = ['welcomeChart'];
A.pct = (v) => (Math.round(v * 10) / 10) + '%';

/* 01 · monthly revenue, attributed part and share */
dash.draw('attribChart', (el) => {
  const r = A.rows('monthly'); if (!r) { A.blank(el, 'monthly'); return; }
  const play = A.take(el);
  const d = r.map((x) => ({m: x.month, total: +x.total, att: +x.kl_total, share: +x.total ? +x.kl_total / +x.total : 0}));
  const f = A.frame(el, 320, {t: 14, r: 40, b: 30, l: 54});
  const x = d3.scaleBand().domain(d.map((e) => e.m)).range([0, f.iw]).padding(0.3);
  const y = d3.scaleLinear().domain([0, (d3.max(d, (e) => e.total) || 1) * 1.08]).nice().range([f.ih, 0]);
  const ys = d3.scaleLinear().domain([0, 0.5]).range([f.ih, 0]);
  A.axes(f, x, y, A.money, A.mon);
  f.g.append('g').attr('class', 'au-ax').selectAll('text').data([0, 0.25, 0.5]).join('text').attr('x', f.iw + 8).attr('y', (v) => ys(v)).attr('dy', '0.32em').text(d3.format('.0%'));
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.m)).attr('width', x.bandwidth()).attr('rx', 3).attr('fill', A.C.lav), (e) => y(e.total), (e) => f.ih - y(e.total), f.ih, play);
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.m)).attr('width', x.bandwidth()).attr('rx', 3).attr('fill', A.C.blue), (e) => y(e.att), (e) => f.ih - y(e.att), f.ih, play);
  const xc = (e) => x(e.m) + x.bandwidth() / 2;
  f.g.append('line').attr('x1', 0).attr('x2', f.iw).attr('y1', ys(0.3)).attr('y2', ys(0.3)).attr('stroke', A.C.fu).attr('stroke-width', 1).attr('stroke-dasharray', '4 4').attr('opacity', 0.6);
  const path = f.g.append('path').datum(d).attr('fill', 'none').attr('stroke', A.C.fu).attr('stroke-width', 2.5).attr('stroke-linejoin', 'round').attr('d', d3.line().x(xc).y((e) => ys(e.share)));
  A.sweep(path, play);
  f.g.append('g').selectAll('circle').data(d).join('circle').attr('cx', xc).attr('cy', (e) => ys(e.share)).attr('r', 3.5).attr('fill', '#fff').attr('stroke', A.C.fu).attr('stroke-width', 2);
  A.hover(f, el, d, (i) => xc(d[i]), (e) => [A.mon(e.m), 'All revenue Klaviyo recorded: ' + A.money(e.total), 'Credited to email and SMS: ' + A.money(e.att), 'Share: ' + d3.format('.1%')(e.share), 'Dashed line: the 30% target']);
});

/* 01 · daily revenue through the sale */
dash.draw('dailyChart', (el) => {
  const r = A.rows('daily'); if (!r) { A.blank(el, 'daily'); return; }
  const play = A.take(el);
  const d = r.map((x) => ({day: x.day, total: +x.total, att: +x.attributed, share: +x.total ? +x.attributed / +x.total : 0}));
  const f = A.frame(el, 320, {t: 14, r: 40, b: 30, l: 54});
  const x = d3.scaleBand().domain(d.map((e) => e.day)).range([0, f.iw]).padding(0.2);
  const y = d3.scaleLinear().domain([0, (d3.max(d, (e) => e.total) || 1) * 1.08]).nice().range([f.ih, 0]);
  const ys = d3.scaleLinear().domain([0, Math.max(0.5, d3.max(d, (e) => e.share) || 0)]).nice().range([f.ih, 0]);
  A.axes(f, x, y, A.money, A.day);
  f.g.append('g').attr('class', 'au-ax').selectAll('text').data(ys.ticks(3)).join('text').attr('x', f.iw + 8).attr('y', (v) => ys(v)).attr('dy', '0.32em').text(d3.format('.0%'));
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.day)).attr('width', x.bandwidth()).attr('rx', 2).attr('fill', A.C.lav), (e) => y(e.total), (e) => f.ih - y(e.total), f.ih, play);
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.day)).attr('width', x.bandwidth()).attr('rx', 2).attr('fill', A.C.blue), (e) => y(e.att), (e) => f.ih - y(e.att), f.ih, play);
  const xc = (e) => x(e.day) + x.bandwidth() / 2;
  const path = f.g.append('path').datum(d).attr('fill', 'none').attr('stroke', A.C.fu).attr('stroke-width', 2).attr('stroke-linejoin', 'round').attr('d', d3.line().x(xc).y((e) => ys(e.share)));
  A.sweep(path, play);
  A.hover(f, el, d, (i) => xc(d[i]), (e) => [A.day(e.day), 'All revenue Klaviyo recorded: ' + A.money(e.total), 'Credited to email and SMS: ' + A.money(e.att), 'Share: ' + d3.format('.1%')(e.share)]);
});

/* 02 · orders and unique buyers */
dash.draw('ordersChart', (el) => {
  const r = A.rows('monthly'); if (!r) { A.blank(el, 'monthly'); return; }
  const play = A.take(el);
  const d = r.map((x) => ({m: x.month, o: +x.orders, b: +x.buyers}));
  const f = A.frame(el, 300, {t: 14, r: 12, b: 30, l: 50});
  const x = d3.scaleBand().domain(d.map((e) => e.m)).range([0, f.iw]).padding(0.3);
  const y = d3.scaleLinear().domain([0, (d3.max(d, (e) => e.o) || 1) * 1.08]).nice().range([f.ih, 0]);
  A.axes(f, x, y, A.int, A.mon);
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.m)).attr('width', x.bandwidth()).attr('rx', 3).attr('fill', A.C.lav), (e) => y(e.o), (e) => f.ih - y(e.o), f.ih, play);
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.m)).attr('width', x.bandwidth()).attr('rx', 3).attr('fill', A.C.blue), (e) => y(e.b), (e) => f.ih - y(e.b), f.ih, play);
  A.hover(f, el, d, (i) => x(d[i].m) + x.bandwidth() / 2, (e) => [A.mon(e.m), 'Orders: ' + A.int(e.o), 'Unique buyers: ' + A.int(e.b), 'Orders per buyer: ' + (e.b ? (e.o / e.b).toFixed(2) : '0')]);
});

/* 02 · started checkout by tracking source */
dash.draw('trackingChart', (el) => {
  const r = A.rows('tracking'); if (!r) { A.blank(el, 'tracking'); return; }
  const play = A.take(el), keys = ['shopify', 'ground', 'triple'], cols = [A.C.blue, A.C.indigo, A.C.gray], labs = ['Shopify', 'Ground (API)', 'Triple Whale'];
  const d = r.map((x) => ({w: x.week, shopify: +x.shopify, ground: +x.ground, triple: +x.triple}));
  const f = A.frame(el, 300, {t: 14, r: 12, b: 30, l: 50});
  const x = d3.scalePoint().domain(d.map((e) => e.w)).range([0, f.iw]);
  const y = d3.scaleLinear().domain([0, (d3.max(d, (e) => Math.max(e.shopify, e.ground, e.triple)) || 1) * 1.1]).nice().range([f.ih, 0]);
  A.axes(f, x, y, A.int, A.day);
  keys.forEach((k, i) => {
    const p = f.g.append('path').datum(d).attr('fill', 'none').attr('stroke', cols[i]).attr('stroke-width', 2.5).attr('stroke-linejoin', 'round').attr('d', d3.line().x((e) => x(e.w)).y((e) => y(e[k])));
    A.sweep(p, play);
  });
  A.hover(f, el, d, (i) => x(d[i].w), (e) => ['Week of ' + A.day(e.w)].concat(keys.map((k, i) => labs[i] + ': ' + A.int(e[k]))));
});

/* 03 · list growth */
dash.draw('growthChart', (el) => {
  const r = A.rows('monthly'); if (!r) { A.blank(el, 'monthly'); return; }
  const play = A.take(el);
  const d = r.map((x) => ({m: x.month, subs: +x.subs, unsub: +x.unsubscribes, sms: +x.sms_subs}));
  const f = A.frame(el, 300, {t: 14, r: 12, b: 30, l: 50});
  const x = d3.scaleBand().domain(d.map((e) => e.m)).range([0, f.iw]).padding(0.3);
  const y = d3.scaleLinear().domain([0, (d3.max(d, (e) => e.subs) || 1) * 1.1]).nice().range([f.ih, 0]);
  A.axes(f, x, y, A.int, A.mon);
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.m)).attr('width', x.bandwidth()).attr('rx', 3).attr('fill', A.C.lav), (e) => y(e.sms), (e) => f.ih - y(e.sms), f.ih, play);
  const xc = (e) => x(e.m) + x.bandwidth() / 2;
  const p1 = f.g.append('path').datum(d).attr('fill', 'none').attr('stroke', A.C.blue).attr('stroke-width', 2.5).attr('d', d3.line().x(xc).y((e) => y(e.subs)));
  f.g.append('path').datum(d).attr('fill', 'none').attr('stroke', A.C.fu).attr('stroke-width', 2).attr('stroke-dasharray', '5 4').attr('d', d3.line().x(xc).y((e) => y(e.unsub)));
  A.sweep(p1, play);
  f.g.append('g').selectAll('circle').data(d).join('circle').attr('cx', xc).attr('cy', (e) => y(e.subs)).attr('r', 3).attr('fill', A.C.blue);
  A.hover(f, el, d, (i) => xc(d[i]), (e) => [A.mon(e.m), 'New email subscribers: ' + A.int(e.subs), 'Email unsubscribes: ' + A.int(e.unsub), 'New SMS subscribers: ' + A.int(e.sms)]);
});

/* 03 · form rates from the facts rows */
dash.draw('formsChart', (el) => {
  const r = A.rows('facts'); if (!r) { A.blank(el, 'facts'); return; }
  const pick = (k) => r.find((d) => d.key === k);
  const items = [['form_bfcm_rate', 'Black Friday sign-up'], ['form_holiday_rate', 'Holiday 15% sign-up'], ['form_kits_rate', 'Holiday Kits sign-up']].map(([k, label]) => { const row = pick(k); return row ? {label, value: +row.value, text: row.display, sub: row.source.indexOf('88,645') >= 0 ? '88,645 views' : '', color: A.C.blue} : null; }).filter(Boolean);
  A.hbar(el, items, A.take(el), {max: 12});
});

/* 04 · welcome series by email */
dash.draw('welcomeChart', (el) => {
  const r = A.rows('welcome'); if (!r) { A.blank(el, 'welcome'); return; }
  const play = A.take(el);
  const d = r.map((x) => ({e: x.email, rec: +x.recipients, open: +x.open_rate, click: +x.click_rate, buyers: +x.buyers, rev: +x.revenue, rpr: +x.rpr}));
  const f = A.frame(el, 280, {t: 20, r: 40, b: 30, l: 40});
  const x = d3.scaleBand().domain(d.map((e) => e.e)).range([0, f.iw]).padding(0.24);
  const x1 = d3.scaleBand().domain(['rpr', 'buyers']).range([0, x.bandwidth()]).padding(0.14);
  const y = d3.scaleLinear().domain([0, (d3.max(d, (e) => e.rpr) || 1) * 1.15]).nice().range([f.ih, 0]);
  const yb = d3.scaleLinear().domain([0, (d3.max(d, (e) => e.buyers) || 1) * 1.15]).nice().range([f.ih, 0]);
  A.axes(f, x, y, (v) => '$' + v, (v) => v);
  f.g.append('g').attr('class', 'au-ax').selectAll('text').data(yb.ticks(3)).join('text').attr('x', f.iw + 8).attr('y', (v) => yb(v)).attr('dy', '0.32em').text(A.int);
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.e) + x1('rpr')).attr('width', x1.bandwidth()).attr('rx', 3).attr('fill', A.C.blue), (e) => y(e.rpr), (e) => f.ih - y(e.rpr), f.ih, play);
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.e) + x1('buyers')).attr('width', x1.bandwidth()).attr('rx', 3).attr('fill', A.C.indigo), (e) => yb(e.buyers), (e) => f.ih - yb(e.buyers), f.ih, play);
  f.g.append('g').selectAll('text').data(d).join('text').attr('x', (e) => x(e.e) + x1('rpr') + x1.bandwidth() / 2).attr('y', (e) => y(e.rpr) - 5).attr('text-anchor', 'middle').attr('font-size', 11).attr('font-weight', 700).attr('fill', A.C.blue).text((e) => '$' + e.rpr.toFixed(2));
  A.hover(f, el, d, (i) => x(d[i].e) + x.bandwidth() / 2, (e) => [e.e, A.int(e.rec) + ' recipients, ' + e.open + '% opened, ' + e.click + '% clicked', 'Buyers: ' + A.int(e.buyers), 'Revenue: ' + A.money(e.rev) + ' ($' + e.rpr.toFixed(2) + ' per recipient)']);
});

/* 04 · the automations table */
dash.draw('flowsBody', (el) => {
  const r = A.rows(A.flowWin === '12m' ? 'flows_12m' : 'flows'); el.replaceChildren(); if (!r) return;
  r.filter((x) => +x.recipients >= 1000).forEach((x) => {
    const tr = document.createElement('tr'); if (x.status === 'draft') tr.className = 'draft';
    const cells = [x.flow, null, x.stage, x.channel, x.recipients_d, x.channel === 'sms' ? '\u2014' : A.pct(+x.open_rate), (+x.click_rate).toFixed(2) + '%', (+x.unsub_rate).toFixed(2) + '%', (+x.bounce_rate).toFixed(2) + '%', A.int(+x.buyers), x.revenue_d, '$' + (+x.rpr).toFixed(2)];
    cells.forEach((v, i) => {
      const td = document.createElement('td');
      if (i === 1) { const s = document.createElement('span'); s.className = 'au-pill' + (x.status === 'draft' ? ' draft' : ''); s.textContent = x.status; td.append(s); } else td.textContent = v;
      tr.append(td);
    });
    el.append(tr);
  });
});

/* 05 · audiences */
dash.draw('audChart', (el) => {
  const r = A.rows('audiences'); if (!r) { A.blank(el, 'audiences'); return; }
  const k = A.audMode, rows = r.slice().sort((a, b) => +b[k] - +a[k]).slice(0, 12);
  const short = (s) => s.replace(' (KL)', '').replace('All Loyalty Members: Email: Bronze, Silver and Gold', 'Loyalty members').replace('All Email Subscribers (Explicitly Subscribed)', 'All email subscribers').replace('Engaged ', '').replace('(Non-Purchaser)', 'non-purchasers').replace('(Purchaser)', 'purchasers');
  const text = (x) => (k === 'click_rate' ? (+x[k]).toFixed(2) + '%' : k === 'rpr' ? '$' + (+x[k]).toFixed(2) : A.int(+x[k]));
  A.hbar(el, rows.map((x) => ({label: short(x.audience), value: +x[k], text: text(x), sub: A.int(+x.sends) + ' campaigns, ' + A.money(+x.revenue), color: x.kind === 'non-purchaser' ? A.C.gray : x.kind === 'loyalty' ? A.C.indigo : A.C.blue})), A.take(el), k === 'click_rate' ? {ref: A.BENCH_CLICK} : {});
});

/* 05 · campaign cadence over twelve months */
dash.draw('cadenceChart', (el) => {
  const r = A.rows('campaigns_monthly'); if (!r) { A.blank(el, 'campaigns_monthly'); return; }
  const play = A.take(el);
  const d = r.slice().sort((a, b) => (a.month < b.month ? -1 : 1)).map((x) => ({m: x.month, email: +x.email, sms: +x.sms, rec: +x.recipients, rev: +x.revenue, click: +x.click_rate, open: +x.open_rate}));
  const f = A.frame(el, 300, {t: 14, r: 44, b: 30, l: 40});
  const x = d3.scaleBand().domain(d.map((e) => e.m)).range([0, f.iw]).padding(0.3);
  const y = d3.scaleLinear().domain([0, (d3.max(d, (e) => e.email + e.sms) || 1) * 1.1]).nice().range([f.ih, 0]);
  const yc = d3.scaleLinear().domain([0, 1.2]).range([f.ih, 0]);
  A.axes(f, x, y, A.int, A.mon);
  f.g.append('g').attr('class', 'au-ax').selectAll('text').data([0, 0.6, 1.2]).join('text').attr('x', f.iw + 8).attr('y', (v) => yc(v)).attr('dy', '0.32em').text((v) => v.toFixed(1) + '%');
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.m)).attr('width', x.bandwidth()).attr('rx', 3).attr('fill', A.C.lav), (e) => y(e.email + e.sms), (e) => f.ih - y(e.email + e.sms), f.ih, play);
  A.grow(f.g.append('g').selectAll('rect').data(d).join('rect').attr('x', (e) => x(e.m)).attr('width', x.bandwidth()).attr('rx', 3).attr('fill', A.C.blue), (e) => y(e.email), (e) => f.ih - y(e.email), f.ih, play);
  const xc = (e) => x(e.m) + x.bandwidth() / 2;
  f.g.append('line').attr('x1', 0).attr('x2', f.iw).attr('y1', yc(A.BENCH_CLICK)).attr('y2', yc(A.BENCH_CLICK)).attr('stroke', A.C.fu).attr('stroke-width', 1).attr('stroke-dasharray', '4 4').attr('opacity', 0.6);
  const path = f.g.append('path').datum(d).attr('fill', 'none').attr('stroke', A.C.fu).attr('stroke-width', 2.5).attr('stroke-linejoin', 'round').attr('d', d3.line().x(xc).y((e) => yc(e.click)));
  A.sweep(path, play);
  f.g.append('g').selectAll('circle').data(d).join('circle').attr('cx', xc).attr('cy', (e) => yc(e.click)).attr('r', 3.5).attr('fill', '#fff').attr('stroke', A.C.fu).attr('stroke-width', 2);
  A.hover(f, el, d, (i) => xc(d[i]), (e) => [A.mon(e.m), A.int(e.email) + ' email and ' + A.int(e.sms) + ' SMS campaigns to ' + A.int(e.rec), 'Campaign revenue: ' + A.money(e.rev), 'Email opens ' + e.open.toFixed(1) + '%, clicks ' + e.click.toFixed(2) + '%', 'Dashed line: the 1.2% click benchmark']);
});

/* 05 · top campaigns */
dash.draw('topList', (el) => {
  const r = A.rows(A.campWin === '12m' ? 'top_campaigns_12m' : 'top_campaigns'); el.replaceChildren(); if (!r) { el.textContent = '—'; return; }
  r.slice(0, 8).forEach((x, i) => {
    const a = document.createElement('a');
    if (x.creative) a.href = '#creatives-grid';
    const n = document.createElement('span'); n.className = 'r'; n.textContent = i + 1;
    const t = document.createElement('span'); t.className = 't'; t.textContent = x.campaign;
    const s = document.createElement('small'); s.textContent = 'Sent ' + A.day(x.sent) + ' to ' + A.int(+x.recipients) + ', ' + (+x.click_rate).toFixed(2) + '% clicked, $' + (+x.rpr).toFixed(2) + ' per email' + (x.creative ? '. Creative below' : ''); t.append(s);
    const v = document.createElement('span'); v.className = 'v'; v.textContent = A.money(+x.revenue);
    a.append(n, t, v); el.append(a);
  });
});

/* 05 · captured creatives */
dash.draw('shots', (el) => {
  const r = A.rows('creatives'); el.replaceChildren(); if (!r) { el.textContent = '—'; return; }
  r.forEach((x) => {
    if (!/^\/_blob\//.test(x.url)) return;
    const fig = document.createElement('figure'); fig.style.margin = '0';
    const img = document.createElement('img'); img.className = 'au-shot au-shot-tall'; img.src = x.url; img.width = 800; img.height = 1000; img.loading = 'lazy';
    img.alt = x.campaign + ' email as sent on ' + A.day(x.sent_at.slice(0, 10)) + ', subject line ' + x.subject;
    const cap = document.createElement('p'); cap.className = 'au-cap';
    cap.textContent = x.campaign + ' · ' + A.day(x.sent_at.slice(0, 10)) + (x.revenue ? ' · ' + x.revenue_d : '') + ' · “' + x.subject + '”';
    fig.append(img, cap); el.append(fig);
  });
});
