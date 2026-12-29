const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
let page='首页',actions=[],round,filter='',errType='未掌握',errDate='',order='最近',noticeTimer,awaiting=false,composing=false,ended=0,lastAction=0,tick=now(),detailID,section='',size=20
let paths=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M4 20L5 15 17 3 21 7 9 19ZM14 6L18 10','M5 3H19V21H5ZM9 9L15 15M15 9L9 15','M4 20V12M12 20V4M20 20V8','M4 21C4 12 20 12 20 21M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7','M3 5H8L16 19H21M18 16L21 19 18 22M3 19H8L10 15M14 9L16 5H21M18 2L21 5 18 8','M12 2L22 7 12 12 2 7ZM2 12L12 17 22 12M2 17L12 22 22 17','M4 8A9 9 0 1 1 4 16M4 3V9H10M12 7V12L16 14','M14 2L4 14H11L10 22 20 9H13Z','M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20','M20 14A8 8 0 1 1 4 14A8 8 0 1 1 20 14M12 10V14L15 16M9 2H15']
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
const art='<svg class="art" viewBox="0 0 160 150"><ellipse cx="82" cy="127" rx="63" ry="9" fill="#093e38"/><g transform="rotate(-12 80 80)"><rect x="28" y="46" width="104" height="78" rx="8" fill="#90cdbc"/><rect x="28" y="40" width="104" height="76" rx="8" fill="#faf6dd"/><path d="M37 41V116" stroke="#deb863" stroke-width="4"/><path d="M55 60H111M55 71H100M55 82H92" stroke="#4d8275" stroke-width="4"/><path d="M102 39V61L109 55L116 61V39" fill="#f3a955"/></g><circle cx="119" cy="102" r="21" fill="#ffdf91"/><path d="M109 102L116 109 129 94" fill="none" stroke="#11594f" stroke-width="4"/></svg>'
const btn=(s,f,c='',dis=false)=>'<button data-k="'+(actions.push(f)-1)+'" class="'+c+'" '+(dis?'disabled':'')+'>'+s+'</button>',goto=t=>()=>go(t),wide=(s,f)=>btn(s,f,'primary wide'),card=s=>'<div class="card">'+s+'</div>',small=s=>'<small>'+s+'</small>',row=(a,b)=>'<div class="row"><div>'+a+'</div><div>'+b+'</div></div>',bar=(n,d)=>'<div class="bar"><i style="width:'+(100*n/(d||1))+'%"></i></div>',grid=a=>'<div class="grid">'+a.map(([v,k])=>'<div><b>'+v+'</b>'+small(k)+'</div>').join('')+'</div>',choice=(id,a,v)=>'<select id="'+id+'">'+a.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>',line=(s,f)=>btn(s,f,'line'),head=t=>'<header><h1>'+esc(t)+'</h1>'+btn(esc(scopeName(state.scope)),goto('我的'),'plain')+'</header>'
const scopeName=s=>bank===fullBank&&s===MAIN?'公开改编版':s===OPEN?'旧版原创练习':s
const pool=()=>Array.from(Q.values()).filter(x=>x.scope===state.scope),chapter=x=>x.chapter.split(' ')[0],chapters=a=>[...new Set(a.map(chapter))],id=x=>'第 '+String(x.num).padStart(4,'0')+' 题',isStar=(x,t='stars')=>state[t][x.id]===true
function notice(s){let el=$('aside');clearTimeout(noticeTimer);el.textContent=s;el.hidden=false;noticeTimer=setTimeout(()=>el.hidden=true,4000)}
function go(p){if(page==='首页'&&p!=='首页'&&bank)history.pushState({},'',location.href);composing=false;page=p;render();scrollTo(0,0)}
function back(){return btn('返回',goto('练习'),'plain')}
function imp(){return card('<h3>导入题库或学习备份</h3><p>可选导入私人题库或恢复备份。文件只在本机读取。</p><input type=file id=file accept=".json,.txt,application/json,text/plain,*/*">'+small('微信若无法选文件，可用系统浏览器打开同一链接，或粘贴 JSON 文本。请固定使用同一浏览器。'))+'<details><summary>粘贴文件内容</summary><textarea id=paste></textarea>'+wide('检查文件',()=>preview($('#paste').value))+'</details>'}
function welcome(){return '<header><h1>毛概训练台</h1>'+small('本机学习')+'</header><section class="hero">'+art+'<small>私人学习空间　/　V6.2</small><h2>从第一空开始</h2><p>按章练习，逐空核对。<br>随时停下，接着上次学。</p>'+btn('选择私人题库',()=>$('#file').click())+'</section>'+imp()+card('<h3>今日学习</h3>'+grid([[0,'练习题次'],['—','正确率'],[0,'累计练习']])+small('本机尚无题库。浏览器清理可能移除数据，请定期导出学习记录。'))}
function previewPage(){let d=pending.data,b=pending.format==='bank1'
 return '<h1>确认导入</h1>'+card(esc(d.version||'学习记录')+grid(b?[[d.questions.length,'总题数'],[d.questions.filter(x=>x.scope===MAIN).length,'核对版'],[d.questions.filter(x=>Q.has(x.id)&&Q.get(x.id).quote!==x.quote).length,'原文变化']]:[[d.log.length,'历史事件'],[Object.keys(d.rounds).length,'练习轮次'],[d.log.filter(x=>!Q.has(x.id)).length,'当前库外']])+small(b?'按稳定编号更新。改答题重新复习，移除题保留历史。':'合并按事件编号去重，冲突时本机设置和进度优先。恢复会替换现有学习记录。'))+wide(b?'保存题库':'合并记录',()=>apply('merge'))+(b?'':btn('恢复此备份',()=>confirm('替换当前学习记录？')&&apply('restore'),'wide'))+btn('取消',()=>{pending=null;go('我的')},'wide')}
