import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
let refresh;
const revisions={access:1,team:1,content:1};
const counts={team:0,spaceCleared:0,chatCleared:0,spaceLoaded:0,history:[]};
const auth={currentUser:{id:'owner',accessibleProjectIds:['project'],ownedProjectIds:[],accessRevision:1,teamRevision:1,contentRevision:1}};
const chat={loadedForUserId:'owner',loadedForTeamId:'team',activeSessionId:'chat',historyStatus:'ready',
  sessions:[{id:'chat',messages:[{id:'reply',isPending:false}]}],
  async loadSessions(_user,_team,options){counts.history.push(options);}};
const space={activeItemId:'doc',locateTarget:null,selectedProject:'Project',selectedTag:null,
  async loadSpace(){counts.spaceLoaded++;}};
const store=state=>({getState:()=>state,setState:patch=>Object.assign(state,patch)});
const services={mode:'api',core:{workspace:{async listProjects(){return[{id:'project',role:'member'}];}},
  auth:{async workspaceRevisions(){return{...revisions};}}}};
const module={exports:{}};
vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/hooks/usePermissionSync.ts',import.meta.url),'utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
}).outputText,{
  module,exports:module.exports,console,
  document:{hidden:false,addEventListener(){},removeEventListener(){}},
  window:{setInterval(fn){refresh=fn;return 1;},clearInterval(){},addEventListener(){},removeEventListener(){}},
  require(name){
    if(name==='react')return{useEffect:fn=>fn()};
    if(name==='@/services/registry')return{services};
    if(name==='@/services/api/httpClient')return{ApiError:class extends Error{}};
    if(name==='@/stores/useAuthStore')return{useAuthStore:store(auth)};
    if(name==='@/stores/useTeamStore')return{useTeamStore:store({activeTeamId:'team',async loadTeams(){counts.team++;}})};
    if(name==='@/stores/useChatStore')return{useChatStore:store(chat),clearChatSession(){counts.chatCleared++;}};
    if(name==='@/stores/useSpaceStore')return{useSpaceStore:store(space),clearSpaceSession(){counts.spaceCleared++;space.activeItemId=null;}};
    throw Error(name);
  },
});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
module.exports.usePermissionSync(auth.currentUser);await tick();
assert.equal(counts.team,0);assert.equal(counts.history.length,0);
revisions.team++;refresh();await tick();
assert.equal(counts.team,1);assert.equal(counts.chatCleared,0);assert.equal(counts.spaceCleared,0);
console.log('PASS directory edits refresh Team without clearing active work');
revisions.content++;refresh();await tick();
assert.equal(counts.history.length,1);assert.equal(counts.history[0].preserveVisible,true);
assert.equal(counts.spaceCleared,0);assert.equal(counts.chatCleared,0);
console.log('PASS content publication refreshes idle history in the background');
chat.sessions[0].messages[0].isPending=true;revisions.content++;refresh();await tick();
assert.equal(counts.history.length,1);assert.equal(auth.currentUser.contentRevision,2);
console.log('PASS content refresh waits for an active answer instead of removing it');
chat.sessions[0].messages[0].isPending=false;refresh();await tick();
assert.equal(counts.history.length,2);assert.equal(auth.currentUser.contentRevision,3);
console.log('PASS deferred content refresh runs after the answer completes');
revisions.access++;refresh();await tick();
assert.equal(counts.chatCleared,1);assert.equal(counts.spaceCleared,1);assert.equal(counts.spaceLoaded,1);
assert.equal(space.activeItemId,'doc');assert.equal(counts.history.at(-1).preserveVisible,undefined);
console.log('PASS revoked access clears content and revalidates the selected original');
const before=JSON.stringify(counts);refresh();await tick();assert.equal(JSON.stringify(counts),before);
console.log('PASS healthy polling does not reload directories or conversations');
