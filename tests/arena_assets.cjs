// Run after staging or in a fresh checkout. Inspect the Git release, including renamed sprites.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const path = require('node:path');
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
  assert.doesNotMatch(file, /^design\/arena-[^/]+\/(A-starwood|B-moonlight|clear-concepts|frosted-concepts|procedural-rejected)\.png$/);
}
const models = ['cosmos-scene.glb', 'atelier-motion.json', 'atelier-galaxy.png'];
for (const form of ['cloud','egg','pear','pillow','round','triangle']) {
  models.push('atelier-' + form + '.png', 'atelier-' + form + '-motions.png');
}
assert.deepEqual([...files.keys()].filter(f => f.startsWith('dist/arena-models/')).sort(),
  models.map(f => 'dist/arena-models/' + f).sort());
const folder = 'design/arena-assets-v1/';
const {images} = require('../design/arena-assets-v1/provenance.json');
assert.deepEqual(images.map(i => i.file), ['B.png', 'D.png']);
for (const image of images) {
  const file = folder + image.file;
  assert.ok(files.has(file), file);
  const bytes = readFileSync(path.join(cwd, file));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), image.sha256);
}
for (const file of ['arena-cosmos-v4/C-deepsky.png', 'arena-plush-v3/cast-concept.png',
                    'arena-plush-v2/plush-concepts.png', 'arena-plush-v3/p04-alternatives.png']) {
  assert.ok(files.has('design/' + file), file);
}
console.log('PASS Arena release contents, original designs and retired avatar check');