function metrics(a){
 let ids=new Set(a.map(x=>x.id)),log=state.log.filter(r=>ids.has(r.id)&&r.valid),pts=new Set(a.flatMap(x=>x.points)),points=[...pts].map(p=>ps.get(p)||blank()),today=log.filter(r=>date(r.t)===date(now())),master=points.filter(o=>o.master).length
 return {log,points,today,master,completed:a.filter(x=>stat(x).count).length}
}
const rate=l=>pct(l.filter(x=>x.good).length,l.length)
function chapterList(a){return chapters(a).map(k=>{let l=a.filter(x=>chapter(x)===k),done=l.filter(x=>stat(x).count).length
 return line(row(esc(k),small(done+' / '+l.length))+bar(done,l.length),()=>launch(k,l))}).join('')}
function home(a){
 let {log,points,today,master,completed}=metrics(a),r=state.rounds[state.active],can=r&&r.scope===state.scope
 let quick=[['章节练习',9,goto('章节')],['随机刷题',5,goto('随机')],['知识去重',6,dedup],['今日复习',7,review],['错题重练',2,goto('错题')],['考前冲刺',8,sprint],['完整背诵',1,goto('背诵')],['模拟测试',10,goto('模拟')]]
 return row(btn('设置',goto('我的'),'plain'),btn('专项训练',goto('专项'),'plain'))+(bank===fullBank?small('内置 2243 题 · 2967 空　默认 2174 题，拓展与待核见设置'):'')+ '<section class="hero">'+art+'<small>今日独立练习</small><b>'+today.length+'</b> 题次<p>今日正确率　'+rate(today)+'<br>'+esc(can?r.title+' · '+(r.pos+1)+' / '+r.ids.length:'准备开始新一轮')+'</p>'+btn(can?'继续学习':'开始练习',can?()=>resume(state.active):()=>launch('顺序训练',a))+btn('模拟考试',goto('模拟'))+'</section>'+small(esc(state.scope===OPEN?bundled.version:bank.version)+'　·　'+esc(scopeName(state.scope))+'　·　仅本机')+card(row('<b>已练习 / 当前题库</b>',completed+' / '+a.length)+bar(completed,a.length)+grid([[log.length,'累计题次'],[master,'已掌握位置'],[points.length-master,'未掌握位置'],[points.filter(due).length,'到期位置'],[a.filter(x=>stat(x).wrong&&!stat(x).master).length,'活跃错题'],[pct(completed,a.length),'完成率']]))+'<div class="tiles">'+quick.map(([s,i,f])=>btn(icon(i)+s,f)).join('')+'</div><h2>章节进度</h2>'+card(chapterList(a))+small('正确率仅计独立输入，含严格与宽容。建议每周在「设置」导出备份。')
}
function groups(prefix){return Object.entries((state.scope===OPEN?bundled:bank).groups).filter(([k])=>k.startsWith(prefix))}
const items=ids=>ids.map(i=>Q.get(i)).filter(x=>x&&x.scope===state.scope)
function dedup(){if(state.scope!==MAIN&&state.scope!==OPEN)return notice('请先切回主库');launch('知识去重',items(groups('09')[0][1].flat()))}
function review(){launch('今日复习',apart(pool().filter(x=>due(stat(x))||x.points.some(p=>due(ps.get(p)||blank()))).sort((a,b)=>rank(b)-rank(a))))}
function sprint(){let high=new Set(groups('04').filter(([k])=>k.includes('老师')).flatMap(([,v])=>v.flat())),score=x=>rank(x)+(high.has(x.id)?25:0);launch('考前冲刺',apart(pool().sort((a,b)=>score(b)-score(a))))}
function practice(a){
 let opts=[['章节与自选','章节'],['全量随机','随机'],['专项训练','专项'],['模拟测试','模拟'],['收藏题目','收藏'],['标记疑问','疑问'],['完整背诵','背诵'],['冲刺分类','冲刺']]
 return head('练习')+small('判题方式')+choice('mode',modes,modes[state.mode])+'<div class="pair">'+opts.map(([s,t])=>btn(s,goto(t))).join('')+'</div>'+card(line('知识点去重',dedup)+line('已做未掌握',()=>launch('巩固',a.filter(x=>stat(x).count&&!stat(x).master)))+line('未独立作答',()=>launch('未做题',a.filter(x=>!stat(x).count)))+line('完整顺序训练',()=>launch('顺序训练',a))+line('到期复习',review)+line('智能冲刺 · 优先薄弱点',sprint))+'<h2>已保存练习</h2>'+card(Object.entries(state.rounds).filter(([,r])=>r.scope===state.scope).reverse().map(([k,r])=>line(esc(r.title)+' · '+(r.pos+1)+' / '+r.ids.length,()=>resume(k))).join('')||'还没有练习记录')
}
function menu(a){
 let s=back()+'<h1>'+page+'</h1>',count='<label>题数</label>'+choice('size',['10','20','30','50','100','自定义','全部'],state.lastSize||String(size))+'<input type=number min=1 id=custom value=15 '+(state.lastSize==='自定义'?'':'hidden')+'>'
 if(page==='章节')return s+card(chapters(a).map(k=>'<label><input type=checkbox name=chapter value="'+esc(k)+'">'+esc(k)+'</label>').join('')+wide('练习所选章节',()=>launch('自选章节',a.filter(x=>all('[name=chapter]:checked').some(e=>e.value===chapter(x))))))+card([...new Set(a.map(x=>x.chapter))].map(k=>line(esc(k),()=>launch(k,a.filter(x=>x.chapter===k)))).join(''))+groupmenu('01')
 if(page==='随机'||page==='模拟')return s+card('<details><summary>选择章节 · 默认全部</summary>'+chapters(a).map(k=>'<label><input type=checkbox name=range value="'+esc(k)+'">'+esc(k)+'</label>').join('')+'</details>'+count+(page==='模拟'?'<label>时限（分钟）</label><input id=minutes type=number min=1 max=300 value=30>'+small('严格原文判题，交卷后统一显示成绩。'):small('按轮无放回抽题。未完成的批次将优先恢复。'))+wide('开始'+page,()=>startRandom(a)))+(page==='随机'?groupmenu('02'):'')
 return s+groupmenu(({专项:'03',冲刺:'04',背诵:'08'})[page])
}
function groupmenu(prefix){
 if(state.scope!==MAIN&&state.scope!==OPEN)return card('固定分组仅供主库使用。'+btn('切换题库',goto('我的')))
 return groups(prefix).map(([k,g])=>{let t=k.split('/').pop();return '<details><summary>'+esc(t)+' · '+g.flat().length+' 题</summary>'+wide('练习全部',()=>launch(t,items(g.flat()),prefix==='08'?2:state.mode))+g.map((l,i)=>line('第 '+(i+1)+' 组 · '+l.length+' 题',()=>launch(t+' '+(i+1)+'组',items(l),prefix==='08'?2:state.mode))).join('')+'</details>'}).join('')+(prefix==='08'&&state.scope===MAIN?card('第二题概念存在评分争议。'+btn('单独查看待核对照',()=>{state.scope='待核';launch('第二题 · 仅对照',pool().filter(x=>x.block==='V3T264').slice(0,1),2)})):'')
}

