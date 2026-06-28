#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');

function parseArgs(argv) {
  const opts = { dir: process.cwd(), output: 'README.generated.md', print: false, force: false, help: false, version: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--version' || arg === '-v') opts.version = true;
    else if (arg === '--dir') opts.dir = requireValue(argv, ++i, '--dir');
    else if (arg.startsWith('--dir=')) opts.dir = arg.slice('--dir='.length);
    else if (arg === '--output' || arg === '-o') opts.output = requireValue(argv, ++i, '--output');
    else if (arg.startsWith('--output=')) opts.output = arg.slice('--output='.length);
    else if (arg === '--print') opts.print = true;
    else if (arg === '--force') opts.force = true;
    else throw new Error(`Unknown option: ${arg}`);
  }
  opts.dir = path.resolve(opts.dir);
  return opts;
}

function requireValue(argv, index, flag) {
  const value = argv[index];
  if (!value || value.startsWith('--')) throw new Error(`${flag} requires a value.`);
  return value;
}

function help() {
  return `readme-starter-genie\n\nGenerate a practical README from project files.\n\nUsage:\n  readme-starter-genie [--dir path] [--output README.md] [--print] [--force]\n\nOptions:\n  --force   Overwrite output file if it already exists.\n`;
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function tree(dir, prefix = '', depth = 2) {
  if (depth < 0) return [];
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
      .filter(e => !['node_modules', '.git', 'coverage'].includes(e.name))
      .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name))
      .slice(0, 40);
  } catch { return []; }
  const lines = [];
  for (const entry of entries) {
    lines.push(prefix + entry.name + (entry.isDirectory() ? '/' : ''));
    if (entry.isDirectory()) lines.push(...tree(path.join(dir, entry.name), prefix + '  ', depth - 1));
  }
  return lines;
}

function detectInstall(pkg, dir, name) {
  if (pkg) return 'npm install';
  if (fs.existsSync(path.join(dir, 'requirements.txt'))) return 'pip install -r requirements.txt';
  if (fs.existsSync(path.join(dir, 'Dockerfile'))) return `docker build -t ${name} .`;
  return 'Add your installation command here.';
}

function generate(dir) {
  dir = path.resolve(dir);
  const pkg = readJson(path.join(dir, 'package.json'));
  const name = pkg?.name || path.basename(dir);
  const description = pkg?.description || 'A useful open source project.';
  const scripts = pkg?.scripts || {};
  const bin = pkg?.bin ? Object.keys(pkg.bin)[0] : 'your-command';
  const envExample = fs.existsSync(path.join(dir, '.env.example'));
  return `# ${name}\n\n${description}\n\n## Features\n\n- Simple to install\n- Practical defaults\n- Friendly command-line usage\n\n## Installation\n\n\`\`\`bash\n${detectInstall(pkg, dir, name)}\n\`\`\`\n\n## Usage\n\n\`\`\`bash\n${bin} --help\n\`\`\`\n\n${Object.keys(scripts).length ? `## Scripts\n\n${Object.entries(scripts).map(([k, v]) => `- \`${k}\`: \`${v}\``).join('\n')}\n\n` : ''}${envExample ? '## Environment Variables\n\nCopy `.env.example` to `.env` and update values.\n\n' : ''}## Project Structure\n\n\`\`\`txt\n${tree(dir).join('\n')}\n\`\`\`\n\n## License\n\nMIT\n`;
}

function main(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) { console.log(help()); return 0; }
  if (opts.version) { console.log(require('../package.json').version); return 0; }
  if (!fs.existsSync(opts.dir) || !fs.statSync(opts.dir).isDirectory()) throw new Error(`Directory not found: ${opts.dir}`);
  const markdown = generate(opts.dir);
  if (opts.print) { console.log(markdown); return 0; }
  const out = path.resolve(opts.dir, opts.output);
  if (fs.existsSync(out) && !opts.force) throw new Error(`${opts.output} already exists. Use --force to overwrite.`);
  fs.writeFileSync(out, markdown);
  console.log(`Generated ${path.relative(process.cwd(), out)}`);
  return 0;
}

if (require.main === module) {
  try { process.exitCode = main(); } catch (error) { console.error(`Error: ${error.message}`); process.exitCode = 1; }
}

module.exports = { parseArgs, generate, tree, detectInstall, main };
