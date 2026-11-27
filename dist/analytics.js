const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const stops = ['Hostel Square', 'Academic Gate', 'Library Walk', 'Sports Centre'];
const frequencies = ['Daily', 'Several days a week', 'Occasionally'];
const periods = ['Morning', 'Midday', 'Afternoon', 'Evening'];
const reasons = ['Uncertain arrivals', 'Crowded shuttles', 'Limited seating', 'Weather exposure', 'Boarding access', 'No concern'];
const hours = Array.from({ length: 12 }, (_, i) => i + 7);
const occupancyLabels = ['0–24%', '25–49%', '50–74%', '75–100%'];
const bins = ['0–4', '5–9', '10–14', '15–19', '20+'];

function randomSequence() {
  let state = 41729;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function createDemoTrips() {
  const random = randomSequence();
  const pick = values => values[Math.floor(random() * values.length)];
  const trips = [];
  for (let day = 0; day < 7; day++) {
    for (const hour of hours) {
      const peak = [8, 9, 16, 17].includes(hour);
      const volume = Math.max(1, Math.round((5 + 5 * random() + (peak ? 9 : 0)) * (day >= 5 ? 0.52 : 1)));
      for (let i = 0; i < volume; i++) {
        const wait = Math.round(1 + random() * 9 + (peak ? random() * 13 : 0) + random() * 4);
        const occupancy = Math.min(100, Math.round(17 + random() * 61 + (peak ? 23 : 0)));
        const score = Math.max(1, Math.min(5, Math.round(5.8 - wait * 0.16 + (random() - 0.5) * 2.7)));
        trips.push({
          id: 'SIM-' + String(trips.length + 1).padStart(4, '0'),
          date: '2026-09-' + String(7 + day).padStart(2, '0'),
          day: days[day], hour, period: periods[hour < 10 ? 0 : hour < 13 ? 1 : hour < 17 ? 2 : 3],
          stop: pick(stops), usage: pick([frequencies[0], ...frequencies]), wait, occupancy, score,
          late: random() < (wait > 12 ? 0.39 : 0.12),
          gps: random() < 0.8,
          reason: pick([reasons[0], ...(occupancy >= 75 ? [reasons[1], reasons[1]] : []), ...reasons])
        });
      }
    }
  }
  return trips;
}

const average = values => values.reduce((total, n) => total + n, 0) / values.length;
const median = sorted => (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
const percentage = (count, total) => Math.round(100 * count / total);
const countBy = (rows, labels, classify) => {
  const counts = new Map(labels.map(label => [label, 0]));
  for (const row of rows) {
    const key = classify(row);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return labels.map(key => [key, counts.get(key)]);
};
const palettes = ['#8465d8', '#bf8fec', '#68a9cb', '#38afa6', '#47c98d'];

function table(headers, entries) {
  return '<details class="an-table"><summary>View chart data</summary><div><table><thead><tr>' +
    headers.map(label => '<th scope="col">' + label + '</th>').join('') + '</tr></thead><tbody>' +
    entries.map(row => '<tr>' + row.map((v, i) => i ? '<td>' + v + '</td>' : '<th scope="row">' + v + '</th>').join('') + '</tr>').join('') +
    '</tbody></table></div></details>';
}

function card(title, description, visual, data) {
  return '<article class="an-chart"><h4>' + title + '</h4><p>' + description + '</p>' + visual + data + '</article>';
}
function bars(data, horizontal = false) {
  const max = Math.max(1, ...data.map(row => row[1]));
  return horizontal ? '<div class="an-bars-h" aria-hidden="true">' + data.map(([label, value]) =>
    '<div><span>' + label + '</span><i><b style="width:' + (100 * value / max) + '%"></b></i><strong>' + value + '</strong></div>').join('') + '</div>' :
    '<div class="an-bars-v" aria-hidden="true">' + data.map(([label, value]) =>
      '<div><strong>' + value + '</strong><i style="height:' + Math.round(100 * value / max) + 'px"></i><span>' + label + '</span></div>').join('') + '</div>';
}
function line(data) {
  const max = Math.max(1, ...data.map(row => row[1]));
  const xy = data.map(([, value], i) => [24 + i * (312 / 11), 125 - value / max * 99]);
  return '<svg class="an-svg" viewBox="0 0 360 150" aria-hidden="true">' +
    [26, 76, 125].map(y => '<path class="an-gridline" d="M24 ' + y + ' H336"/>').join('') +
    '<polygon points="24,125 ' + xy.map(p => p.join(',')).join(' ') + ' 336,125" fill="var(--accent)" opacity=".12"/>' +
    '<polyline fill="none" stroke="var(--accent)" stroke-width="3" points="' + xy.map(p => p.join(',')).join(' ') + '"/>' +
    xy.map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="var(--accent)"><title>' + data[i][0] + 'h · ' + data[i][1] + ' trips</title></circle>').join('') +
    '<text x="24" y="146">07:00</text><text x="164" y="146">12:00</text><text x="305" y="146">18:00</text></svg>';
}
function donut(data, total) {
  let at = 0;
  const segments = data.map(([, n], i) => {
    const start = at;
    at += n / total * 100;
    return palettes[i] + ' ' + start + '% ' + at + '%';
  }).join(',');
  const rating = average(data.flatMap(([num, count]) => Array(count).fill(num)));
  return '<div class="an-donut-area" aria-hidden="true"><div class="an-donut" style="background:conic-gradient(' + segments +
    ')"><b>' + rating.toFixed(1) + '<small>out of 5</small></b></div><ul>' + data.map(([label, value], i) =>
      '<li><i style="background:' + palettes[i] + '"></i>Grade ' + label + ' <strong>' + percentage(value, total) + '%</strong></li>').join('') + '</ul></div>';
}
function heatmap(rows) {
  const matrix = days.map(day => countBy(rows.filter(row => row.day === day), hours, row => row.hour).map(([, n]) => n));
  const max = Math.max(1, ...matrix.flat());
  return card('Weekly demand', 'Darker or brighter filled cells indicate more simulated trips.', '<div class="an-heat" aria-hidden="true"><span></span>' +
    hours.map(h => '<span>' + h + '</span>').join('') + matrix.map((values, i) => '<b>' + days[i] + '</b>' +
      values.map((v, j) => '<i style="--intensity:' + (v ? 0.2 + v / max * 0.8 : 0) + '" title="' + days[i] + ' ' + hours[j] + ':00 · ' + v + ' trips"></i>').join('')).join('') + '</div>',
    table(['Day / hour', ...hours], matrix.map((values, i) => [days[i], ...values])));
}
function scatter(rows) {
  const grouped = new Map();
  for (const row of rows) {
    const key = row.wait + '/' + row.score;
    grouped.set(key, (grouped.get(key) || 0) + 1);
  }
  const values = [...grouped].map(([key, count]) => [...key.split('/').map(Number), count]).sort((a,b) => a[0] - b[0] || a[1] - b[1]);
  const axis = [1,2,3,4,5].map(score => '<text x="4" y="' + (132 - 25 * (score-1)) + '">' + score + '</text><path class="an-gridline" d="M22 ' +
    (128 - 25 * (score-1)) + ' H337"/>').join('');
  return card('Wait versus satisfaction', 'Wait in minutes (horizontal) and rating out of five (vertical). Larger dots represent more trips.', '<svg class="an-svg" viewBox="0 0 360 154" aria-hidden="true">' +
    axis + values.map(([wait, score, count]) => '<circle fill="var(--accent)" opacity=".63" cx="' + (22 + wait * 10.5) +
      '" cy="' + (128 - 25 * (score - 1)) + '" r="' + Math.min(8, 1.5 + Math.sqrt(count)) + '"><title>' + wait + ' min · ' + score + '/5 · ' + count +
      ' trips</title></circle>').join('') + [0,10,20,30].map(n => '<text x="' + (18+n*10.5) + '" y="150">' + n + '</text>').join('') + '</svg>',
    table(['Wait (min)', 'Satisfaction', 'Trips'], values));
}
function saveCsv(rows) {
  const columns = Object.keys(rows[0]);
  const csv = [columns, ...rows.map(row => columns.map(key => row[key]))].map(row => row.map(v => '"' +
    String(v).replaceAll('"', '""') + '"').join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'shuttlesync-synthetic-filtered-trips.csv';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function initAnalytics(root) {
  const data = createDemoTrips();
  const filters = [
    ['date', 'Date', [...new Set(data.map(row => row.date))]],
    ['period', 'Time of day', periods], ['stop', 'Shuttle stop', stops], ['day', 'Weekday', days], ['usage', 'Usage frequency', frequencies]
  ];
  const groups = ['Waiting time', 'Demand', 'Student experience', 'Solution targets'];
  root.innerHTML = '<div class="an-shell"><div class="an-head"><div><h2>Mobility analytics</h2><p>Explore a synthetic week of campus shuttle trips, 7–13 September 2026.</p></div><button type="button" class="an-export">Export CSV ↓</button></div>' +
    '<p class="an-badge">DEMONSTRATION DATA — NOT VERIFIED LPU RESEARCH FINDINGS.</p><div class="an-filters">' +
    filters.map(([key, label, values]) => '<label>' + label + '<select data-key="' + key + '"><option value="">All</option>' +
      values.map(value => '<option>' + value + '</option>').join('') + '</select></label>').join('') +
    '<button type="button" class="an-reset">Reset filters</button></div>' +
    '<p class="an-summary" role="status" aria-live="polite"></p><div class="an-metrics"></div>' +
    '<div class="an-groups" role="group" aria-label="Chart topic">' + groups.map((group, i) =>
      '<button type="button" data-group="' + i + '" aria-pressed="' + (i === 0) + '">' + group + '</button>').join('') +
    '</div><div class="an-charts"></div></div>';
  const controls = [...root.querySelectorAll('select')];
  const charts = root.querySelector('.an-charts');
  const metrics = root.querySelector('.an-metrics');
  const exportButton = root.querySelector('.an-export');
  const groupButtons = [...root.querySelectorAll('[data-group]')];
  let rows = data, group = 0;
  function drawCharts() {
    charts.innerHTML = '';
    if (!rows.length) return;
    const total = rows.length;
    if (group === 0) {
      const histogram = countBy(rows, bins, row => bins[Math.min(4, Math.floor(row.wait/5))]);
      charts.innerHTML = card('Waiting-time distribution', 'Trips grouped by the number of minutes spent waiting.', bars(histogram),
        table(['Waiting time (min)', 'Trips'], histogram)) + scatter(rows);
    } else if (group === 1) {
      const hourly = countBy(rows, hours, row => row.hour);
      charts.innerHTML = card('Trips by hour', 'Number of simulated journeys beginning in each hour.', line(hourly), table(['Hour', 'Trips'], hourly)) + heatmap(rows);
    } else if (group === 2) {
      const ratings = countBy(rows, [1,2,3,4,5], row => row.score);
      const occupancy = countBy(rows, occupancyLabels, row => occupancyLabels[Math.min(3, Math.floor(row.occupancy/25))]);
      const pain = countBy(rows, reasons, row => row.reason).sort((a,b) => b[1] - a[1]);
      charts.innerHTML = card('Satisfaction ratings', 'Each trip includes a generated rating from one to five.', donut(ratings, total), table(['Rating', 'Trips'], ratings)) +
        card('Shuttle occupancy', 'Trips grouped by the percentage of seats occupied.', bars(occupancy), table(['Occupancy', 'Trips'], occupancy)) +
        card('Reported pain points', 'One illustrative concern per trip, assigned by the generator.', bars(pain, true), table(['Concern', 'Trips'], pain));
    } else {
      const baseline = average(rows.map(row => row.wait));
      const crowded = rows.filter(row => row.occupancy >= 90).length/total*100;
      const late = rows.filter(row => row.late).length/total*100;
      const satisfied = rows.filter(row => row.score >= 4).length/total*100;
      const measures = [['Mean wait',baseline,baseline*0.70,'min',30],['Crowded trips',crowded,crowded*0.75,'%',100],
        ['Late arrivals',late,late*0.70,'%',100],['Satisfied trips',satisfied,Math.max(85,satisfied),'%',100]];
      charts.innerHTML = card('Baseline and proposed targets', 'Compare the filtered synthetic baseline with design targets. The targets illustrate a future scenario and have not been observed.',
        '<div class="an-comparison"><div class="an-key"><span>Baseline</span><span>Target</span></div>' + measures.map(([label,b,t,unit,max]) =>
        '<div><b>' + label + '</b><div><i style="width:' + (b/max*100) + '%"></i><span>' + b.toFixed(1) + ' ' + unit + '</span></div><div><i style="width:' +
        (t/max*100) + '%"></i><span>' + t.toFixed(1) + ' ' + unit + '</span></div></div>').join('') + '</div>',
        table(['Measure','Baseline','Target'], measures.map(([label,b,t,unit]) => [label,b.toFixed(1)+' '+unit,t.toFixed(1)+' '+unit])));
    }
  }
  function update() {
    rows = data.filter(row => controls.every(select => !select.value || row[select.dataset.key] === select.value));
    exportButton.disabled = !rows.length;
    root.querySelector('.an-summary').textContent = rows.length ? rows.length + ' of ' + data.length + ' synthetic trips' : 'No trips match these filters. Reset filters to see the full week.';
    if (!rows.length) metrics.innerHTML = '';
    else {
      const waits = rows.map(row => row.wait).sort((a,b) => a-b);
      const rate = test => percentage(rows.filter(test).length, rows.length) + '%';
      const hourly = countBy(rows, hours, row => row.hour);
      const maxTrips = Math.max(...hourly.map(([,n]) => n));
      const peak = hourly.filter(([,n]) => n === maxTrips).map(([h]) => String(h).padStart(2,'0')+':00');
      const items = [
        ['Mean wait', average(waits).toFixed(1)+' min'], ['Median wait', median(waits)+' min'], ['Longest wait', waits.at(-1)+' min'],
        ['Daily riders¹',rate(row => row.usage === 'Daily')], ['Satisfied²',rate(row => row.score >= 4)], ['Crowded trips³',rate(row => row.occupancy >= 90)],
        ['Late arrivals',rate(row => row.late)], ['Peak hour', peak[0]+(peak.length > 1 ? '*' : '')], ['Want GPS',rate(row => row.gps)]
      ];
      metrics.innerHTML = '<dl>' + items.map(([label,value]) => '<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('') +
        '</dl><p>¹ Share of trips assigned daily users. ² Rating of 4 or 5. ³ Occupancy of at least 90%.' +
        (peak.length > 1 ? ' * Tied peak hours: '+peak.join(', ')+'.' : '') + '</p>';
    }
    drawCharts();
  }
  controls.forEach(select => select.addEventListener('change', update));
  root.querySelector('.an-reset').addEventListener('click', () => { controls.forEach(select => { select.value = ''; }); update(); });
  groupButtons.forEach(btn => btn.addEventListener('click', () => {
    group = Number(btn.dataset.group);
    groupButtons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    drawCharts();
  }));
  exportButton.addEventListener('click', () => { if (rows.length) saveCsv(rows); });
  update();
}
