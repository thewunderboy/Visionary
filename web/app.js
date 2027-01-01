const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog'),form=$('form')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const all=()=>new Set(names.map((_,i)=>i))
const tally=i=>{const m=plan.areas[i].missions.length,g=goalsOf(i).length;return m+' mission'+(m===1?'':'s')+' · '+g+' goal'+(g===1?'':'s')}
let plan,area=-1,selected='',visible=all(),first=2027*12,count=48,day,period,submitter,timer
const goalsOf=i=>plan.areas[i].missions.flatMap(m=>m.goals)
const curr=()=>plan.areas[area]
const button=(act,t,cls='',attrs='')=>`<button type="button" data-act="${act}" class="${cls}" ${attrs}>${t}</button>`
function notify(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',3700)}
function home(){area=-1;selected='';first=2027*12;count=48;if(!plan.sample&&month(day)<first)first=month(day);render()}
function zoom(m){first=clamp(m-2,1900*12,2199*12+6);count=6}
function openArea(i,gid=''){
 if(area<0)period=[first,count]
 const keep=area<0&&count<48&&!gid
 area=i
 const goals=goalsOf(i),g=goals.find(g=>g.id===gid)||goals.find(g=>g.start<=day&&g.end>=day&&!g.completed)||goals[0]
 selected=g?.id||''
 if(!keep)zoom(gid&&g?month(g.completed||g.end):g&&(day<g.start||day>g.end)?month(g.start):month(day))
 render()
 $('h1').focus()
}
function back(){
 if(area<0)return home()
 const previous=area
 area=-1
 ;[first,count]=period
 render()
 const target=$('.branch rect[role=button][data-i="'+previous+'"]')
 ;(target||$('[data-act=areas]')).focus()
}
const spanTitle=()=>count===48&&first%12===0?Math.floor(first/12)+' – '+(Math.floor(first/12)+3):monthName(first)+(Math.floor(first/12)!==Math.floor((first+count-1)/12)?' '+Math.floor(first/12):'')+' – '+monthName(first+count-1)+' '+Math.floor((first+count-1)/12)
function render(){
 let detail=area>=0,focus=detail?area:plan.focus
 document.documentElement.style.setProperty('--focus',cols[focus])
 $('#mode').textContent=plan.sample?'Open my plan':'View sample'
 $('#mode').title=plan.sample?'Switch to my plan':'Switch to sample plan'
 let range=spanTitle()
 main.innerHTML=`<div class="between head"><div>${detail?button('back','‹ Life timeline','crumb'):'<span class="cap">Mission Control</span>'}
 <h1 tabindex="-1">${detail?glyph(names[area])+names[area]+(area===plan.focus?'<span class="tag">In focus</span>':''):'Life Timeline'}</h1></div>
 <div class="tools">${button('areas',glyph('layers')+(detail?names[area]:visible.size===12?'All 12 areas':visible.size+' selected')+' ⌄')}
 <div class="segments">${button('years','Years',count>15?'on':'')}${button('months','Months',count<=15?'on':'')}</div>
 ${button('prev','‹','','aria-label="Earlier"')}${button('dates',glyph('cal')+range)}${button('next','›','','aria-label="Later"')}</div></div>
 ${detail?areaView():`<div class="canvas">${overview()}</div>`}
 <div class="foot"><div class="row"><span>${temporary?'Session only · Export before closing':plan.sample?'Sample data':'My plan'} · ${dateLabel(day,true)}</span>
 ${!detail?'<span>◇ Planned &nbsp; ◆ Achieved</span>':''}</div>
 ${!detail?button('area',names[focus]+' · '+tally(focus),'flat','data-i="'+focus+'"'):button('focus',focus===plan.focus?'Active branch':'Set as active branch','flat')}
 </div>`
}
function barRange(a,b){
 let start=ratio(a),end=ratio(iso(stamp(b)+DAY))
 if(start>=1||end<=0)return null
 return {x:Math.max(0,start),w:Math.min(1,end)-Math.max(0,start),start,end}
}
function cssRange(t){return '--x:'+100*t.x+'%;--w:'+100*t.w+'%'}
function areaView(){
 const a=curr(),goals=goalsOf(area),g=goals.find(x=>x.id===selected)||goals[0]
 selected=g?.id||''
 let out=`<div class="vision between"><div><span class="mono">Vision</span><strong>${esc(a.vision)||'What do you want for '+a.name+'?'}</strong></div><div class="row">${button('vision','Edit vision')}${button('mission','+ Mission','primary')}</div></div>`
 if(!a.missions.length)return out+'<div class="empty"><h2>No missions yet</h2><p class="hint">Start with one mission for '+a.name+'. Then add a short or long-term goal.</p>'+button('mission','Add first mission','primary')+'</div>'
 let tick=''
 for(let i=0;i<count;i++)tick+='<span class="tick" style="width:'+100/count+'%">'+(count<=15?monthName(first+i):((first+i)%12===0||i===0?Math.floor((first+i)/12):''))+'</span>'
 out+='<div class="between"><span class="quiet">'+a.missions.length+' missions · '+goals.length+' goals</span>'+button('goal','+ Goal')+'</div><div class="table"><div class="grid" style="--step:'+100/count+'%"><div class="trackrow axis"><span class="mono">Missions / Goals</span><div class="track">'+tick+'</div></div>'
 a.missions.forEach((m,i)=>{
 const dates=m.goals.flatMap(g=>[g.start,g.end]).sort(),t=dates.length&&barRange(dates[0],dates.at(-1))
 out+=`<div class="trackrow mission"><div class="mname">${button('mission',esc(m.title),'bare','data-i="'+i+'" title="Edit mission"')}${button('goal','+','','data-i="'+i+'" aria-label="Add goal"')}</div><div class="track">${t?'<span class="line" style="'+cssRange(t)+'"></span>':''}</div></div>`
 for(let item of m.goals){
 const r=barRange(item.start,item.end),p=item.done/item.target
 const text=dateLabel(item.start,true)+' – '+dateLabel(item.end,true)+' · '+item.done+'/'+item.target
 out+=`<div class="trackrow" style="--tone:${item.kind==='Horizon'?'var(--focus)':copper}">
 ${button('choose','<span class="type">'+item.kind+'</span>'+esc(item.title)+(item.completed?' ✓':''),'goal bare '+(item===g?'sel':''),'data-id="'+item.id+'"')}
 <div class="track">${r?`<button class="bar" data-act="choose" data-id="${item.id}" aria-label="${esc(item.title)} dates" style="${cssRange(r)}"><i style="width:${100*clamp((p*(r.end-r.start)+r.start-r.x)/r.w,0,1)}%"></i></button>`:''}
 <span class="dateinfo" style="left:${r?Math.min(53,r.x*100):1}%">${r?'':'Outside view · '}${text}</span></div></div>`
 }
 })
 const q=ratio(day)
 if(q>=0&&q<1)out+='<div class="rule"><div class="now" style="left:'+100*q+'%"></div><div class="stamp" style="left:'+clamp(q*100,10,90)+'%">'+dateLabel(day,true)+'</div></div>'
 out+='</div></div>'
 if(!g)return out+'<p class="hint">Use + beside a mission to give it a goal.</p>'
 const elapsed=Math.round((stamp(g.completed||day)-stamp(g.start))/DAY),left=Math.round((stamp(g.end)-stamp(day))/DAY)
 let timing=g.completed?'Completed '+dateLabel(g.completed,true)+' · '+(elapsed+1)+' calendar days':elapsed<0?'Starts in '+(-elapsed)+' days':elapsed+' days elapsed · '+(left<0?-left+' days overdue':left?left+' days left':'Due today')
 return out+`<section class="card"><div class="between"><div><span class="mono">Selected goal</span><h3>${esc(g.title)}</h3><div class="quiet">${timing}</div></div><div class="row">
 ${button('edit','Edit goal')}${button('minus','−','','aria-label="Reduce progress" '+(!g.done?'disabled':''))}<b>${g.done} / ${g.target}</b>${button('plus','+','','aria-label="Increase progress" '+(g.done===g.target?'disabled':''))}
 ${button('finish',g.completed?'Reopen':'Complete','primary')}</div></div>
 <div class="flow">${fields.map(k=>'<div><span class="cap">'+k+'</span>'+esc(g[k]||'—')+'</div>').join('')}</div></section>`
}
function modal(title,html,callback,label='Save',extra=''){
 submitter=callback
 form.innerHTML='<div class="between"><h2 id="heading">'+esc(title)+'</h2>'+button('cancel','×','bare','aria-label="Close"')+'</div>'+html+'<p class="err" role="alert"></p><div class="row actions">'+extra+(callback?'<button class="primary" type="submit">'+label+'</button>':'')+'</div>'
 dialog.showModal()
}
const input=(label,key,v='',type='text',extras='required maxlength="120"')=>`<label>${label}<input name="${key}" type="${type}" value="${esc(v)}" ${extras}></label>`
const note=(key,v)=>'<label>'+key+'<textarea name="'+key+'" rows="2" maxlength="5000">'+esc(v)+'</textarea></label>'
function editGoal(index=0,existing=null){
 let m=existing?curr().missions.findIndex(m=>m.goals.includes(existing)):index
 const date=ratio(day)>=0&&ratio(day)<1?day:ym(first)+'-01'
 const g=existing||makeGoal('',date,iso(stamp(date)+6*DAY),0,1,'Verizon')
 const choices=curr().missions.map((m,i)=>'<option value="'+i+'">'+esc(m.title)+'</option>').join('')
 modal(existing?'Edit goal':'New goal',input('Goal','title',g.title)+'<div class="cols"><label>Mission<select name="mission">'+choices+'</select></label><label>Goal type<select name="kind"><option>Verizon</option><option>Horizon</option></select></label>'+
 input('Start','start',g.start,'date')+input('Deadline','end',g.end,'date')+input('Done','done',g.done,'number','required min="0"')+input('Target','target',g.target,'number','required min="1"')+'</div>'+
 input('Completed on (optional)','completed',g.completed,'date','')+fields.map(k=>note(k,g[k])).join(''),
 async f=>{
 let obj={...g,...f,title:f.title.trim(),target:Number(f.target),done:Number(f.done)}
 delete obj.mission
 const p=structuredClone(plan),ms=p.areas[area].missions
 if(existing&&m===Number(f.mission))ms[m].goals[ms[m].goals.findIndex(x=>x.id===g.id)]=obj
 else{if(existing)ms[m].goals=ms[m].goals.filter(x=>x.id!==g.id);ms[Number(f.mission)].goals.push(obj)}
 await commit(p);selected=obj.id;if(!barRange(obj.start,obj.end))zoom(month(obj.start))
 },'Save goal',existing?button('deleteGoal','Delete','danger'):'')
 form.elements.mission.value=m;form.elements.kind.value=g.kind
}
async function mutate(fn){const p=structuredClone(plan);fn(p,p.areas[area]);await commit(p)}
function goalFinder(){
 modal('Find goals',`
 <div class="finder"><label>Search this plan<input type="search" name="query" placeholder="Goal, mission or life area" autocomplete="off"></label>
 <label>Status<select name="status">
 <option value="all">All goals</option><option value="open">Open</option>
 <option value="overdue">Overdue</option><option value="week">Due in next 7 days</option>
 <option value="completed">Completed</option></select></label></div>
 <p class="quiet" role="status" id="matchCount"></p><div id="matches"></div>`)
 const query=form.elements.query,filter=form.elements.status
 function update(){
  const results=findGoals(plan,day,query.value,filter.value)
  $('#matchCount').textContent=results.length?results.length+' goal'+(results.length===1?'':'s'):'No matching goals in '+(plan.sample?'Sample':'My plan')+'.'
  $('#matches').innerHTML=results.map(({i,mission,goal,status})=>{
   const when=goal.completed?'Completed':status==='overdue'?'Overdue':goal.end===day?'Due today':'Due'
   const info=names[i]+' · '+esc(mission)+' · '+goal.done+'/'+goal.target
   const date=when+' · '+dateLabel(goal.completed||goal.end,true)
   return button('mark','<span><strong>'+esc(goal.title)+'</strong><small>'+info+'</small></span><small>'+date+'</small>',
    'match '+status,'data-i="'+i+'" data-id="'+goal.id+'" style="--tone:'+cols[i]+'"')
  }).join('')
 }
 query.oninput=filter.onchange=update
 update()
 query.focus()
}
function backup(){
 modal('Data & backup','<p class="hint">'+(temporary?'Storage unavailable. Export before closing.':bridge?'Saved on this Mac in Application Support.':'Saved in this browser for this file or address. Moving the file or clearing browser data can separate you from your plan.')+' Use JSON to transfer a plan. Markdown is for reading.</p><div class="row">'+button('json','Export JSON','primary')+button('md','Export Markdown')+button('undo','Undo last edit','',book[book.mode+'Undo']?'':'disabled')+'</div><hr><label>Restore JSON into '+(plan.sample?'Sample':'My plan')+'<input type="file" name="file" accept=".json,application/json" required></label><p class="hint">Restoring replaces the current workspace. The other workspace stays separate.</p>',
 async(_,data)=>{
 const file=data.get('file')
 if(file.size>5000000)throw Error('Choose a JSON file smaller than 5 MB.')
 const p=validate(JSON.parse(await file.text()))
 if(p.sample!==plan.sample)throw Error('Switch to '+(p.sample?'Sample':'My plan')+' before importing this backup.')
 await commit(p);visible=all();home()
 },'Restore JSON')
}
function failure(e){const msg=e.message||String(e);if(dialog.open)form.querySelector('.err').textContent=msg;else notify(msg)}
form.onsubmit=async e=>{
 e.preventDefault()
 if(!submitter){form.querySelector('.match')?.click();return}
 try{const data=new FormData(form);await submitter(Object.fromEntries(data),data);dialog.close();render()}catch(e){failure(e)}
}
async function act(el){
 const action=el.dataset.act,i=Number(el.dataset.i),g=area>=0&&goalsOf(area).find(x=>x.id===selected)
 switch(action){
 case 'find':return goalFinder()
 case 'home':return home()
 case 'back':return back()
 case 'cancel':return dialog.close()
 case 'switch':{
 const mode=plan.sample?'mine':'demo'
 await commit(book[mode]||initial(mode==='demo'),false)
 day=plan.sample?'2027-05-18':current()
 visible=all();home();notify(plan.sample?'Sample plan · 18 May 2027':'My plan · using today’s date in India')
 return}
 case 'data':case 'backup':return backup()
 case 'md':case 'json':return download(action)
 case 'undo':await commit(book[book.mode+'Undo']);dialog.close();break
 case 'area':case 'mark':dialog.close();return openArea(i,el.dataset.id)
 case 'areas':
 if(area>=0)return modal('Open a life area','<div class="cols">'+names.map((k,j)=>button('area',glyph(k)+k,'bare','data-i="'+j+'" style="color:'+cols[j]+'"')).join('')+'</div>')
 return modal('Visible branches','<div class="row">'+button('all','All 12')+button('only','Focus only')+'</div><div class="cols">'+names.map((k,j)=>'<label class="option" style="color:'+cols[j]+'"><input type="checkbox" name="area" value="'+j+'" '+(visible.has(j)?'checked':'')+'>'+k+'</label>').join('')+'</div>',(_,d)=>{
 const list=d.getAll('area').map(Number);if(!list.length)throw Error('Select at least one area.');visible=new Set(list)
 },'Apply')
 case 'only':case 'all':for(let c of form.querySelectorAll('input'))c.checked=action==='all'||Number(c.value)===plan.focus;return
 case 'dates':return modal('Timeline range','<div class="cols">'+input('From','first',ym(first),'month')+input('Through','last',ym(first+count-1),'month')+'</div><p class="hint">Show 1 to 48 months. This changes the view only.</p>',f=>{
 if(!goodDate(f.first+'-01')||!goodDate(f.last+'-01')||month(f.last)<month(f.first)||month(f.last)-month(f.first)>=48)throw Error('Choose 1–48 months between 1900 and 2199.')
 first=month(f.first);count=month(f.last)-first+1
 },'Apply',button('today',plan.sample?'Sample date':'Today'))
 case 'today':dialog.close();zoom(month(day));break
 case 'years':first=clamp((first>=2027*12&&first<2031*12?2027:Math.floor(first/12))*12,1900*12,2196*12);count=48;break
 case 'months':zoom(ratio(day)>=0&&ratio(day)<1?month(day):first+2);break
 case 'prev':case 'next':first=clamp(first+(action==='prev'?-count:count),1900*12,2200*12-count);break
 case 'focus':await mutate(p=>p.focus=area);visible.add(area);break
 case 'vision':return modal('Edit vision',note('Vision',curr().vision),f=>mutate((_,a)=>a.vision=f.Vision.trim()))
 case 'mission':{
 const existing=Number.isInteger(i)
 return modal(existing?'Edit mission':'New mission',input('Mission','title',existing?curr().missions[i].title:''),f=>mutate((_,a)=>{
 if(existing)a.missions[i].title=f.title.trim()
 else a.missions.push({title:f.title.trim(),goals:[]})
 }),'Save mission',existing&&!curr().missions[i].goals.length?button('deleteMission','Delete empty mission','danger','data-i="'+i+'"'):'')}
 case 'deleteMission':await mutate((_,a)=>a.missions.splice(i,1));dialog.close();break
 case 'goal':return editGoal(i||0)
 case 'edit':return editGoal(0,g)
 case 'choose':{
 selected=el.dataset.id
 const obj=goalsOf(area).find(x=>x.id===selected)
 if(!barRange(obj.start,obj.end))zoom(month(obj.start))
 render();$('.card').scrollIntoView({block:'nearest'});return}
 case 'deleteGoal':return modal('Delete this goal?','<p>'+esc(g.title)+'</p>',()=>mutate((_,a)=>a.missions.forEach(m=>m.goals=m.goals.filter(x=>x.id!==g.id))),'Delete goal')
 case 'finish':
 if(g.completed){
 await mutate((_,a)=>{a.missions.flatMap(m=>m.goals).find(x=>x.id===selected).completed=''})
 break
 }
 return modal('Record achievement',input('Actual completion date','completed',day,'date')+'<p class="hint">This sets progress to '+g.target+' and records the milestone. The original deadline stays in the plan.</p>',f=>mutate((_,a)=>{
 const x=a.missions.flatMap(m=>m.goals).find(q=>q.id===selected);x.done=x.target;x.completed=f.completed
 }),'Confirm completion')
 case 'plus':case 'minus':await mutate((_,a)=>{
 const x=a.missions.flatMap(m=>m.goals).find(q=>q.id===selected)
 x.completed='';x.done+=action==='plus'?1:-1
 });break
 default:return
 }
 render()
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act(b).catch(failure)})
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!dialog.open&&plan){
  e.preventDefault();return goalFinder()
 }
 if(e.key==='Escape'&&!dialog.open&&area>=0)back()
 if(['Enter',' '].includes(e.key)&&e.target.matches('[role=button]')){e.preventDefault();act(e.target).catch(failure)}
})
async function start(){
 try{book=await readBook();revision=book.revision}catch{temporary=true}
 plan=book[book.mode]||initial(book.mode==='demo')
 day=plan.sample?'2027-05-18':current()
 home()
 if(temporary)notify('Local storage unavailable. Use JSON export to keep changes.')
 setInterval(()=>{if(!plan.sample&&!dialog.open&&day!==current()){day=current();render()}},60000)
}
start()
