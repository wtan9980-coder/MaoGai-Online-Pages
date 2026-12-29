let db,bank,state,Q,qs,ps,pending,broken=false
const init=()=>({mode:0,limit:3,scope:MAIN,log:[],stars:{},flags:{},changed:{},rounds:{},times:{},theme:'auto',cursors:{},archive:{}})
const uid=()=>now().toString(36)+Math.random().toString(36).slice(2)
function openDB(){return new Promise((ok,no)=>{let r=indexedDB.open('maogai-pages-v6',1);r.onupgradeneeded=()=>r.result.createObjectStore('local');r.onsuccess=()=>{db=r.result;ok()};r.onerror=()=>no(r.error)})}
function read(k){return new Promise((ok,no)=>{let r=db.transaction('local').objectStore('local').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function write(values){return new Promise((ok,no)=>{let t=db.transaction('local','readwrite');t.oncomplete=ok;t.onabort=()=>no(t.error||Error('存储不足'));try{for(let [k,v] of Object.entries(values))t.objectStore('local').put(v,k)}catch(e){t.abort();no(e)}})}
const edition=()=>bank===fullBank?'public62':'original'
const storageKey=()=>bank===fullBank?'publicState62':'state'
async function switchEdition(){
 let next=bank===fullBank?'original':'public62'
 await write({[storageKey()]:state,preferred62:next})
 location.reload()
}
function save(){state.edition=edition();state.version=bank?.version;write({[storageKey()]:state}).catch(()=>{broken=true;notice('保存失败，请立即导出备份并检查存储空间')})}
async function hash(data){let d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)));return Array.from(new Uint8Array(d),n=>n.toString(16).padStart(2,'0')).join('')}
async function backup(){
 let data=JSON.parse(JSON.stringify({...state,edition:edition()})),s=JSON.stringify({format:'study1',data,sha:await hash(data)})
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download='学习记录-'+date(now())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 $('#copy').hidden=false;$('#copy').value=s;$('#copy').select()
 state.backed=now();save();notice('若微信未下载，请复制下方备份文本。请妥善保管')
}
function checkState(s){
 if(s?.log?.some?.(r=>!r||typeof r.id!=='string'||typeof r.key!=='string'||(r.rating!=null&&![0,1,2,3].includes(r.rating))||r.values&&!r.values.every(x=>typeof x==='string'&&x.length<=500)))throw Error('答题字段格式错误')
 for(let r of Object.values(s?.rounds||{})){
 if(typeof r.title!=='string'||!Array.isArray(r.ids)||!r.ids.every(i=>typeof i==='string')||![MAIN,OPEN,'拓展','待核'].includes(r.scope))throw Error('练习字段错误')
 for(let a of Object.values(r.items||{}))if(!Array.isArray(a.values)||!a.values.every(v=>typeof v==='string'))throw Error('草稿损坏')
 }
 if(!s||!Array.isArray(s.log)||![0,1,2].includes(s.mode)||!Number.isInteger(s.limit)||s.limit<1||s.limit>20||![MAIN,OPEN,'拓展','待核'].includes(s.scope)||!['auto','light','dark'].includes(s.theme))throw Error('备份格式异常')
 for(let k of ['stars','flags','times','archive','rounds','changed','cursors'])if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))throw Error('缺少记录字段')
 for(let e of s.log)if(!e.key||!e.id||!Number.isFinite(e.t)||(!('manual'in e)&&(!Array.isArray(e.points)||!Array.isArray(e.values)||!Array.isArray(e.marks)||!Array.isArray(e.answers))))throw Error('答题记录异常')
 for(let a of Object.values(s.rounds))if(![0,1,2].includes(a.mode)||!Array.isArray(a.ids)||!a.ids.length||!a.items||!Number.isInteger(a.pos)||!a.ids[a.pos])throw Error('练习进度异常')
}
async function preview(s){
 pending=null
 let p=JSON.parse(s,(k,v)=>{if(['__proto__','constructor','prototype'].includes(k))throw Error('字段非法');return v})
 if(!['study1','bank1'].includes(p.format)||await hash(p.data)!==p.sha)throw Error('完整性验证失败，原数据未变化')
 if(p.format==='bank1')validate(p.data);else {
 checkState(p.data)
 let kind=p.data.edition||(p.data.scope===OPEN&&p.data.log.every(r=>r.id.startsWith('OPEN61_'))?'public62':'original')
 if(kind!==edition())throw Error('备份属于'+(kind==='original'?'原文版，请切换或先导入原文题库':'公开版，请切换版本')+'后再恢复')
 }
 pending=p;go('preview')
}
async function apply(action){
 let p=pending;if(!p)return
 let n=JSON.parse(JSON.stringify(state)),b=bank
 if(p.format==='bank1'){
 if(bank===fullBank){
 await write({publicState62:state})
 n=await read('state')||init()
 if(!await read('bank'))n=init()
 }
 b=p.data;let map=new Map(catalog(b).map(x=>[x.id,x]))
 if(bank===bundled)n.scope=MAIN
 for(let x of bank===fullBank?(await read('bank'))?.questions||[]:bank.questions){
 let y=map.get(x.id)
 if(!y||JSON.stringify(x.answers)!==JSON.stringify(y.answers)||(!x.adapted&&x.stem!==y.stem)||x.scope!==y.scope){
 n.archive[x.id]=x;n.changed[x.id]=now()
 for(let r of Object.values(n.rounds)){delete r.items[x.id];if(!y||y.scope!==x.scope){let id=r.ids[r.pos];r.ids=r.ids.filter(z=>z!==x.id);r.pos=Math.max(0,r.ids.indexOf(id))}}
 }}
 for(let k in n.rounds)if(!n.rounds[k].ids.length)delete n.rounds[k]
 n.version=b.version
 }else if(bank===bundled&&p.data.scope!==OPEN)throw Error('请先在设置中导入备份对应的私人题库')
 else if(action==='restore')n=p.data
 else{
 let other=p.data
 n.log=[...new Map([...n.log,...other.log].map(r=>[r.key,r])).values()].sort((a,b)=>a.t-b.t)
 for(let k of ['stars','flags','times','archive','rounds','changed','cursors'])n[k]={...other[k],...n[k]}
 n.active=n.active||other.active
 }
 n.log=[...new Map(n.log.map(e=>[e.key,e])).values()]
 if(b){
 let map=new Map(catalog(b).map(x=>[x.id,x]))
 n.version=b.version
 for(let k in n.rounds){let r=n.rounds[k],id=r.ids[r.pos];r.ids=r.ids.filter(i=>map.get(i)?.scope===r.scope);r.pos=Math.max(0,r.ids.indexOf(id));if(!r.ids.length)delete n.rounds[k]}
 for(let r of n.log){let x=map.get(r.id);if(x&&r.answers&&JSON.stringify(x.answers)!==JSON.stringify(r.answers))n.changed[x.id]=Math.max(n.changed[x.id]||0,r.t)}
 }
 checkState(n)
 n.edition=b===fullBank?'public62':'original'
 await write(b===fullBank?{publicState62:n}:{state:n,bank:b,preferred62:'original'})
 if(b!==fullBank)hasOriginal=true
 state=n;bank=b;pending=null;sync();go('首页');notice('已保存到此浏览器')
}
function sync(){Q=new Map(catalog(bank).map(x=>[x.id,x]));derive();document.documentElement.dataset.theme=state.theme}

