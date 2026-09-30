import {shortStories} from './short-stories';

type Beat={place:string;narrator:string;speaker:string;line:string;sentence:string;prompt:string;outcome:string;next:string};
// Each act revisits all three words, with intervening events before the next retrieval.
export const storyActs:Record<number,{choice:Beat[];spelling:Beat[]}>= {
 1:{choice:[
 {place:'回编辑部的路上',narrator:'采访结束，群里却已经有人转发“全校学生都睡不好”的标题。林澄停下脚步，等你决定是否跟着发布。',speaker:'Lin Cheng',line:'Everyone is sharing it. Is a popular headline enough?',sentence:'We need evidence before sharing that claim.',prompt:'告诉林澄，传播结论之前还缺什么。',outcome:'你们没有按下转发键，而是把问卷和采访录音放进同一个文件夹。',next:'查看采访照片'},
 {place:'编辑部电脑前',narrator:'整理素材时，小曼宿舍门牌出现在照片边缘。她虽然没有出镜，熟人仍可能认出她。',speaker:'Lin Cheng',line:'Her face is not in the photo. Can we use it as it is?',sentence:'We should protect her privacy by cropping the photo.',prompt:'用你在采访时遇到的词，解释为什么还要裁图。',outcome:'门牌被裁掉了。小曼看过修改后的照片，同意使用。',next:'回应主编的消息'},
 {place:'主编的消息窗口',narrator:'主编问，这二十份问卷能否支撑原标题。离截稿只剩十分钟，你需要给出下一步。',speaker:'Editor',line:'Can this survey support a claim about every student?',sentence:'Let’s assess the survey before choosing a title.',prompt:'先评估材料，再决定标题。',outcome:'你们发现问卷都来自同一个班，于是把选题收窄为一次班级观察。',next:'写下交稿说明'}
 ],spelling:[
 {place:'交稿前的核对表',narrator:'主编同意修改选题，但要求说明报道依据。你把采访与问卷附上，在英文交稿说明中补上一句。',speaker:'Editor',line:'What supports the account in your article?',sentence:'The interviews provide evidence for our article.',prompt:'采访为报道提供了什么？补全说明。',outcome:'主编打开附件，确认每一处引语都有出处。第一项审核通过了。',next:'确认照片授权'},
 {place:'小曼的确认消息',narrator:'小曼发来“谢谢”。你要告诉她，保护隐私的约定也已经写进交稿说明。',speaker:'Xiaoman',line:'Will the final version still leave out my personal details?',sentence:'Yes, we will protect your privacy.',prompt:'回复小曼：我们会保护你的隐私。',outcome:'她回复了一个月亮表情。采访对象的担心终于放下了。',next:'发送最后一句'},
 {place:'截稿时刻',narrator:'发送前，主编希望你给下一期的编辑留一句建议。你想起今晚差点发出的那个标题。',speaker:'Editor',line:'What should next week’s team do before drawing a conclusion?',sentence:'They should assess the evidence first.',prompt:'给下一组留下建议：先评估证据。',outcome:'你点击发送。报道以“一个班级的晚睡观察”为题上线，走廊里的灯终于熄了。',next:'读完故事'}
 ]},
 2:{choice:[
 {place:'重新启动的实验台',narrator:'海报单位修好后，传感器又跳出一个异常值。Maya 想删掉它，你却想先留下一条完整记录。',speaker:'Maya',line:'Should we just delete this unusual reading?',sentence:'Let’s record this observation before changing anything.',prompt:'选出表示“观察记录”的词，保留异常线索。',outcome:'你记下时间，发现异常总在窗边有人经过时出现。',next:'换一台传感器'},
 {place:'窗边的对照实验',narrator:'另一台传感器没有出现相同波动。第一台的校准标签已经过期。',speaker:'Maya',line:'Which measurements should go on our poster?',sentence:'We need reliable measurements for the poster.',prompt:'告诉 Maya，海报需要怎样的数据。',outcome:'你们先完成校准，再重复测量。两台仪器的读数终于接近了。',next:'追查剩下的差异'},
 {place:'两份记录之间',narrator:'读数接近了，电脑表格却仍然差了一千倍。Maya 把原始笔记推到你面前。',speaker:'Maya',line:'The sensors agree now. Why are these two columns different?',sentence:'The original notes can help us pinpoint the error.',prompt:'用“准确定位”说明笔记的作用。',outcome:'原来导入公式多乘了一次一千。你们找到了真正的差异来源。',next:'给开放日留下记录'}
 ],spelling:[
 {place:'开放日前夜',narrator:'修复完成后，你需要给明天接班的志愿者留一份交接记录。先写下最初的线索。',speaker:'Maya',line:'What first made us notice the problem?',sentence:'An unusual observation led us to check the sensor.',prompt:'一次异常的观察引出了检查。',outcome:'异常读数被保留在附录里，没有被当成“没用的数据”删掉。',next:'说明修复后的结果'},
 {place:'交接记录第二行',narrator:'志愿者问，现在的数据是否适合展示。你回想校准和重复测量的过程，补上结论。',speaker:'Volunteer',line:'Can we trust the new measurements?',sentence:'The new measurements are reliable.',prompt:'告诉对方，新测量结果是可靠的。',outcome:'志愿者在展示清单上打了一个勾。',next:'留下排错方法'},
 {place:'关灯之前',narrator:'Maya 想把这次排错经验留给下一组。你写下最后一句，合上实验记录本。',speaker:'Maya',line:'How can the next team find a similar error?',sentence:'They can compare the notes to pinpoint the error.',prompt:'比较记录，准确定位错误。',outcome:'第二天，参观者看到的不只是漂亮曲线，还有一段诚实完整的排错过程。',next:'读完故事'}
 ]},
 3:{choice:[
 {place:'开放日彩排',narrator:'指示牌刚摆好，一名志愿者就把教学用处方夹进了宣传单。你需要叫住他。',speaker:'Volunteer',line:'Does this sheet belong with the leaflets?',sentence:'Please put the practice prescription on the display table.',prompt:'指出这张模拟处方应该放在哪里。',outcome:'纸张回到展台上，姓名栏仍然被遮住。',next:'接待第一位同学'},
 {place:'模拟咨询台',narrator:'来彩排的同学读到 regimen，以为是药店名称。林澄请你用一句英语帮他区分。',speaker:'Student',line:'Is this the place where people collect medicine?',sentence:'No, the regimen is the treatment plan here.',prompt:'解释 regimen 在这张教学卡片中的意思。',outcome:'同学把“地点”和“方案”两张词卡放进了不同的栏里。',next:'寻找漏改的一行'},
 {place:'打印样张旁',narrator:'桌上的旧样张和新版指示牌混在一起，有一行解释仍然放错位置。打印机正等着最终文件。',speaker:'Lin Cheng',line:'Which version should we send to the printer?',sentence:'Let’s pinpoint the mismatch before printing.',prompt:'先准确找出不一致的位置，再打印。',outcome:'你们圈出错行，把旧样张放进回收盒，只留下核对过的版本。',next:'留下展台交接便签'}
 ],spelling:[
 {place:'展台交接便签',narrator:'午休轮班到了。为了让下一位志愿者找到材料，你给桌上的模拟处方写一张标签。',speaker:'Volunteer',line:'What is this covered document called?',sentence:'This is a practice prescription.',prompt:'补全标签：这是一张模拟处方。',outcome:'标签贴好，新来的志愿者没有再把它当成普通宣传单。',next:'补充易混词说明'},
 {place:'便签的背面',narrator:'你记起刚才那位同学的问题，决定在便签背面写下最容易混淆的解释。',speaker:'Lin Cheng',line:'What should we say if someone asks about the treatment plan?',sentence:'Explain the prescribed regimen clearly.',prompt:'清楚解释规定的治疗方案。填入“方案”。',outcome:'林澄把这句解释读了一遍，点头接过便签。',next:'完成最后的交接'},
 {place:'离开展台之前',narrator:'下一班志愿者担心还会出现排版错误。你告诉她，可以如何使用校对稿。',speaker:'Volunteer',line:'How can this marked copy help us?',sentence:'It can help us pinpoint a misplaced instruction.',prompt:'校对稿能帮忙准确找出放错位置的说明。',outcome:'你们完成交接。那张小便签留在台灯下，成为新志愿者最先读到的提示。',next:'读完故事'}
 ]},
 4:{choice:[
 {place:'阅读分享彩排',narrator:'开场写好后，Maya 发现幻灯片把“细菌耐药性”误写成了“病毒耐药性”。她请你核对海报主题。',speaker:'Maya',line:'Which kind of resistance does the poster discuss?',sentence:'The poster focuses on bacterial resistance.',prompt:'选出“细菌的”，修正主题。',outcome:'标题改回了正确的主题，你们也给病毒那一段另加了小标题。',next:'解释下一段'},
 {place:'第二张幻灯片',narrator:'听彩排的同学不理解病毒为什么会越来越多。林澄让你用海报中的动词补全解释。',speaker:'Lin Cheng',line:'What do viruses do inside host cells?',sentence:'Viruses replicate inside host cells.',prompt:'选出“自我复制”，完成解释。',outcome:'同学点点头，在自己的笔记中画出了复制过程。',next:'斟酌结尾'},
 {place:'彩排的最后一分钟',narrator:'结尾写着“问题已经解决”。Maya 觉得太绝对，你想保留希望，同时守住海报原文的分寸。',speaker:'Maya',line:'How can we sound hopeful without claiming too much?',sentence:'The finding offers a glimmer of hope.',prompt:'用“一丝希望”替换过于绝对的结论。',outcome:'那句夸大的结论被删掉了，取而代之的是谨慎的希望。',next:'迎接正式分享'}
 ],spelling:[
 {place:'阅读小组开始了',narrator:'轮到你介绍海报。投影还没亮，你先在白板上写出今天讨论的主题。',speaker:'Student',line:'What is today’s poster about?',sentence:'It is about bacterial resistance.',prompt:'补全白板上的主题：细菌耐药性。',outcome:'大家翻到相同的段落，分享有了清楚的起点。',next:'回答同学的提问'},
 {place:'白板前的问答',narrator:'一位同学指着你们补充的病毒段落提问。你写下之前解释过的关键动词。',speaker:'Student',line:'Which verb means “make copies of themselves” here?',sentence:'The verb is replicate.',prompt:'写出表示“自我复制”的动词。',outcome:'同学把这个动词圈了起来，终于读通了那句话。',next:'留下最后一句'},
 {place:'图书馆将要闭馆',narrator:'窗外暗了下来。Maya 请你在分享卡片上写一句结语，留给没能参加的同学。',speaker:'Maya',line:'What should they remember about this finding?',sentence:'It offers a glimmer of hope, but more evidence is needed.',prompt:'保留“一丝希望”，也保留对证据的要求。',outcome:'卡片夹回海报旁。闭馆铃响起时，桌上的台灯像那句结语一样，留下一点温柔的光。',next:'读完故事'}
 ]},
5:{
 "choice": [
  {
   "place": "重录开场",
   "narrator": "第一遍录音完成了，小雨却把节目说成了普通校园参观。Maya 指着牙科模型，希望开场能交代具体主题。",
   "speaker": "Maya",
   "line": "Which open day did we visit?",
   "sentence": "We visited the dental open day.",
   "prompt": "选出“牙科的”，帮小雨补全开场。",
   "outcome": "小雨重新读了一遍。这次，听众一开始就能知道你们去了哪里。",
   "next": "对齐画面和旁白"
  },
  {
   "place": "剪辑时间轴",
   "narrator": "模型演示被剪进短视频，旁白却错配成了介绍药品的句子。你需要指出画面中真正被解释的内容。",
   "speaker": "Xiaoyu",
   "line": "What does the tutor explain in this clip?",
   "sentence": "The tutor explains the procedure step by step.",
   "prompt": "用表示“操作过程”的词，把旁白与演示对齐。",
   "outcome": "剪辑点重新对齐了。每一步演示都有相应的解释。",
   "next": "检查发布清单"
  },
  {
   "place": "发送前的停顿",
   "narrator": "文件已经导出。Maya 准备发到社团群，才发现小雨还没听过删改后的版本。",
   "speaker": "Maya",
   "line": "The file is ready. Can we post it now?",
   "sentence": "Let’s get her consent before posting it.",
   "prompt": "提醒 Maya，发布前还需要什么。",
   "outcome": "你们把试听文件先发给小雨。她删去一小段个人经历，同意公开剩余部分。",
   "next": "写节目简介"
  }
 ],
 "spelling": [
  {
   "place": "节目上传页",
   "narrator": "审核过的版本到了你手里。上传页面只差一行英文简介，你回想起那间摆着牙科模型的教室。",
   "speaker": "Maya",
   "line": "What kind of open day is our programme about?",
   "sentence": "It is about a dental open day.",
   "prompt": "在简介里写出“牙科的”。",
   "outcome": "简介与节目内容终于一致，Maya 保存了草稿。",
   "next": "补齐字幕"
  },
  {
   "place": "最后一条字幕",
   "narrator": "字幕中有一个词被雨声盖住。你听见老师说“step by step”，想起此前核对的那项操作。",
   "speaker": "Xiaoyu",
   "line": "What did the tutor explain step by step?",
   "sentence": "The tutor explained the procedure.",
   "prompt": "补上表示“操作过程”的词。",
   "outcome": "字幕补齐，小雨再读时已经不需要停顿。",
   "next": "留下发布记录"
  },
  {
   "place": "雨停之后",
   "narrator": "小雨发来确认消息：“可以发布这个版本。”你把许可记录附在文件旁，补上最后一句。",
   "speaker": "Maya",
   "line": "What have we received from Xiaoyu?",
   "sentence": "We have received her consent.",
   "prompt": "写下你们已获得的同意。",
   "outcome": "红色录音灯暗下来，节目正式排进明天的校园广播。窗外雨停了。",
   "next": "读完故事"
  }
 ]
},
6:{
 "choice": [
  {
   "place": "重新贴好的说明",
   "narrator": "你们写的新说明还没贴牢，就有参观者再次问“是不是患者变得耐药”。林澄让你直接补全描述细菌的句子。",
   "speaker": "Lin Cheng",
   "line": "How can we describe these bacteria in one sentence?",
   "sentence": "These bacteria are resistant to the antibiotic.",
   "prompt": "选出“耐药的”，说清楚句子的主语。",
   "outcome": "参观者重新读了展板，把纸条上的“患者”改成了“细菌”。",
   "next": "修补词卡"
  },
  {
   "place": "被风吹散的词卡",
   "narrator": "收展时，一阵风吹散了桌上的卡片。你找到了写着“免疫反应”的中文卡，要把它与完整的英文短语配回去。",
   "speaker": "Volunteer",
   "line": "Which expression belongs with this Chinese card?",
   "sentence": "The expression is immune response.",
   "prompt": "选出完整的英文短语，不要遗漏其中一个词。",
   "outcome": "两张卡被夹在一起，放回留言册的词汇页。",
   "next": "修改结尾"
  },
  {
   "place": "最后的标题讨论",
   "narrator": "同学拟了一个新标题：“We have won.” 林澄想保留行动的方向，又不把努力写成已经实现的结果。",
   "speaker": "Lin Cheng",
   "line": "What does the project aim to do?",
   "sentence": "It aims to combat resistance.",
   "prompt": "选出“对抗”，描述项目的目标。",
   "outcome": "标题改成持续的努力，给下一届科学展留下了继续讨论的空间。",
   "next": "整理英文摘要"
  }
 ],
 "spelling": [
  {
   "place": "闭展摘要第一句",
   "narrator": "值班同学请你为留言册写一段英文摘要。第一句需要回应今天最常见的误解。",
   "speaker": "Volunteer",
   "line": "How did the display describe the bacteria?",
   "sentence": "It described the bacteria as resistant.",
   "prompt": "写出描述细菌“耐药的”的那个词。",
   "outcome": "主语和描述被放在同一句里，读者不必再猜“谁变得耐药”。",
   "next": "补充短语索引"
  },
  {
   "place": "词汇页的空白处",
   "narrator": "装订前，词汇页还缺一个英文索引。旁边已经写好“免疫反应”，你要凭记忆补全整个短语。",
   "speaker": "Lin Cheng",
   "line": "Which two-word expression did we keep together?",
   "sentence": "We kept the expression immune response together.",
   "prompt": "写出完整的“免疫反应”，共两个英文单词。",
   "outcome": "短语索引补齐了。散落过的词卡现在有了固定的位置。",
   "next": "写下最后一行"
  },
  {
   "place": "展厅门口",
   "narrator": "纸箱已经封好，林澄仍捧着留言册。他问，下一届展览可以沿着什么方向继续讲。",
   "speaker": "Lin Cheng",
   "line": "What work should the next display continue to explain?",
   "sentence": "It should explain efforts to combat resistance.",
   "prompt": "用“对抗”补全最后一行，把故事留给下一组。",
   "outcome": "你合上留言册，把它放进最上面的纸箱。门锁轻响，新的问题留待下一次开场。",
   "next": "读完故事"
  }
 ]
}
};
export function storyBeat(chapter:number,step:number,stage:number){
 if(stage===0){const scene=shortStories.find(s=>s.id===chapter)!.scenes[step];return {...scene,sentence:scene.line,prompt:'选择你的回应，让故事继续。',outcome:'',next:step<2?'继续走进故事':'接着发生了什么'};}
 return stage===1?storyActs[chapter].choice[step]:storyActs[chapter].spelling[step];
}
