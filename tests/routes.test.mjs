import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, cp, readFile, stat, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const routes = ['/', '/research/', '/experience/', '/analytics/', '/tracker/', '/survey/', '/methodology/', '/solutions/', '/about/'];

test('build emits linked HTML, unique metadata and a complete sitemap', async t => {
  const temp = await mkdtemp(path.join(tmpdir(), 'shuttlesync-test-'));
  t.after(() => rm(temp, { recursive:true, force:true }));
  await cp(path.join(root, 'src'), path.join(temp, 'src'), { recursive:true });
  const buildInputs = (await readdir(root)).filter(name => name.endsWith('.mjs') || name === 'package.json');
  for (const name of buildInputs) await cp(path.join(root, name), path.join(temp, name));
  execFileSync(process.execPath, ['build.mjs'], { cwd:temp, env:{ ...process.env, SITE_URL:'', VERCEL_PROJECT_PRODUCTION_URL:'campus.example.org', VERCEL_URL:'preview.example.org' } });
  const output = path.join(temp, 'dist');
  const sitemap = await readFile(path.join(output,'sitemap.xml'),'utf8');
  const indexed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const titles = new Set(), descriptions = new Set();
  for (const route of routes) {
    const page = await readFile(path.join(output, route, 'index.html'),'utf8');
    assert.doesNotMatch(page, /@@[A-Z]+@@/);
    titles.add(page.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(page.match(/<meta name="description" content="([^"]+)"/)[1]);
    const canonical = new URL(page.match(/<link rel="canonical" href="([^"]+)"/)[1]);
    assert.equal(canonical.origin,'https://campus.example.org');
    assert.ok(page.includes('content="https://campus.example.org/share.png"'));
    assert.equal(canonical.pathname, route);
    assert.ok(indexed.includes(canonical.href), 'Missing canonical in sitemap: ' + route);
    const schema = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
    assert.equal(schema.url, canonical.href);
    for (const link of page.matchAll(/\s(?:src|href)="(\/[^"]*)"/g)) {
      const target = new URL(link[1], canonical);
      const file = path.join(output, target.pathname, target.pathname.endsWith('/') ? 'index.html' : '');
      assert.ok((await stat(file).catch(() => null))?.isFile(), route + ' links missing ' + target.pathname);
    }
  }
  assert.equal(titles.size, routes.length);
  assert.equal(descriptions.size, routes.length);
  assert.equal(indexed.length, routes.length);
  assert.match(await readFile(path.join(output,'robots.txt'),'utf8'), /Sitemap: https:\/\/.+\/sitemap\.xml/);
});
