import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inflateRawSync } from 'node:zlib';
import { EXAMPLE_APPS, WORKBOOKS } from '../src/data/workbooks.js';
import { pack, projects } from '../tools/downloads-plugin.js';

// Reads a zip file through its list at the end, as programs do
function unzip(file) {
  const end = file.length - 22;
  assert.equal(file.readUInt32LE(end), 0x06054b50);
  const files = {};
  let at = file.readUInt32LE(end + 16);
  for (let i = 0; i < file.readUInt16LE(end + 10); i += 1) {
    const [packed, size, nameLength] = [file.readUInt32LE(at + 20), file.readUInt32LE(at + 24), file.readUInt16LE(at + 28)];
    const name = file.toString('utf8', at + 46, at + 46 + nameLength);
    const start = file.readUInt32LE(at + 42);
    const data = start + 30 + file.readUInt16LE(start + 26) + file.readUInt16LE(start + 28);
    files[name] = inflateRawSync(file.subarray(data, data + packed));
    assert.equal(files[name].length, size);
    at += 46 + nameLength;
  }
  return files;
}

test('every download is a complete zip file with a guide, and without leftovers', async () => {
  const names = await projects();
  const linked = [...Object.values(WORKBOOKS), ...Object.values(EXAMPLE_APPS)].map(({ zip }) => zip.replace('.zip', ''));
  assert.deepEqual(names.toSorted(), linked.toSorted());
  for (const name of names) {
    const files = unzip(await pack(name));
    assert.ok(files[`${name}/README.md`].includes('## Start'), name);
    for (const path of Object.keys(files)) {
      assert.ok(path.startsWith(`${name}/`) && !/node_modules|\/target\/|\.build|\/\.env$/.test(path), path);
    }
  }
});
