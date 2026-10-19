import {existsSync,realpathSync} from 'node:fs';
import {resolve,join,sep,dirname} from 'node:path';
import {homedir,tmpdir} from 'node:os';

export const localDataDir=join(homedir(),'Library','Application Support','personal-vocabulary-learning');
function canonical(path){
 if(existsSync(path))return realpathSync(path);
 const parent=dirname(path);
 return parent===path?path:join(canonical(parent),path.slice(parent.length));
}
export function validateDataDir(dir,{allowTemporary=false}={}){
 if(!dir||!dir.startsWith('/'))throw Error('APP_DATA_DIR must be an absolute persistent directory');
 const absolute=resolve(dir),real=canonical(absolute);
 const temporary=[tmpdir(),'/tmp','/private/tmp','/var/tmp','/private/var/tmp','/var/folders','/private/var/folders'];
 if(!allowTemporary&&temporary.some(p=>[resolve(p),canonical(resolve(p))].some(root=>real===root||real.startsWith(root+sep))))throw Error('Temporary APP_DATA_DIR refused. Use a persistent directory; only isolated tests may set ALLOW_EPHEMERAL_TEST_DATA=1.');
 return absolute;
}
export function fixedLocalDataDir(override){
 if(override&&resolve(override)!==localDataDir)throw Error(`Local learning data is fixed at ${localDataDir}; remove the APP_DATA_DIR override.`);
 validateDataDir(localDataDir);
 if(canonical(localDataDir)!==localDataDir)throw Error('The fixed local data directory must not be redirected by a symlink.');
 return localDataDir;
}