function startRandom(a){
 let sel=all('[name=range]:checked').map(el=>el.value)
 if(sel.length)a=a.filter(x=>sel.includes(chapter(x)))

 let v=$('#size').value,n=v==='全部'?a.length:Math.floor(Number(v==='自定义'?$('#custom').value:v))
 if(!(n>0))return notice('请输入正整数')
 if(page==='模拟'){let m=Number($('#minutes').value);if(!(m>=1&&m<=300))return notice('请输入 1 至 300 分钟');return launch('模拟测试',rnd(a).slice(0,n),0,m)}
 let k=state.scope+(sel.length?JSON.stringify(sel.sort()):""),c=state.cursors[k],r=state.rounds[c?.last]
 if(r&&!r.ids.every(i=>r.items[i]?.done))return resume(c.last)
 if(!c||!items(c.rest).length)c=state.cursors[k]={rest:rnd(a).map(x=>x.id),cycle:(c?.cycle||0)+1}
 c.rest=items(c.rest).map(x=>x.id)
 let list=items(c.rest.splice(0,n));launch('随机第 '+c.cycle+' 轮',list);c.last=state.active;save()
}
function launch(title,list,mode=state.mode,minutes=0){
 if(!list.length)return notice('暂无符合条件的题目')
 let k=uid();state.rounds[k]={scope:state.scope,title,ids:list.map(x=>x.id),mode,minutes,end:minutes?now()+minutes*60000:0,pos:0,items:{}};resume(k)
}
function resume(k){round=state.rounds[k];if(!round)return go('练习')
 state.active=k;state.scope=round.scope;save();go('答题');expire()}
