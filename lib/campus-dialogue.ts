import type {Place,CampusState} from './campus';

export const scenes:Record<Place,{
 name:string;person:string;role:string;ambience:string;opening:string;translation:string;
 choices:Record<'listen'|'check',{question:string;answer:string;translation:string}>;
 clueTitle:string;clue:string;
}>={
 dorm:{name:'Outside the dorm',person:'Xiaoman',role:'Your classmate',
  ambience:'Laundry sways above the entrance. Someone is still waiting for a takeaway.',
  opening:'Our slides are finally done. I stayed up late again… You can use my story, but please protect my privacy. What would you like to know?',
  translation:'小组幻灯片终于做完了，我又熬夜了……可以写我的经历，但请保护我的隐私。你想了解什么？',
  choices:{
   listen:{question:'What kept you up last night?',answer:'We had to redo our group presentation. I was still editing at two. But that is my experience—not everyone in the dorm has the same routine.',translation:'小组汇报得重做，凌晨两点我还在改。但这只是我的经历，不代表宿舍里所有人的作息。'},
   check:{question:'Which details should we leave out?',answer:'My name, room number, and photo, please. You can mention the group project. Protecting my privacy matters more to me than seeing my name in print.',translation:'请去掉姓名、寝室号和照片，可以提到小组作业。对我来说，保护隐私比在报道中署名更重要。'}
  },clueTitle:'An anonymous interview',clue:'One student stayed up late for a group project on two nights. Permission: quote anonymously. Leave out her name, room number, and photograph.'},
 library:{name:'At the library',person:'Azhe',role:'A classmate with a survey',
  ambience:'The closing announcement fades. Azhe waits by the glass doors with his laptop.',
  opening:'I have twenty survey replies. Fourteen people went to bed later than planned. We should assess this evidence before using it. What should we check first?',
  translation:'我收到了二十份问卷回复，十四个人比计划晚睡。使用之前，我们应该先评估这份证据。先检查什么呢？',
  choices:{
   listen:{question:'Who answered the survey?',answer:'Only volunteers from my class chat. We did not ask why they stayed up. The numbers describe these replies, not the whole university.',translation:'只有班级群里的自愿参与者。我们也没问晚睡原因。这些数字只能描述这些回复，不能代表全校。'},
   check:{question:'Can we call this a campus-wide problem?',answer:'Not from this survey alone. We need to assess the sample, not just the total. Let’s say “fourteen of twenty respondents” and make the limits clear.',translation:'不能只凭这份问卷判断。要评估样本，不能只看总数。写“二十位受访者中的十四位”，并说明局限。'}
  },clueTitle:'Twenty replies, one class',clue:'20 voluntary replies from one class chat. 14 respondents went to bed later than planned. No reasons collected. This sample does not represent the entire campus.'},
 cafe:{name:'The campus café',person:'Jianing',role:'Waiting for her roommate',
  ambience:'The coffee grinder stops. A group by the window is still rehearsing a presentation.',
  opening:'Have you seen this post? “Everyone on campus is seriously short of sleep.” Before we share it, can we allocate a little time to checking it?',
  translation:'你看过这个帖子吗？“全校学生都严重缺觉。”转发之前，能分一点时间核实吗？',
  choices:{
   listen:{question:'Can you show me the original source?',answer:'That is the problem. I only have a screenshot—no author, method, or original data. It is a lead to investigate, not evidence for the headline.',translation:'问题就在这里：只有截图，没有作者、方法或原始数据。它是待追查的线索，不是支撑标题的证据。'},
   check:{question:'Why did that headline catch your attention?',answer:'It sounded like my week, so I nearly shared it. But a familiar feeling does not make a claim true. Let’s allocate our time to checking the source.',translation:'它很像我这一周的经历，我差点就转发了。但有共鸣不代表说法真实。还是把时间用来核实来源吧。'}
  },clueTitle:'A screenshot without a source',clue:'A forum screenshot claims that everyone on campus lacks sleep. No named author, method, or original data. Keep it as an unverified lead, never a confirmed finding.'}
};

export const sourceLabels={interview:'The anonymous interview',survey:'The class survey',rumor:'The unverified post'};
export function englishReport(s:CampusState){return {
 title:s.lead==='headline'?'Who stole our sleep?':'After lights-out: a few student voices',
 sources:[s.evidence.includes('interview')?'One student described two late nights spent on a group project. We kept identifying details private.':'',s.evidence.includes('survey')?'In a voluntary class survey, 14 of 20 respondents went to bed later than planned. This does not represent the whole campus.':'',s.evidence.includes('rumor')?'An anonymous forum screenshot raised a question. Its claim remains unverified; we have not used it as a finding.':''].filter(Boolean),
 ending:s.budget==='quiet'?'We will allocate time to collecting student suggestions. This page starts a conversation about campus nights; it does not offer medical advice.':'We will allocate more time to follow-up interviews with students from different years. Tonight ends with a better question, not a final conclusion.'
};}
