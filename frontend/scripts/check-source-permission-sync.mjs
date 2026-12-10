import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

let refresh, revision = 1;
const counts = { spaceCleared: 0, chatCleared: 0, team: 0, history: 0 };
const auth = { currentUser: { id: 'reader', accessibleProjectIds: ['project'], ownedProjectIds: [], accessRevision: 1 } };
const chat = { activeSessionId: 'saved-chat', historyStatus: 'ready',
  async loadSessions(_user, _team, options) { assert.equal(options.force, true); counts.history += 1; },
};
const team = { activeTeamId: 'team', async loadTeams() { counts.team += 1; } };
const services = { mode: 'api', core: {
  workspace: { async listProjects() { return [{ id: 'project', role: 'member' }]; } },
  auth: { async accessRevision() { return revision; } },
} };
const store = state => ({ getState: () => state, setState: patch => Object.assign(state, patch) });
const module = { exports: {} };
const source = readFileSync(new URL('../src/hooks/usePermissionSync.ts', import.meta.url), 'utf8');
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
} }).outputText, {
  module, exports: module.exports, console,
  document: { hidden: false, addEventListener() {}, removeEventListener() {} },
  window: { setInterval(fn) { refresh = fn; return 1; }, clearInterval() {}, addEventListener() {}, removeEventListener() {} },
  require(name) {
    if (name === 'react') return { useEffect: fn => fn() };
    if (name === '@/services/registry') return { services };
    if (name === '@/services/api/httpClient') return { ApiError: class extends Error {} };
    if (name === '@/stores/useAuthStore') return { useAuthStore: store(auth) };
    if (name === '@/stores/useTeamStore') return { useTeamStore: store(team) };
    if (name === '@/stores/useChatStore') return { useChatStore: store(chat), clearChatSession() { counts.chatCleared += 1; } };
    if (name === '@/stores/useSpaceStore') return {
      useSpaceStore: store({ async loadSpace() {} }), clearSpaceSession() { counts.spaceCleared += 1; },
    };
    throw Error(name);
  },
});
const tick = () => new Promise(resolve => setImmediate(resolve));
module.exports.usePermissionSync(auth.currentUser);
await tick();
assert.equal(counts.history, 0);
revision = 2;
refresh(); await tick();
assert.equal(counts.chatCleared, 1, 'Source loss must invalidate Chat even when project membership is unchanged');
assert.equal(counts.spaceCleared, 1);
assert.equal(counts.history, 1);
assert.equal(auth.currentUser.accessibleProjectIds[0], 'project');
refresh(); await tick();
assert.equal(counts.history, 1, 'Unchanged source authority must not repeatedly clear the UI');
console.log('PASS source revocation refreshes cached answers without changing project IDs');
console.log('PASS unchanged source permissions do not repeatedly reset the UI');
