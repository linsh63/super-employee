// Real API adapter and Zustand logic; deterministic transports, no remote models.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const tick = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => { let resolve;const promise=new Promise(r=>{resolve=r});return {promise,resolve}; };
class ApiError extends Error {constructor(status,code){super(code);this.status=status;this.code=code;}}
const services={mode:'api',core:{}};
const item={id:'doc',teamId:'team',title:'Doc',content:'updated',revision:2,ingestState:'ready'};
const seed={...item,id:'demo-source-aaef7f8ca90e',projectId:'proj-campaign-618',type:'document',content:'seed'};
const draft={id:'draft',item_id:'doc',base_version:1};
const empty={docs:[],gaps:[],doc_count:0,gap_count:0,draft_count:0};
let transport;
function load(relative,modules={}) {
  const mod={exports:{}};
  vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/'+relative,import.meta.url),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
  }).outputText,{module:mod,exports:mod.exports,console,AbortController,DOMException,TextEncoder,URLSearchParams,
    crypto:globalThis.crypto,window:{setTimeout,clearTimeout},
    require(name){return name in modules?modules[name]:require(name)}});
  return mod.exports;
}
const apiModule=load('services/api/governanceApi.ts',{
 '@/services/registry':{services},'./httpClient':{apiRequest:(...args)=>transport(...args)},
 '@/services/mock/seed/demoSnapshot':{DEMO_SPACE_ITEMS:[seed],DEMO_TEAM:{id:'team'}},
});
const {governanceApi:api,waitForGovernanceTask:wait}=apiModule;
let scope={loadedForUserId:'owner',loadedForTeamId:'team'};
const cleanups=[];
const storeModule=load('stores/useGovernanceStore.ts',{
 '@/services/registry':{services},'@/services/api/httpClient':{ApiError},
 '@/stores/useSpaceStore':{registerSpaceSessionCleanup:fn=>cleanups.push(fn),useSpaceStore:{getState:()=>scope}},
 '@/services/api/governanceApi':apiModule,
});
const store=storeModule.useGovernanceStore;
let passed=0;
async function test(name,fn){await fn();passed++;console.log('PASS '+name);}
await test('all-governance-routes-bodies-and-idempotency-headers-match-backend',async()=>{
 const calls=[];transport=async(path,options={})=>{calls.push({path,options});return empty;};
 await api.getQueue('team',{projectId:'shared',kind:'all'});await api.getDocumentDetail('raw/id');
 await api.compileDraft('raw/id');await api.getDraft('draft');await api.applyDraft('draft',1);
 await api.dismissDraft('draft');await api.rollbackItem('doc',1,2);
 await api.setGapState('gap',{teamId:'team',projectId:'shared',status:'dismissed'});
 assert.equal(calls[0].path,'/space/governance/queue?team_id=team&kind=all&project_id=shared');
 assert.equal(calls[1].path,'/space/items/raw%2Fid/governance');
 assert.equal(calls[2].path,'/space/items/raw%2Fid/revision-drafts');
 assert.equal(calls[3].path,'/space/revision-drafts/draft');
 assert.equal(calls[4].path,'/space/revision-drafts/draft/apply');
 assert.deepEqual(JSON.parse(calls[4].options.body),{expected_base_version:1});
 assert.ok(calls[4].options.headers['Idempotency-Key']);assert.ok(calls[6].options.headers['Idempotency-Key']);
 assert.deepEqual(JSON.parse(calls[6].options.body),{target_version:1,expected_revision:2});
 assert.deepEqual(JSON.parse(calls[7].options.body),{team_id:'team',project_id:'shared',status:'dismissed'});
});
await test('queued-task-polls-exact-task-id-until-index-ready',async()=>{
 let n=0;transport=async(path)=>{assert.equal(path,'/space/tasks/server-task');return ++n<2?{...item,ingestState:'processing'}:item;};
 assert.equal((await wait('server-task',{intervalMs:1,timeoutMs:1000})).revision,2);assert.equal(n,2);
});
await test('task-timeout-gracefully-returns-pending-and-aborts-request',async()=>{
 let signal;transport=(_,{signal:s})=>{signal=s;return new Promise((_,reject)=>s.addEventListener('abort',()=>reject(new DOMException('timeout','AbortError'))));};
 assert.equal(await wait('slow',{timeoutMs:10}),null);assert.equal(signal.aborted,true);
});
await test('cancelled-poll-never-issues-a-request-with-another-session',async()=>{
 let calls=0;transport=async()=>{calls++;return {...item,ingestState:'processing'};};
 const controller=new AbortController();controller.abort();
 await assert.rejects(wait('old',{signal:controller.signal}),{name:'AbortError'});assert.equal(calls,0);
});
await test('apply-remains-busy-and-indexing-until-the-task-is-ready',async()=>{
 storeModule.clearGovernanceSession();store.setState({draftsById:{draft}});
 const ready=deferred();transport=async path=>path.endsWith('/apply')?{id:'draft',applied_version:2,task_id:'server-task'}:ready.promise;
 const pending=store.getState().applyDraft('draft',1);await tick();
 assert.equal(store.getState().applyingDraftId,'draft');assert.equal(store.getState().indexingItemId,'doc');
 ready.resolve(item);const res=await pending;
 assert.equal(res.readyItem.revision,2);assert.equal(res.indexPending,false);assert.equal(store.getState().indexingItemId,null);
});
await test('store-task-timeout-returns-pending-for-normal-revision-refresh',async()=>{
 const original=apiModule.waitForGovernanceTask;
 apiModule.waitForGovernanceTask=async()=>null;
 try {
  transport=async()=>({id:'draft',applied_version:2,task_id:'slow'});
  store.setState({draftsById:{draft}});
  const result=await store.getState().applyDraft('draft',1);
  assert.equal(result.indexPending,true);assert.equal(result.readyItem,undefined);
  assert.equal(store.getState().applyingDraftId,null);
 } finally {apiModule.waitForGovernanceTask=original;}
});
await test('rollback-waits-for-its-own-task-before-returning-new-body',async()=>{
 const ready=deferred();transport=async path=>path.endsWith('/rollback')?{id:'doc',version:3,task_id:'rollback-task'}:ready.promise;
 const pending=store.getState().rollbackItem('doc',1,2);await tick();assert.equal(store.getState().rollingBackItemId,'doc');
 ready.resolve({...item,content:'restored',revision:3});const res=await pending;assert.equal(res.readyItem.content,'restored');
});
await test('unmount-cancels-index-poll-without-setting-a-user-error',async()=>{
 store.setState({draftsById:{draft}});const ready=deferred();
 transport=async path=>path.endsWith('/apply')?{id:'draft',applied_version:2,task_id:'old-task'}:ready.promise;
 const result=store.getState().applyDraft('draft',1).catch(e=>e);await tick();storeModule.cancelGovernanceRequests();ready.resolve(item);
 assert.equal((await result).name,'AbortError');assert.equal(store.getState().error,null);assert.equal(store.getState().applyingDraftId,null);
});
await test('late-compile-response-never-enters-a-new-account',async()=>{
 const delay=deferred();transport=()=>delay.promise;
 const result=store.getState().compileDraft('doc').catch(e=>e);cleanups.forEach(fn=>fn());
 scope={loadedForUserId:'reader',loadedForTeamId:'other'};delay.resolve({...draft,proposed_content:'PRIVATE'});
 assert.equal((await result).name,'AbortError');assert.equal(Object.keys(store.getState().draftsById).length,0);
});
await test('late-queue-and-detail-responses-cannot-repopulate-after-logout',async()=>{
 const delay=deferred();transport=()=>delay.promise;
 const queue=store.getState().loadQueue('other');const detail=store.getState().loadDocumentDetail('doc');
 cleanups.forEach(fn=>fn());scope={loadedForUserId:null,loadedForTeamId:null};delay.resolve({...empty,id:'doc',title:'PRIVATE'});
 await queue;assert.equal(await detail,null);assert.equal(store.getState().queue,null);assert.equal(Object.keys(store.getState().detailsByItemId).length,0);
});
await test('fresh-detail-denial-removes-stale-governance-metadata',async()=>{
 scope={loadedForUserId:'owner',loadedForTeamId:'team'};store.setState({detailsByItemId:{doc:{id:'doc'}}});
 transport=async()=>{throw new ApiError(404,'not_found')};await store.getState().loadDocumentDetail('doc');
 assert.equal(store.getState().detailsByItemId.doc,null);
});
await test('newer-project-queue-wins-an-older-poll',async()=>{
 const old=deferred();transport=path=>path.includes('project_id=old')?old.promise:Promise.resolve({...empty,gap_count:2});
 const first=store.getState().loadQueue('team','old');await store.getState().loadQueue('team','new');old.resolve({...empty,gap_count:9});await first;
 assert.equal(store.getState().queue.gap_count,2);assert.equal(store.getState().queueScopeKey,'team:new');
});
await test('mock-apply-and-rollback-never-poll-the-real-api',async()=>{
 services.mode='mock';storeModule.clearGovernanceSession();transport=async()=>{throw Error('mock called HTTP')};
 const queue=await api.getQueue('team');assert.equal(queue.docs.length,1);
 const d=await store.getState().loadDraft(queue.docs[0].drafts[0].id);
 const applied=await store.getState().applyDraft(d.id,1);assert.ok(applied.demoContent);assert.equal(applied.indexPending,false);
 const restored=await store.getState().rollbackItem(seed.id,1,2);assert.equal(restored.demoContent,'seed');assert.equal(restored.indexPending,false);
});
console.log(JSON.stringify({passed,failed:0}));
