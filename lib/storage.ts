import {headers} from 'next/headers';
import {database as sqlite,config} from '../server/database.mjs';
import {session} from '../server/security.mjs';
import { initialState,stateSchema,type Snapshot,type StudyState,StudyError } from './learning';
export async function authorize(){if(!config().publicShared&&!session(await headers()))throw new StudyError('请先登录',401);return {userId:'owner'};}
export async function readSnapshot(id:string):Promise<Snapshot>{const row=sqlite().prepare('SELECT revision,payload FROM notebook WHERE user_id=?').get(id) as {revision:number;payload:string}|undefined;return row?{revision:row.revision,state:stateSchema.parse(JSON.parse(row.payload))}:{revision:0,state:initialState()};}
export async function saveSnapshot(id:string,expected:number,state:StudyState){const payload=JSON.stringify(state);if(Buffer.byteLength(payload)>1800000)throw new StudyError('数据超过容量，请导出备份',413);const db=sqlite();const result=expected===0?db.prepare('INSERT OR IGNORE INTO notebook VALUES (?,1,?)').run(id,payload):db.prepare('UPDATE notebook SET payload=?,revision=revision+1 WHERE user_id=? AND revision=?').run(payload,id,expected);return result.changes===1;}
