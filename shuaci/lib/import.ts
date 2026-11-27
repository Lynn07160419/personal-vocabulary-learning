import {contentSchema,normalize,type Word,type WordContent} from './model';
export type ImportRow={line:number;content:WordContent;status:'new'|'existing'|'fill'|'pending'|'invalid';error?:string};
const aliases:Record<string,keyof WordContent>={term:'term',word:'term',english:'term','英文':'term','单词':'term','词条':'term',meaning:'meaning',chinese:'meaning',translation:'meaning','中文':'meaning','释义':'meaning','中文释义':'meaning',pos:'pos','词性':'pos',example:'example','例句':'example',hint:'hint','提示':'hint',variants:'variants','可接受拼法':'variants','变体':'variants',note:'note','备注':'note'};
const clean=(s:string)=>s.trim().replace(/^\*\*(.*?)\*\*$/,'$1').replace(/^`(.*?)`$/,'$1');
export function splitDelimited(text:string,delimiter:string):string[][]{
 const result:string[][]=[];let row:string[]=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else if(quoted||!cell.trim())quoted=!quoted;else cell+=c;}else if(c===delimiter&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))result.push(row);row=[];cell='';}else cell+=c;}
 if(quoted)throw Error('有引号没有闭合，请检查 CSV。');row.push(cell);if(row.some(x=>x.trim()))result.push(row);return result;
}
function textRows(text:string){
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!/^#{1,6}\s|^```/.test(x));
 if(!lines.length)return [];
 const first=lines[0],delimiter=first.includes('\t')?'\t':first.includes('|')?'|':first.includes(',')?',':null;
 if(delimiter==='|')return lines.filter(x=>!/^\|?[\s:|-]+\|?$/.test(x)).map(line=>line.replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(x=>x.replace(/\\\|/g,'|')));
 if(delimiter)return splitDelimited(lines.join('\n'),delimiter);
 return lines.map(line=>{line=line.replace(/^(?:[-*+]\s+|\d+[.)]\s+)/,'');const split=line.match(/^(.*?)\s+(?:[-—–:：]\s*)?([\u3400-\u9fff].*)$/)||line.match(/^(.*?)[：:]\s*(.+)$/);return split?[split[1],split[2]]:[line,''];});
}
export function parseImport(text:string,filename:string,existing:Word[]=[]):ImportRow[]{
 text=text.replace(/^\uFEFF/,'');if(text.length>1000000)throw Error('词表请控制在 1 MB 内，每次最多 1,000 行。');
 let records:unknown[];
 if(filename.toLowerCase().endsWith('.json')||/^\s*[\[{]/.test(text)){
  const parsed=JSON.parse(text);records=Array.isArray(parsed)?parsed:parsed.words;
  if(!Array.isArray(records))throw Error('JSON 需要是词条数组，或包含 words 数组。学习备份请在「记录」页恢复。');
 }else{
  const rows=textRows(text),header=rows[0]?.map(c=>aliases[normalize(clean(c))]);
  const hasHeader=header?.includes('term');
  records=(hasHeader?rows.slice(1):rows).map(row=>{
   const data:Record<string,unknown>={};row.forEach((cell,i)=>{const key=hasHeader?header[i]:['term','meaning','pos','example','hint','variants','note'][i];if(key)data[key]=clean(cell);});return data;
  });
 }
 if(records.length>1000)throw Error(`共 ${records.length} 行，超过单次 1,000 行，请分批导入。`);
 const seen=existing.map(w=>({term:normalize(w.term),meaning:normalize(w.meaning)}));
 return records.map((raw,line)=>{
  const data=(raw&&typeof raw==='object'?{...raw}: {term:String(raw),meaning:''}) as Record<string,unknown>;
  if(typeof data.variants==='string')data.variants=data.variants.split(/[;；|]/).map(x=>x.trim()).filter(Boolean);
  data.meaning??='';const parsed=contentSchema.safeParse(data);
  if(!parsed.success)return {line:line+1,content:{term:String(data.term??''),meaning:String(data.meaning??''),pos:'',example:'',hint:'',variants:[],note:''},status:'invalid',error:parsed.error.issues[0].message};
  const c=parsed.data,key={term:normalize(c.term),meaning:normalize(c.meaning)};
  const exact=seen.some(w=>w.term===key.term&&(w.meaning===key.meaning||!key.meaning));
  const fill=!exact&&!!key.meaning&&seen.some(w=>w.term===key.term&&!w.meaning);
  if(fill){const target=seen.find(w=>w.term===key.term&&!w.meaning)!;target.meaning=key.meaning;}else if(!exact)seen.push(key);
  return {line:line+1,content:c,status:exact?'existing':fill?'fill':!c.meaning?'pending':'new'};
 });
}
