import {z} from 'zod';
import {aiProposalSchema,type AiProposal} from './cet-model';

export const coachProposalIssue=z.enum(['invalid-format','unknown-words']);
export type CoachProposalIssue=z.infer<typeof coachProposalIssue>;
export const coachProposalNotice:Record<CoachProposalIssue,string>={
 'invalid-format':'讲解已保留。计划建议的格式有误，本次没有可应用的调整。',
 'unknown-words':'讲解已保留。计划建议包含本次未核对的词条，本次没有可应用的调整。'
};
export function hasCoachAdjustments(proposal:AiProposal){return proposal.focusWordIds.length>0||proposal.confusionGroups.length>0||proposal.suggestedNewWordCap!==null||proposal.suggestedDailyMinutes!==null;}

export function coachResponseFormat(allowedIds:string[]){
 const wordId={type:'string',...(allowedIds.length?{enum:allowedIds}:{})};
 return {type:'json_schema',json_schema:{name:'cet_coach_proposal',strict:true,schema:{
  type:'object',additionalProperties:false,
  properties:{
   reply:{type:'string',minLength:1,maxLength:5000},
   focusWordIds:{type:'array',items:wordId,maxItems:40},
   confusionGroups:{type:'array',maxItems:6,items:{type:'object',additionalProperties:false,properties:{wordIds:{type:'array',items:wordId,minItems:2,maxItems:6},explanation:{type:'string',maxLength:1000}},required:['wordIds','explanation']}},
   suggestedNewWordCap:{type:['integer','null'],minimum:0,maximum:100},
   suggestedDailyMinutes:{type:['integer','null'],minimum:10,maximum:240},
   reason:{type:'string',maxLength:2000}
  },required:['reply','focusWordIds','confusionGroups','suggestedNewWordCap','suggestedDailyMinutes','reason']
 }}};
}

// Optional plan fields may be omitted for an explanation. Never infer an adjustment.
// A readable explanation survives a rejected plan, but that plan cannot be applied.
export function parseCoachResponse(raw:unknown,allowed:Set<string>):{proposal:AiProposal;proposalIssue?:CoachProposalIssue;issues?:{path:string;code:string}[]}{
 const reply=z.object({reply:z.string().trim().min(1).max(5000)}).parse(raw).reply;
 const object=raw as Record<string,unknown>;
 const parsed=aiProposalSchema.safeParse({...object,reply,focusWordIds:object.focusWordIds??[],confusionGroups:object.confusionGroups??[],suggestedNewWordCap:object.suggestedNewWordCap??null,suggestedDailyMinutes:object.suggestedDailyMinutes??null,reason:object.reason??''});
 const empty:AiProposal={reply,focusWordIds:[],confusionGroups:[],suggestedNewWordCap:null,suggestedDailyMinutes:null,reason:''};
 if(!parsed.success)return {proposal:empty,proposalIssue:'invalid-format',issues:parsed.error.issues.map(issue=>({path:issue.path.join('.'),code:issue.code}))};
 const proposal=parsed.data;
 if(proposal.focusWordIds.some(id=>!allowed.has(id))||proposal.confusionGroups.some(group=>group.wordIds.some(id=>!allowed.has(id))))return {proposal:empty,proposalIssue:'unknown-words'};
 if(proposal.confusionGroups.some(group=>new Set(group.wordIds).size<2))return {proposal:empty,proposalIssue:'invalid-format',issues:[{path:'confusionGroups',code:'distinct_words_required'}]};
 return {proposal};
}
