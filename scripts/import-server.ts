import {readFileSync,statSync} from 'node:fs';
import {database} from '../server/database.mjs';
import {stateSchema} from '../lib/learning';
const path=process.argv[2];if(!path||statSync(path).size>2500000)throw Error('Provide a JSON backup smaller than 2.5 MB');
const input=JSON.parse(readFileSync(path,'utf8'));if(input.format!=='word-notebook'||input.schema!==1)throw Error('Expected word-notebook schema 1 export');
const state=stateSchema.parse(input.state);const db=database();if(!db.prepare('SELECT 1 FROM owner WHERE id=1').get())throw Error('Initialize owner first');
// Empty destinations only: never overwrite existing study data.
const result=db.prepare('INSERT OR IGNORE INTO notebook VALUES (?,1,?)').run('owner',JSON.stringify(state));if(result.changes!==1)throw Error('Destination already contains data');console.log('Validated backup imported into empty notebook');
