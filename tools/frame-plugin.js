import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const NAME = 'virtual:frame';
const file = (path) => fileURLToPath(new URL(`../src/frame/${path}`, import.meta.url));

// `import page from 'virtual:frame'` gives you the whole practice frame as one text: a page
// with its program inside. A sandboxed frame cannot load files from our own address, and this
// way it also works offline.
export function framePlugin() {
  return {
    name: 'practice-frame',
    resolveId: (id) => (id === NAME ? `\0${NAME}` : null),
    async load(id) {
      if (id !== `\0${NAME}`) return null;
      for (const path of ['index.js', 'compile.js', 'helpers.js', 'next.js', 'frame.html']) {
        this.addWatchFile(file(path));
      }
      const { output } = [
        await build({
          configFile: false,
          logLevel: 'warn',
          // The development version of React explains mistakes in plain words.
          mode: 'development',
          define: { 'process.env.NODE_ENV': '"development"' },
          build: {
            write: false,
            minify: true,
            lib: { entry: file('index.js'), formats: ['iife'], name: 'frame' },
          },
        }),
      ].flat()[0];
      const program = output[0].code.replaceAll('</script', '<\\/script').replaceAll('<!--', '<\\!--');
      const page = await readFile(file('frame.html'), 'utf8');
      return `export default ${JSON.stringify(page.replace('/* CODE */', () => program))}`;
    },
  };
}
