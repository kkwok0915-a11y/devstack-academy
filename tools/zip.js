import { crc32, deflateRawSync } from 'node:zlib';

// Writes a zip file. The format is old and simple: every file with a short header, and a
// list of all files at the end. files: [{ name, data, isProgram }]
const VERSION = 20;
const UTF8 = 0x0800;
const DEFLATE = 8;
const DAY = ((2026 - 1980) << 9) | (12 << 5) | 24; // always the same, so equal files give equal zips

function record(signature, fields) {
  const parts = [Buffer.from([0x50, 0x4b, ...signature])];
  for (const [size, value] of fields) {
    const part = Buffer.alloc(size);
    if (size === 2) part.writeUInt16LE(value);
    else part.writeUInt32LE(value >>> 0);
    parts.push(part);
  }
  return Buffer.concat(parts);
}

export function zip(files) {
  const contents = [];
  const list = [];
  let offset = 0;

  for (const { name, data, isProgram } of files) {
    const path = Buffer.from(name);
    const packed = deflateRawSync(data, { level: 9 });
    const about = [
      [2, VERSION], [2, UTF8], [2, DEFLATE], [2, 0], [2, DAY],
      [4, crc32(data)], [4, packed.length], [4, data.length], [2, path.length], [2, 0],
    ];
    const head = Buffer.concat([record([3, 4], about), path]);
    const mode = (0o100000 | (isProgram ? 0o755 : 0o644)) << 16;
    list.push(
      record([1, 2], [[2, (3 << 8) | VERSION], ...about, [2, 0], [2, 0], [2, 0], [4, mode], [4, offset]]),
      path
    );
    contents.push(head, packed);
    offset += head.length + packed.length;
  }

  const index = Buffer.concat(list);
  const end = record([5, 6], [
    [2, 0], [2, 0], [2, files.length], [2, files.length], [4, index.length], [4, offset], [2, 0],
  ]);
  return Buffer.concat([...contents, index, end]);
}
