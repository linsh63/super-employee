import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const module = { exports: {} };
const source = readFileSync(new URL('../src/stores/useSpaceStore.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
} }).outputText;
const services = { mode: 'api', core: { space: {} } };
vm.runInNewContext(compiled, {
  module, exports: module.exports, console,
  require(name) {
    if (name === '@/services/registry') return { services };
    if (name === '@/services/api/httpClient') return { ApiError: class extends Error {} };
    if (name === '@/stores/useAsyncTaskStore') return {};
    return require(name);
  },
});
const { resolveSpaceItem } = module.exports;
const archive = { id: 'stable-group', sourceIds: ['old-source', 'new-source'],
  archiveMessages: [{ id: 'raw-message', sourceIds: [], text: 'Unindexed original' }],
};
assert.equal(resolveSpaceItem([archive], 'old-source'), archive);
assert.equal(resolveSpaceItem([archive], 'raw-message'), archive, 'Old raw message URLs should resolve to the stable group');
assert.equal(resolveSpaceItem([archive], 'stable-group'), archive);
console.log('PASS source and original message links resolve to the stable archive');
assert.equal(resolveSpaceItem([archive], 'unauthorized-source'), undefined);
assert.equal(resolveSpaceItem([], 'old-source'), undefined);
console.log('PASS hidden messages have no cached alias');
