import {medicalCourseSupplement} from './medical-course-supplement';
import {medicalLesson4} from './medical-lesson4';
export type Deck = 'medical' | 'cet6';
export type Skill = 'meaning' | 'spelling' | 'listening';
export interface Word { id:string; term:string; meaning:string; pos:string; decks:Deck[]; examples:string[]; collocation:string; roots:string; variants:string[]; note:string; source:string; }
export const normalize = (s:string) => s.normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ');
const medical = `
acute|adj.|急性的；剧烈的|acute pain|The lecture compares acute and chronic disease.|She described an acute shortage of staff.
acute kidney injury|n.|急性肾损伤|detect acute kidney injury|The class discussed early detection of acute kidney injury.|The report examines acute kidney injury in hospital patients.
adept|adj.|熟练的；擅长的|adept at|She is adept at explaining difficult ideas.|The team became adept at reading complex charts.
adjunct|n.|辅助物；补充手段|an adjunct to|The app is an adjunct to classroom learning.|AI can serve as an adjunct to clinical judgment.
AI-driven|adj.|由人工智能驱动的|AI-driven tools|The lab evaluates AI-driven tools.|AI-driven systems still need human oversight.
algorithm|n.|算法|a learning algorithm|The algorithm groups similar survey responses.|An algorithm cannot decide our ethical priorities.
anatomy|n.|解剖学；身体结构|human anatomy|The students learn human anatomy with models.|Understanding anatomy helps readers interpret the diagram.
antibiotic|n.|抗生素|antibiotic resistance|The seminar focused on antibiotic resistance.|The label identifies the medicine as an antibiotic.
bacterial|adj.|细菌的；由细菌引起的|bacterial infection|The doctor explained how a bacterial infection differs from a viral infection.|Some bacterial infections respond to antibiotics.
penicillin|n.|青霉素|a dose of penicillin|Penicillin transformed the treatment of many bacterial infections.|The patient reported a history of penicillin allergy.
resistant|adj.|抵抗……的；耐药的|antibiotic-resistant bacteria|The study examines antibiotic-resistant bacteria.|Some bacteria become resistant when antibiotics are overused.
replicate|v.|（病毒、分子）自我复制|replicate inside a host cell|Viruses replicate inside host cells.|The experiment examines how genetic material can replicate.
prescription|n.|处方|a prescription drug|The pharmacist checked the prescription carefully.|The patient needs a prescription for this medicine.
pharmacy|n.|药店；药房|community pharmacy|She collected the medicine from a local pharmacy.|The pharmacy provides advice on how to take the medicine.
pinpoint|v.|查明；准确指出|pinpoint the cause|The researchers are trying to pinpoint the cause of the outbreak.|Further testing may help pinpoint the source of the infection.
artery|n.|动脉|pulmonary artery|An artery carries blood away from the heart.|The diagram labels a major artery.
assess|v.|评估|assess the evidence|We need to assess the quality of the evidence.|The committee will assess each proposal fairly.
at the dawn of|phr.|在……的开端|at the dawn of a new era|They were working at the dawn of a new era.|The article describes medicine at the dawn of digital change.
bandwidth|n.|带宽；处理事务的精力或能力|cognitive bandwidth|Stress can reduce our cognitive bandwidth.|The video call requires more bandwidth.
bedside|n./adj.|床边；床旁的|bedside care|Technology cannot replace thoughtful bedside care.|The physician explained the plan at the bedside.
bias|n.|偏差；偏见|selection bias|The survey may contain selection bias.|We checked the model for bias.
biology|n.|生物学|molecular biology|She studies biology at university.|The course connects biology with public health.
biometric|adj.|生物特征识别的；生物测量的|biometric data|The project collects biometric data with consent.|Students debated the use of biometric identification.
biopsy|n.|活组织检查|a tissue biopsy|The article explains what a biopsy involves.|The report includes findings from a biopsy.
blood clot|n.|血凝块；血栓|form a blood clot|The diagram shows where a blood clot formed.|The lecturer distinguishes a blood clot from an air bubble.
blood vessel|n.|血管|a small blood vessel|The model shows a small blood vessel.|Each blood vessel has a role in circulation.
by heart|phr.|凭记忆；熟记|learn by heart|She learned the short poem by heart.|Knowing a definition by heart is not the same as using it.
captivate|v.|迷住；吸引|captivate an audience|A good story can captivate an audience.|The discovery continues to captivate young researchers.
cardiologist|n.|心脏科医生|consult a cardiologist|A cardiologist joined the discussion.|The cardiologist explained the heart tracing.
cardiology|n.|心脏病学|study cardiology|The student is interested in cardiology.|The library has a new cardiology textbook.
cardiomegaly|n.|心脏扩大|evidence of cardiomegaly|The report mentions evidence of cardiomegaly.|The class compared cardiomegaly with normal heart size.
cardiomyopathy|n.|心肌病|a form of cardiomyopathy|The lecture describes a form of cardiomyopathy.|Researchers study how cardiomyopathy affects heart muscle.
chronic|adj.|慢性的；长期的|chronic disease|The project supports people with chronic disease.|Chronic stress can make studying harder.
cirrhosis|n.|肝硬化|liver cirrhosis|The chapter discusses liver cirrhosis.|The lecturer explained the scarring associated with cirrhosis.
clinical|adj.|临床的|clinical practice|The course links research with clinical practice.|The report summarizes clinical observations.
clinical skills|n.|临床技能|develop clinical skills|Students develop clinical skills through supervised practice.|The workshop focuses on communication and clinical skills.
clinician|n.|临床医生；临床工作者|an experienced clinician|An experienced clinician reviewed the findings.|The clinician listened carefully to the patient.
cluster|n./v.|群；簇；聚集|a cluster of symptoms|The report describes a cluster of symptoms.|Similar responses cluster around three themes.
co-pilot|n.|副驾驶；协同辅助者|act as a co-pilot|The tool should act as a co-pilot, not a replacement.|A co-pilot supports the person making the final decision.
cognitive|adj.|认知的|cognitive load|The new layout reduces cognitive load.|The study examines cognitive changes during learning.
compelling|adj.|令人信服的；引人入胜的|compelling evidence|The team presented compelling evidence.|She gave a compelling account of campus life.
complement|v./n.|补充；补充物|complement existing services|The online course will complement classroom teaching.|These two methods complement each other.
consultation|n.|咨询；会诊|a medical consultation|The service offers a confidential consultation.|The plan changed after consultation with students.
continuous|adj.|连续的；持续的|continuous monitoring|The device allows continuous monitoring.|Learning benefits from continuous feedback.
dawn|n./v.|黎明；开端；逐渐明白|the dawn of|The team left the campus at dawn.|The article describes the dawn of a new technology.
dazzling|adj.|耀眼的；令人赞叹的|dazzling possibilities|The technology offers dazzling possibilities.|The presentation was dazzling but lacked evidence.
deep learning|n.|深度学习|a deep learning model|A deep learning model analyzed the images.|The seminar introduced the limits of deep learning.
democratize|v.|使民主化；使大众能够获得|democratize access|Open resources can democratize access to knowledge.|The project aims to democratize scientific education.
deployment|n.|部署；投入使用|system deployment|Testing must come before system deployment.|The team delayed deployment to address privacy risks.
dermatologist|n.|皮肤科医生|see a dermatologist|A dermatologist explained the skin images.|The interview features a dermatologist from the teaching hospital.
dermatosis|n.|皮肤病|an occupational dermatosis|The textbook describes an occupational dermatosis.|Dermatosis is a broad term for a skin disorder.
detectable|adj.|可检测到的；可察觉的|a detectable change|The test found no detectable change.|Some patterns are detectable only with careful analysis.
diagnosis|n.|诊断|an accurate diagnosis|An accurate diagnosis requires relevant evidence.|The case discussion compared two possible diagnoses.
diagnostic|adj.|诊断的|a diagnostic test|The team evaluated a diagnostic test.|The article reports the diagnostic accuracy of the tool.
diagnostician|n.|诊断医师；诊断专家|a skilled diagnostician|A skilled diagnostician considers several explanations.|The lecture asks whether a computer can be a diagnostician.
dietician|n.|营养师（亦作 dietitian）|a registered dietician|A dietician spoke at the campus health event.|The hospital invited a dietician to review the menu.
documentation|n.|文档；记录工作|clinical documentation|Good documentation makes decisions easier to review.|The tool reduces time spent on documentation.
drudgery|n.|单调乏味的苦差事|daily drudgery|Automation can reduce the drudgery of copying data.|Writing notes is not merely drudgery.
drug discovery|n.|药物发现；新药研发的发现阶段|accelerate drug discovery|The project uses computing to support drug discovery.|Drug discovery involves testing many candidate compounds.
electrocardiogram|n.|心电图|read an electrocardiogram|The students learned to describe an electrocardiogram.|An electrocardiogram records electrical activity of the heart.
electroencephalogram|n.|脑电图|record an electroencephalogram|The chapter introduces the electroencephalogram.|An electroencephalogram records electrical activity of the brain.
electrolysis|n.|电解|water electrolysis|The laboratory demonstrated water electrolysis.|Electric current drives electrolysis.
electromyogram|n.|肌电图；肌电记录|an electromyogram|The lesson compares an electromyogram with an electrocardiogram.|An electromyogram records muscle electrical activity.
electromyography|n.|肌电描记术；肌电检查|perform electromyography|The textbook explains the purpose of electromyography.|Electromyography is used to assess muscle electrical activity.
electronic scribe|n.|电子记录员；电子病历记录工具|use an electronic scribe|An electronic scribe drafted the visit notes.|The doctor checked the output of the electronic scribe.
electrotherapy|n.|电疗|a form of electrotherapy|The course describes a form of electrotherapy.|The review evaluates evidence about electrotherapy.
elusive|adj.|难以找到、理解或实现的|an elusive answer|A clear answer remained elusive.|The researchers searched for an elusive pattern.
embolus|n.|栓子|a circulating embolus|The diagram shows an embolus traveling through a vessel.|An embolus can obstruct blood flow.
empathetic|adj.|有同理心的|empathetic care|Patients value empathetic care.|An empathetic listener asks before making assumptions.
endeavor|n./v.|努力；尝试|a shared endeavor|Research is a shared endeavor.|We endeavor to make the survey accessible.
envision|v.|设想；展望|envision a future|Students envision a quieter, greener campus.|Can you envision a different approach?
epidemiology|n.|流行病学|study epidemiology|Epidemiology examines patterns of disease in populations.|She chose an introductory course in epidemiology.
err|v.|犯错|err on the side of caution|Even experts can err.|The committee chose to err on the side of caution.
ethical concerns|n.|伦理方面的担忧|raise ethical concerns|Facial recognition can raise ethical concerns.|The report addresses ethical concerns about consent.
expertise|n.|专业知识；专长|specialized expertise|The project needs expertise from several fields.|Experience alone does not guarantee expertise.
eye contact|n.|目光接触|maintain eye contact|The speaker maintained eye contact with the audience.|Appropriate eye contact can support communication.
fabricate|v.|捏造；制造|fabricate evidence|Researchers must never fabricate evidence.|The article warns that a model may fabricate sources.
fibroma|n.|纤维瘤|a benign fibroma|The textbook describes a fibroma as a benign fibrous tumor.|The pathology report identified a fibroma.
fibromyalgia|n.|纤维肌痛|living with fibromyalgia|The interview discusses living with fibromyalgia.|The lecture distinguishes fibromyalgia from a muscle injury.
fibrosarcoma|n.|纤维肉瘤|a diagnosis of fibrosarcoma|The pathology lecture included a case of fibrosarcoma.|Fibrosarcoma is a malignant tumor of fibrous tissue.
fibrosis|n.|纤维化|tissue fibrosis|The image illustrates tissue fibrosis.|Researchers studied the process of fibrosis.
flip through|phr. v.|快速翻阅|flip through a book|I flip through my notes before class.|She had time to flip through the report.
fount of information|n.|信息源泉；知识源泉|a fount of information|The librarian is a fount of information.|An expert is more than a fount of information.
generative AI|n.|生成式人工智能|use generative AI|Generative AI can produce new text.|The class discussed how to check generative AI outputs.
genetic disorder|n.|遗传性疾病|an inherited genetic disorder|The lesson introduces an inherited genetic disorder.|The family discussed the genetic disorder with a specialist.
genetic screening|n.|遗传筛查；基因筛查|undergo genetic screening|The article explains the limits of genetic screening.|Consent is important in genetic screening.
genomics|n.|基因组学|advances in genomics|Advances in genomics have expanded research opportunities.|Genomics studies genomes rather than a single gene alone.
glean|v.|搜集、获取（信息）|glean information from|We can glean useful information from these interviews.|She tried to glean the main idea from the chart.
habitually|adv.|习惯性地|habitually check|I habitually check the source before sharing a claim.|He habitually carries a small notebook.
hallmark|n.|显著特征；标志|a hallmark of|Careful reasoning is a hallmark of good research.|Transparency is a hallmark of the project.
heart attack|n.|心脏病发作；心肌梗死|a suspected heart attack|The lesson distinguishes a heart attack from heart failure.|The case report describes a suspected heart attack.
heart failure|n.|心力衰竭|chronic heart failure|The chapter discusses chronic heart failure.|Heart failure does not mean the heart has stopped beating.
human touch|n.|人情味；人性化关怀|preserve the human touch|Digital services should preserve the human touch.|A thoughtful conversation adds a human touch.
humanism|n.|人文主义；人本关怀|medical humanism|The seminar explored medical humanism.|Humanism emphasizes human dignity and value.
humanity|n.|人类；人性；仁慈|restore humanity|The project aims to restore humanity to busy services.|The speaker appealed to our shared humanity.
hype|n./v.|夸大宣传；炒作|media hype|We need evidence, not hype.|The students questioned the hype surrounding the app.
hypertensive|adj.|高血压的|a hypertensive patient|The study compares hypertensive and normotensive groups.|The case description concerns a hypertensive patient.
hypertrophic cardiomyopathy|n.|肥厚型心肌病|inherited hypertrophic cardiomyopathy|The class studied hypertrophic cardiomyopathy.|The paper investigates screening for hypertrophic cardiomyopathy.
illness script|n.|疾病脚本；对疾病的结构化知识框架|develop an illness script|Students develop an illness script for each condition.|An illness script helps organize clinical knowledge.
imaging|n.|成像；影像检查|medical imaging|The course introduces medical imaging.|The researchers compared two imaging methods.
impairment|n.|损伤；功能障碍|visual impairment|The library supports students with visual impairment.|The study measures cognitive impairment.
impede|v.|阻碍；妨碍|impede progress|Poor communication can impede progress.|Limited funding may impede the project.
implement|v.|实施；执行|implement a policy|The university will implement a new policy.|The team needs time to implement the changes.
incentive|n.|激励；诱因|a financial incentive|A financial incentive may change behavior.|The scheme gives students an incentive to recycle.
inevitably|adv.|不可避免地|inevitably change|New evidence will inevitably change some conclusions.|Errors will inevitably occur in a large project.
informed decision|n.|知情决定；基于充分信息的决定|make an informed decision|Clear information helps people make an informed decision.|Consent requires an informed decision.
integrate|v.|整合；融入|integrate into|We will integrate the findings into our report.|The course integrates language and science.
intellectual property|n.|知识产权|protect intellectual property|The workshop explains intellectual property.|Open collaboration can raise intellectual property questions.
intensify|v.|加剧；增强|intensify efforts|The campaign will intensify efforts to reduce waste.|Noise can intensify feelings of stress.
intensive care unit|n.|重症监护病房|work in an intensive care unit|The speaker works in an intensive care unit.|The report describes communication in the intensive care unit.
intern year|n.|实习医生阶段；实习年|during an intern year|She learned a great deal during her intern year.|The essay recalls the author's intern year.
internist|n.|内科医生|consult an internist|An internist discussed the complex case.|The interview explores the daily work of an internist.
ischemic stroke|n.|缺血性脑卒中|diagnose ischemic stroke|The lecture explains ischemic stroke.|The study evaluates image analysis for ischemic stroke.
judgment|n.|判断；判断力|clinical judgment|Evidence supports but does not replace judgment.|The decision requires careful judgment.
liberate|v.|解放；使摆脱|liberate someone from|The tool can liberate staff from repetitive tasks.|Education can liberate people from limiting assumptions.
life-threatening|adj.|危及生命的|a life-threatening condition|The report describes a life-threatening condition.|The training discusses life-threatening emergencies.
liver fibrosis|n.|肝纤维化|assess liver fibrosis|The study aims to assess liver fibrosis.|The lecture distinguishes liver fibrosis from cirrhosis.
mechanism|n.|机制；机理|an underlying mechanism|The researchers explored the underlying mechanism.|A clear mechanism links the cause and the effect.
misdiagnosis|n.|误诊|reduce misdiagnosis|The project aims to reduce misdiagnosis.|The discussion examines the causes of misdiagnosis.
misinformation|n.|错误信息；不实信息|spread misinformation|Unverified posts may spread misinformation.|The class learned to recognize misinformation.
myalgia|n.|肌痛|persistent myalgia|The case description mentions persistent myalgia.|Myalgia means muscle pain.
myocardium|n.|心肌|the myocardium|The myocardium forms the muscular layer of the heart.|The diagram labels the myocardium.
myopathy|n.|肌病|an inherited myopathy|The lecture discusses an inherited myopathy.|Myopathy is a disease of muscle.
natural language processing|n.|自然语言处理|advances in natural language processing|Natural language processing helps computers analyze text.|The course introduces natural language processing.
neurologist|n.|神经科医生|see a neurologist|A neurologist spoke about the nervous system.|The article interviews a neurologist.
neuropathy|n.|神经病变|peripheral neuropathy|The chapter explains peripheral neuropathy.|The report describes symptoms associated with neuropathy.
neurosis|n.|神经症（历史性术语）|the concept of neurosis|The class examined the historical concept of neurosis.|Neurosis is not a precise modern diagnostic label.
normotensive|adj.|血压正常的|a normotensive group|The study included a normotensive comparison group.|The participant was described as normotensive.
notoriously|adv.|众所周知地（通常指坏事或困难）|notoriously difficult|These passages are notoriously difficult.|The old system was notoriously unreliable.
observation|n.|观察；观察结果|careful observation|Careful observation can reveal a subtle pattern.|Her observation changed the discussion.
offload|v.|卸下；转交（任务）|offload a task|We can offload routine tasks to software.|Do not offload every judgment to a machine.
ophthalmologist|n.|眼科医生|consult an ophthalmologist|An ophthalmologist explained the eye images.|The team interviewed an ophthalmologist.
ophthalmology|n.|眼科学|study ophthalmology|She is interested in ophthalmology.|The lecture connects imaging with ophthalmology.
ophthalmoplegia|n.|眼肌麻痹|external ophthalmoplegia|The textbook describes external ophthalmoplegia.|Ophthalmoplegia involves paralysis of eye muscles.
ophthalmoscope|n.|检眼镜|use an ophthalmoscope|The instructor demonstrated an ophthalmoscope.|An ophthalmoscope helps examine the inside of the eye.
paperwork|n.|文书工作|reduce paperwork|The new form reduces paperwork.|Staff spend too much time on paperwork.
pathologist|n.|病理科医生；病理学家|a clinical pathologist|A pathologist examined the tissue sample.|The report was reviewed by a pathologist.
pattern recognition|n.|模式识别|visual pattern recognition|The task requires pattern recognition.|Pattern recognition is useful in image analysis.
pediatrician|n.|儿科医生|a community pediatrician|A pediatrician spoke at the school meeting.|The article describes the work of a pediatrician.
pericardium|n.|心包|the pericardium|The pericardium surrounds the heart.|The anatomy diagram labels the pericardium.
physician|n.|医生；内科医生|an attending physician|The physician explained the findings clearly.|A physician joined the ethics discussion.
plumb|v.|深入探究|plumb the depths of|The researcher tried to plumb the depths of the archive.|A search tool can help us plumb existing knowledge.
pneumonia|n.|肺炎|a case of pneumonia|The class discussed a case of pneumonia.|The chapter explains how pneumonia affects the lungs.
privacy|n.|隐私|protect privacy|The survey was designed to protect privacy.|Convenience should not come at the expense of privacy.
psychopathy|n.|精神病态；心理变态（特定人格特征概念）|research on psychopathy|The seminar reviewed research on psychopathy.|Psychopathy should not be used as a general label for mental illness.
pulmonary artery|n.|肺动脉|the pulmonary artery|The pulmonary artery carries blood from the heart toward the lungs.|The diagram marks the pulmonary artery.
pulmonary embolism|n.|肺栓塞|a suspected pulmonary embolism|The lecture describes pulmonary embolism.|The paper studies detection of pulmonary embolism.
pulmonologist|n.|呼吸科医生；肺科医生|consult a pulmonologist|A pulmonologist explained the lung images.|The interview features a pulmonologist.
pulmonology|n.|肺病学；呼吸病学|a course in pulmonology|The department offers a course in pulmonology.|Pulmonology focuses on the respiratory system.
radiologist|n.|放射科医生|a consultant radiologist|A radiologist reviewed the images.|The research team includes a radiologist.
radiology|n.|放射学；医学影像学|diagnostic radiology|The lecture introduces diagnostic radiology.|AI tools are being evaluated in radiology.
regulatory|adj.|监管的；管理的|a regulatory body|A regulatory body reviewed the proposal.|The project must meet regulatory requirements.
reliable|adj.|可靠的|a reliable source|Use a reliable source for definitions.|The results were not reliable enough for a firm conclusion.
remain to be seen|phr.|尚待观察；尚未确定|remain to be seen|The long-term benefits remain to be seen.|Whether the scheme will work remains to be seen.
replica|n.|复制品；仿制品|a digital replica|The museum displays a replica of the original model.|The project builds a digital replica for testing.
restore|v.|恢复；修复|restore trust|Open discussion may help restore trust.|The team worked to restore the damaged records.
retinal|adj.|视网膜的|retinal imaging|The study compares retinal imaging methods.|The lecture describes retinal disease.
retinopathy|n.|视网膜病变|diabetic retinopathy|The textbook discusses diabetic retinopathy.|The project studies screening for retinopathy.
rounds|n.|查房；巡诊|on rounds|The students joined the doctor on rounds.|The case was discussed during morning rounds.
script|n.|脚本；预先形成的模式|an illness script|The team prepared a script for the interview.|An illness script organizes knowledge about a disease.
sophisticated|adj.|精密的；复杂先进的|sophisticated technology|The lab uses sophisticated imaging technology.|A sophisticated model still needs careful testing.
specialized expertise|n.|专门领域的专业知识|require specialized expertise|The task requires specialized expertise.|The team combines specialized expertise from several fields.
strike a balance|phr.|取得平衡|strike a balance between|We must strike a balance between speed and accuracy.|The policy tries to strike a balance between access and privacy.
subacute|adj.|亚急性的|a subacute condition|The lecturer compared acute, subacute, and chronic conditions.|The case was described as subacute.
subtle|adj.|细微的；不易察觉的|a subtle change|A subtle change in the survey revealed a bigger problem.|The two terms have a subtle difference in meaning.
supervision|n.|监督；指导|under supervision|Students practice under supervision.|The project needs careful supervision.
surveillance|n.|监测；监视|disease surveillance|Disease surveillance can reveal population trends.|Students debated the privacy risks of surveillance.
susceptible|adj.|易受影响的；易患……的|susceptible to|People can be susceptible to misleading claims.|The paper describes groups susceptible to infection.
symbiosis|n.|共生；互利关系|a symbiotic relationship|The biology class discussed symbiosis.|Symbiosis describes a close association between different organisms.
symptom|n.|症状|a common symptom|The survey asks about each symptom separately.|The lecturer distinguished a symptom from a clinical sign.
synthesize|v.|综合；合成|synthesize evidence|The review will synthesize evidence from several studies.|Students synthesize ideas before writing an essay.
take stock|phr.|盘点；评估现状|take stock of|We paused to take stock of our progress.|The meeting gave us time to take stock.
technician|n.|技术员|a laboratory technician|The technician checked the equipment.|A laboratory technician prepared the samples.
telltale|adj.|暴露实情的；明显说明问题的|a telltale sign|The error left a telltale sign in the data.|A telltale pattern helped the team find the problem.
thought process|n.|思维过程|explain a thought process|She explained her thought process step by step.|Writing can clarify your thought process.
thrombus|n.|血栓|a thrombus in a vessel|The diagram shows a thrombus in a vessel.|A thrombus forms within the circulatory system.
time-consuming|adj.|耗时的|a time-consuming task|Checking every entry is time-consuming.|The old procedure was accurate but time-consuming.
trade-off|n.|权衡；取舍|a trade-off between|There is a trade-off between convenience and privacy.|The committee discussed the trade-off openly.
transparent|adj.|透明的；公开清楚的|a transparent process|Students asked for a transparent process.|The report should be transparent about its limitations.
tuberculosis|n.|结核病|pulmonary tuberculosis|The lecture introduces pulmonary tuberculosis.|The article discusses research on tuberculosis.
tumor|n.|肿瘤|a benign tumor|A tumor may be benign or malignant.|The report describes the location of the tumor.
urinalysis|n.|尿液分析；尿检|perform urinalysis|The laboratory performs urinalysis.|The lesson explains what urinalysis measures.
urinary|adj.|尿的；泌尿的|the urinary tract|The diagram shows the urinary tract.|The chapter discusses urinary disorders.
urinary tract infection|n.|尿路感染|a suspected urinary tract infection|The case describes a suspected urinary tract infection.|The class reviewed the term urinary tract infection.
urination|n.|排尿|frequent urination|The case description mentions frequent urination.|Urination is the process of passing urine.
urine|n.|尿液|a urine sample|The laboratory received a urine sample.|The lesson discusses the analysis of urine.
utility|n.|效用；实用性|clinical utility|The study examines the clinical utility of the test.|A tool's utility depends on the task.
vein|n.|静脉|a deep vein|A vein carries blood toward the heart.|The diagram labels a deep vein.
ventricular septum|n.|室间隔|the ventricular septum|The ventricular septum separates the two ventricles.|The model shows the ventricular septum clearly.
virtual trial|n.|虚拟试验|a virtual trial|A virtual trial uses simulated conditions.|The class discussed the limits of a virtual trial.
X-ray|n.|X 射线；X 光片|a chest X-ray|The instructor displayed a chest X-ray.|The report refers to an X-ray image.

course after course|phr.|一个又一个疗程|course after course of treatment|The patient received course after course of treatment.|Repeated treatment requires careful review of the diagnosis.
urinary tract|n.|尿道；尿路|urinary tract infection|The clinician asked about symptoms of a urinary tract infection.|The urinary tract includes the kidneys, ureters, bladder, and urethra.
is notorious for|phr.|以……著称|be notorious for resistance|The strain is notorious for resistance to several antibiotics.|The hospital is notorious for long waiting times.
penetrate|v.|深入；渗入|penetrate the tissue|The drug must penetrate the tissue to reach the infection.|The researchers studied how the substance penetrates the skin.
immune response|n.|免疫反应|trigger an immune response|Vaccination can trigger an immune response.|The paper measures the immune response after exposure.
sepsis|n.|脓毒症；脓毒病；败血症|signs of sepsis|Early recognition of signs of sepsis is essential.|The protocol helps clinicians identify possible sepsis.
catheter|n.|导管|insert a catheter|The nurse explained why the catheter was needed.|The catheter was removed when it was no longer necessary.
prescribed|adj.|规定的；处方的|take the prescribed dose|The patient should take the prescribed dose as directed.|Never change a prescribed regimen without medical advice.
regimen|n.|治疗方案；用药方案|a treatment regimen|The doctor adjusted the treatment regimen.|A complex regimen can be difficult for patients to follow.
remedy|n.|治疗；疗法；补救办法|a traditional remedy|The article distinguishes a proven treatment from a traditional remedy.|No single remedy works for every condition.
dental|adj.|牙科的；牙齿的|dental procedure|The patient received a routine dental procedure.|Good dental care helps prevent infection.
procedure|n.|程序；操作；手术|a surgical procedure|The consent form explains the procedure.|The procedure was completed without complications.
stumbled across|phr.|偶然遇到；无意中发现|stumble across a case report|The student stumbled across a useful case report in the database.|Researchers sometimes stumble across unexpected findings.
coma|n.|昏迷|fall into a coma|The patient fell into a coma after the accident.|The team monitored the patient closely while in a coma.
glimmer|n.|微光；一丝迹象|a glimmer of hope|The new data offered a glimmer of hope.|There was a glimmer of improvement after treatment.
combat|v./n.|对抗；战斗|combat infection|The program aims to combat antibiotic resistance.|Public health measures help combat the spread of infection.
`;

