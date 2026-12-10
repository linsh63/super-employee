import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const canonical = { id: 'minutes', teamId: 'team', tags: ['project'], personalTags: [], sourceIds: [] };
const original = { ...canonical, id: 'live-original', content: 'Authorized old meeting text' };
class ApiError extends Error { constructor(status) { super('controlled denial'); this.status = status; } }
let denied = false;
const services = { mode: 'api', core: { space: {
  async listItems() { return [canonical]; }, async listTags() { return { team: ['project'], personal: [] }; },
  async getItem(id) { assert.equal(id, original.id); if (denied) throw new ApiError(404); return original; },
} } };
const module = { exports: {} };
vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/stores/useSpaceStore.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, {
  module, exports: module.exports, console,
  require(name) {
    if (name === '@/services/registry') return { services };
    if (name === '@/services/api/httpClient') return { ApiError };
    if (name === '@/stores/useAsyncTaskStore') return {};
    return require(name);
  },
});
const store = module.exports.useSpaceStore;
await store.getState().loadSpace('owner', 'team');
store.getState().openItem(original.id);
await store.getState().loadSpace('owner', 'team');
assert.equal(store.getState().activeItemId, original.id);
assert.equal(store.getState().detailOnlyItemId, original.id);
assert.equal(store.getState().items.find(item => item.id === original.id).content, original.content);
console.log('PASS an omitted but authorized original opens through a fresh detail check');
store.getState().closeItem();
assert.equal(store.getState().items.length, 1);
assert.equal(store.getState().items[0].id, canonical.id);
console.log('PASS returning to the list keeps the deduplicated list');
store.getState().openItem(original.id); denied = true;
await store.getState().loadSpace('owner', 'team');
assert.equal(store.getState().activeItemId, null);
assert.equal(store.getState().itemLoadFailure, 'unavailable');
assert.equal(store.getState().items.some(item => item.id === original.id), false);
console.log('PASS revoked historical originals remain hidden');
