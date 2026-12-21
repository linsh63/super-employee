// Execute real Zustand stores and API mappers with delayed transports; no models/network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const tick = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => { let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}; };
class ApiError extends Error { constructor(status,code) {super(code);this.status=status;this.code=code;} }
function load(relative, modules) {
  const mod={exports:{}};
  vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/'+relative,import.meta.url),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX},
  }).outputText,{module:mod,exports:mod.exports,console,crypto:globalThis.crypto,Date,window:{localStorage:{getItem(){return null},setItem(){throw Error('must not persist API state')}}},
    require(path) { if(path in modules)return modules[path]; return require(path); }});
  return mod.exports;
}
const dto = (team,revision=0) => ({team_id:team,revision,autonomy_level:'manual',capabilities:{teamMemory:false}});
const api={get:async t=>dto(t),update:async(t,p,r)=>({...dto(t,r+1),...p}),policies:async()=>[],replay:async()=>[],decide:async()=>({}),votePolicy:async()=>({status:'proposed',my_vote:'agree'}),withdrawPolicyVote:async()=>({status:'proposed',my_vote:null})};
const core={};
const modules={'@/services/api/httpClient':{ApiError},'@/services/api/botSettingsApi':{botSettingsApi:api},'@/services/registry':{services:{mode:'api',core}}};
const botModule=load('stores/useBotSettingsStore.ts',modules),bot=botModule.useBotSettingsStore;
const old=deferred();api.get=t=>t==='old'?old.promise:Promise.resolve(dto(t));
const pending=bot.getState().load('alice','old',true,['private'],['private']);
await bot.getState().load('bob','new',false,['public'],[]);
old.resolve(dto('old',99));await pending;
assert.equal(bot.getState().teamId,'new');assert.equal(bot.getState().byTeam.old,undefined);
let writes=0;api.update=async()=>{writes++;return dto('new')};
await bot.getState().update({autonomy_level:'full_access'});assert.equal(writes,0,'member cannot submit PUT');
await bot.getState().load('owner','team',true,[],['p']);
api.update=async()=>{throw new ApiError(409,'bot_settings_conflict')};api.get=async()=>dto('team',8);
await bot.getState().update({autonomy_level:'auto'});
assert.equal(bot.getState().revision,8);assert.match(bot.getState().notice,/其他成员更新/);
const stale=deferred();api.update=()=>stale.promise;
const update=bot.getState().update({autonomy_level:'auto'});botModule.clearBotSettingsSession();
await bot.getState().load('someone','another',false,[],[]);stale.resolve({...dto('team',9),autonomy_level:'full_access'});await update;
assert.equal(bot.getState().teamId,'another');assert.equal(bot.getState().byTeam.team,undefined);
botModule.clearBotSettingsSession();api.get=async()=>{throw new TypeError('offline')};
await bot.getState().load('owner','team',true,[],[]);assert.equal(bot.getState().ready,false);assert.equal(Object.keys(bot.getState().byTeam).length,0);
api.get=async t=>dto(t);let decisions=0,policyVotes=0;api.decide=async()=>{decisions++;};api.votePolicy=async()=>{policyVotes++;return {id:'x',project_id:'p',status:'proposed',my_vote:'agree'};};
await bot.getState().load('member','team',false,['p'],[]);await bot.getState().decide({id:'x',project_id:'p'},'approve');assert.equal(decisions,0);
await bot.getState().votePolicy({id:'x',project_id:'p',status:'proposed',my_vote:null},'agree');assert.equal(policyVotes,1,'project member can vote on proposed policy');
await bot.getState().load('owner','team',true,[],['p']);const policyDelay=deferred();api.decide=()=>policyDelay.promise;
const mutation=bot.getState().decide({id:'x',project_id:'p'},'approve');botModule.clearBotSettingsSession();policyDelay.resolve({});await mutation;
assert.equal(bot.getState().policies.length,0);assert.equal(bot.getState().userId,null);
const authSource=readFileSync(new URL('../src/stores/useAuthStore.ts',import.meta.url),'utf8');
assert.match(authSource,/async logout\(\) \{\s*clearBotSettingsSession\(\)/);
const scheduledApi=load('services/api/scheduledApi.ts',{'@/services/api/httpClient':{ApiError,apiRequest:async()=>({review_id:'old',replacement_review_id:'new'})}});
const mapped=scheduledApi.mapReviewDto({id:'r',team_id:'t',project_id:'p',status:'approved',approval_mode:'auto_policy',policy_id:'policy',auto_approval_state:'approved',disputed_at:'2026-12-19T00:00:00Z',dispute_reason:'需要复核',impact_warnings:[{source_id:'s',name:'指南',summary:'受影响',hop_distance:2}],votes:[]});
assert.equal(mapped.approvalMode,'auto_policy');assert.equal(mapped.policyId,'policy');assert.equal(mapped.impactWarnings[0].hopDistance,2);assert.equal(mapped.disputeReason,'需要复核');
const policyView=load('features/bot/ProjectPolicies.tsx',{});
assert.equal(policyView.policyActions({status:'tripped',cooldown_cleared_at:null})[0].action,'clear_cooldown');
assert.equal(policyView.policyActions({status:'revoked'}).length,0);
assert.equal(typeof policyView.ProjectPoliciesPage,'function');
let replays=0;api.replay=async()=>{replays++;return []};
await bot.getState().load('owner','team',true,['p','other'],['p']);
await bot.getState().replayOwnedProjects();assert.equal(replays,1,'only owned projects trigger replay');
await bot.getState().load('member','team',false,['p'],[]);
await bot.getState().replayOwnedProjects();assert.equal(replays,1,'non-owner cannot trigger replay');
core.scheduled={listDecisions:async()=>[],disputeReview:async()=>({review_id:'old',replacement_review_id:'new'})};
const sm=load('stores/useScheduledStore.ts',{'@/services/registry':{services:{mode:'api',core}},'@/services/api/httpClient':{ApiError},'@/services/api/scheduledApi':scheduledApi});
const store=sm.useScheduledStore;store.getState().ensureTeamSeed('t');
store.setState({byTeam:{t:{tasks:[],decisions:[{id:'old',status:'approved',approvalMode:'auto_policy'}]}}});
const list=deferred(),change=deferred();core.scheduled.listDecisions=()=>list.promise;core.scheduled.disputeReview=()=>change.promise;
const poll=store.getState().loadDecisions('t',{silent:true});const dispute=store.getState().disputeReview('t','old','原因');
change.resolve({review_id:'old',replacement_review_id:'new'});await tick();list.resolve([{id:'new',status:'pending'},{id:'old',status:'approved',disputedAt:'now'}]);await Promise.all([poll,dispute]);
assert.equal(store.getState().byTeam.t.decisions[0].id,'new');
const another=deferred();core.scheduled.disputeReview=()=>another.promise;
const oldDispute=store.getState().disputeReview('t','old','原因');sm.clearScheduledSession();another.resolve({review_id:'old',replacement_review_id:'new'});await oldDispute;
assert.equal(Object.keys(store.getState().byTeam).length,0);assert.equal(Object.keys(store.getState().votingIds).length,0);
console.log('PASS: Bot account/team isolation, readonly, 409 recovery, stale writes, offline state, policy permissions, DTO mapping, dispute-vs-poll and logout races.');
// Logout clears sensitive state before transport settles and cannot erase a new login.
const logoutDelay=deferred();core.auth={logout:()=>logoutDelay.promise};
const authModule=load('stores/useAuthStore.ts',{
 '@/services/registry':{services:{mode:'api',core}},
 '@/stores/useTeamStore':{clearTeamSession(){}},'@/stores/useChatStore':{clearChatSession(){}},
 '@/stores/useBotSettingsStore':botModule,'@/stores/useScheduledStore':{clearScheduledSession(){}},
 '@/stores/useAsyncTaskStore':{useAsyncTaskStore:{setState(){},getInitialState(){return {}}}},
});
const auth=authModule.useAuthStore;
auth.setState({currentUser:{id:'old'},token:'old'});
await bot.getState().load('old','old-team',true,[],[]);
const logout=auth.getState().logout();
assert.equal(auth.getState().currentUser,null);assert.equal(bot.getState().userId,null);
auth.setState({currentUser:{id:'new'},token:'new'});await bot.getState().load('new','new-team',true,[],[]);
logoutDelay.resolve();await logout;
assert.equal(auth.getState().currentUser.id,'new');assert.equal(bot.getState().teamId,'new-team');
let token='old',cleared=0;const httpLogout=deferred();
const coreAdapter=load('services/api/coreApiService.ts',{
 '@/services/api/chatApi':{chatApi:{}},'@/services/api/scheduledApi':{scheduledApi:{}},
 '@/services/api/httpClient':{ApiError,apiRequest:()=>httpLogout.promise,getStoredToken:()=>token,clearStoredAuth(){cleared++;token=null},setStoredAuth(){}},
});
const request=coreAdapter.coreApiService.auth.logout();token='new';httpLogout.resolve();await request;
assert.equal(cleared,0);assert.equal(token,'new');
console.log('PASS: immediate logout clearing and old logout response preserve a newly authenticated account/token.');
