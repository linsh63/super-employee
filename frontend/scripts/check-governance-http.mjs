// Actual frontend HTTP adapters -> Vite proxy -> FastAPI + real background worker.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
const require=createRequire(import.meta.url), base=process.env.K3_SMOKE_URL;
if(!base) throw Error('K3_SMOKE_URL must point at the isolated smoke Vite server');
const state=new Map(), observed=[];
const services={mode:'api'};
function load(relative,modules={}){
 const mod={exports:{}};
 vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/'+relative,import.meta.url),'utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
 }).outputText,{module:mod,exports:mod.exports,console,AbortController,DOMException,URLSearchParams,TextEncoder,
  crypto:globalThis.crypto,window:{setTimeout,clearTimeout,sessionStorage:{getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,v),removeItem:k=>state.delete(k)}},
  fetch:async(path,options)=>{const response=await fetch(new URL(path,base),options);observed.push({path,status:response.status});return response;},
  require:name=>name in modules?modules[name]:require(name)});return mod.exports;
}
const http=load('services/api/httpClient.ts');
const core=load('services/api/coreApiService.ts',{'@/services/api/httpClient':http,'@/services/api/chatApi':{chatApi:{}},'@/services/api/scheduledApi':{scheduledApi:{}}}).coreApiService;
const api=load('services/api/governanceApi.ts',{'./httpClient':http,'@/services/registry':{services},'@/services/mock/seed/demoSnapshot':{DEMO_SPACE_ITEMS:[],DEMO_TEAM:{}}});
const gov=api.governanceApi;
const pause=()=>new Promise(r=>setTimeout(r,100));
async function until(fn,accept,label){for(let i=0;i<150;i++){const result=await fn();if(accept(result))return result;await pause();}throw Error('Timeout: '+label);}
await http.apiRequest('/auth/register',{method:'POST',body:JSON.stringify({email:'k3-smoke@example.com',password:'isolated-smoke-password'})});
const {user}=await core.auth.loginWithCredentials('k3-smoke@example.com','isolated-smoke-password');
const team=await core.team.createTeam({userId:user.id,name:'K3 HTTP 验收团队'}), shared=team.sharedProjectId;
await http.apiRequest(`/teams/${team.id}/projects`,{method:'POST',body:JSON.stringify({name:'设备预约项目',bound_group_ids:['smoke-group'],new_external_groups:[{id:'smoke-group',platform:'internal',platformLabel:'内部',groupName:'设备预约项目',isMultiProject:false}]})});
const teams=await core.team.listTeams(user.id), current=teams.find(t=>t.id===team.id);
const projectNames={[shared]:'通用',...Object.fromEntries(current.projects.map(p=>[p.id,p.name]))};
assert.equal(projectNames[shared],'通用');assert.ok(Object.values(projectNames).includes('设备预约项目'));
async function source(text,name='rules.txt'){
 const queued=await http.apiRequest(`/projects/${shared}/sources`,{method:'POST',body:JSON.stringify({filename:name,content:text})});
 await until(()=>http.apiRequest(`/sources/${queued.id}`),r=>r.status==='ready','source import');return queued.id;
}
async function extract(id){await http.apiRequest(`/projects/${shared}/operating-memory/extract/${id}`,{method:'POST'});}
async function flow({raw,oldText,newText}){
 let id;
 if(raw)id=await source(oldText,'raw-source.txt');
 else {const item=await core.space.createDocument({userId:user.id,teamId:team.id,title:'归档规范',content:oldText,tags:['通用']});id=item.id;await core.space.waitUntilReady(id);}
 const initial=await core.space.getItem(id);assert.equal(initial.revision,1);
 await extract(initial.sourceIds[0]);
 await until(()=>gov.getDocumentDetail(id),r=>r.entities.length>0,'initial graph extraction');
 const update=await source(newText);await extract(update);
 const queue=await until(()=>gov.getQueue(team.id,{projectId:shared,kind:'all'}),r=>r.docs.some(d=>d.id===id&&d.superseded.length),'governance queue');
 assert.equal(queue.docs.find(d=>d.id===id).project_ids[0],shared);
 const revision=await core.space.revision(team.id);
 const draft=await gov.compileDraft(id);assert.equal(draft.item_id,id);assert.ok(draft.diff_text.includes('---'));
 assert.ok((await core.space.revision(team.id))>revision);await gov.getDraft(draft.id);
 if(!raw){await gov.dismissDraft(draft.id);}
 const active=raw?draft:await gov.compileDraft(id);
 const result=await gov.applyDraft(active.id,active.base_version);
 const ready=await api.waitForGovernanceTask(result.task_id,{timeoutMs:15000,intervalMs:100});
 assert.equal(ready.content,newText);assert.equal(ready.revision,2);
 assert.equal((await core.space.getItem(id)).content,newText);
 assert.ok(!(await gov.getQueue(team.id)).docs.some(d=>d.id===id));
 const detail=await gov.getDocumentDetail(id);assert.equal(detail.active_version,2);assert.equal(detail.version,2);
 assert.equal(detail.versions.length,2);
 if(!raw){
  const rollback=await gov.rollbackItem(id,1,detail.version);
  const restored=await api.waitForGovernanceTask(rollback.task_id,{timeoutMs:15000,intervalMs:100});
  assert.equal(restored.content,oldText);assert.equal(restored.revision,3);
 }
 return {id,raw,version:raw?2:3};
}
const documents=[];
documents.push(await flow({raw:false,oldText:'档案保留7天。',newText:'档案保留14天。'}));
documents.push(await flow({raw:true,oldText:'采购额度400元。',newText:'采购额度800元。'}));
for(const question of ['设备预约的维护联系人是谁？','外部参观的预约流程是什么？']){
 const result=await http.apiRequest('/answers',{method:'POST',body:JSON.stringify({question,scope:{kind:'projects',project_ids:[shared]}})});
 assert.equal(result.status,'insufficient_evidence');
}
const gaps=(await gov.getQueue(team.id,{kind:'gaps'})).gaps;assert.equal(gaps.length,2);
const gap=gaps[0],created=await core.space.createDocument({userId:user.id,teamId:team.id,title:gap.sample_question+'.md',content:'# '+gap.sample_question+'\n\n',tags:[projectNames[gap.project_id]]});
assert.equal(created.tags[0],'通用');await gov.setGapState(gap.gap_key,{teamId:team.id,projectId:shared,status:'resolved'});
await gov.setGapState(gaps[1].gap_key,{teamId:team.id,projectId:shared,status:'dismissed'});
assert.equal((await gov.getQueue(team.id,{kind:'gaps'})).gap_count,0);
assert.equal(observed.filter(r=>r.status>=400).length,0,JSON.stringify(observed.filter(r=>r.status>=400)));
console.log(JSON.stringify({passed:true,http_requests:observed.length,http_errors:0,documents,gaps:2,projectNames:Object.values(projectNames),paid_llm_calls:0}));
