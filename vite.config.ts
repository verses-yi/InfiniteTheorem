import {createHash} from 'node:crypto';
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {defineConfig} from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  base: '/',
  build: {target: 'safari17', sourcemap: false},
  plugins: [vue(), {
    name: 'expression-offline-shell',
    apply: 'build',
    closeBundle() {
      const assets = ['index.html','manifest.webmanifest',
        ...readdirSync('dist/assets').map(name => 'assets/' + name),
        ...readdirSync('dist/icons').map(name => 'icons/' + name),
      ].sort();
      const hash = createHash('sha256');
      for (const asset of assets) hash.update(asset).update(readFileSync('dist/' + asset));
      const worker = readFileSync('tools/offline-worker.js','utf8');
      hash.update(worker);
      writeFileSync('dist/sw.js',worker
        .replace('BUILD_REVISION',hash.digest('hex').slice(0,16))
        .replace('PRECACHE_URLS',JSON.stringify(assets.map(name => '/' + name))));
    },
  }],
});
