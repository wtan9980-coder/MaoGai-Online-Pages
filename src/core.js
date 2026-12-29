const MAIN='教材核对版',modes=['严格原文','格式宽容','背诵自测'],now=()=>Date.now(),date=t=>new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,10),day=86400000
function norm(a,m){
 if(m!==1)return a
 if(state.width!==false)a=a.replace(/[！-～]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))
 if(state.punct!==false)a=a.replace(/[，。；、,;“”‘’「」"、]/g,'')
 return state.trim!==false?a.trim():a
}
function grade(a,b,m){return !!a.trim()&&norm(a,m)===norm(b,m)}
function diff(a,b,m){
 let x=[...norm(a,m)],y=[...norm(b,m)],u=x.length,v=y.length,L=Array.from({length:u+1},()=>Array(v+1).fill(0))
 for(let i=u;i>=0;i--)for(let j=v;j>=0;j--)L[i][j]=i===u?v-j:j===v?u-i:x[i]===y[j]?L[i+1][j+1]:1+Math.min(L[i+1][j],L[i][j+1],L[i+1][j+1])
 let s=[],i=0,j=0
 if(x.join('')!==y.join('')&&x.slice().sort().join('')===y.slice().sort().join(''))s.push('顺序错误')
 while(i<u||j<v){
 if(x[i]===y[j]){i++;j++}
 else if(i<u&&j<v&&L[i][j]===L[i+1][j+1]+1)s.push('错字 '+x[i++]+' → '+y[j++])
 else if(i<u&&L[i][j]===L[i+1][j]+1)s.push('多余 '+x[i++])
 else s.push('遗漏 '+y[j++])
 }return s.join(' · ')
}
function rnd(a){a=a.slice();for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return apart(a)}
function apart(a){for(let i=1;i<a.length;i++)if(a[i].block===a[i-1].block){let j=i+1;while(j<a.length&&a[j].block===a[i].block)j++;if(j<a.length)[a[j],a[i]]=[a[i],a[j]]}return a}
const blank=()=>({count:0,ok:0,wrong:0,streak:0,fail:0,last:0,due:0,master:false})
function step(s,t,ok){
 if(!s.count)s.firstOK=ok
 s.count++;s.last=t
 if(ok){s.ok++;s.fail=0;if(!s.credit||t-s.credit>=600000){s.streak++;s.credit=t}}
 else{s.wrong++;s.fail++;s.streak=0;s.credit=0;s.firstError=s.firstError||t;s.error=t}
 s.master=s.streak>=state.limit;s.due=t+(ok?[1,3,7,14,30][Math.min(4,Math.max(0,s.streak-1))]*day:600000)
}
function derive(){
 qs=new Map;ps=new Map
 for(let r of state.log){
 let s=qs.get(r.id)||blank();qs.set(r.id,s)
 if(r.manual!==undefined){s.master=r.manual;s.due=r.manual?r.t+30*day:r.t;continue}
 if(r.rating!=null){s.rating=r.rating;s.review=r.t+([0,1,3,7][r.rating]*day||600000);continue}
 if(!r.valid)continue
 if(r.t>state.changed[r.id]&&s.last<=state.changed[r.id]){s.streak=0;s.credit=0}
 step(s,r.t,r.good)
 r.points.forEach((p,i)=>{let o=ps.get(p)||blank();ps.set(p,o);step(o,r.t,r.marks[i])})
 }
 for(let [id,t] of Object.entries(state.changed)){let s=qs.get(id)||blank();if(s.last<=t){s.master=false;s.due=t;s.streak=0;s.credit=0;qs.set(id,s);for(let p of Q.get(id)?.points||[])ps.delete(p)}}
}
const stat=x=>qs.get(x.id)||blank(),due=s=>(s.due>0&&s.due<=now())||(s.review&&s.review<=now()&&s.review>s.last),pct=(n,d)=>d?Math.round(100*n/d)+'%':'—'
function rank(x){let s=stat(x);return (due(s)?80:0)+(!s.ok?30:0)+Math.min(30,5*s.wrong)+(x.points.some(p=>!ps.has(p))?20:0)+(s.master?0:12)+Math.min(12,(now()-s.last)/day)}
function validate(b){
 if(!b||!b.questions?.length||!b.groups||typeof b.version!=='string')throw Error('题库结构不完整')
 let ids=new Set,nums=new Set
 for(let x of b.questions){
 if(!/^[A-Za-z0-9_-]+$/.test(x.id)||['__proto__','constructor','prototype'].includes(x.id)||ids.has(x.id)||!(b===bundled?[OPEN]:[MAIN,'拓展','待核']).includes(x.scope)||(b!==bundled&&x.id.startsWith('OPEN61_'))||!x.answers.length||x.points.length!==x.answers.length||!x.answers.every(a=>typeof a==='string'&&a.length&&a.length<500)||!x.chapter||!x.page||!x.pdf||!x.block||typeof x.context!=='string')throw Error('编号或内容异常')
 if(!Number.isSafeInteger(x.num)||nums.has(x.num)||!Array.isArray(x.answers)||!Array.isArray(x.points)||!x.points.every(p=>typeof p==='string')||typeof x.chapter!=='string'||typeof x.quote!=='string')throw Error('题目字段异常')
 nums.add(x.num);ids.add(x.id);let n=0
 if(x.stem.replace(/【(\d+)】/g,(_,i)=>{if(+i!==++n)throw Error('空序错误');return x.answers[i-1]})!==x.quote||n!==x.answers.length)throw Error('回填不一致')
 }
 if(!['01','02','04','09'].every(p=>Object.keys(b.groups).some(k=>k.startsWith(p))))throw Error('缺少训练分组')
 for(let group of Object.values(b.groups))for(let list of group)if(!Array.isArray(list)||list.some(id=>!ids.has(id)))throw Error('训练组引用失效')
}

