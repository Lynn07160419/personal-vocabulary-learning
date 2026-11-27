import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'刷词 · 认得出，听得懂，写得对',description:'导入自己的词库，分别练习听辨、英文识义和英文拼写。'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body>{children}</body></html>;}
