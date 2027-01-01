const fields=['Pursuit','Hardships','Achievement','Milestone','Bounty']
const DAY=86400000, stamp=d=>Date.parse(d+'T00:00:00Z'), iso=t=>new Date(t).toISOString().slice(0,10)
const current=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date())
const dateLabel=(s,year=false)=>new Date(stamp(s)).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:year?'numeric':undefined,timeZone:'UTC'})
const month=s=>Number(s.slice(0,4))*12+Number(s.slice(5,7))-1
const monthName=m=>'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m%12]
const ym=m=>Math.floor(m/12)+'-'+String(m%12+1).padStart(2,'0')
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
function ratio(d){
 const m=month(d),days=new Date(Date.UTC(Math.floor(m/12),m%12+1,0)).getUTCDate()
 return (m-first+(Number(d.slice(8))-1)/days)/count
}
function makeGoal(title,start,end,done,target,kind,values=[]){
 return {title,start,end,done,target,kind,id:Date.now().toString(36)+Math.random().toString(36).slice(2),completed:'',...Object.fromEntries(fields.map((k,i)=>[k,values[i]||'']))}
}
function initial(sample){
 const p={version:1,sample,focus:0,areas:names.map(name=>({name,vision:'',missions:[]}))}
 if(sample){
 p.areas[0].vision='Build reliable platforms and move into AI infrastructure.'
 p.areas[0].missions=[
 {title:'Close infrastructure skill gaps',goals:[
 makeGoal('Test Linux recovery','2027-03-01','2027-05-31',3,5,'Horizon',['Set up a Rocky Linux recovery lab.','Repeat each failure and record the fix.','Pass all five recovery tests independently.','Recovery lab verified.','An evening for an Xplority edit.']),
 makeGoal('Publish the runbook','2027-06-01','2027-06-07',0,1,'Verizon',['Document the five recovery steps.'])]},
 {title:'Find a platform role',goals:[
 makeGoal('Apply to 20 suitable roles','2027-04-01','2027-08-31',5,20,'Horizon',['Shortlist engineering roles in Chennai or remote.']),
 makeGoal('Tailor one application','2027-05-17','2027-05-23',0,1,'Verizon',['Match a project to the role requirements.'])]}]
 }
 return p
}
const goodDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&s>='1900-01-01'&&s<='2199-12-31'&&Number.isFinite(stamp(s))&&iso(stamp(s))===s
function validate(p){
 const check=(ok,msg)=>{if(!ok)throw Error(msg||'Choose a valid Visionary v1 JSON backup.')}
 const str=s=>typeof s==='string'&&s.length<=5000
 const title=s=>str(s)&&s.trim()&&s.length<=120
 const ids=new Set()
 check(p?.version===1&&typeof p.sample==='boolean'&&Array.isArray(p.areas)&&p.areas.length===12&&Number.isInteger(p.focus)&&names[p.focus])
 p.areas.forEach((a,i)=>{
 check(a.name===names[i]&&str(a.vision)&&Array.isArray(a.missions))
 for(let m of a.missions){
 check(title(m.title)&&Array.isArray(m.goals),'Use a mission name of 1–120 characters.')
 for(let g of m.goals){
 check(title(g.title)&&str(g.id)&&/^[a-zA-Z0-9-]{1,90}$/.test(g.id)&&!ids.has(g.id))
 ids.add(g.id)
 check(['Horizon','Verizon'].includes(g.kind)&&fields.every(k=>str(g[k])))
 check(goodDate(g.start)&&goodDate(g.end)&&g.start<=g.end,'Set the deadline on or after the start date.')
 check(Number.isSafeInteger(g.done)&&Number.isSafeInteger(g.target)&&g.done>=0&&g.done<=g.target&&g.target>0,'Progress must be between zero and the target.')
 check(g.completed===''||(goodDate(g.completed)&&g.completed>=g.start&&g.done===g.target),'Completion needs full progress and a date on or after the start.')
 }} })
 return p
}
function markdown(p){
 let lines=['# Visionary · Life Timeline','',p.sample?'Sample workspace':'My plan','']
 for(let a of p.areas){
 lines.push('## '+a.name,a.vision,'')
 for(let m of a.missions){
 lines.push('### '+m.title,'')
 for(let g of m.goals){
 lines.push('- ['+(g.completed?'x':' ')+'] '+g.title+' ('+g.done+'/'+g.target+')','  - '+g.kind+' · '+g.start+' – '+g.end)
 if(g.completed)lines.push('  - Completed '+g.completed)
 for(let f of fields)if(g[f])lines.push('  - **'+f+'** — '+g[f].replaceAll('\n','\n    '))
 lines.push('')
 }}}
 return lines.join('\n')
}
// Same v1 schema on disk (macOS) and in the standalone browser edition.
const bridge=globalThis.webkit?.messageHandlers?.visionary
const dataKey='visionary.local.v1'
let temporary=false,revision=0,book={revision:0,mode:'demo'},saving=false
async function readBook(){
 const raw=bridge?await bridge.postMessage({action:'read'}):localStorage.getItem(dataKey)
 if(!raw)return {revision:0,mode:'demo'}
 const b=JSON.parse(raw)
 if(!['mine','demo'].includes(b.mode)||!Number.isSafeInteger(b.revision))throw Error('Unrecognized save.')
 for(const k of ['mine','demo'])if(b[k]&&validate(b[k]).sample!==(k==='demo'))throw Error('Wrong workspace.')
 return b
}
async function commit(next,undo=true){
 if(saving)throw Error('Save in progress.')
 validate(next)
 const mode=next.sample?'demo':'mine'
 const b={...book,mode,revision:revision+1,[mode]:next}
 if(undo)b[mode+'Undo']=plan
 saving=true
 try{
 if(!temporary){
 const json=JSON.stringify(b)
 if(bridge)await bridge.postMessage({action:'save',text:json,revision})
 else{
 if((await readBook()).revision!==revision)throw Error('New changes in another tab. Reload before editing.')
 localStorage.setItem(dataKey,json)
 }}
 book=b;plan=next;revision=b.revision
 }finally{saving=false}
}
async function download(ext){
 const text=ext==='md'?markdown(plan):JSON.stringify(plan,null,2)
 const file='Visionary-'+book.mode+'-'+current()+'.'+ext
 if(bridge)return bridge.postMessage({action:'export',file,text})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:ext==='md'?'text/markdown':'application/json'}));a.download=file
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

// ISO calendar dates compare in chronological order, including across years.
function findGoals(workspace,today,query='',filter='all'){
 const needle=query.trim().toLowerCase()
 const weekEnd=iso(stamp(today)+6*DAY)
 const matches=[]
 workspace.areas.forEach((a,i)=>{
  for(const mission of a.missions){
   for(const goal of mission.goals){
    const status=goal.completed?'completed':goal.end<today?'overdue':goal.end<=weekEnd?'week':'later'
    if(filter!=='all'&&filter!==status&&!(filter==='open'&&!goal.completed))continue
    if(![a.name,mission.title,goal.title].some(value=>value.toLowerCase().includes(needle)))continue
    matches.push({i,mission:mission.title,goal,status})
   }
  }
 })
 return matches.sort((a,b)=>Number(!!a.goal.completed)-Number(!!b.goal.completed)||a.goal.end.localeCompare(b.goal.end))
}
