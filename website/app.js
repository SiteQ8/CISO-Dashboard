// Address of the API. While it is localhost, only a page that is opened on localhost asks it. All others read the files in data/.
const API = 'http://localhost:8000';
const mine = (host) => ['localhost', '127.0.0.1', '[::1]'].includes(host);
const asks = mine(location.hostname) || !mine(new URL(API).hostname);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (n) => Math.round(n * 100) + '%';
const day = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(d).toLocaleDateString('en-GB', { timeZone: 'UTC', ...o }).replace(/\bSept\b/, 'Sep');
const saved = (v) => { try { return v ? localStorage.setItem('source', v) : localStorage.getItem('source'); } catch { return null; } };

let useApi = false;
async function read(url) {
  try { const r = await fetch(url, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; }
}
const get = (path, file) => read(useApi ? API + path : `data/${file}.json`);

// ---------- tables ----------
const level = (s) => (s === 'Critical' ? `<span class="late">${s}</span>` : esc(s));
const due = (r) => (r.status !== 'Accepted' && r.target_date < new Date().toISOString().slice(0, 10) ? `<span class="late">${day(r.target_date)}<small>overdue</small></span>` : day(r.target_date));
const tables = {
  't-vulns': { path: '/vulns/top?limit=12', file: 'vulns_top', none: 'No vulnerability is open.', first: (a, b) => b.exploited - a.exploited || b.cvss - a.cvss, cols: [
    ['Asset', 'asset'], ['Score', 'cvss', (r) => (r.cvss >= 9 ? `<span class="late">${r.cvss.toFixed(1)}</span>` : r.cvss.toFixed(1))],
    ['Exploit', 'exploited', (r) => (r.exploited ? 'known' : 'none')], ['Open for', 'age_days', (r) => `<span class="nb">${r.age_days} days</span>`], ['CVE', 'cve', (r) => `<span class="nb">${esc(r.cve)}</span>`], ['Team', 'owner'], ['State', 'status', (r) => `<span class="nb">${esc(r.status)}</span>`]] },
  't-vendors': { path: '/thirdparty', file: 'thirdparty', none: 'No vendor has been assessed.', sort: { col: 1, dir: -1 }, cols: [
    ['Vendor', 'vendor'], ['Risk', 'risk_score', (r) => Math.round(r.risk_score * 100)], ['Tier', 'tier', (r) => `<span class="nb">${esc(r.tier)}</span>`], ['Open issues', 'issues_open'], ['Late fixes', 'sla_breaches'], ['Last assessed', 'last_assessed', (r) => `<span class="nb">${day(r.last_assessed)}</span>`]] },
  't-risks': { path: '/risk/register', file: 'risk_register', none: 'The register is empty.', sort: { col: 1, dir: -1 }, cols: [
    ['Risk', 'title'], ['Score', 'score'], ['Owner', 'owner'], ['Likelihood', 'likelihood'], ['Impact', 'impact'], ['State', 'status', (r) => `<span class="nb">${esc(r.status)}</span>`], ['Due', 'target_date', (r) => `<span class="nb">${due(r)}</span>`]] },
  't-alerts': { path: '/alerts/top', file: 'alerts_top', none: 'No alert fired.', sort: { col: 2, dir: -1 }, cols: [
    ['Rule', 'rule'], ['Day', 'last_24h'], ['Week', 'last_7d'], ['Level', 'criticality', (r) => level(r.criticality)]] },
};
const LEVELS = ['Low', 'Medium', 'High', 'Critical'];
function table(id) {
  const t = tables[id], n = t.sort?.col, dir = t.sort?.dir;
  const value = (r) => { const v = r[t.cols[n][1]]; return LEVELS.includes(v) ? LEVELS.indexOf(v) : v; };
  const rows = n === undefined ? [...t.rows].sort(t.first) : [...t.rows].sort((a, b) => dir * (typeof value(a) === 'string' ? value(a).localeCompare(value(b)) : value(a) - value(b)));
  $(id).innerHTML = `<thead><tr>${t.cols.map(([h], i) => `<th scope="col"${i === n ? ` aria-sort="${dir > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-col="${i}">${h}</button></th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${t.cols.map(([, k, f], i) => { const c = f ? f(r) : esc(r[k]); return i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`; }).join('')}</tr>`).join('') || `<tr><td colspan="${t.cols.length}">${t.none}</td></tr>`}</tbody>`;
}
Object.keys(tables).forEach((id) => $(id).addEventListener('click', (e) => {
  const b = e.target.closest('[data-col]');
  if (!b) return;
  const t = tables[id], col = +b.dataset.col;
  t.sort = { col, dir: t.sort?.col === col ? -t.sort.dir : 1 };
  table(id);
  $(id).querySelector(`[data-col="${col}"]`).focus();
}));