const current=()=>Q.get(round.ids[round.pos]),entry=x=>round.items[x.id]||(round.items[x.id]={values:x.answers.map(()=>'')})
function move(n){round.pos=Math.min(round.ids.length-1,Math.max(0,n));save();go('答题')}
function toggle(x,k){state[k][x.id]=!isStar(x,k);save();render()}
function mark(x,a,rating=null){
 if(a.done)return
 let values=a.values.slice(),marks=x.answers.map((w,i)=>grade(values[i],w,round.mode)),good=marks.every(Boolean),valid=rating===null&&!a.seen&&!a.retry&&values.some(w=>w.trim())
 let record={key:uid(),id:x.id,scope:x.scope,points:x.points,answers:x.answers,stem:x.stem,chapter:x.chapter,mode:round.mode,t:now(),values,marks,good,valid,rating,seen:!!a.seen,test:!!round.end}
 state.log.push(record);a.done=record
}
function submit(rating=null){
 let x=current(),a=entry(x);if(a.done||round.end||round.mode===2&&rating==null)return
 mark(x,a,rating);derive();save();render();$('#result')?.scrollIntoView({block:'start'})
}
function finish(){
 if(round.finished)return
 for(let i of round.ids){let x=Q.get(i);if(x)mark(x,entry(x))}
 round.finished=true;derive();save();go('成绩')
}
function expire(){if(page==='答题'&&round?.end&&!round.finished){
 let t=Math.ceil((round.end-now())/1000);if(t<=0)return finish()
 if($('#time'))$('#time').textContent=Math.floor(t/60)+' 分 '+(t%60)+' 秒'
}}
function answer(x,a){
 let r=a.done,v=r?.values||a.values
 return '<div id=result>'+card((r?(r.rating!=null?'<b>已记录自评 · 不计输入成绩</b>':'<b class="'+(r.good?'ok':'bad')+'">'+(r.good?'完全正确':!v.some(w=>w.trim())?'未作答':'需要复习')+' · '+r.marks.filter(Boolean).length+' / '+x.answers.length+' 空正确</b>'+(!r.valid?small('不计入独立作答正确率'):'')+x.answers.map((w,i)=>'<hr><b>第 '+(i+1)+' 空</b><p>填写　'+esc(v[i]||'未作答')+'</p><p>标准　'+esc(w)+'</p><span class="'+(r.marks[i]?'ok':'bad')+'">'+(r.marks[i]?'正确':esc(diff(v[i],w,r.mode)))+'</span>').join('')):'<b>标准答案</b><p>'+x.answers.map((w,i)=>(i+1)+' · '+esc(w)).join('<br>')+'</p>')+'<hr><b>'+(x.adapted?'公开版回填 · 非教材原文':x.scope===OPEN?'原创完整句':'教材原文')+'</b><p>'+esc(x.quote)+'</p>'+small(x.scope===OPEN?esc(x.chapter)+' · 原创练习':'印刷页 '+esc(x.page)+' · PDF '+esc(x.pdf)+'<br>'+x.points.map(esc).join(' / ')))+'</div>'
}
function quiz(){
 let x=current();if(!x)return '当前题目已迁移'+back()
 let a=entry(x),exam=round.end&&!round.finished,self=round.mode===2,done=a.done
 let h=row(btn('退出',goto('首页'),'plain'),esc(chapter(x))+' · '+id(x))+row(small(esc(round.title)+'　'+(round.pos+1)+' / '+round.ids.length),btn(isStar(x)?'★ 已收藏':'☆ 收藏',()=>toggle(x,'stars'),'plain')+btn(isStar(x,'flags')?'已存疑':'疑问',()=>toggle(x,'flags'),'plain'))+bar(round.pos+1,round.ids.length)
 h+=small(esc(scopeName(state.scope))+' · '+modes[round.mode]+'　<span id=time></span>')
 let stem=x.stem.split(/【(\d+)】/).map((w,i)=>i%2?btn('第'+w+'空',()=>$('#a'+w)?.focus(),'gap',!!done||self):esc(w)).join('')
 if(self&&!x.adapted)stem='请完整背诵 · '+esc(round.title)+'<br>'+esc(x.quote.slice(0,Math.min(10,Math.floor(x.quote.length/3))))+'……'
 if(x.adapted&&!done&&!self){
 stem=stem.replace(/（(\d+)字符）/g,((i)=>((m,n)=>{
 let j=i++,sig=x.initials?.[j],form=x.formats?.[j]
 return '<small class="guide">'+n+' 字符'+(sig&&n<=3?' · 拼音首字母 '+esc(sig):'')+(form?' · '+esc(form.replaceAll('字','○')):'')+'</small>'
 }))(0))
 }
 h+=card((x.adapted?'<div class="cue">'+esc(x.context)+'</div>'+small('按教材用词填空。○ 表示汉字，□ 表示数字。'):small(esc(x.context)))+'<p class=stem>'+stem+'</p>')
 if(!done&&!self)h=h.replace(/<button [^>]*class="gap"[^>]*>第(\d+)空<\/button>/g,(_,n)=>{
 let i=n-1,w=x.answers[i]
 return '<textarea rows="'+Math.min(5,Math.ceil(w.length/14))+'" style="width:'+Math.max(6,w.length+2)+'em" autocomplete=off maxlength=500 inputmode=text enterkeyhint="'+(n==x.answers.length?'done':'next')+'" data-slot="'+i+'" id=a'+n+' placeholder="第 '+n+' 空">'+esc(a.values[i])+'</textarea>'
 })
 h+='<details id=sheet><summary>答题卡 · 跳题</summary>'+round.ids.map((id,i)=>btn((i+1)+(round.items[id]?.done?' ✓':round.items[id]?.values.some(Boolean)?' •':''),()=>move(i),i===round.pos?'primary':'')).join('')+'</details>'+btn('暂时跳过',()=>move((round.pos+1)%round.ids.length),'plain')
 if(!exam&&!done&&!a.seen)h+=btn(self?(x.adapted?'显示标准表述':'显示原文'):'查看答案 · 本次不计分',()=>{a.seen=true;save();render()},'wide')
 if(done||a.seen)h+=answer(x,a)
 if(self&&a.seen&&!done)h+='<div class=pair>'+['完全不会','记忆模糊','基本掌握','完全掌握'].map((w,i)=>btn(w,()=>submit(i))).join('')+'</div>'
 if(done&&!round.end)h+=btn('重新修改 · 不重复计分',()=>{a.retry=true;a.seen=false;delete a.done;save();render()},'wide')
 let end=round.pos===round.ids.length-1
 let center=exam?btn('交卷',()=>confirm('还有 '+round.ids.filter(id=>!round.items[id]?.values.every(v=>v.trim())).length+' 题未填完。确认交卷？未作答按零分计入试卷。')&&finish(),'primary'):!self&&!done?btn('提交答案',()=>submit(),'primary'):btn('本轮成绩',goto('成绩'),'primary')
 return h+'<div class=actions>'+btn('上一题',()=>move(round.pos-1),'',!round.pos)+center+btn(end?'结束':'下一题',()=>end?go('成绩'):move(round.pos+1),'',!!(exam&&end))+'</div>'
}
function score(){
 let ids=round.ids,ok=ids.filter(i=>round.items[i]?.done?.good).length,missing=ids.filter(i=>!round.items[i]?.done),bad=ids.filter(i=>round.items[i]?.done&&!round.items[i].done.good)
 return '<h1>本轮结果</h1>'+card(grid([[ids.length,'题数'],[ids.length-missing.length,'已提交'],[round.mode===2?'自评':pct(ok,ids.length),'卷面正确率']])+small('卷面以全部题目为分母，独立作答另见统计。'))+(missing.length?wide('继续未完成',()=>move(ids.indexOf(missing[0]))):'')+(bad.length?wide('重练本次错题',()=>launch('本次错题',items(bad),0)):'')+btn('重新开始本轮',()=>launch(round.title,items(ids),round.mode,round.minutes),'wide')+btn('其他训练',goto('练习'),'wide')+'<h2>逐题回顾</h2>'+card(ids.map((i,j)=>line(id(Q.get(i))+' · '+(missing.includes(i)?'未提交':round.mode===2?'自评':bad.includes(i)?'复习':'正确'),()=>move(j))).join(''))
}
function mistakes(a){
 let f=page==='错题'
 let l=a.filter(x=>(!filter||chapter(x)===filter)&&(f?stat(x).wrong:isStar(x,page==='收藏'?'stars':'flags')))
 if(f){
 l=l.filter(x=>{let s=stat(x);return (!errDate||state.log.some(r=>r.id===x.id&&r.valid&&!r.good&&date(r.t)===errDate))&&({'全部':true,'今日':date(s.error)===date(now()),'高频':s.wrong>=2,'连续错误':s.fail>=2,'未掌握':!s.master,'已归档':s.master})[errType]})
 l.sort((a,b)=>order==='最近'?stat(b).error-stat(a).error:stat(b).wrong-stat(a).wrong)
 }
 return head(page)+btn(f?'收藏题目':'错题本',goto(f?'收藏':'错题'))+choice('filter',['全部章节',...chapters(a)],filter||'全部章节')+(f?'<div class=pair>'+choice('errType',['未掌握','今日','高频','连续错误','已归档','全部'],errType)+choice('order',['最近','错误次数'],order)+'</div>'+small('按错误日期筛选')+'<input type=date id=errDate value="'+esc(errDate)+'">':'')+(l.length?wide('练习当前列表 · '+l.length,()=>launch(page,l))+card(l.map(x=>line(row(id(x)+' · '+esc(chapter(x)),f?'错 '+stat(x).wrong+' 次':'查看')+small(esc(x.stem.slice(0,36))),()=>{detailID=x.id;go('详情')})).join('')):card('当前筛选下没有记录'))
}
function detail(){
 let x=Q.get(detailID),s=stat(x),history=state.log.filter(r=>r.id===x.id&&!('manual' in r)).reverse()
 return btn('返回错题',goto('错题'),'plain')+card('<b>'+id(x)+'</b><p>'+esc(x.stem)+'</p>'+grid([[s.ok,'独立正确'],[s.wrong,'错误'],[s.streak,'有效连对']])+[['首次错误',s.firstError],['最近错误',s.error],['最近练习',s.last],['建议复习',s.due]].map(([k,t])=>small(k+'　'+(t?new Date(t).toLocaleString():'—'))).join(''))+wide('重新作答',()=>launch('重练',[x]))+btn(s.master?'恢复未掌握':'手动标记掌握',()=>{state.log.push({id:x.id,key:uid(),manual:!s.master,t:now()});derive();save();render()},'wide')+btn(isStar(x)?'取消收藏':'收藏',()=>toggle(x,'stars'),'wide')+'<h2>练习历史</h2>'+history.map(r=>card(small(new Date(r.t).toLocaleString())+r.values.map((v,i)=>'<p class="'+(r.marks[i]?'ok':'bad')+'">'+(i+1)+'. '+esc(v||'空')+' / '+esc(r.answers[i])+'</p>').join('')+small(r.points.map(esc).join(' · ')))).join('')
}

