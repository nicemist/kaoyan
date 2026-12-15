const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),{pages,chap,questions,N}=book,el=id=>document.getElementById(id),dlg=el('dialog'),panel=el('panel'),menu=el('menu'),q=el('query'),res=el('results'),drawer=el('drawer'),side=$('aside'),storekey='math2la-v1'
let cur,idx,mem={},scans,bc=0,by=0,temporary=false
try{mem=JSON.parse(localStorage.getItem(storekey)||'{}')}catch{temporary=true}
function save(){try{localStorage.setItem(storekey,JSON.stringify(mem))}catch{temporary=true}if(temporary) $('.hint').textContent='当前浏览器只保留本次记录'}
const name=c=>'第'+'一二三四五六'[c-1]+'章　'+chap[c-1],pair=n=>String(n).padStart(2,'0'),btn=(j)=>'<a href="#'+pages[j].id+'" data-id="'+j+'"><span>'+pair(pages[j].num)+'</span>'+pages[j].title+(pages[j].scope?' <small class="scopeTag">'+pages[j].scope+'</small>':'')+'</a>',sel=(a,i,t)=>'<option value="'+a+'" '+(i==a?'selected':'')+'>'+t+'</option>'

const first=pages.findIndex(x=>x.ch===chapterNo),url=(x,term='')=>'chapter'+x.ch+'.html'+(term?'?q='+encodeURIComponent(term):'')+'#'+x.id

