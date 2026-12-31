// Body for WKWebView.callAsyncJavaScript, also exercised by browser_test.py.
const waitFor = async test => {
 for(let n=0;n<250;n++){
  if(test())return
  await new Promise(resolve=>setTimeout(resolve,20))
 }
 throw Error('Timed out waiting for the interface: '+test)
}
const find = action => document.querySelector('[data-act="'+action+'"]')
await waitFor(()=>document.querySelectorAll('.branch').length===12)
if(temporary)throw Error('No persistent storage')
for(const [i,name] of names.entries()){
 for(const offset of [23,70]){
  const button=document.querySelector('.branch rect[role=button][data-i="'+i+'"]')
  button.scrollIntoView({block:'center'})
  const box=button.getBoundingClientRect()
  const hit=document.elementFromPoint(box.left+box.width*offset/200,box.top+box.height/2)
  if(hit!==button)throw Error('Obstructed area: '+name)
  hit.dispatchEvent(new MouseEvent('click',{bubbles:true}))
  if(area!==i||!document.querySelector('h1').textContent.startsWith(name))throw Error(name)
  find('back').click()
 }
}
find('months').click()
const before=first
find('next').click()
if(count!==6||first!==before+6)throw Error('Next')
find('prev').click()
if(first!==before)throw Error('Previous')
find('years').click()
if(count!==48)throw Error('Years')
find('switch').click()
await waitFor(()=>!plan.sample)
document.querySelector('.branch rect[role=button][data-i="1"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))
find('focus').click()
await waitFor(()=>plan.focus===1)
const submit = async title => {
 if(title)form.elements.namedItem('title').value=title
 form.requestSubmit()
 await waitFor(()=>!dialog.open)
}
find('mission').click()
await submit('Disposable mission')
find('goal').click()
form.elements.target.value='3'
await submit('Disposable goal')
find('plus').click()
await waitFor(()=>goalsOf(1)[0].done===1)
find('finish').click()
await submit()
if(!goalsOf(1)[0].completed)throw Error('Completion')
find('finish').click()
await waitFor(()=>!goalsOf(1)[0].completed)
const saved=await readBook()
if(saved.mine.areas[1].missions[0].goals[0].done!==3||!markdown(saved.mine).includes('Disposable goal'))throw Error('Save')
find('backup').click()
find('undo').click()
await waitFor(()=>!dialog.open)
if(!goalsOf(1)[0].completed)throw Error('Undo')
find('switch').click()
await waitFor(()=>plan.sample)
if(goalsOf(1).length)throw Error('Sample isolation')
return 'PASS'
