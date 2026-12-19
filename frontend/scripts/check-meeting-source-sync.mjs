// Real Team store, deferred API boundaries: status refresh must preserve edits and authority.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';

const require = createRequire(import.meta.url);
let states = { minute: { status: 'processing', reason: null } }, finish;
let fetch = async () => states, spaceLoads = 0;
const module = { exports: {} };
const services = { mode: 'api', core: { team: { meetingSourceStates: (...args) => fetch(...args) } } };
const source = readFileSync(new URL('../src/stores/useTeamStore.ts', import.meta.url), 'utf8');
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
} }).outputText, {
  module, exports: module.exports, console,
  require(name) {
      if (name === '@/stores/useBotSettingsStore') return { clearBotSettingsSession() {} };
    if (name === '@/services/registry') return { services };
    if (name === '@/stores/useSpaceStore') return { clearSpaceSession() {}, useSpaceStore: { getState: () => ({
      loadedForUserId: 'owner', loadedForTeamId: 'team', async loadSpace() { spaceLoads += 1; },
    }) } };
    return require(name);
  },
});
const store = module.exports.useTeamStore;
const project = { id: 'project', description: 'unsaved form must not be reset',
  dataSources: [{ id: 'minute', kind: 'meeting', provider: 'feishu_minutes', externalRefId: 'url' }],
};
store.setState({ teams: [{ id: 'team', projects: [project] }], activeTeamId: 'team', loadedForUserId: 'owner' });
const current = () => store.getState().teams[0].projects[0];
await store.getState().refreshMeetingSources('owner', 'team', 'project');
assert.equal(current().meetingSourceStates.minute.status, 'processing');
assert.equal(current().description, project.description);
assert.equal(spaceLoads, 0);
states = { minute: { status: 'ready', reason: null } };
await store.getState().refreshMeetingSources('owner', 'team', 'project');
await store.getState().refreshMeetingSources('owner', 'team', 'project');
assert.equal(current().meetingSourceStates.minute.status, 'ready');
assert.equal(spaceLoads, 1, 'Ready transition refreshes Space once');
console.log('PASS progress updates the real source rows and refreshes Space only on readiness');

fetch = () => new Promise(resolve => { finish = resolve; });
const pending = store.getState().refreshMeetingSources('owner', 'team', 'project');
store.setState({ teams: [{ id: 'team', projects: [{ ...current(), dataSources: [], meetingSourceStates: {} }] }] });
finish(states); await pending;
assert.equal(Object.keys(current().meetingSourceStates).length, 0, 'Late results cannot restore an unbound source');
console.log('PASS unbinding during a status request cannot restore old source state');

store.setState({ teams: [{ id: 'team', projects: [project] }] });
const oldUser = store.getState().refreshMeetingSources('owner', 'team', 'project');
store.setState({ loadedForUserId: 'reader' });
finish(states); await oldUser;
assert.equal(current().meetingSourceStates, undefined);
console.log('PASS results from a previous account cannot overwrite the current workspace');

store.setState({ loadedForUserId: 'owner' });
const disposed = store.getState().refreshMeetingSources('owner', 'team', 'project', () => false);
finish(states); await disposed;
assert.equal(current().meetingSourceStates, undefined);
console.log('PASS leaving the source page cancels late presentation updates');
