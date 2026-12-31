const W=1600,H=1000, gold='#FFDA54',ink='#F7F3EA',gray='#ABADB3',dim='#858995',copper='#EFB177',edge='#313237'
let s='',seed=417
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function add(x){s+=x+'\n'}
function group(name){add('<g id="'+name+'">')}
function end(){add('</g>')}
function box(x,y,w,h,fill,r=0,st='none',op=1,sw=1){add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${st}" stroke-width="${sw}" opacity="${op}"/>`)}
function dot(x,y,r,c,o=1,st='none',sw=1){add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}" stroke="${st}" stroke-width="${sw}"/>`)}
function path(d,c,w=1,o=1,f='none',extra=''){add(`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`)}
function ln(x,y,a,b,c,w=1,o=1,d=''){path(`M${x} ${y}L${a} ${b}`,c,w,o,'none',d?'stroke-dasharray="'+d+'"':'')}
function txt(x,y,t,size=16,c=ink,b=0,anchor='start',ls=0,mono=false){let family=mono?'DM Mono, Menlo, monospace':size>=30?'Space Grotesk, Helvetica Neue, sans-serif':'-apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif';add(`<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${b?700:400}" text-anchor="${anchor}" letter-spacing="${ls}" fill="${c}">${t.replaceAll('&','&amp;')}</text>`)}
function cap(x,y,t,c=gray,a='start',z=14){txt(x,y,t,z,c,0,a,1.1,true)}
function ellipse(x,y,rx,ry,c,o=1){add(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}"/>`)}
function glow(x,y,r,k='sun',o=1,h=r){ellipse(x,y,r,h,'url(#'+k+')',o)}
const shapes={
Career:'M3 7h18v13H3z M8 7V4h8v3 M3 11q9 4 18 0 M12 12v3',
Money:'M3 7V5l14-2v4 M3 7h17v13H3z M20 11h-6v5h6 M16 13.5h.5',
'Self-Growth':'M3 20h18M6 16l4-5 3 2 7-9 M14 4h6v6',
Health:'M2 12h5l3-8 4 16 3-8h5',
Appearance:'M10 3Q10 11 2 12Q10 13 10 21Q11 13 18 12Q11 11 10 3ZM19 2v6M16 5h6',
Environment:'M2 11L12 3l10 8M5 10v11h5v-7h4v7h5V10',
Family:'M2 20v-2a6 5 0 0 1 12 0v2M11 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M15 5q6 2 1 6M17 14q5 1 5 6',
Love:'M12 21C8 17 2 13 2 8A5.3 5.3 0 0 1 12 6A5.3 5.3 0 0 1 22 8C22 13 16 17 12 21Z',
Friends:'M5 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 21q6-10 12 0 M15 3a3 3 0 1 0 .1 0M13 13q6-2 9 4',
Community:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
Spirituality:'M12 20Q1 20 2 9Q11 10 12 20Q23 20 22 9Q13 10 12 20M8 9Q9 5 12 2Q15 5 16 9',
Recreation:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 7l7 5-7 5z',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',
cal:'M3 6h18v15H3zM3 11h18M8 3v5M16 3v5',
arrow:'M5 19L19 5M6 5h13v13',check:'M4 12l5 5L20 6',
clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
mark:'M1 4h22L5 20h14L1 4M5 4l7 13 7-13'}
function icon(x,y,k,c=gray,w=21){add(`<g transform="translate(${x-w/2},${y-w/2}) scale(${w/24})">`);path(shapes[k],c,1.75);end()}
function badge(x,y,w,t,c=gold){box(x,y,w,26,c,6,'none',.105);cap(x+w/2,y+18,t,c,'middle',12)}
function jewel(x,y,c,r=6,f='none'){path(`M${x} ${y-r}l${r} ${r}-${r} ${r}-${r}-${r}Z`,c,1.5,1,f)}
const names=['Career','Money','Self-Growth','Health','Appearance','Environment','Family','Love','Friends','Community','Spirituality','Recreation']
const cols=[gold,'#FF9C5F','#BDA0FF','#49DEB5','#F197AD','#96CB75','#F3AF82','#FA7595','#7FADFF','#63D7F0','#C18AE9','#89D7B4']
function overview(){
 seed=417;s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="26 151 1548 772" aria-label="Life timeline"> <defs>`;for(const [k,c] of Object.entries({sun:gold,ivory:'#FFF3D6',amber:'#FF8A38',blue:'#39537A'}))add(`<radialGradient id="${k}"><stop stop-color="${c}" stop-opacity=".88"/><stop offset=".26" stop-color="${c}" stop-opacity=".33"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`)
add('<linearGradient id="bg" x2="0" y2="1"><stop stop-color="#14151A"/><stop offset=".46" stop-color="#0A0C11"/><stop offset="1" stop-color="#101116"/></linearGradient><linearGradient id="panel" x2="1" y2=".4"><stop stop-color="#24211B"/><stop offset="1" stop-color="#15161A"/></linearGradient></defs>')
;let X=253,X1=1549,cy=551,dx=1296/count,xc=X+1296*ratio(day)
 group('Calendar');cap(46,207,'LIFE AREAS',gray)

 for(let j=0;j<=count;j++){
 let x=X+dx*j,m=first+j,jan=m%12===0
 ln(x,229,x,874,'#9EA5BC',1,jan?.21:j%3==0?.1:.05)
 ln(x,cy-8,x,cy+8,copper,1,.63)
 if(j===count)continue
 if(count<=15||jan&&count-j>1||(!j&&12-m%12>3))cap(x+3,213,count<=15?monthName(m)+' '+String(Math.floor(m/12)).slice(-2):String(Math.floor(m/12)),ink,'start',18)
 if(count>15)txt(x+dx/2,904,monthName(m)[0],16,gray,0,'middle',0,true)
 if(jan)glow(x,cy,35,'amber',.7)
 }
 for(let j=0;j<900;j++){let x=235+rand()*1320,y=234+rand()*635;dot(x,y,.25+rand()*.9,'#E9D7B6',.08+rand()*.3)}
 for(let j=0;j<450;j++){let x=X+rand()*1296,y=cy+(rand()-.5)*135*rand();dot(x,y,.2+rand(),'#FFB170',.1+rand()*.52)}
 end()
 group('Central-timeline')
 glow(844,cy,845,'amber',.27,68);glow(850,cy,893,'amber',.5,10)
 for(let j=0;j<23;j++){let d='';for(let k=0;k<=324;k++){
 let x=X+k*4,y=cy+Math.sin(k*.057+j*.32)*(3+3*Math.cos(k*.11+j*.5))+.88*Math.sin(k*.25+j)*rand()
 d+=(k?'L':'M')+x+' '+y.toFixed(2)}
 path(d,'#FF9E51',.72,.32)}
 ln(X-22,cy,X1+6,cy,'#FFA559',5,.36);ln(X-22,cy,X1+6,cy,'#FFEAC4',1.9)
 cap(47,556,'TIMELINE',copper);ln(145,cy,238,cy,copper,1.2,.72)
 end()
 for(let j=0;j<12;j++){
 let up=j<6,i=up?5-j:j-6,sign=up?-1:1,dist=61+i*46,yy=cy+sign*dist,c=cols[j],active=j===plan.focus; if(!visible.has(j))continue
 add('<g class="branch" data-act="area" data-i="'+j+'">')
 if(active){box(33,yy-20,184,40,c,10,c,.13);glow(132,yy,116,'sun',.095,21);}
 icon(56,yy,names[j],c,21);txt(79,yy+6,names[j],19,active?c:'#E2E3E8',active?1:0)
 ln(214,yy,250,yy,c,1,.55,'2 5');dot(251,yy,2.8,c)
 let yOf=(x,offset=0)=>{
 let t=x-X, phase=j*3.12;
 let base=1-Math.exp(-Math.pow(t/(59-3.6*i),1.65))
 let field=6*Math.sin(t*.014+phase)+4*Math.sin(t*.024+phase*.2)+3*Math.sin(t*.007+phase)
 let fall=21*(1+Math.sin(t*.008+sign*.6))*Math.exp(-(((t-760)/235)**2))
 let wave=offset*(.55*Math.sin(t*.035+j+offset*.24)+.75*Math.sin(t*.017+offset*.19)+.33*Math.sin(t*.078+j)+.18*Math.sin(t*.34+j+offset))
 return cy+sign*base*(dist+field-fall*(i+1)/6+wave)
 }
 let main=''
 for(let k=0;k<=432;k++){let x=X+k*3;main+=(k?'L':'M')+x+' '+yOf(x).toFixed(2)}
 for(let [w,o] of [[25,.022],[14,.048],[7,.079],[3,.2]])path(main,c,w,active?o*2:o*.6)
 for(let k=0;k<(active?15:6);k++){
 let d='',z=(rand()-.5)*(active?22:13)
 for(let l=0;l<=324;l++){let x=X+l*4;d+=(l?'L':'M')+x+' '+yOf(x,z).toFixed(2)}
 path(d,c,k%2?.65:1,active?.33:.18)}
 path(main,c,active?2:1.45,active?1:.89)
 for(let l=0;l<(active?275:55);l++){let x=X+rand()*1296;dot(x,yOf(x)+(rand()-.5)*(active?55:26)*rand(),rand()*(active?1.6:1.1),c,rand()*.78)}
 path(main,'transparent',24)
 add('<rect role="button" tabindex="0" aria-label="'+names[j]+'" data-act="area" data-i="'+j+'" x="33" y="'+(yy-21)+'" width="200" height="42" rx="9" pointer-events="all" fill="transparent"/>')
 if(active){
 let x=613,Y=yOf(x)
 add('<g class="beat">')
 path(`M${x-16} ${Y}h15l6 -10 6 16 8 -34 9 45 8 -23 6 6h17`,c,2.5)
 cap(685,Y-15,'IN FOCUS',c,'start',14)
 end()
 if(xc>=X&&xc<=X1){
 let y=yOf(xc)
 dot(xc,y,23,c,.16);dot(xc,y,12,'#14151a',1,c,2);dot(xc,y,6,c)}
 }
 end()
 let lastMark=-100
 for(const g of goalsOf(j).sort((a,b)=>(a.completed||a.end).localeCompare(b.completed||b.end))){
 let x=X+1296*ratio(g.completed||g.end)
 if(x<X||x>X1)continue
 let y=yOf(x)
 if(x-lastMark<20){ln(x,y,x,y+18,c);y+=18;lastMark=-100}else lastMark=x
 add('<g role="button" tabindex="0" data-act="mark" data-i="'+j+'" data-id="'+g.id+'"><title>'+esc(g.title)+' · '+(g.completed||g.end)+'</title>')
 dot(x,y,10,'#101016',.85);jewel(x,y,c,7,g.completed?c:'#17191C');end()
 }
 }
 if(xc>=X&&xc<X1){
 add('<g pointer-events="none">')
 ln(xc,190,xc,875,ink,1.2,.73);glow(xc,cy,65,'ivory',.8)
 dot(xc,cy,15,'none',.8,ink);dot(xc,cy,8,'white');dot(xc,875,3,ink)
 let tx=Math.min(1488,Math.max(314,xc))
 box(tx-60,153,120,29,ink,6);txt(tx,173,dateLabel(day,true).toUpperCase(),14,'#17171A',1,'middle',0,true)
 path('M'+tx+' 182L'+xc+' 191',ink,1.2,.8);end()
 }
 return s+'</svg>'
}
function glyph(key){return '<svg width="20" height="20" viewBox="0 0 24 24"><path d="'+shapes[key]+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'}
