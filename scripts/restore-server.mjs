import {DatabaseSync} from 'node:sqlite';
import {copyFileSync,existsSync,chmodSync,constants} from 'node:fs';
import {resolve,isAbsolute} from 'node:path';
// Offline restore into a NEW directory; switch APP_DATA_DIR after stopping the service.
const [source,target]=process.argv.slice(2);if(!source||!target||!isAbsolute(target)||existsSync(target))throw Error('Specify backup and NEW absolute destination filename');
const check=new DatabaseSync(source,{readOnly:true});if(check.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Integrity check failed');for(const table of ['owner','notebook','sessions'])check.prepare(`SELECT 1 FROM ${table} LIMIT 1`).get();check.close();
copyFileSync(source,target,constants.COPYFILE_EXCL);chmodSync(target,0o600);const db=new DatabaseSync(resolve(target));db.exec('DELETE FROM sessions; DELETE FROM login_limits;');db.close();console.log('Restored to new file; sessions revoked. Original database unchanged.');
