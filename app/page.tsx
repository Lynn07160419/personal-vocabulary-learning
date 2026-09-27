import Notebook from './notebook';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {session} from '../server/security.mjs';
import {config} from '../server/database.mjs';
export const dynamic='force-dynamic';
export default async function Home(){const {publicShared,secure}=config();if(!publicShared&&!session(await headers()))redirect('/login');return <Notebook userId="owner" publicShared={publicShared} secure={secure}/>;}
