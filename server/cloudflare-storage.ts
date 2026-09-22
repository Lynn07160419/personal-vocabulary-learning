import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { initialState, stateSchema, type Snapshot, type StudyState, StudyError } from '../lib/learning';
export function database():D1Database{const db=(env as unknown as {DB?:D1Database}).DB;if(!db)throw new StudyError('学习记录暂时无法连接，请稍后重试',503);return db;}
export async function authorize(){
 const u=await getChatGPTUser();if(!u)throw new StudyError('请先登录你的 ChatGPT 账号',401);
 const db=database();
 // Only the owner can reach the private deployment. Bind that trusted identity once;
 // subsequent requests are checked again here, independently of UI state.
 await db.prepare('INSERT OR IGNORE INTO owner (key,user_id) VALUES (1,?)').bind(u.userId).run();
 const row=await db.prepare('SELECT user_id FROM owner WHERE key=1').first<{user_id:string}>();
 if(row?.user_id!==u.userId)throw new StudyError('这个学习空间仅限所有者使用',403);
 return u;
}
export async function readSnapshot(id:string):Promise<Snapshot>{
 const row=await database().prepare('SELECT revision,payload FROM notebook WHERE user_id=?').bind(id).first<{revision:number,payload:string}>();
 return row?{revision:row.revision,state:stateSchema.parse(JSON.parse(row.payload))}:{revision:0,state:initialState()};
}
export async function saveSnapshot(id:string,expected:number,state:StudyState):Promise<boolean>{
 const payload=JSON.stringify(state);
 if(new TextEncoder().encode(payload).length>1800000)throw new StudyError('当前数据超过单份词库容量，请先导出备份并联系维护；现有记录未删除',413);
 const result=expected===0?
 await database().prepare('INSERT OR IGNORE INTO notebook (user_id,revision,payload) VALUES (?,1,?)').bind(id,payload).run():
 await database().prepare('UPDATE notebook SET payload=?,revision=revision+1 WHERE user_id=? AND revision=?').bind(payload,id,expected).run();
 return result.meta.changes===1;
}
