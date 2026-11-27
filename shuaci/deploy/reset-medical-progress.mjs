// Explicit user authorization: reset medical-English progress, preserve vocabulary.
// The original app backs up the SQLite DB automatically before the versioned restore.
import {randomUUID} from 'node:crypto';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const origin='http://39.96.206.228:8080';
const folder='/Users/lynn/Documents/网页备份/刷词/20261123-deploy';mkdirSync(folder,{recursive:true,mode:0o700});
const get=async()=>{const r=await fetch(origin+'/api/roots',{signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);return r.json();};
const before=await get(),id=randomUUID();
writeFileSync(folder+'/medical-roots-immediately-before-reset.json',JSON.stringify(before),{mode:0o600,flag:'wx'});
const r=await fetch(origin+'/api/roots',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({id,type:'restore',revision:before.revision,state:{schema:1,cards:{},events:[],operations:[]}}),signal:AbortSignal.timeout(30000)});
assert.equal(r.status,200,`Restore status ${r.status}; do not repeat without inspecting latest state.`);
const after=await get();assert.equal(after.state.events.length,0);assert.equal(Object.keys(after.state.cards).length,0);assert(after.state.operations.includes(id));assert.equal(after.revision,before.revision+1);
const result={at:new Date().toISOString(),before:{revision:before.revision,events:before.state.events.length,cards:Object.keys(before.state.cards).length},after:{revision:after.revision,events:0,cards:0},resetMarker:id};
writeFileSync(folder+'/medical-reset-result.json',JSON.stringify(result,null,2),{mode:0o600});console.log(JSON.stringify(result,null,2));
