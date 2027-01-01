const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const page=fs.readFileSync('Sources/Visionary/Resources/index.html','utf8')
const js=page.split('<script>')[1].split('</script>')[0]
const store=new Map()
const sandbox={assert,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},document:{querySelector(){return {}},addEventListener(){}},structuredClone,console}
vm.runInNewContext(js.trim().replace(/start\(\)$/,'')+`
;(async()=>{
 plan=initial(true);validate(plan);day='2027-05-18'
 assert.equal((overview().match(/class="branch"/g)||[]).length,12)
 assert.equal(goalsOf(0).length,4)
 const sample=structuredClone(plan)
 const [past,soon]=sample.areas[0].missions[0].goals
 past.end='2027-05-17'
 soon.start=day;soon.end='2027-05-24'
 assert.equal(findGoals(sample,day,'  CAREer ').length,4)
 assert.equal(findGoals(sample,day,'skill gaps','overdue')[0].goal,past)
 assert.equal(findGoals(sample,day,'runbook','week')[0].goal,soon)
 soon.end='2027-05-25'
 assert.equal(findGoals(sample,day,'runbook','week').length,0)
 past.completed=day;past.done=past.target
 assert.equal(findGoals(sample,day,'','overdue').length,0)
 assert.equal(findGoals(sample,day,'','completed')[0].goal,past)
 assert.equal(findGoals(sample,day,'','open').length,3)
 assert.equal(findGoals(initial(false),day).length,0)
 assert.equal(goodDate('2028-02-29'),true);assert.equal(goodDate('2027-02-29'),false)
 assert.equal(barRange('2026-01-01','2026-01-02'),null)
 assert(barRange('2026-01-01','2027-02-02').w>0)
 const bad=structuredClone(plan);bad.areas[0].missions[0].goals[0].end='2027-02-15'
 assert.throws(()=>validate(bad))
 const personal=initial(false);personal.areas[2].vision='Sample text'
 await commit(personal,false)
 assert.equal((await readBook()).mine.areas[2].vision,'Sample text')
 await commit(initial(true),false)
 await mutate(p=>p.areas[0].missions[0].goals[0].done=5)
 assert.equal((await readBook()).demoUndo.areas[0].missions[0].goals[0].done,3)
 assert.equal((await readBook()).mine.areas[2].vision,'Sample text')
 assert.equal(validate(JSON.parse(JSON.stringify(plan))).areas.length,12)
 assert(markdown(plan).includes('5/5'))
 console.log('Timeline, date validation, backup, progress, undo and workspace checks passed.')
})()`,sandbox).catch(e=>{console.error(e);process.exitCode=1})