// ---------- charts ----------
const label = (x, y, t, W, on) => { const half = t.length * (on ? 5 : 3.6); return `<text${on ? ' class="on"' : ''} x="${Math.min(x, W - half)}" y="${y}" text-anchor="middle">${t}</text>`; };   // the last one stays inside the box
const room = (box) => Math.max(160, box.clientWidth);   // a box that is still being laid out has no width
const step = (max) => [1, 2, 5, 10, 20, 50, 100, 200, 500].find((s) => max / s <= 4) || Math.ceil(max / 4);
const grid = (ticks, y, left, W) => ticks.map((t) => `<line class="grid" x1="${left}" x2="${W}" y1="${y(t.at)}" y2="${y(t.at)}"/><text x="${left - 8}" y="${y(t.at) + 4}" text-anchor="end">${t.text}</text>`).join('');
const slots = (n, left, w, H, tip) => (i) => `<rect class="hit" x="${left + i * w}" y="0" width="${w}" height="${H}" data-tip="${esc(tip(i))}"/>`;

function columns(box, rows) {
  const W = room(box), H = 240, left = 32, foot = 28, top = 20, w = (W - left) / rows.length, bar = Math.min(24, w * .6), r = Math.min(4, bar / 2);
  const s = step(Math.max(...rows.map((x) => x.all))), max = Math.ceil(Math.max(...rows.map((x) => x.all)) / s) * s;
  const y = (v) => top + (H - top - foot) * (1 - v / max), every = Math.ceil(52 / w), high = rows.reduce((a, b, i) => (b.all > rows[a].all ? i : a), 0);
  const hit = slots(rows.length, left, w, H, (i) => `Week from ${day(rows[i].from, { day: 'numeric', month: 'long' })}|${rows[i].all} incidents, ${rows[i].critical} critical`);
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Incidents in each of the last ${rows.length} weeks. The most were ${rows[high].all}, the last week had ${rows.at(-1).all}.">${grid(Array.from({ length: max / s + 1 }, (_, i) => ({ at: i * s, text: i * s })), y, left, W)}${rows.map((x, i) => {
    const a = left + i * w + (w - bar) / 2, mid = y(x.critical), up = y(x.all), base = x.critical ? mid - 2 : y(0);
    return `<g class="slot">${hit(i)}${x.critical ? `<rect class="crit" x="${a}" y="${mid}" width="${bar}" height="${y(0) - mid}"/>` : ''}<path class="rest" d="M${a} ${base}V${up + r}Q${a} ${up} ${a + r} ${up}H${a + bar - r}Q${a + bar} ${up} ${a + bar} ${up + r}V${base}Z"/>${i === high || i === rows.length - 1 ? label(a + bar / 2, up - 6, String(x.all), W, true) : ''}${(rows.length - 1 - i) % every ? '' : label(a + bar / 2, H - 8, day(x.from, { day: 'numeric', month: 'short' }), W)}</g>`;
  }).join('')}</svg>`;
}
function line(box, rows) {
  const W = room(box), H = 240, left = 44, foot = 28, top = 20, w = (W - left) / rows.length, x = (i) => left + (i + .5) * w;
  const lo = Math.floor(Math.min(...rows.map((r) => r.coverage)) * 10) / 10, y = (v) => top + (H - top - foot) * (1 - (v - lo) / (1 - lo)), every = Math.ceil(36 / w);
  const ticks = Array.from({ length: Math.round((1 - lo) * 10) + 1 }, (_, i) => ({ at: lo + i / 10, text: pct(lo + i / 10) })), month = (m, o) => day(m + '-01', o);
  const hit = slots(rows.length, left, w, H, (i) => `${month(rows[i].month, { month: 'long', year: 'numeric' })}|${pct(rows[i].coverage)} of devices`), last = rows.length - 1;
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Share of devices patched in time over ${rows.length} months, from ${pct(rows[0].coverage)} to ${pct(rows[last].coverage)}.">${grid(ticks, y, left, W)}<path class="run" d="${rows.map((r, i) => `${i ? 'L' : 'M'}${x(i)} ${y(r.coverage)}`).join('')}"/>${rows.map((r, i) => `<g class="slot">${hit(i)}${i === last ? `<circle class="dot" cx="${x(i)}" cy="${y(r.coverage)}" r="5"/>${label(x(i), y(r.coverage) - 12, pct(r.coverage), W, true)}` : ''}${(last - i) % every ? '' : label(x(i), H - 8, month(r.month, { month: 'short' }), W)}</g>`).join('')}</svg>`;
}
const tip = $('tip');
document.addEventListener('pointermove', (e) => {
  const t = e.target.dataset?.tip;
  tip.hidden = !t;
  if (!t) return;
  const [head, body] = t.split('|'), b = document.createElement('b');
  b.textContent = head; tip.replaceChildren(b, body);
  tip.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)) + 'px';
  tip.style.top = Math.max(8, e.clientY - tip.offsetHeight - 14) + 'px';
});

