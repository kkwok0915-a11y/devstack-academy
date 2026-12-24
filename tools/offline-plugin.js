import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Not part of the offline copy: large files that people download on purpose
const LEFT_OUT = [/^downloads\//, /\.map$/, /^sw\.js$/];

// Writes sw.js into the finished site, with the list of files that a phone should keep.
export function offlinePlugin() {
  return {
    name: 'offline',
    apply: 'build',
    async writeBundle({ dir }) {
      const names = (await readdir(dir, { recursive: true, withFileTypes: true }))
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1).replaceAll('\\', '/'))
        .filter((name) => !LEFT_OUT.some((pattern) => pattern.test(name)))
        .toSorted();

      const hash = createHash('sha256');
      for (const name of names) hash.update(name).update(await readFile(join(dir, name)));

      const files = names.map((name) => (name === 'index.html' ? '/' : `/${name}`));
      const template = await readFile(new URL('sw.js', import.meta.url), 'utf8');
      await writeFile(
        join(dir, 'sw.js'),
        template
          .replace("'__VERSION__'", `'${hash.digest('hex').slice(0, 12)}'`)
          .replace("'__FILES__'", JSON.stringify(files))
      );
    },
  };
}
