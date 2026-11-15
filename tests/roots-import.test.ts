import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {emptyRoots,applyRootsAction} from '../lib/roots-learning';
import {importRootProgress} from '../scripts/import-root-progress';

test('first root deployment preserves local progress and server notebook; repeat is safe and conflicting progress is refused',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'roots-import-test-')),file=join(dir,'app.sqlite'),source=join(dir,'roots.json'),db=new DatabaseSync(file);
 db.exec('CREATE TABLE notebook(user_id TEXT PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL)');
 db.prepare('INSERT INTO notebook VALUES (?,6,?)').run('owner','{"original":"server history"}');
 const before=db.prepare('SELECT * FROM notebook').all();
 const state=applyRootsAction(emptyRoots(),{type:'review',id:randomUUID(),revision:0,itemId:'word-neurology',skill:'listening',grade:1,assisted:false,heard:true,cardVersion:0});
 writeFileSync(source,JSON.stringify({format:'roots-notebook',schema:1,revision:227,state}));
 const result=await importRootProgress(file,source,join(dir,'backups'));assert(result.imported);assert(result.legacyUnchanged);
 assert.deepEqual(db.prepare('SELECT * FROM notebook').all(),before);
 const row=db.prepare('SELECT * FROM roots_notebook').get()!;assert.equal(row.revision,227);assert.deepEqual(JSON.parse(row.payload as string),state);
 assert.equal((await importRootProgress(file,source,join(dir,'backups'))).alreadyPresent,true);
 writeFileSync(source,JSON.stringify({format:'roots-notebook',schema:1,state:emptyRoots()}));
 await assert.rejects(importRootProgress(file,source,join(dir,'backups')),/already has root progress/);
 assert.deepEqual(db.prepare('SELECT * FROM roots_notebook').get(),row);assert.deepEqual(db.prepare('SELECT * FROM notebook').all(),before);db.close();
});
