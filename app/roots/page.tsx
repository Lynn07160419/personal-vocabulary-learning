import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {session} from '../../server/security.mjs';
import {config} from '../../server/database.mjs';
import RootsNotebook from './roots-notebook';
import './roots.css';
export const dynamic='force-dynamic';
export const metadata={title:'词根词缀 · 第三、四单元 | 拾词',description:'看懂英文，听懂词义。第三、四单元词根词缀与例词学习。'};
export default async function RootsPage(){if(!config().publicShared&&!session(await headers()))redirect('/login');return <RootsNotebook/>;}
