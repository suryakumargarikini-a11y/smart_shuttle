import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
async function filesIn(relative) {
  const entries = await readdir(path.join(root, relative), { withFileTypes: true });
  const nested = await Promise.all(entries.map(async entry => {
    const target = path.join(relative, entry.name);
    return entry.isDirectory() ? filesIn(target) : [target];
  }));
  return nested.flat();
}
const files = [...await filesIn('src'), ...await filesIn('tests'), ...(await readdir(root)).filter(name => name.endsWith('.mjs'))];
const problems = [];
for (const file of files.filter(name => /\.(?:mjs|js)$/.test(name))) {
  const full = path.join(root, file);
  const parsed = spawnSync(process.execPath, ['--check', full], { encoding: 'utf8' });
  if (parsed.status !== 0) problems.push(parsed.stderr || 'Syntax error in ' + file);
  const source = await readFile(full, 'utf8');
  for (const match of source.matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const target = path.resolve(path.dirname(full), match[1]);
    if (!(await stat(target).catch(() => null))?.isFile()) problems.push(file + ' references missing module ' + match[1]);
  }
}
const template = await readFile(path.join(root, 'src/template.html'), 'utf8');
const ids = [...template.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
for (const id of new Set(ids)) {
  if (ids.indexOf(id) !== ids.lastIndexOf(id)) problems.push('Duplicate HTML id ' + id);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else console.log('Passed JavaScript syntax, relative module resolution and unique template ID checks.');
