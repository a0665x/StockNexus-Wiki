// Run after staging or in a fresh checkout. Inspect the Git release, including renamed sprites.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const cwd = path.resolve(__dirname, '..');
const index = execFileSync('git', ['ls-files', '--stage', '-z'], {cwd, encoding:'utf8'});
const files = new Map(index.split('\0').filter(Boolean).map(row => {
  const [entry, file] = row.split('\t');
  return [file, entry.split(' ')[1]];
}));

// Blob IDs from the five Paperclip / ClipLab avatars in the first Arena release.
const avatars = new Set([
  '2b877617da837cbc5399bb9e315a7ea7397336b9', 'c83b649dc5d7f7bba05420503c14fdf3c78081c7',
  'da113f9881a825dada2415dab2552b3a2ef5c1f0', '227a9cb34254a46aa59c555e1ee3d4a422f48a73',
  '02d3ff0cb4ae608680cb3deca6c2438fb0574b80'
]);
for (const [file, hash] of files) {
  assert.ok(!avatars.has(hash), 'Retired avatar in ' + file);
  assert.doesNotMatch(file, /^dist\/arena-(assets\/|characters\/.*\.png$)/);
  assert.doesNotMatch(file, /^(?:design\/.*\.(?:png|jpe?g|webp|gif)|\.impeccable\/review\/.*)$/i);
}
const models = ['cosmos-scene.glb', 'atelier-motion.json', 'atelier-galaxy.png'];
for (const form of ['cloud','egg','pear','pillow','round','triangle']) {
  models.push('atelier-' + form + '.png', 'atelier-' + form + '-motions.png');
}
assert.deepEqual([...files.keys()].filter(f => f.startsWith('dist/arena-models/')).sort(),
  models.map(f => 'dist/arena-models/' + f).sort());
const source = 'design/arena-cosmos-v4/';
const inputs = ['layout.json', 'cosmos-scene.blend', 'atelier-prompts.json', 'galaxy-prompt.json', 'runtime-provenance.json'];
assert.deepEqual([...files.keys()].filter(f => f.startsWith('design/arena-')).sort(),
  inputs.map(f => source + f).sort());
const provenance = require('../design/arena-cosmos-v4/runtime-provenance.json');
for (const file of [...provenance.prompts, ...provenance.assets.map(asset => asset.path)]) {
  assert.ok(files.has(file), file);
}
for (const {path: file, bytes, sha256} of provenance.assets) {
  const data = readFileSync(path.join(cwd, file));
  assert.equal(data.length, bytes, file);
  assert.equal(createHash('sha256').update(data).digest('hex'), sha256, file);
}
console.log('PASS Arena release files, scene sources and runtime assets');
