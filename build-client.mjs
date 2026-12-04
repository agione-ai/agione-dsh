import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
const result = await build({
  absWorkingDir: fileURLToPath(root), entryPoints: ['client-source.js'],
  outfile: 'client.js', bundle: true, platform: 'browser', format: 'cjs',
  target: 'es2022', external: ['react', 'zod'], minify: true, write: false, metafile: true,
  banner: { js: `/* Built with npm run build:client. */\nwindow.__ModuleLoader__.load({id:${JSON.stringify(manifest.name)},factory(require){const module={exports:{}};` },
  footer: { js: 'return module.exports;}});' },
});
const externals = [...new Set(Object.values(result.metafile.outputs).flatMap(out => out.imports.filter(item => item.external).map(item => item.path)))].sort();
if (JSON.stringify(externals) !== '["react","zod"]') throw new Error(`Unexpected browser dependencies: ${externals.join(', ')}`);
await writeFile(new URL('client.js', root), result.outputFiles[0].contents);