function stats(a){
 let {log,points,today,master,completed}=metrics(a),first=[],repeat=[],seen=new Set,days=new Set(log.map(r=>date(r.t))),streak=0
 for(let r of log){(seen.has(r.id)?repeat:first).push(r);seen.add(r.id)}
 for(let i=days.has(date(now()))?0:1;days.has(date(now()-i*day));i++)streak++
 let counts=Array.from({length:30},(_,i)=>log.filter(r=>date(r.t)===date(now()-(29-i)*day)).length),slots=log.flatMap(r=>r.marks),wrong=a.filter(x=>stat(x).wrong),map=new Map(a.flatMap(x=>x.points.map((p,i)=>[p,x.answers[i]])))
 let rateLine=(n,l)=>row(n,rate(l)+' · '+l.length+' 次')
 return head('统计')+card('<b>考试记录</b>'+Object.entries(state.rounds).filter(([,r])=>r.end).reverse().map(([k,r])=>line(esc(scopeName(r.scope))+' · '+new Date(r.end-r.minutes*60000).toLocaleString()+(r.finished?' 成绩':' 继续'),()=>{resume(k);if(round.finished)go('成绩')})).join(''))+card(grid([[today.length,'今日题次'],[log.length,'独立输入'],[streak+' 天','连续练习'],[rate(today),'今日正确率'],[rate(log.filter(r=>r.t>=now()-7*day)),'近七天'],[Math.floor(Object.values(state.times).reduce((a,b)=>a+b,0)/60000)+' 分','总有效时长']])+'<hr>'+rateLine('累计',log)+rateLine('首次独立',first)+rateLine('重复独立',repeat)+rateLine('严格原文',log.filter(r=>r.mode===0))+rateLine('格式宽容',log.filter(r=>r.mode===1))+row('逐空正确',pct(slots.filter(Boolean).length,slots.length)+' · '+slots.length+' 空')+small('正确率分母为本范围独立提交次数，部分空白计错。看答案、全空和自评不计入。有效时长为全库前台练习估算。'))+card('<b>近 30 天练习题次</b><div class=hist>'+counts.map(n=>'<i title="'+n+'" style="height:'+(n*90/Math.max(1,...counts)+1)+'px"></i>').join('')+'</div>'+row(small('30 天'),small('今天 '+counts[29])))+card(grid([[pct(completed,a.length),'完成率'],[pct(points.filter(x=>x.count).length,points.length),'知识覆盖'],[pct(wrong.filter(x=>stat(x).master).length,wrong.length),'错题归档'],[master,'已掌握'],[points.length-master,'未掌握'],[points.filter(due).length,'到期位置']])+small('知识位置按相同编号跨题汇总。错题归档率以曾错题目为分母。')+row('自评次数',state.log.filter(r=>r.rating!=null&&r.scope===state.scope).length)+'<p>自评结果</p>'+['完全不会','记忆模糊','基本掌握','完全掌握'].map((t,i)=>row(t,state.log.filter(r=>r.scope===state.scope&&r.rating===i).length+' 次')).join('')+'<h3>高频错误位置</h3>'+[...map].filter(([p])=>ps.get(p)?.wrong).sort(([a],[b])=>ps.get(b).wrong-ps.get(a).wrong).slice(0,10).map(([p,w])=>row(esc(w)+small(esc(p)),ps.get(p).wrong+' 次')).join(''))+'<h2>各章掌握</h2>'+card(chapters(a).map(k=>{let m=metrics(a.filter(x=>chapter(x)===k));return row(esc(k),small('正确 '+rate(m.log)+' · 掌握 '+m.master+'/'+m.points.length))+bar(m.master,m.points.length)}).join(''))
}
function mine(){
 return head('设置')+card((bank===fullBank?'公开改编版':'本机原文版')+' · 两版分开记录成绩、收藏与进度'+(hasOriginal?wide(bank===fullBank?'切换到原文版':'切换到公开版',switchEdition):''))+card('<b>格式宽容 · 忽略</b>'+['trim','punct','width'].map((k,i)=>'<label><input type=checkbox id='+k+' '+(state[k]!==false?'checked':'')+'>'+['首尾空格','部分标点','全半角差异'][i]+'</label>').join(''))+card('<b>题库范围</b>'+'<select id=scope>'+[MAIN,'拓展','待核',OPEN].map(s=>'<option value="'+s+'" '+(state.scope===s?'selected':'')+'>'+scopeName(s)+'</option>').join('')+'</select>'+small(esc(state.scope===OPEN?bundled.version:bank.version)+(state.scope===OPEN?' · 独立编写，供概念与史实练习。':bank===fullBank?' · 保留原知识点及页码，题干为回忆线索。拓展、待核单列。':' · 教材核对版仍在审计。拓展超出划线，待核仅供对照。'))+'<p>判题方式</p>'+choice('mode',modes,modes[state.mode])+small('新练习生效。严格模式逐字逐标点比对。宽容模式忽略空白、部分标点及全半角格式。')+'<p>掌握所需连对次数</p>'+choice('limit',Array.from({length:20},(_,i)=>String(i+1)),String(state.limit))+small('同一位置两次计入连对至少隔 10 分钟。错误后 10 分钟复习，答对后间隔 1、3、7、14、30 天。手动归档仅影响该题。')+'<p>外观</p>'+choice('theme',['跟随系统','浅色','深色'],['跟随系统','浅色','深色'][['auto','light','dark'].indexOf(state.theme)]))+card('<b>学习记录</b>'+wide('导出备份 JSON',backup)+'<textarea id=copy readonly hidden></textarea>'+small('备份含答题内容，请私人保存。微信清理存储会丢失记录。跨浏览器请先导入题库，再导入学习备份。没有云同步。'))+imp()+small('毛概训练台 · V6.2　仅存于当前浏览器')
}
function render(){theme();
 actions=[];let nav=$('nav'),pages=['练习','模拟','错题','统计']
 nav.hidden=page==='答题'||!bank||page==='preview'
 nav.innerHTML=btn('毛概训练台',goto('首页'),'brand')+pages.map((t,i)=>btn(['练习','考试','错题与收藏','记录'][i],goto(t),page===t?'on':'')).join('')
 $('#app').className=page==='答题'?'practice':''
 let a=pool(),f=page==='preview'?previewPage:!bank?welcome:({'首页':home,'练习':practice,'错题':mistakes,'收藏':mistakes,'疑问':mistakes,'详情':detail,'统计':stats,'我的':mine,'答题':quiz,'成绩':score}[page]||menu)
 $('#app').innerHTML=f(a) 
 if(bank&&!nav.hidden)$('#app').insertAdjacentHTML('beforeend','<footer>学习记录仅保存在当前浏览器。'+btn('备份与恢复',goto('我的'),'plain')+'</footer>')
 if(page==='答题'&&round.end&&!round.finished)expire()
 if(page==='首页'&&bank&&state.log.length&&!state.backed||page==='首页'&&bank&&state.backed&&now()-state.backed>7*day)$('#app').insertAdjacentHTML('beforeend','<p>建议本周在「设置」导出学习记录。</p>');if(broken)notice('本机保存异常，请导出')
}
async function run(f){try{await f()}catch(e){notice('操作失败：'+e.message)}}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-k]');if(!b||b.disabled||awaiting)return
 let f=actions[b.dataset.k];awaiting=true;run(f).finally(()=>awaiting=false)})