let weeks, months;
const draw = () => { if (weeks) columns($('i-chart'), weeks); if (months) line($('p-chart'), months); };
let width = innerWidth;
addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; draw(); } });

// ---------- the page ----------
async function show() {
  const want = asks ? saved() || 'api' : 'files';
  useApi = want === 'api' && (await read(API + '/health')) !== null;
  $('pick').hidden = !asks;
  $('source').value = want;
  $('from').textContent = want === 'api' && !useApi ? `The API at ${new URL(API).host} does not answer, so they are read from the sample files.` : '';

  const [k, inc, comp, patch] = await Promise.all([get('/kpis', 'kpis'), get('/incidents', 'incidents'), get('/compliance', 'compliance'), get('/patch/coverage', 'patch_coverage')]);
  if (k) {
    $('sample').hidden = k.sample === false;
    $('strip').hidden = k.sample === false && !$('from').textContent;
    $('k-risk').textContent = Math.round(k.overall_risk * 100);
    $('k-meter').value = k.overall_risk * 100;
    $('k-open').textContent = `${k.open_findings} findings are open, and ${k.critical_open} of them are critical.`;
    $('k-sla').textContent = pct(k.patch_sla_compliance);
    $('k-detect').textContent = k.mean_time_to_detect_hours + ' hours';
    $('k-respond').textContent = k.mean_time_to_respond_hours + ' hours';
    $('k-when').textContent = 'Updated ' + new Date(k.last_updated).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  if (inc?.length) {
    const sum = (a, f) => a.reduce((n, d) => n + d[f], 0);
    weeks = [];
    for (let i = inc.length; i >= 7 && weeks.length < 12; i -= 7) { const w = inc.slice(i - 7, i); weeks.unshift({ from: w[0].date, all: sum(w, 'incidents'), critical: sum(w, 'critical') }); }
    $('i-say').textContent = `${sum(inc, 'incidents')} in the last ${inc.length} days, ${sum(inc, 'critical')} of them critical.`;
    $('i-rows').innerHTML = weeks.map((w) => `<tr><th scope="row">${day(w.from)}</th><td>${w.critical}</td><td>${w.all}</td></tr>`).join('');
  }
  if (comp) {
    const by = Object.groupBy ? Object.groupBy(comp, (c) => c.framework) : comp.reduce((o, c) => ((o[c.framework] ||= []).push(c), o), {});
    $('c-rows').innerHTML = Object.entries(by).map(([f, parts]) => {
      const mean = parts.reduce((n, c) => n + c.score, 0) / parts.length, low = parts.reduce((a, b) => (b.score < a.score ? b : a));
      return `<li><div><span>${esc(f)}</span><span>${pct(mean)}</span></div><progress max="100" value="${mean * 100}" aria-label="${esc(f)}"></progress><p>${esc(low.domain)} is lowest, at ${pct(low.score)}.</p></li>`;
    }).join('');
  }
  if (patch?.length) {
    months = patch.slice(-12);
    $('p-say').textContent = `${pct(months.at(-1).coverage)} in ${day(months.at(-1).month + '-01', { month: 'long' })}, ${pct(months[0].coverage)} in ${day(months[0].month + '-01', { month: 'long' })}.`;
    $('p-rows').innerHTML = months.map((m) => `<tr><th scope="row">${day(m.month + '-01', { month: 'long', year: 'numeric' })}</th><td>${pct(m.coverage)}</td></tr>`).join('');
  }
  draw();
  await Promise.all(Object.entries(tables).map(async ([id, t]) => { t.rows = await get(t.path, t.file) || []; table(id); }));
  const v = tables['t-vendors'].rows, r = tables['t-risks'].rows, now = new Date().toISOString().slice(0, 10);
  const late = r.filter((x) => x.status !== 'Accepted' && x.target_date < now).length;
  $('v-say').textContent = `${v.length} vendors, scored from 0 to 100. The higher the score, the higher the risk.`;
  $('r-say').textContent = `${r.length} risks, scored as likelihood times impact.${late ? ` ${late === 1 ? 'One is' : late + ' are'} past the date set for it.` : ''}`;
}
$('source').addEventListener('change', (e) => { saved(e.target.value); show(); });
show();