const cet = `
allocate|v.|分配（资源、时间等）|allocate resources|The council will allocate funds to the library.|We should allocate more time to revision.
sustainable|adj.|可持续的|sustainable development|Students proposed a sustainable transport plan.|A sustainable habit must fit daily life.
evidence|n.|证据|empirical evidence|The survey provides evidence of unequal access.|We need evidence before changing the policy.
equity|n.|公平；公正|educational equity|The debate focused on educational equity.|Equal spending does not always produce equity.
accessible|adj.|可获得的；易接近的；无障碍的|accessible services|The new website makes services more accessible.|The library needs an accessible entrance.
constraint|n.|限制；约束|budget constraints|Budget constraints delayed the project.|Time is an important constraint.
participation|n.|参与|public participation|The team encouraged public participation.|Participation in the survey is voluntary.
infrastructure|n.|基础设施|public infrastructure|The city invests in public infrastructure.|Digital infrastructure supports remote learning.
resilient|adj.|有韧性的；能恢复的|a resilient community|Shared resources help build a resilient community.|The system must be resilient to unexpected failures.
inequality|n.|不平等|income inequality|The report examines income inequality.|Students discussed inequality in access to education.
justify|v.|证明……合理；为……辩护|justify a decision|The committee must justify its decision.|A small benefit cannot justify every cost.
evaluate|v.|评价；评估|evaluate a policy|We will evaluate the policy after one term.|The tutor asked us to evaluate both arguments.
hypothesis|n.|假设|test a hypothesis|The study will test a simple hypothesis.|The data did not support the hypothesis.
empirical|adj.|以经验或实验为依据的|empirical research|The claim needs empirical support.|Empirical research can challenge popular assumptions.
interpret|v.|解释；理解|interpret the results|Different groups may interpret the results differently.|The chart is difficult to interpret without context.
implication|n.|可能的影响；含义|policy implications|The findings have important policy implications.|We discussed the implication of the new rule.
perspective|n.|观点；视角|from a different perspective|Try viewing the issue from a different perspective.|The interview offers a student's perspective.
consensus|n.|共识|reach a consensus|The group reached a consensus after discussion.|There is no consensus on the best solution.
controversy|n.|争议|public controversy|The proposal caused public controversy.|The article explains the controversy without taking sides.
innovation|n.|创新|technological innovation|Innovation can improve public services.|Not every innovation solves a real problem.
inherent|adj.|内在的；固有的|inherent limitations|The method has inherent limitations.|Uncertainty is inherent in prediction.
feasible|adj.|可行的|a feasible solution|The team needs a feasible solution.|The original timetable was not feasible.
substantial|adj.|大量的；实质性的|a substantial improvement|The change produced a substantial improvement.|The project requires substantial funding.
negligible|adj.|微不足道的|a negligible difference|The difference was negligible.|The proposal has a negligible effect on total spending.
preliminary|adj.|初步的|preliminary findings|The team shared its preliminary findings.|These conclusions are preliminary, not final.
comprehensive|adj.|全面的；综合的|a comprehensive review|The report offers a comprehensive review.|We need a comprehensive plan for accessibility.
underlying|adj.|潜在的；根本的|an underlying cause|The survey explored the underlying cause.|The debate revealed an underlying disagreement.
fluctuate|v.|波动|fluctuate over time|Energy prices fluctuate over time.|Attendance may fluctuate during exam weeks.
diminish|v.|减少；减弱|diminish confidence|Repeated delays can diminish confidence.|The effect may diminish over time.
enhance|v.|提高；增强|enhance understanding|Examples can enhance understanding.|Better lighting may enhance the study environment.
retain|v.|保留；记住|retain information|Short reviews help me retain information.|Students should retain control over their data.
retrieve|v.|检索；取回；回忆起|retrieve information|Try to retrieve the answer before checking it.|The system can retrieve old records quickly.
reinforce|v.|加强；巩固|reinforce learning|Practice can reinforce learning.|The new findings reinforce our concern.
adapt|v.|适应；改编|adapt to change|Students adapt to new routines at different speeds.|We need to adapt the plan to local needs.
ambiguous|adj.|有歧义的；不明确的|an ambiguous statement|The question was too ambiguous.|An ambiguous instruction can produce inconsistent answers.
coherent|adj.|连贯的；条理清楚的|a coherent argument|The essay presents a coherent argument.|We need a coherent explanation of the results.
explicit|adj.|明确的|explicit consent|The study requires explicit consent.|Make your assumptions explicit.
implicit|adj.|隐含的；未明说的|an implicit assumption|The argument contains an implicit assumption.|The message carries an implicit warning.
relevant|adj.|相关的|relevant evidence|Include only relevant evidence.|The example is relevant to campus life.
valid|adj.|有效的；有根据的|a valid conclusion|The evidence supports a valid conclusion.|That is a valid concern.
accurate|adj.|准确的|accurate information|Students need accurate information about deadlines.|The estimate was surprisingly accurate.
diverse|adj.|多样的|diverse perspectives|The discussion included diverse perspectives.|The university serves a diverse population.
mutual|adj.|相互的；共同的|mutual respect|The project depends on mutual respect.|Both groups identified a mutual interest.
reluctant|adj.|不情愿的|reluctant to|Some students were reluctant to share personal data.|She was reluctant to accept an unsupported claim.
advocate|v./n.|提倡；拥护者|advocate reform|Students advocate better access to counseling.|She is an advocate for equal opportunity.
facilitate|v.|促进；使便利|facilitate discussion|Clear questions facilitate discussion.|The platform can facilitate collaboration.
undermine|v.|削弱；损害|undermine trust|Hidden fees undermine trust.|Biased sampling can undermine a study.
alleviate|v.|减轻；缓解|alleviate pressure|A flexible deadline may alleviate pressure.|The program aims to alleviate hardship.
prioritize|v.|优先处理|prioritize urgent needs|The council must prioritize urgent needs.|I prioritize review before learning new words.
accountability|n.|问责；责任承担|public accountability|Transparency supports public accountability.|The policy defines responsibility and accountability.
autonomy|n.|自主权；自主性|personal autonomy|The service respects personal autonomy.|Students need autonomy in choosing how to study.
consent|n./v.|同意；许可|informed consent|Participants gave informed consent.|No one should feel pressured to consent.
intervention|n.|干预；介入|an educational intervention|The study evaluated an educational intervention.|The team measured outcomes after the intervention.
outcome|n.|结果|a learning outcome|The main outcome was delayed recall.|The project had an unexpected outcome.
proportion|n.|比例；部分|a large proportion of|A large proportion of students supported the plan.|The proportion changed after the campaign.
correlation|n.|相关关系|a positive correlation|The data show a positive correlation.|Correlation alone does not establish causation.
causation|n.|因果关系|establish causation|This survey cannot establish causation.|The seminar distinguished correlation from causation.
assumption|n.|假设；想当然的看法|question an assumption|We should question that assumption.|The estimate rests on a questionable assumption.
acknowledge|v.|承认；认可|acknowledge limitations|Good reports acknowledge limitations.|The speaker acknowledged the students' concerns.
consequence|n.|后果；结果|an unintended consequence|The policy had an unintended consequence.|Consider the consequence before making a decision.
`;
const variants:Record<string,string[]>={dietician:['dietitian'],endeavor:['endeavour'],judgment:['judgement'],tumor:['tumour'],pediatrician:['paediatrician'],ischemic:['ischaemic'],'ischemic stroke':['ischaemic stroke'],democratize:['democratise'],synthesize:['synthesise'],prioritize:['prioritise']};
const roots:Record<string,string>={
cardiologist:'cardi/o（心脏）+ -logist（学科专家）。cardiology 是学科，cardiologist 是从业者。',
cardiology:'cardi/o（心脏）+ -logy（学科）。',
cardiomegaly:'cardi/o（心脏）+ -megaly（增大）。',
cardiomyopathy:'cardi/o（心脏）+ my/o（肌肉）+ -pathy（病变）。',
'hypertrophic cardiomyopathy':'hypertrophic（肥厚的）+ cardiomyopathy（心肌病）。',
myalgia:'my-（肌肉）+ -algia（疼痛）。',
myopathy:'my/o（肌肉）+ -pathy（病变）。',
myocardium:'my/o（肌肉）+ cardi-（心脏）；指心肌层。',
pericardium:'peri-（周围）+ cardi-（心脏）；心包位于心脏外围。',
neuropathy:'neur/o（神经）+ -pathy（病变）。',
retinopathy:'retin/o（视网膜）+ -pathy（病变）。',
ophthalmoplegia:'ophthalm/o（眼）+ -plegia（麻痹）。',
ophthalmoscope:'ophthalm/o（眼）+ -scope（观察仪器）。',
electrocardiogram:'electr/o（电）+ cardi/o（心脏）+ -gram（记录）。',
electroencephalogram:'electr/o（电）+ encephal/o（脑）+ -gram（记录）。',
electromyogram:'electr/o（电）+ my/o（肌肉）+ -gram（记录）；-graphy 更强调检查或描记过程。',
electromyography:'electr/o（电）+ my/o（肌肉）+ -graphy（描记过程）。',
fibroma:'fibr-（纤维）+ -oma（肿瘤）。',
fibrosarcoma:'fibr/o（纤维）+ sarcoma（肉瘤）；不要与通常良性的 fibroma 混淆。',
fibromyalgia:'fibr/o（纤维）+ my-（肌肉）+ -algia（痛）。',
fibrosis:'fibr-（纤维）+ -osis（状态）；指纤维组织形成或增多。',
urinalysis:'urine（尿）与 analysis（分析）的组合。',
hypertensive:'hyper-（过高）+ tens-（压力）；与 normotensive 对照。',
normotensive:'normo-（正常）+ tens-（压力）。',
subacute:'sub-（次于、较轻）+ acute（急性的）。',
thrombus:'易混：thrombus 是在循环系统内形成的血栓；embolus 是随血流移动并可能堵塞血管的栓子。',
embolus:'栓子可以是血栓碎片，也可能是其他物质；不要与 thrombus 完全等同。',
complement:'易混：complement 表示补充；compliment 表示赞美。',
symptom:'symptom 偏向患者主观感受到的症状；sign 指可观察或检查到的体征。',
neurosis:'历史术语，不将它用作所有精神障碍的现代诊断名称。',
psychopathy:'特定人格特征概念，不等同于 psychosis，也不是“精神疾病”的总称。',
symbiosis:'共生是紧密的种间关系，不必然意味着双方都获益。',
'heart failure':'不等于 cardiac arrest（心脏骤停）；也不等于 heart attack（心肌梗死）。',
correlation:'相关不代表因果；与 causation 对照学习。'
};
function parseRows(raw:string,deck:Deck):Word[]{return raw.trim().split('\n').filter(Boolean).map(row=>{const [term,pos,meaning,collocation,...examples]=row.split('|');return {id:deck+'-'+normalize(term).replace(/[^a-z0-9]+/g,'-'),term,pos,meaning,collocation,examples,roots:roots[term]??'',variants:variants[term]??[],decks:[deck],note:'',source:deck==='medical'?'课程词表（184 项）；释义与例句为学习用编辑内容':'通用学术词汇起步包（60 项），非完整官方六级词表'};});}
const baseWords:Word[]=[...parseRows(medical,'medical'),...parseRows(cet,'cet6')];
const lessonWords:Word[]=[...baseWords,...medicalLesson4.filter(w=>!baseWords.some(existing=>normalize(existing.term)===normalize(w.term)))];
export const seedWords:Word[]=[...lessonWords,...medicalCourseSupplement.filter(w=>!lessonWords.some(existing=>normalize(existing.term)===normalize(w.term)))];
export const scenes=[
{title:'一份校园调查，不止一个答案',deck:'cet6',words:['evidence','privacy','allocate','equity'],text:'The student council needs evidence before changing library hours. A survey can help, but it must protect privacy. With a limited budget, the council has to allocate resources carefully. Students ask whether the plan promotes equity, not just convenience.',question:'有限的预算需要怎样处理？请回忆“分配”对应的动词。',answer:'allocate',hint:'以 a 开头；常与 resources 或 funds 搭配。',explanation:'allocate resources 表示分配资源。故事里，委员会需要决定有限的资源用在哪里。'},
{title:'好用的工具，也要问为什么',deck:'medical',words:['algorithm','bias','transparent','informed decision'],text:'A campus clinic is testing an algorithm. Before using it, students ask whether its data contain bias. They want a transparent explanation of its limits so that people can make an informed decision.',question:'“偏差、偏见”对应哪个词？',answer:'bias',hint:'四个字母，以 b 开头。',explanation:'bias 可以出现在数据、抽样或判断中；不能仅凭工具看起来先进就忽略它。'},
{title:'校园无障碍，不止一条坡道',deck:'cet6',words:['accessible','participation','constraint','feasible'],text:'Students want every campus event to be accessible. They invite participation from people with different needs. Money is a constraint, but the group still looks for a feasible first step: clear signs and reliable information.',question:'“可行的”计划，英文用哪个形容词？',answer:'feasible',hint:'f 开头，强调现实中做得到。',explanation:'feasible 描述在现有条件下可以实现的方案，并不表示它已经完美。'},
{title:'一张图像之后',deck:'medical',words:['radiologist','subtle','diagnosis','clinical judgment'],text:'A radiologist notices a subtle change in an image. The students discuss why one image is not the whole story. A diagnosis also depends on context, and software does not remove the need for clinical judgment.',question:'“细微的、不易察觉的”对应哪个形容词？',answer:'subtle',hint:'以 s 开头；b 不发音。',explanation:'subtle change 指细微变化。这里练习语言，不依据故事作医学诊断。'},
{title:'绿色校园计划的下一步',deck:'cet6',words:['sustainable','evaluate','outcome','assumption'],text:'A sustainable campus needs more than a slogan. The team will evaluate a bicycle-sharing project. Its main outcome is actual use, not the number of posters. They also question the assumption that every student can ride a bicycle.',question:'“评估一个项目”的动词是什么？',answer:'evaluate',hint:'以 e 开头，可与 a project 或 a policy 搭配。',explanation:'evaluate a project 是根据标准和证据评价项目，而不是只描述项目。'},
{title:'数据很好看，结论呢',deck:'cet6',words:['correlation','causation','empirical','acknowledge'],text:'Students find a correlation between library visits and exam scores. They know this does not prove causation. More empirical work is needed. In their report, they acknowledge the limits instead of claiming that one habit guarantees success.',question:'“因果关系”对应哪个词？',answer:'causation',hint:'不要与 correlation 混淆。',explanation:'correlation 是相关关系，causation 是因果关系；故事中的观察不足以证明因果。'},
{title:'技术省下的时间，留给谁',deck:'medical',words:['electronic scribe','paperwork','empathetic','human touch'],text:'An electronic scribe may reduce paperwork at a teaching clinic. Students ask what should happen to the time saved. Their proposal is simple: allow more empathetic conversation and preserve the human touch.',question:'“文书工作”是哪个不可数名词？',answer:'paperwork',hint:'paper + work，写成一个词。',explanation:'paperwork 泛指填写、整理文件等文书工作，不写成 paperworks。'},
{title:'不必一个人解决所有问题',deck:'cet6',words:['mutual','autonomy','facilitate','resilient'],text:'The study group is built on mutual respect. Members keep autonomy over their own schedules. Short meetings facilitate discussion without creating pressure. Together, they become more resilient when plans change.',question:'“促进、使……更便利”对应哪个动词？',answer:'facilitate',hint:'以 f 开头，常搭配 discussion。',explanation:'facilitate discussion 表示帮助讨论更顺利，而不是替别人决定答案。'}
];