document.addEventListener('change',e=>run(async()=>{
 let v=e.target.value
 switch(e.target.id){case 'trim':case 'width':case 'punct':state[e.target.id]=e.target.checked;break
 case 'file':{let f=e.target.files[0];if(!f)return;notice('正在校验…');let s=await new Promise((ok,no)=>{let r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;r.readAsText(f)});e.target.value='';await preview(s);return}
 case 'mode':state.mode=modes.indexOf(v);break
 case 'limit':state.limit=+v;derive();break
 case 'scope':state.scope=v;filter='';state.active=Object.keys(state.rounds).reverse().find(k=>state.rounds[k].scope===v);break
 case 'theme':state.theme=['auto','light','dark'][['跟随系统','浅色','深色'].indexOf(v)];sync();theme();break
 case 'size':state.lastSize=v;save();$('#custom').hidden=v!=='自定义';return
 case 'filter':filter=v==='全部章节'?'':v;break
 case 'errType':errType=v;break
 case 'errDate':errDate=v;break
 case 'order':order=v;break
 default:return
 }
 save();render()
}))
function draft(e){if(page==='答题'&&round.end&&!round.finished&&now()>=round.end){expire();return}if(page==='答题'&&e.target.hasAttribute('data-slot')){entry(current()).values[+e.target.dataset.slot]=e.target.value;save()}}
document.addEventListener('input',draft)
function advance(e){
 let el=e.target
 if(!el.matches('[data-slot]')||composing||e.isComposing||page!=='答题')return
 let i=+el.dataset.slot
 if(el.value.length===current().answers[i].length&&el.selectionStart===el.value.length)$('#a'+(i+2))?.focus()
}
document.addEventListener('input',advance)
document.addEventListener('compositionend',e=>setTimeout(()=>{if(document.activeElement===e.target)advance(e)},20))

