// Execute the actual settings store with delayed I/O; no server or model calls.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject};};
class ApiError extends Error {constructor(status,code){super(code);this.status=status;this.code=code;}}
const capabilities={groupQaZeroLeak:true,silentChangeMonitor:true,autoArchiveMeetings:true,permissionedFileSend:true,teamMemory:false,scheduledDigest:false};
const dto=(revision=1,autonomy='manual',caps=capabilities)=>({team_id:'team',revision,autonomy_level:autonomy,capabilities:{...caps}});
function fixture(mode='api'){
 const api={get:async()=>dto(),update:async(_t,p,r)=>({...dto(r+1),...p}),policies:async()=>[],
  decide:async()=>({}),votePolicy:async()=>({}),withdrawPolicyVote:async()=>({}),replay:async()=>[]};
 const module={exports:{}};
 vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/stores/useBotSettingsStore.ts',import.meta.url),'utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
 }).outputText,{module,exports:module.exports,console,Date,queueMicrotask,setTimeout,clearTimeout,
  require(name){
   if(name==='@/services/api/httpClient')return {ApiError};
   if(name==='@/services/api/botSettingsApi')return {botSettingsApi:api};
   if(name==='@/services/registry')return {services:{mode}};
   return require(name);
  }});
 return {api,store:module.exports.useBotSettingsStore,clear:module.exports.clearBotSettingsSession};
}
const prepare=async(f,projects=[])=>f.store.getState().load('owner','team',true,projects,projects);
let passed=0;
async function test(name,fn){await fn();passed++;console.log('PASS '+name);}
await test('switch-reflects-immediately-before-save-returns',async()=>{
 const f=fixture();await prepare(f);const network=deferred();f.api.update=()=>network.promise;
 const save=f.store.getState().update({autonomy_level:'auto'});
 assert.equal(f.store.getState().byTeam.team.autonomyLevel,'auto');assert.equal(f.store.getState().saving,true);
 network.resolve(dto(2,'auto'));await save;assert.equal(f.store.getState().saving,false);
});
await test('rapid-changes-are-not-dropped-and-save-serially-with-current-revision',async()=>{
 const f=fixture();await prepare(f);const requests=[];
 f.api.update=(team,patch,revision)=>{const response=deferred();requests.push({team,patch,revision,response});return response.promise;};
 const one=f.store.getState().update({autonomy_level:'auto'});
 const two=f.store.getState().update({autonomy_level:'full_access'});
 const three=f.store.getState().update({capabilities:{teamMemory:true}});
 const four=f.store.getState().update({capabilities:{scheduledDigest:true}});
 assert.equal(f.store.getState().byTeam.team.autonomyLevel,'full_access');
 assert.equal(f.store.getState().byTeam.team.capabilities.teamMemory,true);assert.equal(requests.length,1);
 requests[0].response.resolve(dto(2,'auto'));await tick();
 assert.equal(f.store.getState().byTeam.team.autonomyLevel,'full_access','old ack must not visibly bounce the latest selection');
 assert.equal(requests.length,2);assert.equal(requests[1].revision,2);
 assert.equal(requests[1].patch.autonomy_level,'full_access');assert.equal(requests[1].patch.capabilities.teamMemory,true);
 assert.equal(requests[1].patch.capabilities.scheduledDigest,true);
 requests[1].response.resolve(dto(3,'full_access',{...capabilities,teamMemory:true,scheduledDigest:true}));
 await Promise.all([one,two,three,four]);assert.equal(f.store.getState().revision,3);assert.equal(f.store.getState().saving,false);
});
await test('rapid-toggle-uses-current-visible-state',async()=>{
 const f=fixture();await prepare(f);const first=deferred();let calls=0;
 f.api.update=async(_t,p,r)=>{if(++calls===1)return first.promise;return dto(r+1,'manual',{...capabilities,...p.capabilities});};
 f.store.getState().toggleCapability('team','teamMemory');assert.equal(f.store.getState().byTeam.team.capabilities.teamMemory,true);
 const done=f.store.getState().update({capabilities:{teamMemory:false}});assert.equal(f.store.getState().byTeam.team.capabilities.teamMemory,false);
 first.resolve(dto(2,'manual',{...capabilities,teamMemory:true}));await done;
 assert.equal(f.store.getState().byTeam.team.capabilities.teamMemory,false);
});
await test('failure-rolls-back-to-last-acknowledged-state-and-stops-queued-writes',async()=>{
 const f=fixture();await prepare(f);const failed=deferred();let calls=0;f.api.update=()=>{calls++;return failed.promise;};
 const first=f.store.getState().update({autonomy_level:'auto'});
 const second=f.store.getState().update({capabilities:{teamMemory:true}});
 failed.reject(new TypeError('offline'));await Promise.all([first,second]);
 assert.equal(calls,1);assert.equal(f.store.getState().byTeam.team.autonomyLevel,'manual');
 assert.equal(f.store.getState().byTeam.team.capabilities.teamMemory,false);assert.equal(f.store.getState().saving,false);
 assert.ok(f.store.getState().notice);
});
await test('failed-second-write-keeps-first-server-confirmation',async()=>{
 const f=fixture();await prepare(f);const first=deferred();let calls=0;
 f.api.update=()=>++calls===1?first.promise:Promise.reject(new TypeError('offline'));
 const one=f.store.getState().update({autonomy_level:'auto'});
 const two=f.store.getState().update({capabilities:{teamMemory:true}});
 first.resolve(dto(2,'auto'));await Promise.all([one,two]);
 assert.equal(f.store.getState().byTeam.team.autonomyLevel,'auto');assert.equal(f.store.getState().revision,2);
 assert.equal(f.store.getState().byTeam.team.capabilities.teamMemory,false);
});
await test('settings-finish-without-waiting-for-a-slow-policy-refresh',async()=>{
 const f=fixture();await prepare(f,['p']);const slow=deferred();f.api.policies=()=>slow.promise;
 f.api.update=async(_t,p,r)=>dto(r+1,p.autonomy_level??'auto',{...capabilities,...p.capabilities});
 await f.store.getState().update({autonomy_level:'auto'});
 assert.equal(f.store.getState().saving,false);assert.equal(f.store.getState().byTeam.team.autonomyLevel,'auto');
 const next=f.store.getState().update({capabilities:{teamMemory:true}});
 await next;assert.equal(f.store.getState().byTeam.team.capabilities.teamMemory,true);
 slow.resolve([]);await tick();
});
await test('focus-refresh-cannot-revert-an-in-flight-selection',async()=>{
 const f=fixture();await prepare(f);const old=deferred(),save=deferred();f.api.get=()=>old.promise;
 const focus=f.store.getState().load('owner','team',true,[],[]);
 f.api.update=()=>save.promise;const change=f.store.getState().update({autonomy_level:'auto'});
 old.resolve(dto(1));await focus;assert.equal(f.store.getState().byTeam.team.autonomyLevel,'auto');
 save.resolve(dto(2,'auto'));await change;
});
await test('conflict-resyncs-without-blindly-overwriting-another-member',async()=>{
 const f=fixture();await prepare(f);const conflict=deferred();let writes=0;
 f.api.update=()=>{writes++;return conflict.promise;};f.api.get=async()=>dto(8,'manual',{...capabilities,scheduledDigest:true});
 const one=f.store.getState().update({autonomy_level:'auto'}),two=f.store.getState().update({capabilities:{teamMemory:true}});
 conflict.reject(new ApiError(409,'bot_settings_conflict'));await Promise.all([one,two]);
 assert.equal(writes,1);assert.equal(f.store.getState().revision,8);assert.equal(f.store.getState().byTeam.team.autonomyLevel,'manual');
 assert.equal(f.store.getState().byTeam.team.capabilities.scheduledDigest,true);
});
await test('queued-writes-and-late-acks-never-cross-accounts',async()=>{
 const f=fixture();await prepare(f);const delayed=deferred();let writes=0;f.api.update=()=>{writes++;return delayed.promise;};
 const old=f.store.getState().update({autonomy_level:'auto'});
 const queued=f.store.getState().update({capabilities:{teamMemory:true}});
 f.clear();await f.store.getState().load('reader','new-team',false,[],[]);
 delayed.resolve(dto(2,'auto'));await Promise.all([old,queued]);
 assert.equal(writes,1);assert.equal(f.store.getState().teamId,'new-team');assert.equal(f.store.getState().byTeam.team,undefined);
});
await test('permission-loss-cancels-queued-edits-without-leaving-an-optimistic-authorized-state',async()=>{
 const f=fixture();await prepare(f);const denied=deferred();let writes=0;f.api.update=()=>{writes++;return denied.promise;};
 const one=f.store.getState().update({autonomy_level:'auto'}),two=f.store.getState().update({capabilities:{teamMemory:true}});
 denied.reject(new ApiError(403,'team_admin_required'));await Promise.all([one,two]);
 assert.equal(writes,1);assert.equal(f.store.getState().canEdit,false);assert.equal(f.store.getState().ready,false);
 assert.equal(Object.keys(f.store.getState().byTeam).length,0);assert.equal(f.store.getState().saving,false);
});
await test('settings-and-policy-actions-do-not-cancel-each-others-responses',async()=>{
 const f=fixture();await prepare(f,['p']);const policy={id:'rule',project_id:'p',status:'active'};
 f.store.setState({policies:[policy]});const change=deferred();f.api.decide=()=>change.promise;
 f.api.update=async()=>dto(2,'auto');f.api.policies=async()=>[{...policy,status:'paused'}];
 const action=f.store.getState().decide(policy,'pause');
 await f.store.getState().update({autonomy_level:'auto'});
 assert.equal(f.store.getState().byTeam.team.autonomyLevel,'auto');
 change.resolve({...policy,status:'paused'});await action;
 assert.equal(f.store.getState().policies[0].status,'paused');assert.equal(f.store.getState().policyBusy,false);
});
await test('policy-vote-is-confirmed-without-waiting-for-a-policy-list-refresh',async()=>{
 const f=fixture();await prepare(f,['p']);const policy={id:'rule',project_id:'p',status:'proposed',my_vote:null};
 f.store.setState({policies:[policy]});f.api.votePolicy=async()=>({...policy,my_vote:'agree'});
 const list=deferred();f.api.policies=()=>list.promise;
 await f.store.getState().votePolicy(policy,'agree');
 assert.equal(f.store.getState().policies[0].my_vote,'agree');assert.equal(f.store.getState().policyBusy,false);
 list.resolve([{...policy,my_vote:'agree'}]);await tick();
});
await test('policy-refresh-before-save-cannot-overwrite-newer-policy-state',async()=>{
 const f=fixture();await prepare(f,['p']);const old=deferred();let reads=0;
 f.api.policies=()=>++reads===1?old.promise:Promise.resolve([{id:'new',project_id:'p'}]);
 const refresh=f.store.getState().refreshPolicies();f.api.update=async()=>dto(2,'auto');
 await f.store.getState().update({autonomy_level:'auto'});await tick();old.resolve([{id:'old',project_id:'p'}]);await refresh;
 assert.equal(f.store.getState().policies[0].id,'new');
});
await test('readonly-member-cannot-optimistically-enable-a-capability',async()=>{
 const f=fixture();await f.store.getState().load('reader','team',false,[],[]);let writes=0;f.api.update=async()=>{writes++;return dto(2);};
 await f.store.getState().update({autonomy_level:'full_access'});
 assert.equal(writes,0);assert.equal(f.store.getState().byTeam.team.autonomyLevel,'manual');
});
await test('unchanged-autonomy-selection-does-not-create-another-request',async()=>{
 const f=fixture();await prepare(f);let writes=0;f.api.update=async()=>{writes++;return dto(2);};
 await f.store.getState().update({autonomy_level:'manual'});assert.equal(writes,0);
});
await test('mock-settings-still-update-immediately-without-network',async()=>{
 const f=fixture('mock');await prepare(f);f.api.update=async()=>{throw Error('mock must not call backend')};
 f.store.getState().setAutonomyLevel('team','full_access');f.store.getState().toggleCapability('team','teamMemory');
 assert.equal(f.store.getState().byTeam.team.autonomyLevel,'full_access');assert.equal(f.store.getState().byTeam.team.capabilities.teamMemory,true);
});
console.log(JSON.stringify({passed,failed:0}));
