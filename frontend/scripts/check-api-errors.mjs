import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

let response;
const source = readFileSync(new URL('../src/services/api/httpClient.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
} }).outputText;
const module = { exports: {} };
vm.runInNewContext(compiled, {
  module, exports: module.exports,
  window: { sessionStorage: { getItem: () => null } },
  fetch: async () => response,
});
const { apiRequest, ApiError } = module.exports;
response = new Response(JSON.stringify({ code: 'group_binding_changed', request_id: 'fixture' }), { status: 409 });
await assert.rejects(apiRequest('/teams/fixture/projects/project/groups'), error =>
  error instanceof ApiError && error.status === 409 && error.code === 'group_binding_changed');
console.log('PASS structured API error retains its business code');
response = new Response('private server traceback', { status: 502 });
await assert.rejects(apiRequest('/teams'), error => error instanceof ApiError && error.status === 502
  && error.code === undefined && !error.message.includes('private server traceback'));
console.log('PASS unstructured failure keeps a safe fallback');
response = new Response(null, { status: 204 });
assert.equal(await apiRequest('/teams/fixture/projects/project/groups'), undefined);
console.log('PASS empty successful response remains supported');
