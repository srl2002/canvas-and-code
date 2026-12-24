// npm run build: turns src/ into js/site.js, js/world.js, css/style.css and the text inside index.html.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url),
  read = (f) => readFile(f, 'utf8');
const shared = { bundle: true, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning' };
const credit = { js: '/* Built from src/ with "npm run build". To change the words on the site, edit content.js instead. */' };
await Promise.all([
  build({ ...shared, entryPoints: ['src/main.jsx'], outfile: 'js/site.js', minify: true, banner: credit }),
  build({ ...shared, entryPoints: ['src/world/world.js'], outfile: 'js/world.js', minify: true, banner: credit }),
  build({ ...shared, entryPoints: ['src/prerender.jsx'], outfile: 'node_modules/.cache/prerender.cjs', platform: 'node', format: 'cjs' }),
]);

const font = (await readFile(require.resolve('@fontsource/reenie-beanie/files/reenie-beanie-latin-400-normal.woff2'))).toString('base64');
const sheets = await Promise.all(
  [
    require.resolve('@astryxdesign/core/reset.css'),
    require.resolve('@astryxdesign/core/astryx.css'),
    require.resolve('@astryxdesign/theme-neutral/theme.css'),
    'src/style.css',
  ].map(read),
);
await writeFile(
  'css/style.css',
  '/* Built from src/style.css with "npm run build". */\n' +
    sheets.join('\n') +
    `\n@font-face { font-family: "Reenie Beanie"; font-display: swap; src: url(data:font/woff2;base64,${font}) format("woff2"); }\n`,
);

// Put the words in index.html as well, so they show before any script runs and search engines can read them.
const words = vm.runInNewContext(`${await read('js/content.js')}\n${await read('js/blog-data.js')}\n({site:SITE, posts:BLOGS})`);
const html = await read('index.html'),
  page = require('../node_modules/.cache/prerender.cjs').prerender(words);
await writeFile(
  'index.html',
  html.replace(/(<div id="root">)[\s\S]*(<\/div><!-- end of page -->)/, (_, a, b) => a + page + b),
);
