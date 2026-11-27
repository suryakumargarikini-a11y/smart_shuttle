import test from 'node:test';
import assert from 'node:assert/strict';
import {createDemoTrips, initAnalytics} from '../src/analytics.js';

test('synthetic week is deterministic with unique, bounded trip records', () => {
  const trips = createDemoTrips();
  assert.deepEqual(trips, createDemoTrips());
  assert.equal(new Set(trips.map(row => row.id)).size, trips.length);
  assert.equal(new Set(trips.map(row => row.date)).size, 7);
  assert.equal(new Set(trips.map(row => row.stop)).size, 4);
  for (const row of trips) {
    assert.match(row.id, /^SIM-\d+$/);
    assert.ok(Number.isInteger(row.wait) && row.wait >= 0);
    assert.ok(row.score >= 1 && row.score <= 5);
    assert.ok(row.occupancy >= 0 && row.occupancy <= 100);
    assert.equal(typeof row.late, 'boolean');
    assert.equal(typeof row.gps, 'boolean');
  }
});

function control(dataset = {}) {
  return { dataset, value: '', listeners: new Map(), addEventListener(name, handler) { this.listeners.set(name, handler); },
    setAttribute(name, value) { this[name] = value; }, fire(name) { this.listeners.get(name)(); } };
}
test('analytics topic navigation, combined filters and reset stay in sync', () => {
  const selectors = ['date','period','stop','day','usage'].map(key => control({key}));
  const groups = [0,1,2,3].map(group => control({group}));
  const elements = new Map(['.an-charts','.an-metrics','.an-summary','.an-export','.an-reset'].map(name => [name,control()]));
  initAnalytics({querySelector: key => elements.get(key), querySelectorAll: key => key === 'select' ? selectors : groups});
  const charts = elements.get('.an-charts');
  const chartTitles = new Set();
  for (const button of groups) {
    button.fire('click');
    assert.equal(button['aria-pressed'], 'true');
    assert.doesNotMatch(charts.innerHTML, /NaN|undefined/);
    for (const match of charts.innerHTML.matchAll(/<h4>(.*?)<\/h4>/g)) chartTitles.add(match[1]);
  }
  assert.equal(chartTitles.size, 8);
  const trips = createDemoTrips();
  selectors[0].value = trips[0].date;
  selectors[3].value = trips[0].day;
  selectors[3].fire('change');
  assert.equal(elements.get('.an-summary').textContent, trips.filter(row => row.date === trips[0].date).length + ' of ' + trips.length + ' synthetic trips');
  selectors[3].value = trips.at(-1).day;
  selectors[3].fire('change');
  assert.equal(elements.get('.an-export').disabled, true);
  assert.equal(charts.innerHTML, '');
  elements.get('.an-reset').fire('click');
  assert.equal(elements.get('.an-export').disabled, false);
  assert.equal(elements.get('.an-summary').textContent, trips.length + ' of ' + trips.length + ' synthetic trips');
});