document.addEventListener('compositionstart',()=>composing=true)
document.addEventListener('compositionupdate',()=>composing=true)
document.addEventListener('compositionend',e=>{composing=false;ended=now();draft(e)})
document.addEventListener('keydown',e=>{
 if(page!=='答题'||!e.target.hasAttribute('data-slot')||e.key!=='Enter'||e.isComposing||composing||e.keyCode===229||now()-ended<300||e.repeat)return
 e.preventDefault();let next=$('#a'+(+e.target.dataset.slot+2))
 if(next)next.focus();else if(!round.end)submit();else e.target.blur()
})
function adjust(){
 let v=window.visualViewport,el=document.activeElement,active=page==='答题'&&el?.hasAttribute('data-slot')
 let footer=$('.actions')
 if(footer)footer.style.bottom=active&&v?Math.max(0,innerHeight-v.height-v.offsetTop)+'px':'0px'
 if(active)el.scrollIntoView({block:'center'})
}
window.visualViewport?.addEventListener('resize',()=>setTimeout(adjust,100))
document.addEventListener('focusin',()=>setTimeout(adjust,200))
document.addEventListener('focusout',()=>setTimeout(adjust,150))
for(let k of ['pointerdown','keydown','input','touchstart'])document.addEventListener(k,()=>lastAction=now(),{passive:true})
function clock(){
 let t=now()
 if(state&&page==='答题'&&!document.hidden&&t-lastAction<60000&&t-tick<8000){let key=date(t)+'-'+session;state.times[key]=(state.times[key]||0)+t-tick;save()}
 tick=t;expire()
}
let session=uid()
setInterval(clock,5000);setInterval(expire,1000)
document.addEventListener('visibilitychange',()=>{tick=now();lastAction=0;if(state)save();expire()})
window.addEventListener('pagehide',()=>{if(state)save()})
function theme(){let dark=state.theme==='dark'||state.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches;document.documentElement.dataset.theme=dark?'dark':'light'}
let hasOriginal=false
async function boot(){
 try{await openDB();bank=await read('bank');hasOriginal=!!bank;validate(bundled)
 if(await read('preferred62')==='public62')bank=null
 state=bank?(await read('state')||init()):(await read('publicState62')||(!hasOriginal&&await read('state'))||init())
 if(!bank){
  validate(fullBank);bank=fullBank
  if(!state.v62&&state.scope===OPEN){state.scope=MAIN;state.active=Object.keys(state.rounds).reverse().find(k=>state.rounds[k].scope===MAIN)}
 }
 state.v62=true;state.edition=edition();await write({[storageKey()]:state})
 sync();theme();render()
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
 }catch(e){$('#app').innerHTML='<h1>未能打开学习记录</h1><p>请检查浏览器存储权限，或在系统浏览器重试。原记录未被清空。</p><button onclick="location.reload()">重新加载</button>'+small(esc(e.message))}
}
window.addEventListener('popstate',()=>{if(bank)go('首页')})
boot()

