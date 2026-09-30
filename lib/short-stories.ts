export type ShortStory = {
 id: number; title: string; background: string; words: string[];
 scenes: { place: string; narrator: string; speaker: string; line: string; translation: string;
 choices: { line: string; reply: string; explanation: string }[] }[];
 ending: string; exercise: { chinese: string; english: string; tip: string };
};
export const shortStories: ShortStory[] = [
 {id:1,title:'夜深之后',background:'校园杂志准备做一期晚睡专题。你和林澄收集同学的经历，学习如何保护隐私、核对证据。',words:['evidence','privacy','assess'],scenes:[
 {place:'晚课后的校园',narrator:'林澄拿着空白采访本，邀请你一起寻找材料。',speaker:'Lin Cheng',line:'We need evidence before writing our story. Where should we begin?',translation:'写报道前需要证据。我们从哪里开始？',choices:[{line:'Let’s listen to a student first.',reply:'Good. One person’s experience can help us ask better questions.',explanation:'evidence 表示证据，通常不可数。'},{line:'Let’s read the class survey.',reply:'We should check who answered it before using the numbers.',explanation:'材料需要核对，不能只看数字。'}]},
 {place:'宿舍门口',narrator:'小曼愿意分享经历，但不希望在报道中出现姓名。',speaker:'Xiaoman',line:'You can use my story, but please protect my privacy.',translation:'可以使用我的经历，但请保护我的隐私。',choices:[{line:'We will leave out your name.',reply:'Thank you. You can mention the group project.',explanation:'protect privacy：保护隐私。'},{line:'Which details should we leave out?',reply:'My name, room number, and photograph, please.',explanation:'leave out：省略。采访前确认授权范围。'}]},
 {place:'编辑桌',narrator:'桌上放着一份采访和二十份班级问卷，你们准备决定报道的表述。',speaker:'Lin Cheng',line:'Let’s assess the evidence before calling this a campus-wide problem.',translation:'在把它称为全校问题之前，先评估证据。',choices:[{line:'We should explain the limits of the survey.',reply:'Exactly. One class cannot represent the whole university.',explanation:'assess the evidence：评估证据。'},{line:'Let’s arrange more interviews.',reply:'More perspectives may help us understand the question.',explanation:'结论要与证据范围匹配。'}]}],ending:'报道留下了真实的经历，也明确说明了材料的局限。',exercise:{chinese:'我们应该先评估证据。',english:'We should assess the evidence first.',tip:'assess 后直接接宾语。'}},
 {id:2,title:'雨后的实验室',background:'雨停后，校园创新中心仍亮着灯。你和 Maya 准备核对传感器展示中的观察记录。',words:['observation','reliable','pinpoint'],scenes:[
 {place:'创新中心',narrator:'Maya 请你检查第一条观察记录。',speaker:'Maya',line:'One observation is not enough. What else should we record?',translation:'一次观察还不够。我们还应记录什么？',choices:[{line:'Let’s record the time and location.',reply:'That will help us compare the readings later.',explanation:'observation：观察；观察记录。'},{line:'Let’s repeat the measurement.',reply:'Yes. We can see whether the result changes.',explanation:'repeat the measurement：重复测量。'}]},
 {place:'传感器工作台',narrator:'两次读数不一致，你们决定先检查仪器。',speaker:'Maya',line:'We need reliable measurements before making a claim.',translation:'作出判断前，我们需要可靠的测量结果。',choices:[{line:'Let’s check the calibration.',reply:'Good idea. The instrument needs a careful check.',explanation:'reliable：可靠的。'},{line:'Can we compare it with another sensor?',reply:'Yes. That may help us understand the difference.',explanation:'compare A with B：比较两者。'}]},
 {place:'展示海报前',narrator:'你们发现一个单位写错了，准备在开放日前修正。',speaker:'Maya',line:'Can you pinpoint the problem in this table?',translation:'你能准确找出表格中的问题吗？',choices:[{line:'The unit in the second row is wrong.',reply:'Exactly. Let’s correct it before printing.',explanation:'pinpoint：准确找出。'},{line:'Let’s compare the table with our notes.',reply:'Our original notes will help us find the mismatch.',explanation:'mismatch：不一致之处。'}]}],ending:'你们纠正了单位，并在海报上写清了观察范围。',exercise:{chinese:'我们需要可靠的观察记录。',english:'We need reliable observations.',tip:'reliable 修饰名词 observations。'}},
 {
  id:3,title:'药房里的一张便签',background:'校园英语社要为药房开放日制作双语指示牌。你和林澄来到模拟药房，帮志愿者检查英文。',
  words:['pharmacy','prescription','prescribed','regimen','pinpoint','privacy'],
  scenes:[
   {place:'模拟药房入口',narrator:'桌上有一张教学用处方，姓名栏已经遮住。志愿者请你先检查标题。',speaker:'Lin Cheng',line:'This is a practice prescription for our pharmacy display. Which part should we check first?',translation:'这是药房展台用的模拟处方。我们先检查哪一部分？',choices:[
    {line:'Let’s check the title and protect the patient’s privacy.',reply:'Good idea. Even a classroom display should remind us to protect privacy.',explanation:'protect privacy：保护隐私。prescription 是处方，pharmacy 是药房。'},
    {line:'Let’s copy every detail onto the poster.',reply:'We can explain the document without copying personal details. Let’s keep the name covered.',explanation:'个人细节与教学内容可以分开；copy details 指抄写细节。'}]},
   {place:'双语指示牌工作台',narrator:'另一张卡片上写着 prescribed regimen。林澄不确定应该怎样解释这个短语。',speaker:'Lin Cheng',line:'I understand “prescribed”, but can you help me explain “regimen” in this sentence?',translation:'我理解 prescribed，但你能帮我解释这句话里的 regimen 吗？',choices:[
    {line:'It means a planned course of treatment here.',reply:'That makes the phrase much clearer. I’ll write “the prescribed treatment plan” beside it.',explanation:'regimen 在此指治疗方案；prescribed 表示规定的或医嘱指定的。'},
    {line:'Does it mean the building where we collect medicine?',reply:'That would be the pharmacy. Here, regimen refers to the treatment plan.',explanation:'区分地点 pharmacy 与方案 regimen，有助于避免只记中文而混淆用法。'}]},
   {place:'开放日前的最后核对',narrator:'你们发现两行英文次序颠倒了。现在需要请另一位同学帮忙定位问题。',speaker:'Maya',line:'One instruction is in the wrong place. Can you pinpoint the problem before we print the poster?',translation:'有一条说明放错位置了。打印前，你能准确找出问题吗？',choices:[
    {line:'The second instruction belongs under the first heading.',reply:'Exactly. Now the headings and instructions match. Thank you for checking them carefully.',explanation:'pinpoint the problem：准确找出问题；用具体位置说明，比只说 wrong 更清楚。'},
    {line:'Let’s ask another volunteer to check it with us.',reply:'Of course. A second pair of eyes may help us pinpoint the mismatch.',explanation:'a second pair of eyes 指另一个人的检查，适合协作语境。'}]}
  ],ending:'指示牌完成了。你们把清晰的说明留在展台上，也记下了处方、药房和治疗方案这几个容易混淆的词。',
  exercise:{chinese:'你能帮我准确找出这份处方中的问题吗？',english:'Can you help me pinpoint the problem in this prescription?',tip:'help somebody (to) do；pinpoint the problem；in this prescription。参考答案不唯一。'}
 },
 {
  id:4,title:'图书馆里的微光',background:'课后，你和同学准备一场医学英语阅读分享。在图书馆，你们偶然发现一份旧研究海报，决定把它改写成清楚的课堂介绍。',
  words:['stumbled across','replicate','bacterial','resistant','immune response','glimmer','combat','assess'],
  scenes:[
   {place:'图书馆资料架',narrator:'一份旧海报从文件夹里滑出来。你认出了标题中的 bacterial 和 resistant。',speaker:'Maya',line:'I stumbled across this poster while looking for a dictionary. It discusses bacterial resistance. Shall we use it for our reading group?',translation:'找词典时，我偶然发现这张海报。它讨论细菌耐药性。我们把它用于阅读小组怎么样？',choices:[
    {line:'Let’s check the date and source first.',reply:'Yes. We should assess the source before using it in our presentation.',explanation:'stumble across：偶然发现；assess the source：评估来源。'},
    {line:'Let’s use the headline as our conclusion.',reply:'The headline is only a starting point. We still need to read the evidence behind it.',explanation:'headline 是标题，conclusion 是结论。阅读时要区分两者。'}]},
   {place:'靠窗的讨论桌',narrator:'下一段出现 replicate 和 immune response。你们决定先说清楚词义，再讨论内容。',speaker:'Lin Cheng',line:'This paragraph mentions how viruses replicate and describes an immune response. Which expression should we explain first?',translation:'这段提到了病毒如何复制，也描述了一种免疫反应。我们先解释哪个表达？',choices:[
    {line:'Let’s explain “replicate” as “make copies of themselves”.',reply:'That is a useful starting point for understanding the verb in this paragraph.',explanation:'replicate 在这里表示自我复制；不是 replica（复制品）这个名词。'},
    {line:'Let’s introduce “immune response” before reading on.',reply:'Good. We can give the Chinese meaning first, then return to the sentence.',explanation:'immune response：免疫反应。先识别短语整体，再分析句子。'}]},
   {place:'阅读分享的排练角',narrator:'海报结尾用了 a glimmer of hope。你们想保留积极的语气，又不夸大研究结果。',speaker:'Maya',line:'The writer calls the finding “a glimmer of hope” in efforts to combat resistance. How can we present that carefully?',translation:'作者把这项发现称为对抗耐药性努力中的“一丝希望”。怎样介绍才谨慎？',choices:[
    {line:'It offers a glimmer of hope, but more evidence is needed.',reply:'That keeps both the promise and the uncertainty in our summary.',explanation:'a glimmer of hope：一丝希望；more evidence is needed：还需要更多证据。'},
    {line:'It means the problem has already been solved.',reply:'That goes beyond the sentence. A glimmer of hope is not a confirmed solution.',explanation:'combat resistance 表示对抗耐药性，不等于已经解决问题。'}]}
  ],ending:'阅读分享的开场写好了：先交代来源，再解释词汇，最后说明证据的限度。旧海报成了你们练习准确表达的材料。',
  exercise:{chinese:'这项发现带来了一丝希望，但我们还需要更多证据。',english:'This finding offers a glimmer of hope, but we need more evidence.',tip:'a glimmer of hope 是固定搭配；evidence 通常不可数。也可以用 provides 或 brings。'}
 },
{
 "id": 5,
 "title": "雨声里的录音室",
 "background": "校园电台邀请你们制作一期牙科开放日英语短节目。雨声敲着窗，第一次上麦的同学却迟迟没有开口。你和 Maya 决定先听听她的担心。",
 "words": [
  "dental",
  "procedure",
  "consent"
 ],
 "scenes": [
  {
   "place": "校园录音室",
   "narrator": "小雨把稿纸攥得有些皱。她担心自己读错专业词，让听众误以为这是一段诊疗建议。",
   "speaker": "Xiaoyu",
   "line": "This is a dental open-day programme, but I am only a student. How should I begin?",
   "translation": "这是牙科开放日节目，但我只是学生。该怎样开场？",
   "choices": [
    {
     "line": "Let’s introduce it as a student visit.",
     "reply": "That feels honest. I can describe what we saw.",
     "explanation": "dental：牙科的。dental open day 指牙科开放日。"
    },
    {
     "line": "We can ask the tutor to check the script.",
     "reply": "Yes. I would feel better with a checked script.",
     "explanation": "dental：牙科的。dental open day 指牙科开放日。"
    }
   ]
  },
  {
   "place": "隔壁的剪辑桌",
   "narrator": "录音素材里，老师正介绍一个教学模型上的操作。小雨想把 procedure 翻译成“药物”，Maya 请你一起核对。",
   "speaker": "Maya",
   "line": "The tutor explains a procedure on this model. Is that a medicine or a series of steps?",
   "translation": "老师在模型上解释一项操作。它是药物，还是一系列步骤？",
   "choices": [
    {
     "line": "It is a series of steps here.",
     "reply": "Then we should keep the explanation beside the demonstration.",
     "explanation": "procedure 在这里指操作或操作过程，不能一律译为手术。"
    },
    {
     "line": "Let’s listen to the explanation again.",
     "reply": "Good. The tutor describes each step clearly.",
     "explanation": "procedure 在这里指操作或操作过程，不能一律译为手术。"
    }
   ]
  },
  {
   "place": "录音按钮前",
   "narrator": "小雨终于愿意试读。Maya 却先关掉了红灯：愿意练习，不一定等于愿意把声音公开。",
   "speaker": "Maya",
   "line": "We need Xiaoyu’s consent before sharing her voice. Shall we ask her?",
   "translation": "公开小雨的声音之前需要她同意。我们先问问她好吗？",
   "choices": [
    {
     "line": "Let’s ask which part she is happy to share.",
     "reply": "She says the introduction is fine, but not the rehearsal.",
     "explanation": "consent：同意、许可。give consent 表示给予许可。"
    },
    {
     "line": "She should hear the final version first.",
     "reply": "Agreed. We will send it to her before publishing.",
     "explanation": "consent：同意、许可。give consent 表示给予许可。"
    }
   ]
  }
 ],
 "ending": "雨停了。节目开头留下小雨平稳的声音，练习时的停顿则留在了录音室。你们学会了把内容讲清楚，也把选择权留给说话的人。",
 "exercise": {
  "chinese": "公开录音前，我们需要她的同意。",
  "english": "We need her consent before sharing the recording.",
  "tip": "consent 在此作不可数名词；before 后可接动名词。"
 }
},
{
 "id": 6,
 "title": "闭展前的最后一页",
 "background": "校园科学展即将闭幕。你和林澄负责把观众的问题整理成一本英语留言册，一张写着“是不是人变得耐药了”的纸条，让你们重新打开了展板。",
 "words": [
  "resistant",
  "immune response",
  "combat"
 ],
 "scenes": [
  {
   "place": "快要收起的展板前",
   "narrator": "一位同学把“耐药”理解成患者身体越来越强。林澄指向英文说明，邀你一起辨认 resistant 描述的对象。",
   "speaker": "Lin Cheng",
   "line": "The text says the bacteria are resistant to an antibiotic. Which word describes the bacteria?",
   "translation": "文字说这些细菌对一种抗生素具有耐药性。哪个词在描述细菌？",
   "choices": [
    {
     "line": "“Resistant” describes the bacteria here.",
     "reply": "Right. We should make that clear in our caption.",
     "explanation": "resistant：抵抗……的；耐药的。be resistant to 是常见搭配。"
    },
    {
     "line": "Let’s read the whole sentence aloud.",
     "reply": "Good idea. The subject is “the bacteria”.",
     "explanation": "resistant：抵抗……的；耐药的。be resistant to 是常见搭配。"
    }
   ]
  },
  {
   "place": "留言册中间的一页",
   "narrator": "另一张便签把“免疫反应”拆成两个不相干的词。你们想做一张能整体记住的双语词卡。",
   "speaker": "Lin Cheng",
   "line": "This card says “immune response”. Can we keep the two words together?",
   "translation": "这张卡片写着 immune response。能把这两个词放在一起吗？",
   "choices": [
    {
     "line": "Yes. Let’s treat it as one expression.",
     "reply": "Then the Chinese meaning can go underneath.",
     "explanation": "immune response：免疫反应。先识别短语整体，不要只记其中一个词。"
    },
    {
     "line": "We can put the phrase in a complete sentence.",
     "reply": "That will help visitors remember how it is used.",
     "explanation": "immune response：免疫反应。先识别短语整体，不要只记其中一个词。"
    }
   ]
  },
  {
   "place": "尚未拆下的标题栏",
   "narrator": "最后一栏写着 combat resistance。值班同学想把标题改成“我们已经获胜”，你觉得展板并没有这样说。",
   "speaker": "Volunteer",
   "line": "Our title says “combat resistance”. Does that mean the problem is already solved?",
   "translation": "标题写着“对抗耐药性”。这是否表示问题已经解决了？",
   "choices": [
    {
     "line": "No. It describes an effort, not a finished result.",
     "reply": "Then we should keep the original meaning.",
     "explanation": "combat：对抗。描述努力方向，不自动表示已经成功。"
    },
    {
     "line": "Let’s say the work is still continuing.",
     "reply": "That sounds more faithful to the display.",
     "explanation": "combat：对抗。描述努力方向，不自动表示已经成功。"
    }
   ]
  }
 ],
 "ending": "最后一页放进留言册，展板才被收好。你们没有给每一个问题一个轻率的答案，而是留下了更准确的句子，和继续提问的位置。",
 "exercise": {
  "chinese": "这项工作旨在对抗耐药性。",
  "english": "This work aims to combat resistance.",
  "tip": "aim to do 表示旨在做某事。"
 }
}
];
