// Exercise actual stores with delayed transport results and real Zustand state transitions.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const tick = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => { let resolve, reject; const promise = new Promise((a,b) => { resolve=a; reject=b; }); return { promise, resolve, reject }; };
class ApiError extends Error { constructor(status,code) { super(code); this.status=status; this.code=code; } }
const sourceItem = { id:'doc', teamId:'team', title:'Doc.md', content:'original', tags:['project'], personalTags:[], sourceIds:[], revision:1, ingestState:'ready', updatedOrder:1 };
const workspace = () => ({ id:'team', name:'Team', projects:[{ id:'project', name:'Project', description:'old description' }],
  members:[{ userId:'owner',role:'owner' },{ userId:'reader',role:'member' }], externalGroups:[] });
function loadStore(name,core) {
  const services = { mode:'api', core };
  core.space ??= {}; core.team ??= {}; core.chat ??= {};
  core.space.listTags ??= async () => ({ team:['project'], personal:[] });
  core.space.listItems ??= async () => [sourceItem];
  const module = { exports:{} };
  const source = readFileSync(new URL(`../src/stores/${name}.ts`,import.meta.url),'utf8');
  const task = { enqueueTask(){return 'task';},markCompleted(){},markFailed(){} };
  vm.runInNewContext(ts.transpileModule(source,{ compilerOptions:{ module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022 } }).outputText, {
    module,exports:module.exports,console,crypto:globalThis.crypto,
    require(path) {
      if (path === '@/stores/useBotSettingsStore') return { clearBotSettingsSession() {} };
      if (path==='@/services/registry') return { services };
      if (path==='@/services/api/httpClient') return { ApiError };
      if (path==='@/stores/useAsyncTaskStore') return { useAsyncTaskStore:{ getState:()=>task,setState(){},getInitialState:()=>({tasks:[]}) } };
      if (path==='@/stores/useSpaceStore') return { clearSpaceSession(){},useSpaceStore:{ getState:()=>({}),setState(){} } };
      if (path==='@/stores/useTeamStore') return { useTeamStore:{ getState:()=>({activeTeamId:'team'}) } };
      return require(path);
    },
  });
  const store=module.exports[name];
  if(name==='useTeamStore')store.setState({teams:[workspace()],activeTeamId:'team',loadedForUserId:'owner'});
  if(name==='useSpaceStore')store.setState({items:[sourceItem],loadedForUserId:'owner',loadedForTeamId:'team',tagScope:{userId:'owner',teamId:'team'}});
  if(name==='useChatStore')store.setState({sessions:[{id:'chat',title:'old',messages:[]}],activeSessionId:'chat',loadedForUserId:'owner',loadedForTeamId:'team',historyStatus:'ready'});
  return {store,...module.exports};
}
const results=[];
async function test(id,run) {
  try {await run();results.push({id,status:'passed'});console.log('PASS',id);}
  catch(error){results.push({id,status:'failed',detail:error.message});console.log('FAIL',id,error.message);}
}
await test('project-delete-cannot-be-undone-by-an-old-team-list',async()=>{
  const pending=deferred();const {store}=loadStore('useTeamStore',{team:{listTeams:()=>pending.promise,async deleteProject(){}}});
  const old=store.getState().loadTeams('owner');await store.getState().deleteProject('team','project');
  pending.resolve([workspace()]);await old;
  assert.equal(store.getState().teams[0].projects.length,0);
});
await test('team-rename-cannot-be-overwritten-by-an-old-list',async()=>{
  const pending=deferred();const {store}=loadStore('useTeamStore',{team:{listTeams:()=>pending.promise,async renameTeam(){}}});
  const old=store.getState().loadTeams('owner');await store.getState().renameTeam('team','Updated');
  pending.resolve([workspace()]);await old;assert.equal(store.getState().teams[0].name,'Updated');
});
await test('removed-member-cannot-return-from-an-old-list',async()=>{
  const pending=deferred();const {store}=loadStore('useTeamStore',{team:{listTeams:()=>pending.promise,async removeMember(){}}});
  const old=store.getState().loadTeams('owner');await store.getState().removeMember('team','reader');
  pending.resolve([workspace()]);await old;assert.equal(store.getState().teams[0].members.length,1);
});
await test('project-description-clearing-is-sent-to-the-backend',async()=>{
  let body;const {store}=loadStore('useTeamStore',{team:{async updateProject(_t,_p,input){body=input;}}});
  await store.getState().updateProject('team','project',{name:'Project',description:''});
  assert.equal(body.description,'');
});
await test('old-account-team-mutation-cannot-change-current-member-role',async()=>{
  const pending=deferred();const {store,clearTeamSession}=loadStore('useTeamStore',{team:{updateMemberRole:()=>pending.promise}});
  const old=store.getState().updateMemberRole('team','reader','admin');clearTeamSession();
  store.setState({teams:[workspace()],activeTeamId:'team',loadedForUserId:'reader'});
  pending.resolve();await old;
  assert.equal(store.getState().teams[0].members.find(item=>item.userId==='reader').role,'member');
});
await test('old-account-created-team-cannot-enter-new-account-workspace',async()=>{
  const pending=deferred();const {store,clearTeamSession}=loadStore('useTeamStore',{team:{createTeam:()=>pending.promise}});
  const old=store.getState().createTeam({userId:'owner',name:'Private team'});clearTeamSession();
  store.setState({teams:[workspace()],activeTeamId:'team',loadedForUserId:'reader'});
  pending.resolve({...workspace(),id:'private'});await old;
  assert.equal(store.getState().teams.some(item=>item.id==='private'),false);
});
await test('deleted-chat-cannot-return-from-an-old-history-request',async()=>{
  const pending=deferred();let count=0;
  const {store}=loadStore('useChatStore',{chat:{listSessions:()=>++count===1?pending.promise:Promise.resolve([]),async deleteSession(){}}});
  const old=store.getState().loadSessions('owner','team',{force:true});await store.getState().deleteSession('chat');
  pending.resolve([{id:'chat',title:'old',messages:[]}]);await old;
  assert.equal(store.getState().sessions.length,0);
});
await test('renamed-chat-cannot-recover-the-old-title-from-history',async()=>{
  const pending=deferred();let count=0;
  const {store}=loadStore('useChatStore',{chat:{listSessions:()=>++count===1?pending.promise:Promise.resolve([{id:'chat',title:'New',messages:[]}]),async renameSession(){}}});
  const old=store.getState().loadSessions('owner','team',{force:true});await store.getState().renameSession('chat','New');
  pending.resolve([{id:'chat',title:'old',messages:[]}]);await old;
  assert.equal(store.getState().sessions.some(item=>item.title==='old'),false);
});
await test('deleted-document-cannot-return-from-an-old-space-list',async()=>{
  const pending=deferred();const {store}=loadStore('useSpaceStore',{space:{listItems:()=>pending.promise,async deleteItem(){}}});
  const old=store.getState().loadSpace('owner','team');await store.getState().deleteItem('doc');
  pending.resolve([sourceItem]);await old;assert.equal(store.getState().items.length,0);
});
await test('old-account-document-create-cannot-expose-private-content',async()=>{
  const pending=deferred();const {store,clearSpaceSession}=loadStore('useSpaceStore',{space:{createDocument:()=>pending.promise}});
  const old=store.getState().createDocument('owner','team');clearSpaceSession();
  store.setState({items:[],loadedForUserId:'reader',loadedForTeamId:'team'});
  pending.resolve({...sourceItem,id:'private',content:'Private old account data'});await old;
  assert.equal(store.getState().items.length,0);
});
await test('old-account-document-save-cannot-overwrite-current-account-data',async()=>{
  const pending=deferred();const {store,clearSpaceSession}=loadStore('useSpaceStore',{space:{updateDocument:()=>pending.promise}});
  const old=store.getState().updateDocument({itemId:'doc',userId:'owner',title:'Doc.md',content:'Private old account data'});
  await tick();clearSpaceSession();
  store.setState({items:[{...sourceItem,content:'Current reader data'}],loadedForUserId:'reader',loadedForTeamId:'team'});
  pending.resolve({...sourceItem,content:'Private old account data',revision:2});await old;
  assert.equal(store.getState().items[0].content,'Current reader data');
});
await test('old-account-personal-tag-cannot-enter-the-current-account',async()=>{
  const pending=deferred();const {store,clearSpaceSession}=loadStore('useSpaceStore',{space:{createTag:()=>pending.promise}});
  const old=store.getState().createTag('Private label','personal');clearSpaceSession();
  store.setState({items:[],loadedForUserId:'reader',loadedForTeamId:'team'});
  pending.resolve('Private label');await old;assert.equal(store.getState().personalTags.length,0);
});
await test('document-saves-are-serialized-and-use-the-latest-acknowledged-revision',async()=>{
  const pending=deferred();const calls=[];
  const {store}=loadStore('useSpaceStore',{space:{async updateDocument(body){
    calls.push(body);if(calls.length===1){await pending.promise;return {...sourceItem,content:body.content,revision:2};}
    assert.equal(body.expectedRevision,2);return {...sourceItem,content:body.content,revision:3};
  }}});
  const one=store.getState().updateDocument({itemId:'doc',userId:'owner',title:'Doc.md',content:'First'});
  const two=store.getState().updateDocument({itemId:'doc',userId:'owner',title:'Doc.md',content:'Last'});
  const outcome=two.catch(error=>error);
  await tick();
  const serial=calls.length===1;pending.resolve();await one;const error=await outcome;if(error instanceof Error)throw error;
  assert.equal(serial,true);assert.equal(store.getState().items[0].content,'Last');
});
await test('background-publication-cannot-silently-rebase-an-old-editor-draft',async()=>{
  let sent;
  const {store}=loadStore('useSpaceStore',{space:{async updateDocument(body){sent=body;throw new ApiError(409,'space_revision_conflict');}}});
  store.getState().beginEditing('doc',1);
  store.setState({items:[{...sourceItem,revision:2,content:'Other editor update'}]});
  await assert.rejects(store.getState().updateDocument({itemId:'doc',userId:'owner',title:'Doc.md',content:'Old local draft'}));
  assert.equal(sent.expectedRevision,1);assert.equal(store.getState().items[0].content,'Other editor update');
});
await test('late-acknowledgement-cannot-roll-back-a-newer-visible-revision',async()=>{
  const pending=deferred();const {store}=loadStore('useSpaceStore',{space:{updateDocument:()=>pending.promise}});
  store.getState().beginEditing('doc',1);
  const saving=store.getState().updateDocument({itemId:'doc',userId:'owner',title:'Doc.md',content:'Own update'});
  await tick();store.setState({items:[{...sourceItem,revision:3,content:'Newer update'}]});
  pending.resolve({...sourceItem,revision:2,content:'Own update'});await saving;
  assert.equal(store.getState().items[0].revision,3);
});
await test('failed-draft-is-retained-for-reopening-but-never-crosses-accounts',async()=>{
  const {store,clearSpaceSession}=loadStore('useSpaceStore',{space:{async updateDocument(){throw new ApiError(409,'space_revision_conflict');}}});
  store.getState().beginEditing('doc',1);store.getState().openItem('doc');
  await assert.rejects(store.getState().updateDocument({itemId:'doc',userId:'owner',title:'Doc.md',content:'Unsaved local work'}));
  store.getState().closeItem();store.setState({items:[{...sourceItem,revision:2,content:'Other editor work'}]});
  store.getState().openItem('doc');store.getState().beginEditing('doc',2);
  assert.equal(store.getState().documentDraft('doc').content,'Unsaved local work');
  assert.equal(store.getState().editingRevision('doc'),1);
  clearSpaceSession();store.setState({loadedForUserId:'reader',loadedForTeamId:'team'});
  assert.equal(store.getState().documentDraft('doc'),undefined);
});
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({tests:results},null,2)+'\n');
console.log(JSON.stringify({passed:results.filter(item=>item.status==='passed').length,failed:results.filter(item=>item.status==='failed').length}));
if(results.some(item=>item.status==='failed'))process.exitCode=1;
