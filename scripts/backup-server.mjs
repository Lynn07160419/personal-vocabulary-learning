import {backupDatabase} from '../server/database.mjs';
import {existsSync} from 'node:fs';
import {isAbsolute} from 'node:path';
const path=process.argv[2];if(!path||!isAbsolute(path)||existsSync(path))throw Error('Provide a new absolute backup path outside repository');await backupDatabase(path);console.log('Backup complete');
