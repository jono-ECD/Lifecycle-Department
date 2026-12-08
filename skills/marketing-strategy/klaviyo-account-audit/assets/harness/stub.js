/* local stand-in for the dashboard runtime: enough to run every draw against the data files */
window.dash = (() => {
  const files = {facts:'facts.json', monthly:'monthly.csv', daily:'daily.csv', tracking:'tracking.csv', flows:'flows.json', welcome:'welcome.csv', audiences:'audiences.csv', top_campaigns:'top_campaigns.csv', creatives:'creatives.json'};
  const store = {}, draws = {};
  const api = {
    data: (id) => store[id] ? {status: 'ok', data: store[id]} : {status: 'missing', data: []},
    draw: (id, fn) => { if (fn) { draws[id] = fn; return; } document.querySelectorAll('[data-draw="' + id + '"]').forEach((el) => { try { draws[id](el); } catch (e) { console.error('draw ' + id + ' threw: ' + (e.stack || e)); } }); },
    calc: () => {}, loader: () => {}, onData: (fn) => fn(), setLink: () => {}, params: () => ({}), colors: [],
    _load: async () => { for (const [id, f] of Object.entries(files)) { const t = await (await fetch(f)).text(); store[id] = f.endsWith('.json') ? JSON.parse(t) : d3.csvParse(t); } },
    _run: () => { Object.keys(draws).forEach((id) => api.draw(id)); },
  };
  return api;
})();
