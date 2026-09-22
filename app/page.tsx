import Notebook from './notebook';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {session} from '../server/security.mjs';
export const dynamic='force-dynamic';
export default async function Home(){if(!session(await headers()))redirect('/login');return <Notebook userId="owner"/>;}
