const $=id=>document.getElementById(id),names=['红','黄','蓝'];let state,token=0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function fresh(){token++;state={bits:NET.boards.map((b,s)=>b.mirrors.map((p,i)=>(i+s)%2)),dirs:NET.boards.map(b=>b.stations.map(()=>0)),task:0,done:Array(7).fill(false),power:true,started:false,start:0,finished:false,elapsed:0,demo:false,busy:false,phase:null,marks:[[],[]],turns:[[],[]]};$('size').value=String(NET.W);$('message').textContent='挑战开始后，两人可以同时转动各自镜子。';recipes();render()}
function start(){if(!state.started){state.started=true;state.start=Date.now();}render()}
function usable(){return state.started&&!state.finished&&!state.busy}
function point(side,p){return{x:side?80+2*(NET.W-1)*42+200-p.x*42:80+p.x*42,y:62+p.y*42}}
function svg(){
 const r=evaluate(state.bits,state.dirs),power=state.power,counts=r.counts,on=power&&counts.some(Boolean)&&state.phase!=='rotate',ly=62+(NET.H-1)*21,cx=80+(NET.W-1)*42+100;let s='';
 $('arena').setAttribute('viewBox',`0 0 ${160+2*(NET.W-1)*42+200} ${62+(NET.H-1)*42+140}`);
 const lengths=r.rays.map(rs=>rs.map(ray=>ray.pts.slice(1).reduce((v,p,i)=>v+Math.abs(p.x-ray.pts[i].x)+Math.abs(p.y-ray.pts[i].y),0))),longest=Math.max(...lengths.flat(),1),flow=state.phase==='flow',rotating=state.phase==='rotate';
 const delays=r.rays.map(rs=>{let arrived=NET.boards[r.rays.indexOf(rs)].stations.map(()=>0);return rs.map((ray,i)=>{let begin=ray.origin<6?0:arrived[ray.origin-6],duration=lengths[r.rays.indexOf(rs)][i]/longest*1.1;if(ray.kind==='station')arrived[ray.i]=Math.max(arrived[ray.i],begin+duration);return begin;});});
 const ends=r.rays.map((rs,side)=>rs.map((ray,i)=>delays[side][i]+lengths[side][i]/longest*1.1));
 const arrivals=r.rays.map((rs,side)=>Math.max(0,...rs.map((ray,i)=>ray.end==='lamp'?ends[side][i]:0)));
 const draw=(seconds,delay=0)=>flow?`pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" begin="indefinite" data-delay="${delay}" dur="${Math.max(.15,seconds)}s" fill="freeze"/></polyline>`: '/>';
 const text=(x,y,t,size=14,color='#e9f5ff')=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" fill="${color}" font-size="${size}">${t}</text>`;
 for(let side=0;side<2;side++){const board=NET.boards[side];
 const x=side?point(1,{x:NET.W-1,y:0}).x-21:59;s+=`<rect x="${x}" y="41" width="${NET.W*42}" height="${NET.H*42}" rx="9" fill="#102d40" stroke="#7899ad" stroke-width="2"/>`;
 for(let i=0;i<NET.W;i++){const p=point(side,{x:i,y:0});s+=`<path d="M${p.x} 42 V${41+NET.H*42}" stroke="#24485d" stroke-dasharray="2 6"/>`;const q=point(side,{x:0,y:i});s+=`<path d="M${x} ${q.y} h${NET.W*42}" stroke="#24485d" stroke-dasharray="2 6"/>`;}
 for(const w of board.walls){const p=point(side,w);s+=`<rect x="${p.x-17}" y="${p.y-17}" width="34" height="34" rx="5" fill="#354655" stroke="#9da9af"/><path d="M${p.x-11} ${p.y+7} l17 -17 m-9 22 l15 -15" stroke="#edc588" stroke-width="2"/>`;}
 if(power&&!rotating)for(const [ri,ray] of r.rays[side].entries()){const pts=ray.pts.map(p=>point(side,p)).map(p=>p.x+','+p.y).join(' '),c=ray.origin<6?PRIMARY[Math.floor(ray.origin/2)]:mix(ray.rgb),duration=lengths[side][ri]/longest*1.1;s+=`<polyline points="${pts}" stroke="${c}" stroke-width="9" opacity=".16" fill="none" ${draw(duration,delays[side][ri])}<polyline points="${pts}" stroke="${c}" stroke-width="2.7" fill="none" ${draw(duration,delays[side][ri])}`;}
 board.mirrors.forEach((m,i)=>{const p=point(side,m),b=state.bits[side][i],m1=point(side,{x:m.x-.24,y:m.y+(b?-.24:.24)}),m2=point(side,{x:m.x+.24,y:m.y+(b?.24:-.24)}),mark=state.marks[side].includes(i);s+=`<g class="mirror" tabindex="0" role="button" data-side="${side}" data-mirror="${i}" aria-label="选手${side+1}镜子${i+1}"><circle cx="${p.x}" cy="${p.y}" r="15" fill="#163649" stroke="${mark?'#ffcf67':'#81a3b8'}" stroke-width="${mark?3:1.4}"/><path d="M${m1.x} ${m1.y} L${m2.x} ${m2.y}" stroke="${mark?'#ffe5a3':'#eff9ff'}" stroke-width="3.5">${rotating&&state.turns[side].includes(i)?`<animateTransform attributeName="transform" type="rotate" from="0 ${p.x} ${p.y}" to="${(b?-90:90)*(side?-1:1)} ${p.x} ${p.y}" dur="1.1s" begin="indefinite" data-delay="0" fill="freeze"/>`:''}</path></g>`;});
 const symbols=['M0 -15 A15 15 0 1 1 0 15 A15 15 0 1 1 0 -15','M0 -17 L17 13 H-17 Z','M0 -17 L17 0 0 17 -17 0 Z','M-14 -14 H14 V14 H-14 Z','M-8 -14 H8 L16 0 8 14 H-8 L-16 0 Z'],sn=['圆形','三角形','菱形','方形','六边形'],arrows=side?['←','↓','→','↑']:['→','↓','←','↑'];
 board.stations.forEach((m,i)=>{const p=point(side,m);s+=`<g data-station="${i}" data-side="${side}" class="mirror" tabindex="0" role="button" aria-label="选手${side+1}${sn[i]}合成站"><path transform="translate(${p.x} ${p.y})" d="${symbols[i]}" fill="#123c4d" stroke="#6ee1d8" stroke-width="2"/>${text(p.x,p.y+(i===1?3:0),arrows[state.dirs[side][i]],16)}<title>点击转动出料方向</title></g>`;});
 for(let c=0;c<6;c++){const p=point(side,{x:-1,y:board.sources[c].y}),color=PRIMARY[Math.floor(c/2)];s+=`<circle cx="${p.x}" cy="${p.y}" r="17" fill="${power?color:'#132c3f'}" stroke="${color}" stroke-width="2"/>`+text(p.x,p.y,names[Math.floor(c/2)]+(c%2?'②':'①'),12);}
 const p=point(side,board.receiver),mask=r.masks[side],contrib=r.contributions[side],color=power&&mask&&!rotating?mix(contrib):'#284253';
 const active=power&&mask&&!rotating;
 s+=`<line x1="${p.x}" y1="${p.y}" x2="${cx}" y2="${ly}" stroke="#284253" stroke-width="4"/>`;
 if(active)s+=`<polyline points="${p.x},${p.y} ${cx},${ly}" stroke="${color}" stroke-width="4" fill="none" ${draw(.7,arrivals[side])}`;
 s+=`<circle cx="${p.x}" cy="${p.y}" r="11" fill="${flow?'#284253':color}" stroke="#c7d6df">${flow&&active?`<animate attributeName="fill" to="${color}" begin="indefinite" data-delay="${arrivals[side]}" dur=".05s" fill="freeze"/>`:''}</circle>`+text(p.x,p.y+30,'集光口',12,'#bad0dc');

 }
 s+=`<circle cx="${cx}" cy="${ly}" r="43" fill="${on&&!flow?mix(counts):'#19384d'}" stroke="#96acbb" stroke-width="4">${flow&&on?`<animate attributeName="fill" to="${mix(counts)}" begin="indefinite" data-delay="${Math.max(...arrivals)+.7}" dur=".2s" fill="freeze"/>`:''}</circle>`+text(cx,ly,'终点灯',15,on?'#15364a':'#eaf5ff');
 s+=text(cx,ly-85,'共同合成',20)+text(cx,ly+85,'左右均需送光',15,'#bcd2df');
 s+=text(80+(NET.W-1)*21,62+(NET.H-1)*42+70,'固定镜盘 · 点击旋转 90°',16,'#bcd2df')+text(cx+100+(NET.W-1)*21,62+(NET.H-1)*42+70,'固定镜盘 · 点击旋转 90°',16,'#bcd2df');
 $('arena').innerHTML=s;$('arena').querySelectorAll('animate,animateTransform').forEach(a=>a.beginElementAt(Number(a.dataset.delay)||0));$('arena').querySelectorAll('[data-mirror],[data-station]').forEach(el=>{const f=()=>{if(!usable())return;state.marks=[[],[]];state.turns=[[],[]];if(el.dataset.station!==undefined)state.dirs[+el.dataset.side][+el.dataset.station]=(state.dirs[+el.dataset.side][+el.dataset.station]+1)%4;else state.bits[+el.dataset.side][+el.dataset.mirror]^=1;svg();};el.onclick=f;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
 $('leftInfo').textContent='送达中心：'+(r.masks[0]?r.contributions[0].map((n,i)=>n?names[i]+n:'').filter(Boolean).join('＋'):'尚未接通');$('rightInfo').textContent='送达中心：'+(r.masks[1]?r.contributions[1].map((n,i)=>n?names[i]+n:'').filter(Boolean).join('＋'):'尚未接通');
 if(flow||rotating){$('leftInfo').textContent=$('rightInfo').textContent=rotating?'镜子同时转动中':'光路从输入端逐步展开';}
 if(!power){$('leftInfo').textContent=$('rightInfo').textContent='灭灯作答中';}
 $('central').textContent=state.finished?'挑战完成':state.demo?'答案演示中':r.valid.every(Boolean)?'两侧均完成合成':'等待两人共同接通';
}
function render(){const t=TASKS[state.task];$('task').innerHTML=`目标：<span style="color:${t.hex};text-shadow:0 0 1px #314a5c">${t.name}</span> · 红∶黄∶蓝 = ${t.counts.join('∶')}`;
 $('tasks').innerHTML=TASKS.map((t,i)=>`<button data-task="${i}" class="${i===state.task?'chosen':''}" style="--c:${t.hex}" ${state.busy?'disabled':''}>${t.name}${state.done[i]?' ✓':''}</button>`).join('');$('tasks').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(state.busy||state.finished)return;state.task=+b.dataset.task;state.marks=[[],[]];render()});
 $('progress').textContent=`${state.done.filter(Boolean).length} / 7 已完成`;$('power').textContent=state.power?'十二灯总开关：开':'十二灯总开关：关';$('power').disabled=state.busy||state.finished;$('verify').disabled=!usable();$('start').disabled=state.started;$('demo').disabled=state.busy;$('demoAll').disabled=state.busy;$('demoColor').disabled=state.busy;$('size').disabled=state.busy;
 svg();
}
function verify(internal=false){if(!internal&&!usable())return false;const r=evaluate(state.bits,state.dirs),good=matches(r,TASKS[state.task]);if(good){state.done[state.task]=true;$('message').textContent='合作成功！两侧共同合成'+TASKS[state.task].name+'色。';if(state.done.every(Boolean)){state.elapsed=Date.now()-state.start;state.finished=true;}}else $('message').textContent=!r.valid.every(Boolean)?'尚未完成：左右两位选手都必须先经站点完成合成，再送入中心。':'两侧已经送光，但合成比例与目标不一致，请共同调整。';render();return good}
async function animateAnswer(k,id){
 state.task=k;state.phase='before';const t=TASKS[k],plan=planAnswer(state.bits,state.dirs,t);
 state.marks=plan.used;state.turns=plan.turns;
 $('message').textContent='黄色标出全部会经过的镜子；方向正确的保留，只转必要镜子。';render();await sleep(800);if(id!==token)return false;
 state.phase='rotate';render();$('message').textContent='需要调整的镜子同时转动；其他黄色镜子保持原方向。';await sleep(1100);if(id!==token)return false;
 state.bits=plan.bits.map(b=>b.slice());state.dirs=plan.dirs.map(d=>d.slice());state.phase='flow';render();$('message').textContent='光线从左右输入逐段前进，抵达中心后合成目标色。';await sleep(5200);if(id!==token)return false;
 state.phase=null;const good=verify(true);await sleep(1000);return id===token&&good;
}
async function demo(all=false){
 if(state.busy)return;const selected=+$('demoColor').value;if(all||state.finished)fresh();start();state.demo=true;state.busy=true;state.power=true;const id=token;
 for(const k of (all?TASKS.map((_,i)=>i):[selected]))if(!await animateAnswer(k,id))return;
 if(id!==token)return;state.busy=false;state.turns=[[],[]];render();
}
function changeSize(){const n=+$('size').value;if(n===NET.W)return;if(state.started&&!state.finished&&!confirm('更换尺寸会重开两人的进度，继续吗？')){$('size').value=String(NET.W);return;}setSize(n);fresh();}
function recipes(){$('recipes').innerHTML=TASKS.map(t=>`<div style="--c:${t.hex}"><strong>${t.name}</strong><p>左侧：${Array.from({length:6},(_,i)=>t.left&(1<<i)?names[Math.floor(i/2)]+(1+i%2):'').filter(Boolean).join('＋')}</p><p>右侧：${Array.from({length:6},(_,i)=>t.right&(1<<i)?names[Math.floor(i/2)]+(1+i%2):'').filter(Boolean).join('＋')}</p></div>`).join('');}
$('start').onclick=start;$('verify').onclick=()=>verify();$('power').onclick=()=>{if(state.busy||state.finished)return;state.power=!state.power;render()};$('demo').onclick=()=>demo(false);$('demoAll').onclick=()=>demo(true);$('size').onchange=changeSize;$('reset').onclick=()=>{if(confirm('重开会清空两人的镜位和完成记录，继续吗？'))fresh()};$('help').onclick=()=>$('helpdialog').showModal();
$('demoColor').innerHTML=TASKS.map((t,i)=>`<option value="${i}">${t.name}</option>`).join('');fresh();setInterval(()=>{const ms=state.finished?state.elapsed:state.started?Date.now()-state.start:0;$('clock').textContent=String(ms/60000|0).padStart(2,'0')+':'+String(ms/1000%60|0).padStart(2,'0')+'.'+(ms/100%10|0)},100);
