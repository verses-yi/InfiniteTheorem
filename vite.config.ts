import {createHash} from 'node:crypto';
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,relative} from 'node:path';
import {resolve} from 'node:path';
import {defineConfig} from 'vite';
import vue from '@vitejs/plugin-vue';

const base = process.env.GITHUB_ACTIONS === 'true' ? '/InfiniteTheorem/' : '/';

function listFiles(directory, root = directory) {
  return readdirSync(directory, {withFileTypes: true}).flatMap(entry => {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) return listFiles(file, root);
    const name = relative(root, file).replaceAll('\\', '/');
    return name === 'sw.js' || name === '_headers' ? [] : [name];
  });
}

export default defineConfig(({mode})=>({
  base,
  resolve:{alias:mode==='production'?[{find:'../engine/testing.ts',replacement:resolve('engine/testing.production.ts')}]:[]},
  build: {target: 'safari17', sourcemap: false},
  plugins: [vue(), {
    name: 'expression-offline-shell',
    apply: 'build',
    writeBundle(outputOptions) {
      const outputDir = outputOptions.dir ?? 'dist';
      const assets = listFiles(outputDir).sort();
      if (!assets.includes('index.html') || !assets.includes('manifest.webmanifest')) {
        throw new Error('The offline shell requires index.html and manifest.webmanifest in the finished build output.');
      }
      const hash = createHash('sha256');
      for (const asset of assets) {
        hash.update(asset);
        hash.update(readFileSync(join(outputDir, asset)));
      }
      const worker = readFileSync('tools/offline-worker.js','utf8');
      hash.update(worker);
      writeFileSync(join(outputDir, 'sw.js'), worker
        .replace('BUILD_REVISION',hash.digest('hex').slice(0,16))
        .replace('PRECACHE_URLS',JSON.stringify(assets.map(name => base + name))));
    },
  }],
}));
