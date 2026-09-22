import {createInterface} from 'node:readline/promises';
import {Writable} from 'node:stream';
import {database} from '../server/database.mjs';
import {passwordHash} from '../server/security.mjs';
if(!process.stdin.isTTY)throw Error('Interactive terminal required');
let muted=false;const output=new Writable({write(chunk,enc,done){if(!muted)process.stdout.write(chunk);done();}});
const rl=createInterface({input:process.stdin,output,terminal:true});
try{const db=database();if(db.prepare('SELECT 1 FROM owner').get())throw Error('Owner already initialized');const username=(await rl.question('Username: ')).trim();process.stdout.write('Password (hidden): ');muted=true;const password=await rl.question('');process.stdout.write('\nRepeat password (hidden): ');const repeat=await rl.question('');muted=false;process.stdout.write('\n');if(!username||username.length>100||password.length<12||password.length>256||password!==repeat)throw Error('Invalid username or passwords; password must be 12–256 characters');db.prepare('INSERT INTO owner VALUES (1,?,?)').run(username,passwordHash(password));process.stdout.write('Owner initialized.\n');}finally{rl.close();}
