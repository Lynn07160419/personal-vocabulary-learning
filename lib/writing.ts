import {z} from 'zod';
export const firstOriginal='Before antibiotics was used，bacteria with different resistance levels could all be alive ; however , the use of antibiotics kills the bacteria with lower resistance, and then the stronger bacteria keep alive and pass their genes to next generation.With the repetition of this circle, the bacteria with higher resistance level become more and more. This phenomenon means using medicine would be more difficult for some illness, and challenges our medical science more.';
export const writingSchema=z.object({week:z.number().int().min(1).max(520),original:z.string().max(10000),revision:z.string().max(10000),reflection:z.string().max(2000)});
export type Writing=z.infer<typeof writingSchema>;
export const initialWriting=():Writing[]=>[{week:1,original:firstOriginal,revision:'',reflection:''}];
export const modelParagraph='Before exposure to antibiotics, a bacterial population may contain bacteria with different levels of resistance. Antibiotics kill susceptible bacteria, while more resistant bacteria can survive, reproduce, and pass resistance genes on to the next generation. Over successive generations, resistant bacteria can make up an increasing proportion of the population. As a result, some bacterial infections become harder to treat, posing a growing challenge to medicine.';
export const writingTips=[
 ['Before antibiotics was used','Before antibiotics were used / Before exposure to antibiotics','主谓一致','antibiotics 是复数，用 were。描述一般机制时，用 exposure 避免过去时与后文现在时混用。'],
 ['could all be alive / keep alive','could survive / survive and reproduce','动词搭配','survive 表示存活；keep … alive 通常需要宾语。删去 all，避免断言所有细菌都能存活。'],
 ['the stronger bacteria','more resistant bacteria','表达精确','这里比较的是耐药性，而非笼统的强弱。'],
 ['pass their genes to next generation','pass resistance genes on to the next generation','冠词与搭配','the next generation；明确 resistance genes，使指代更清楚。'],
 ['With the repetition of this circle','Over successive generations','自然表达','cycle 才是循环；直接写 successive generations 更清楚。'],
 ['become more and more','make up an increasing proportion of the population','比较表达','more and more 后面通常还需信息。这里用比例增加表达群体构成的变化。'],
 ['using medicine would be more difficult for some illness','some bacterial infections become harder to treat','主语选择','让 infections 作主语，用 harder to treat 表达治疗困难，避免 medicine 和 illness 的泛化。'],
 ['challenges our medical science more','poses a growing challenge to medicine','学术搭配','pose a challenge to… 是常用搭配；去掉不必要的 our。']
];
export function expressionHints(text:string){return writingTips.filter(([before])=>text.toLowerCase().includes(before.toLowerCase()));}
