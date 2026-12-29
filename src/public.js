const OPEN='原创练习'
function builtIn(){
 const sections={
 '思想形成与发展':[
 '中共一大在[1921]年开幕。','把毛泽东思想写入党章作为指导思想的是中共[七]大。','中共七大在[延安]召开。','古田会议召开于[1929]年。','遵义会议召开于[1935]年。','《实践论》和《矛盾论》的作者是[毛泽东]。','毛泽东思想活的灵魂中，与群众路线、独立自主并列的是[实事求是]。','写出毛泽东思想活的灵魂中强调相信和依靠群众的四字概念：[群众路线]。'
 ],
 '新民主主义革命':[
 '中国新民主主义革命的开端通常以[五四运动]为标志。','五四运动爆发于[1919]年。','南昌起义发生在1927年[8]月[1]日。','秋收起义后，毛泽东率部到达的湘赣边界山区是[井冈山]。','新民主主义革命由[无产阶级]领导。','新民主主义革命的主力军是[农民]。','革命三大法宝中，除统一战线、武装斗争外，还有[党的建设]。','革命道路中的城乡先后关系可概括为[农村]包围[城市]。'
 ],
 '社会主义改造':[
 '中华人民共和国成立于[1949]年。','我国第一个五年计划始于[1953]年。','我国第一个五年计划的结束年份为[1957]年。','过渡时期总路线中的“一化”指社会主义[工业化]。','三大改造涉及农业、手工业和[资本主义工商业]。','对资本主义工商业实行社会主义改造时采用的和平方式称为和平[赎买]。','三大改造基本完成于[1956]年底。','农业合作化中，从初级社再向前发展，进入[高级]农业生产合作社阶段。'
 ],
 '社会主义建设探索':[
 '中共八大召开于[1956]年。','毛泽东在1956年讨论十个方面关系的报告题为《[论十大关系]》。','《关于正确处理人民内部矛盾的问题》发表于[1957]年。','区分两类社会矛盾时，与敌我矛盾相对的是[人民内部矛盾]。','处理人民内部矛盾的三步公式是团结、[批评]、团结。','“双百”方针的艺术方面是百花[齐放]，学术方面是百家[争鸣]。','四个现代化中，除农业、工业、国防外，还包括[科学技术]现代化。','中国第一颗原子弹爆炸成功是在[1964]年。'
 ],
 '改革开放与理论发展':[
 '开启改革开放新时期的十一届三中全会召开于[1978]年。','1982年召开的党的全国代表大会是中共[十二]大。','邓小平南方谈话发生在[1992]年。','确立社会主义市场经济体制改革目标的是中共[十四]大。','把邓小平理论确立为党的指导思想的是中共[十五]大。','中共十五大召开于[1997]年。','“一个中心、两个基本点”中的中心是[经济建设]。','两个基本点中，与坚持改革开放并列的是坚持[四项基本原则]。'
 ],
 '理论体系与发展理念':[
 '中共十六大召开于[2002]年。','在中共十六大写入党章的指导思想是“[三个代表]”重要思想。','中共十七大召开于[2007]年。','中共十八大召开于[2012]年。','科学发展观的第一要义是[发展]。','科学发展观的核心立场是[以人为本]。','科学发展观的根本方法是[统筹兼顾]。','科学发展观的基本要求是全面、协调、[可持续]。'
 ]}
 const questions=[],groups={}
 for(const [chapter,rows] of Object.entries(sections)){
  let ids=[]
  for(const row of rows){
   let num=questions.length+1,id='OPEN61_'+num,answers=[],quote='',spans=[],last=0
   let stem=row.replace(/\[([^\]]+)\]/g,(m,w,i)=>{
    quote+=row.slice(last,i);last=i+m.length;spans.push([quote.length,quote.length+w.length]);quote+=w
    return '【'+answers.push(w)+'】'
   })
   quote+=row.slice(last)
   ids.push(id)
   questions.push({id,num,chapter,scope:OPEN,context:chapter+' · 原创自测'+(/年|月|日/.test(row)&&answers.some(a=>/^\d+$/.test(a))?' · 数字用半角':'')+(row.includes('中共[')?' · 届次用汉字':''),quote,stem,answers,spans,points:answers.map((_,j)=>id+'_'+j),block:id,page:'无',pdf:'无'})
  }
  groups['01/'+chapter]=[ids]
 }
 const all=questions.map(x=>x.id),parts=Object.values(groups).flat()
 groups['02/分组练习']=parts
 groups['03/时间与届次']=[questions.filter(x=>/年|大召开/.test(x.quote)).map(x=>x.id)]
 groups['04/概念冲刺']=[questions.filter(x=>!x.quote.includes('年')).map(x=>x.id)]
 groups['08/整句背诵']=parts
 groups['09/知识点']=[all]
 return {version:'V6.1 · 原创自测 01',questions,groups}
}
const bundled=builtIn()
function catalog(b){return b===bundled?b.questions:[...bundled.questions,...b.questions]}
