// Exercise the real Chat store with controlled API promises; no browser or live service required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';

const require = createRequire(import.meta.url);
let backend = [];
let listSessions = async () => backend;
const services = { mode: 'api', core: { chat: {
  listSessions: (...args) => listSessions(...args),
} } };
const source = readFileSync(new URL('../src/stores/useChatStore.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const module = { exports: {} };
vm.runInNewContext(compiled, {
  module, exports: module.exports, console, crypto: globalThis.crypto,
  require(name) {
    if (name === '@/services/registry') return { services };
    if (name === '@/stores/useTeamStore') return { useTeamStore: { getState: () => ({ activeTeamId: 'team' }) } };
    if (name === '@/stores/useAsyncTaskStore') return {};
    return require(name);
  },
});
const { useChatStore: store, clearChatSession } = module.exports;
const session = (text) => ({ id: 'conversation', title: 'Saved conversation', messages: [{ id: 'answer', content: text }] });

backend = [session('private project answer')];
await store.getState().loadSessions('reader', 'team');
assert.equal(store.getState().sessions[0].messages[0].content, 'private project answer');

let finish;
listSessions = () => new Promise(resolve => { finish = resolve; });
const refreshing = store.getState().loadSessions('reader', 'team', { force: true });
assert.equal(store.getState().sessions.length, 0, 'A permission refresh must hide cached answers before requesting history');
finish([session('access revoked')]);
await refreshing;
assert.equal(store.getState().sessions[0].messages[0].content, 'access revoked');
assert.equal(store.getState().activeSessionId, 'conversation', 'The selected conversation should be retained');
console.log('PASS permission refresh clears and replaces old answers');

clearChatSession();
let oldResponse;
listSessions = () => new Promise(resolve => { oldResponse = resolve; });
const old = store.getState().loadSessions('reader', 'team');
listSessions = async () => [session('access revoked')];
await store.getState().loadSessions('reader', 'team', { force: true });
oldResponse([session('late private answer')]);
await old;
assert.equal(store.getState().sessions[0].messages[0].content, 'access revoked', 'An old request must not restore revoked content');
console.log('PASS stale history cannot overwrite a permission refresh');

listSessions = async () => { throw new Error('controlled offline failure'); };
await store.getState().loadSessions('reader', 'team', { force: true });
assert.equal(store.getState().sessions.length, 0, 'A failed permission refresh must not restore the cached body');
assert.equal(store.getState().historyStatus, 'error');
console.log('PASS refresh failure leaves revoked content hidden');
