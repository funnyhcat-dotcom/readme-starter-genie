const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs, generate, detectInstall, tree } = require('../src');

test('parse args supports force and validates values', () => {
  const opts = parseArgs(['--output', 'README.md', '--force']);
  assert.equal(opts.output, 'README.md');
  assert.equal(opts.force, true);
  assert.throws(() => parseArgs(['--output']), /requires a value/);
});

test('generate readme from package', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rg-'));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'demo', description: 'Demo project', bin: { demo: 'src/index.js' }, scripts: { test: 'node --test' } }));
  const md = generate(dir);
  assert.match(md, /# demo/);
  assert.match(md, /Demo project/);
  assert.match(md, /demo --help/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('detect install for python and docker projects', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rg-'));
  fs.writeFileSync(path.join(dir, 'requirements.txt'), 'pytest');
  assert.equal(detectInstall(null, dir, 'demo'), 'pip install -r requirements.txt');
  fs.unlinkSync(path.join(dir, 'requirements.txt'));
  fs.writeFileSync(path.join(dir, 'Dockerfile'), 'FROM scratch');
  assert.equal(detectInstall(null, dir, 'demo'), 'docker build -t demo .');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('tree excludes node_modules', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rg-'));
  fs.mkdirSync(path.join(dir, 'node_modules'));
  fs.writeFileSync(path.join(dir, 'a.txt'), 'a');
  assert.deepEqual(tree(dir), ['a.txt']);
  fs.rmSync(dir, { recursive: true, force: true });
});