const picker=el('chapters')
picker.innerHTML='<button id="choose" aria-controls="chapterOptions" aria-expanded="false" title="切换章节"><span>第'+'一二三四五六'[chapterNo-1]+'章</span>'+chap[chapterNo-1]+'</button><div id="chapterOptions" hidden>'+chap.map((t,i)=>'<a href="chapter'+(i+1)+'.html" '+(i+1===chapterNo?'aria-current="page"':'')+'><span>第'+'一二三四五六'[i]+'章</span>'+t+'<small>'+pages.filter(p=>p.ch===i+1).length+' 节</small></a>').join('')+'</div>'
const choose=el('choose'),options=el('chapterOptions')
function toggleList(open){options.hidden=!open;choose.setAttribute('aria-expanded',open);if(open){res.style.display='none';options.querySelector('[aria-current]').focus({preventScroll:true})}}
choose.onclick=()=>toggleList(options.hidden)
document.addEventListener('click',e=>{if(!picker.contains(e.target))toggleList(false)})
picker.addEventListener('focusout',e=>{if(e.relatedTarget&&!picker.contains(e.relatedTarget))toggleList(false)})
picker.onkeydown=e=>{
 if(e.key==='Escape'&&!options.hidden){e.preventDefault();e.stopPropagation();toggleList(false);choose.focus()}
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(options.hidden)return toggleList(true)
 const a=all('#chapterOptions a');a[(a.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:N-1))%N].focus()}
}
for(let x of pages)if(x.ch===chapterNo){x.body=topics[x.id];x.text=x.title+x.group+x.body.replace(/<[^>]*>/g,'')}
function openNav(){if(!matchMedia('(max-width:880px)').matches)return;drawer.append(side);drawer.showModal();document.body.style.overflow='hidden';positionMenu()}
function closeNav(){toggleList(false);if(drawer.open)drawer.close();if(side.parentElement===drawer)$('.wrap').prepend(side);document.body.style.overflow=''}
el('openNav').onclick=openNav;el('closeNav').onclick=closeNav;drawer.onclose=closeNav
drawer.onclick=e=>{if(e.target===drawer&&e.clientX>drawer.offsetWidth)closeNav()}
matchMedia('(max-width:880px)').onchange=closeNav
function positionMenu(){let a=menu.querySelector('.active');if(a){let r=a.getBoundingClientRect(),box=menu.getBoundingClientRect();if(r.top<box.top||r.bottom>box.bottom)menu.scrollTop+=r.top-box.top-64}}
function go(j,term=''){
let x=pages[j];if(!x)return
if(x.ch!==chapterNo){location.href=url(x,term);return}
history.pushState(null,'',url(x,term));render(j);if(term)highlight(term)
}
function state(){
let d=mem[cur.id]||{},star=el('star');star.textContent=d.star?'★ 已收藏':'☆ 收藏';star.classList.toggle('picked',!!d.star)
all('.rates button').forEach((e,i)=>e.classList.toggle('picked',i===d.rate))
}
function render(j){
if(dlg.open)dlg.close();res.style.display='none';q.blur()
idx=j;cur=pages[j];let {id,ch,num,group,title,body,srcpg,ref}=cur
mem.last=id;save();closeNav()
let sub=pages.filter(x=>x.ch===ch),gs=[...new Set(sub.map(x=>x.group))]
if(!menu.childElementCount){
 menu.innerHTML=gs.map((g,i)=>'<details><summary>'+ch+'.'+(i+1)+'　'+g+'<small>'+sub.filter(x=>x.group===g).length+'</small></summary>'+sub.filter(x=>x.group===g).map(x=>btn(pages.indexOf(x))).join('')+'</details>').join('')
}
const previous=menu.querySelector('.active')
if(previous){previous.classList.remove('active');previous.removeAttribute('aria-current')}
let a=menu.querySelector('[data-id="'+j+'"]');a.className='active';a.setAttribute('aria-current','page')
a.closest('details').open=true
positionMenu()
el('status').textContent='专题 '+pair(num)+' / '+sub.length+'　'+group
document.title=title+' · 数学二'
el('content').innerHTML='<h1>'+title+'</h1>'+body
all('main table').forEach(t=>{let d=document.createElement('div');d.className='scroller';t.before(d);d.append(t)})
let links=pages.filter(x=>x!==cur&&x.ch===ch&&x.group===group).slice(0,4)
let add={'列式':'行列式的性质','方程':'解的判定','正交':'施密特','相似':'相似、等价','可逆':'可逆的等价','正定':'正定的判定','相关':'线性相关的定义','特征':'特征值的定义','秩':'秩的定义','无关':'极大无关组','合同':'合同的定义','矩阵':'初等矩阵'}
for(let [w,t] of Object.entries(add)){let x=pages.find(a=>a.title.startsWith(t));if(x&&x!==cur&&cur.text.includes(w)&&!links.includes(x)&&links.length<6)links.push(x)}
el('source').innerHTML='<div>讲义定位　'+ref+'</div><button onclick="linked()">相关题型 · '+ranges.find(r=>r[0]===typeFor(cur))[1]+'</button><button onclick="bank('+ch+')">本章真题</button><p>关联专题</p>'+links.map(x=>'<button onclick="go('+pages.indexOf(x)+')">'+x.title+'</button>').join('')
all('.prev').forEach(e=>e.disabled=idx===0);all('.next').forEach(e=>e.disabled=idx===pages.length-1);state();window.scrollTo(0,0)
}
function route(){let j=pages.findIndex(x=>x.id===location.hash.slice(1)&&x.ch===chapterNo);render(j<0?first:j);let t=new URLSearchParams(location.search).get('q');if(t)highlight(t)}
addEventListener('popstate',route)
addEventListener('pageshow',e=>{if(e.persisted){try{mem=JSON.parse(localStorage.getItem(storekey)||'{}')}catch{}font(mem.font||17);route()}})
addEventListener('storage',e=>{if(e.key===storekey){mem=JSON.parse(e.newValue||'{}');state();document.documentElement.style.setProperty('--font',(mem.font||17)+'px');el('size').textContent=(mem.font||17)+' px'}})
menu.addEventListener('toggle',e=>{
 if(!e.target.open||e.target.querySelector('.active'))return
 const r=e.target.getBoundingClientRect(),box=menu.getBoundingClientRect()
 if(r.top<box.top||r.bottom>box.bottom)menu.scrollTop+=r.top-box.top
},true)
menu.onclick=e=>{let a=e.target.closest('a');if(a){e.preventDefault();go(+a.dataset.id)}}
all('.prev').forEach(e=>e.onclick=()=>go(idx-1));all('.next').forEach(e=>e.onclick=()=>go(idx+1))
el('star').onclick=()=>{let d=mem[cur.id]??={};d.star=!d.star;save();state()}
all('.rates button').forEach((e,i)=>e.onclick=()=>{let d=mem[cur.id]??={};d.rate=d.rate===i?null:i;save();state()})
function font(n){mem.font=Math.min(22,Math.max(n,14));document.documentElement.style.setProperty('--font',mem.font+'px');el('size').textContent=mem.font+' px';save()}
el('more').onclick=()=>font(mem.font+1);el('less').onclick=()=>font(mem.font-1)
function display(t,body){el('dt').textContent=t;panel.innerHTML=body;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function review(mode=0){
let tabs=['已收藏','未掌握','模糊','已掌握','未标记'],entries=pages.filter(x=>{let d=mem[x.id]||{};return mode===0?d.star:mode===4?d.rate==null:d.rate===mode-1})
display('我的复习 · '+entries.length+' 个专题','<div class="filters">'+tabs.map((t,i)=>'<button class="'+(mode===i?'picked':'')+'" onclick="review('+i+')">'+t+'</button>').join('')+'</div><p>记录保存在当前浏览器中。点击专题底部的掌握程度即可标记，再点一次取消。</p>'+entries.map(x=>'<button class="entry" onclick="go('+pages.indexOf(x)+')">'+x.ch+'.'+pair(x.num)+'　'+(x.scope?'【'+x.scope+'】':'')+x.title+'</button>').join(''))
}
el('history').onclick=()=>review()
const titleQ=x=>x.y+' 年 · 第 '+x.t+' 题　'+chap[x.ch-1]+'　'+(x.p>107?'拔高 · 分年详解':'分类讲解第 '+x.p+' 页')
function bank(c=0,y=0){
bc=c;by=y;let a=questions.filter(x=>(!c||x.ch==c)&&(!y||x.y==y))
display('真题索引 · '+a.length+' 道','<div class="filters"><select aria-label="按章" onchange="bank(+this.value,by)">'+sel(0,c,'全部章节')+chap.slice(0,N).map((s,i)=>sel(i+1,c,s)).join('')+'</select><select aria-label="按年" onchange="bank(bc,+this.value)">'+sel(0,y,'全部年份')+Array.from({length:17},(_,i)=>sel(2026-i,y,2026-i)).join('')+'</select></div><p>第 1–107 页为分类讲解，108–115 页为分年详解补充。跨页题请点下一页。</p>'+a.map(x=>'<button class="entry" onclick="scan('+x.p+')">'+titleQ(x)+'</button>').join(''))
}
const facts=[
['方阵可逆时能推出什么？','det A ≠ 0 ⇔ 满秩 ⇔ 齐次方程只有零解 ⇔ 每个右端都有唯一解 ⇔ 0 不是特征值。','可逆的等价'],
['有公共解，还是同解？','公共解取两个解集的交集。同解要求两个解集完全相同。齐次方程总有公共零解。','公共解'],
['看到 AB = O','B 的各列都满足 Ax = 0。A 有 n 列时，r(A) + r(B) ≤ n。','AB=O'],
['想知道 Ax = b 有几组解','先看系数矩阵与增广矩阵的秩，再与未知数个数比较。','解的判定'],
['相似、等价、合同','同型矩阵等价看秩。实对称矩阵相似看特征值及重数，合同看正负惯性指数。','相似、等价'],
['重根能否对角化？','每个特征值对应的无关特征向量数必须等于其代数重数，实对角化还要求全部根为实数。','重根'],
['正定怎么判？','实对称矩阵的顺序主子式全部大于零，等价于特征值全正。','正定的判定'],
['向量组等价能否只看秩？','还需要合并后的秩不变。仅两个秩相等，可能张成不同的直线。','向量组等价'],
['行列式变形要不要改符号？','互换两行变号，某行乘 k 则整体乘 k，某行加另一行的倍数不变。列同理。','行列式的性质'],
['已知 A²=A 或 A²=O','对特征向量代入矩阵等式。前者特征值只能是 0 或 1，后者只能是 0。','矩阵多项式']
]
const ranges=[
[1,'数字型行列式'],[7,'抽象型行列式'],[10,'逆矩阵与伴随'],[13,'初等变换'],[23,'矩阵的秩'],[26,'矩阵方程与等价'],[31,'线性表示与相关性'],[38,'极大无关组'],[39,'向量组等价'],[43,'基础解系'],[45,'非齐次通解'],[57,'解的判定与结构'],[60,'公共解与同解'],[63,'特征值与向量'],[68,'相似、等价与合同'],[74,'相似对角化'],[83,'实对称矩阵'],[88,'惯性指数'],[93,'二次型化简']]
function category(p){return p===108||p===114?93:p===110||p===112?74:ranges.filter(r=>r[0]<=p).at(-1)[0]}
function typeFor(x){
let [c,t]=[x.ch,x.num]
return [0,t<12?1:7,c===2?(t===14?13:t>=15&&t<=18?23:t>=19||t===2?26:t<=4?13:10):0,t===11?38:t===12?39:31,t>=13?60:t===5?43:t>=6&&t<=9?45:57,t<10?63:t===10||t===15?68:t<17?74:83,t<=4?88:t===14?68:93][c]
}
function linked(){
let code=typeFor(cur),items=questions.filter(x=>category(x.p)===code)
display(ranges.find(r=>r[0]===code)[1]+' · '+items.length+' 道',items.map(x=>'<button class="entry" onclick="scan('+x.p+')">'+titleQ(x)+'</button>').join(''))
}
function pageLabel(n){
if(n<=107)return '分类讲解 · 第 '+n+' / 107 页'
let i=Math.floor((n-108)/2),x=questions.find(x=>x.p===108+2*i)
return x.y+' 年第 '+x.t+' 题 · 分年详解 '+((n-108)%2+1)+'/2'
}
const traps=[
['AB=O 就有一个零矩阵？','不一定。取 diag(1,0) 和 diag(0,1)，两者都非零，乘积却为零。','AB=O'],
['两组向量秩相同就等价？','不一定。二维中两个不同方向的单个向量都秩一，却不能相互表示。','向量组等价'],
['有重根就不能对角化？','单位矩阵所有根都是 1，仍然已经是对角阵。','重根'],
['每个相关组里的向量都能被其余表示？','取 u、2u、v，其中 u 和 v 无关。v 就不能由前两者表示。','谁能被其余'],
['行列式为零就是零矩阵？','diag(1,0) 非零，行列式为零。','可逆的等价'],
['顺序主子式都非负就是半正定？','diag(0,−1) 的顺序主子式全为零，却能取负值。','正定的判定'],
['同秩的齐次方程组必同解？','x+y=0 与 x−y=0 在平面上是两条不同的直线。','同解与'],
['特征值相同一定相似？','单位矩阵与对角全 1、右上角为 1 的二阶上三角阵不相似。','相似的定义']
]
function quickTab(mode=0){
let entries=mode?traps:facts
display('线代速查','<div class="filters">'+['条件翻译','易错反例'].map((v,i)=>'<button class="'+(i===mode?'picked':'')+'" onclick="quickTab('+i+')">'+v+'</button>').join('')+'</div>'+entries.map(([a,b,t])=>{let i=pages.findIndex(x=>x.title.startsWith(t));return '<button class="entry" onclick="go('+i+')"><strong>'+a+'</strong>'+b+'</button>'}).join(''))
}
el('quick').onclick=()=>quickTab()

el('bank').onclick=()=>bank()
function scan(n){
closeNav();n=Math.min(115,Math.max(1,Math.round(n)||1));
display(pageLabel(n),'<div class="filters"><button onclick="bank(bc,by)">索引</button><button onclick="scan('+(n-1)+')" '+(n===1?'disabled':'')+'>上一页</button><input aria-label="页码" type="number" value="'+n+'" onchange="scan(this.value)"><button onclick="scan('+(n+1)+')" '+(n===115?'disabled':'')+'>下一页</button></div><div class="scan"><img alt="讲解原页 '+n+'，点击缩放" onclick="this.classList.toggle(\'big\')"></div>')
$('.scan img').src='assets/questions/'+n+'.webp'
}
function highlight(s){
let w=document.createTreeWalker(el('content'),NodeFilter.SHOW_TEXT),nodes=[]
while(w.nextNode())if(!w.currentNode.parentElement.closest('svg,math,.scopeTag')&&w.currentNode.data.includes(s))nodes.push(w.currentNode)
for(let n of nodes){let a=n.data.split(s),f=document.createDocumentFragment();a.forEach((v,k)=>{if(k){let m=document.createElement('mark');m.textContent=s;f.append(m)}f.append(v)});n.replaceWith(f)}
$('main mark')?.scrollIntoView({block:'center'})}
let pending=false
function search(){
if(typeof fullText==='undefined'){
if(q.value.trim()){res.style.display='block';res.textContent='正在加载搜索索引…'}
if(!pending){pending=true;let script=document.createElement('script');script.src='assets/js/search.js';script.onload=()=>{if(document.activeElement===q)search()};script.onerror=()=>{pending=false;res.textContent='索引未能加载，请重试'};document.head.append(script)}
return}

let s=q.value.trim();res.replaceChildren();res.style.display=s?'block':'none'
if(!s)return
function item(t,fn){let a=document.createElement('a');a.href='#';a.textContent=t;a.onclick=e=>{e.preventDefault();res.style.display='none';fn()};res.append(a)}
let year=s.match(/20[12]\d/),no=s.replace(/20[12]\d/,'').match(/\d+/)
if(year)questions.filter(x=>x.y==year[0]&&(!no||x.t==no[0])).forEach(x=>item(titleQ(x),()=>scan(x.p)))
pages.filter(x=>fullText[pages.indexOf(x)].includes(s)).sort((a,b)=>Number(b.title.includes(s))-Number(a.title.includes(s))).forEach(x=>item(x.ch+'.'+pair(x.num)+'　'+(x.scope?'【'+x.scope+'】':'')+x.title,()=>{
go(pages.indexOf(x),s)}))
if(!res.children.length)res.innerHTML='<div>未找到结果，可试“拐点”或“2019年2题”。</div>'
}
q.oninput=search;q.onfocus=search;q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)res.querySelector('a')?.click();if(e.key==='Escape'){q.value='';search();q.blur()}}
document.addEventListener('click',e=>{if(!e.target.closest('.tools'))res.style.display='none'})
document.addEventListener('keydown',e=>{if(dlg.open||e.target.matches('input,select')||e.altKey||e.metaKey||e.ctrlKey)return;if(e.key==='/'){e.preventDefault();openNav();q.focus();q.select()}if(e.key==='ArrowLeft')go(idx-1);if(e.key==='ArrowRight')go(idx+1)})
let closed=[];onbeforeprint=()=>{closed=all('main details:not([open])');closed.forEach(x=>x.open=true)};onafterprint=()=>closed.forEach(x=>x.open=false)
font(mem.font||17);route()
