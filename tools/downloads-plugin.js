import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zip } from './zip.js';

const ROOT = fileURLToPath(new URL('../downloads/', import.meta.url));
const LEFT_OUT = new Set(['node_modules', '.build', '.swiftpm', 'target', 'build', 'DerivedData', '.DS_Store', '.env', 'xcuserdata']);

async function filesIn(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  const lists = await Promise.all(
    entries
      .filter((entry) => !LEFT_OUT.has(entry.name))
      .map((entry) => (entry.isDirectory() ? filesIn(join(folder, entry.name)) : [join(folder, entry.name)]))
  );
  return lists.flat().toSorted();
}

// One zip file, with everything inside a folder of the same name
export async function pack(project) {
  const files = await filesIn(join(ROOT, project));
  return zip(
    await Promise.all(
      files.map(async (file) => ({
        name: relative(ROOT, file).replaceAll('\\', '/'),
        data: await readFile(file),
        isProgram: file.endsWith('.sh'),
      }))
    )
  );
}

export async function projects() {
  return (await readdir(ROOT, { withFileTypes: true })).filter((x) => x.isDirectory()).map((x) => x.name);
}

// Packs every folder in /downloads into a zip file next to the site.
export function downloadsPlugin() {
  return {
    name: 'downloads',
    configureServer(server) {
      server.middlewares.use('/downloads/', async (request, response, next) => {
        const project = request.url.slice(1).replace(/\.zip$/, '');
        if (!(await projects()).includes(project)) return next();
        response.setHeader('Content-Type', 'application/zip');
        return response.end(await pack(project));
      });
    },
    async writeBundle({ dir }) {
      await mkdir(join(dir, 'downloads'), { recursive: true });
      for (const project of await projects()) {
        await writeFile(join(dir, 'downloads', `${project}.zip`), await pack(project));
      }
    },
  };
}
