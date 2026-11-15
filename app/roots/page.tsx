import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {session} from '../../server/security.mjs';
import {config} from '../../server/database.mjs';
import {rootsSyncOrigin} from '../../server/roots-sync.mjs';
import RootsNotebook from './roots-notebook';
import './roots.css';
export const dynamic='force-dynamic';
export const metadata={title:'词根词缀 · 医学英语 | 拾词',description:'看懂英文，听懂词义。课程词根词缀与例词学习，含胸部、肝脏、腹部重点复习。'};
export default async function RootsPage(){const settings=config();if(!settings.publicShared&&!session(await headers()))redirect('/login');return <RootsNotebook local={!rootsSyncOrigin()&&['localhost','127.0.0.1','[::1]'].includes(new URL(settings.origin).hostname)}/>;}
