const fs = require('fs');
const path = require('path');

const root = process.cwd();
const rootPkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const workspaceGlobs = rootPkg.workspaces || [];

function globToDirs(glob) {
  // very small glob support: foo/* -> list directories under foo
  if (glob.endsWith('/*')) {
    const base = path.join(root, glob.slice(0, -2));
    if (!fs.existsSync(base)) return [];
    return fs.readdirSync(base).filter(name => fs.statSync(path.join(base, name)).isDirectory()).map(d => path.join(base, d));
  }
  // fallback: if path exists and is dir
  const p = path.join(root, glob);
  return fs.existsSync(p) && fs.statSync(p).isDirectory() ? [p] : [];
}

const pkgDirs = new Set();
workspaceGlobs.forEach(g => globToDirs(g).forEach(d => pkgDirs.add(d)));

const pkgs = {};
[...pkgDirs].forEach(dir => {
  const pj = path.join(dir, 'package.json');
  if (fs.existsSync(pj)) {
    const j = JSON.parse(fs.readFileSync(pj, 'utf8'));
    pkgs[j.name || path.basename(dir)] = { dir, pkg: j };
  }
});

console.log('Found workspace packages:', Object.keys(pkgs));

// build dependency graph among workspace package names
const graph = {};
Object.keys(pkgs).forEach(name => graph[name] = new Set());

function addDepsFromField(name, field) {
  if (!field) return;
  Object.keys(field).forEach(dep => {
    if (dep in pkgs) {
      graph[name].add(dep);
    }
  });
}

Object.entries(pkgs).forEach(([name, info]) => {
  const p = info.pkg;
  addDepsFromField(name, p.dependencies);
  addDepsFromField(name, p.devDependencies);
  addDepsFromField(name, p.peerDependencies);
});

console.log('\nWorkspace dependency graph (edges from -> to):');
Object.entries(graph).forEach(([k, s]) => {
  if (s.size) console.log('  ', k, '->', [...s].join(', '));
});

// detect cycles with DFS
const visited = {};
const stack = [];
const cycles = [];

function dfs(node) {
  visited[node] = 1; // visiting
  stack.push(node);
  for (const nei of graph[node]) {
    if (!visited[nei]) dfs(nei);
    else if (visited[nei] === 1) {
      // found cycle: slice from nei in stack
      const idx = stack.indexOf(nei);
      const cycle = stack.slice(idx).concat(nei);
      cycles.push(cycle);
    }
  }
  stack.pop();
  visited[node] = 2; // done
}

Object.keys(graph).forEach(n => { if (!visited[n]) dfs(n); });

if (cycles.length) {
  console.log('\nDetected workspace cycles:');
  cycles.forEach(c => console.log('  ', c.join(' -> ')));
  process.exitCode = 2;
} else {
  console.log('\nNo workspace cycles detected');
}
