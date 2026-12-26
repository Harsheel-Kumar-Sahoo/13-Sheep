const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)], M=$('main');
const SHAPES=['0,0 1,0 1,1 0,1','0,0 1,0 2,0','0,1 1,1 2,1 2,0','0,0 1,0 2,0 2,1','0,1 1,1 1,0 2,0','0,0 1,0 1,1 2,1'].map(s=>s.split(' ').map(p=>p.split(',').map(Number)));
const STOP={8:6,9:5,10:4,11:1}, PTS=[0,1,3,5,8,12,16,20,24], points=n=>n>8?24+4*(n-8):PTS[n], roll=()=>1+Math.random()*6|0;
const path=s=>s.split(' ').map(p=>p.split(',').map(Number));
const turn=(p,t)=>{for(let i=0;i<t;i++){p=p.map(([x,y])=>[-y,x])}const mx=Math.min(...p.map(a=>a[0])),my=Math.min(...p.map(a=>a[1]));return p.map(([x,y])=>[x-mx,y-my])};
const key=(a,b)=>[a+'',b+''].sort().join('|');
const edges=p=>p.slice(1).map((b,i)=>key(p[i],b));
const sq=(x,y)=>[key([x,y],[x+1,y]),key([x,y+1],[x+1,y+1]),key([x,y],[x,y+1]),key([x+1,y],[x+1,y+1])];
const bkey=s=>{const[d,x,y]=s.split(' ');return key([+x,+y],d=='h'?[+x+1,+y]:[+x,+y+1])};
const BIG={w:7,h:8,sheep:path('1,0 6,0 0,1 5,1 3,2 6,2 1,3 0,4 4,4 6,5 0,6 3,6 6,7'),bush:['v 4 0','h 5 1','h 4 2','v 1 2','v 6 3','h 3 5','v 0 5','h 5 7']};
const SMALL={w:3,h:3,sheep:path('1,0 0,1 2,2'),bush:['h 2 1']}, TWO={w:2,h:2,sheep:path('1,0 0,1')};
/* drawings */
const sheep=(x,y,c='')=>`<g transform="translate(${x*50+25} ${y*50+25})"><g class="${c}" stroke="#17323a" stroke-width="1.5"><path fill="#fff" d="M-13-8q3-9 12-5 8-6 13 3 9 2 4 11 3 9-9 9-7 7-13 0-12 2-9-8-7-7 2-10z"/><path stroke-width="4" d="M-8 9v9M4 9v9"/><ellipse fill="#17323a" cx="11" cy="-1" rx="8" ry="7"/><path stroke="#fff" stroke-width="2.5" stroke-linecap="round" d="M9-2h.1M14-2h.1"/></g></g>`;
const bush=k=>{const[a,b]=k.split('|').map(s=>s.split(',').map(Number)),x=(a[0]+b[0])*25,y=(a[1]+b[1])*25;return `<g fill="#4a8240" stroke="#17323a"><circle cx="${x}" cy="${y-5}" r="6"/><circle cx="${x-5}" cy="${y+3}" r="6"/><circle cx="${x+5}" cy="${y+3}" r="6"/><circle cx="${x}" cy="${y+1}" r="4" fill="#93bb57"/></g>`};
const line=(p,col='#066478',c='')=>`<g fill="#17323a"><polyline class="${c}" pathLength="1" points="${p.map(a=>a[0]*50+','+a[1]*50)}" fill="none" stroke="${col}" stroke-width="5"/>${p.map(a=>`<circle cx="${a[0]*50}" cy="${a[1]*50}" r="5"/>`).join('')}</g>`;
const icon=(n,t=0)=>{const p=turn(SHAPES[n],t);return `<svg viewBox="-8 -8 116 116" width="64" height="64" aria-label="Fence ${n+1}">${line(p)}</svg>`};
const wolf='<svg class="wolf" viewBox="0 0 80 70" aria-label="Wolf"><path fill="#6b7d87" stroke="#1F3F52" stroke-width="3" d="M8 4l18 18q14-6 28 0L72 4l-4 34-28 30-28-30z"/><path stroke="#1F3F52" stroke-width="7" stroke-linecap="round" d="M27 36h.1M53 36h.1M40 62h.1"/></svg>';
/* 3D die */
const PIPS=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]], FACE=[[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]];
function Die(el){
 el.innerHTML=`<div class="scene"><div class="tilt"><div class="cube">${PIPS.map((p,i)=>`<div class="face f${i+1}">${p.map(k=>`<i style="grid-area:${Math.ceil(k/3)}/${(k-1)%3+1}"></i>`).join('')}</div>`).join('')}</div></div></div><button class="btn alt" disabled>Roll</button>`;
 const cube=$('.cube',el),btn=$('button',el);let turns=0;
 return{off(){btn.disabled=true},hide(){btn.hidden=true},
  on(done,fixed){btn.disabled=false;btn.onclick=()=>{btn.disabled=true;const n=fixed||roll(),[x,y]=FACE[n-1];turns++;
   cube.style.transform=`rotateX(${x+turns*720}deg) rotateY(${y+turns*360}deg)`;
   setTimeout(()=>{if(!el.isConnected)return;cube.setAttribute('aria-label','Rolled '+n);done(n)},matchMedia('(prefers-reduced-motion:reduce)').matches?0:1200)}}}}
/* board: state, rules, drag */
function Board(el,cfg,onChange){
 const B={fences:[],n:null,t:0,x:0,y:0,sheep:(cfg.sheep||[]).map(a=>[...a]),bush:(cfg.bush||[]).map(bkey),pre:(cfg.pre||[]).map(path),w:cfg.w,h:cfg.h};
 el.innerHTML=`<svg class="field" tabindex="0" viewBox="-14 -14 ${B.w*50+28} ${B.h*50+28}" aria-label="Field. Arrow keys move, R turns, Enter places."></svg><div class="mid"><button class="btn">Turn</button><button class="btn alt">Place fence</button></div>`;
 const svg=$('svg',el),[tb,pb]=$$('button',el);
 const all=()=>[...B.pre,...B.fences];
 const ok=p=>{const used=new Set(all().flatMap(edges)),mid=new Set(all().flatMap(f=>f.slice(1,-1).map(String)));return p.every(([x,y])=>x>=0&&y>=0&&x<=B.w&&y<=B.h)&&edges(p).every(e=>!used.has(e)&&!B.bush.includes(e))&&!p.slice(1,-1).some(a=>mid.has(a+''))};
 const cur=()=>turn(SHAPES[B.n],B.t).map(([x,y])=>[x+B.x,y+B.y]);
 const clamp=()=>{const s=turn(SHAPES[B.n],B.t);B.x=Math.max(0,Math.min(B.x,B.w-Math.max(...s.map(a=>a[0]))));B.y=Math.max(0,Math.min(B.y,B.h-Math.max(...s.map(a=>a[1]))))};
 B.safe=()=>{const u=new Set(all().flatMap(edges));return B.sheep.filter(([x,y])=>sq(x,y).every(e=>u.has(e)))};
 B.fits=n=>[0,1,2,3].some(t=>{for(let x=0;x<=B.w;x++)for(let y=0;y<=B.h;y++)if(ok(turn(SHAPES[n],t).map(([a,b])=>[a+x,b+y])))return true;return false});
 B.draw=(fresh)=>{const safe=B.safe().map(String);let s=`<rect x="-10" y="-10" width="${B.w*50+20}" height="${B.h*50+20}" rx="8" fill="#eaf5dc"/>`;
  for(let x=0;x<=B.w;x++)s+=`<path d="M${x*50} 0V${B.h*50}" stroke="#bfd3cc"/>`;for(let y=0;y<=B.h;y++)s+=`<path d="M0 ${y*50}H${B.w*50}" stroke="#bfd3cc"/>`;
  for(let x=0;x<=B.w;x++)for(let y=0;y<=B.h;y++)s+=`<circle cx="${x*50}" cy="${y*50}" r="2.5" fill="#47707a"/>`;
  (B.lit||[]).forEach(([x,y])=>s+=`<rect x="${x*50+2}" y="${y*50+2}" width="46" height="46" rx="6" fill="#ffd54a"/>`);
  B.sheep.forEach(a=>s+=sheep(...a,(B.lit?a+''==B.lit[B.lit.length-1]+'':safe.includes(a+''))?'safe':''));B.bush.forEach(k=>s+=bush(k));
  B.pre.forEach(f=>s+=line(f,'#bd4a22'));B.fences.forEach((f,i)=>s+=line(f,'#066478',fresh&&i==B.fences.length-1?'draw':''));
  if(B.n!=null)s+=`<g opacity=".65">${line(cur(),ok(cur())?'#2a9d55':'#d33')}</g>`;
  svg.innerHTML=s;tb.disabled=pb.disabled=B.n==null};
 B.set=n=>{B.n=n;B.t=0;if(n!=null)clamp();B.draw()};
 const spin=()=>{if(B.n!=null){B.t=(B.t+1)%4;clamp();B.draw()}};
 const place=()=>{if(B.n==null)return;if(!ok(cur())){svg.classList.remove('shake');void svg.offsetWidth;svg.classList.add('shake');return onChange(B,'bad')}B.fences.push(cur());B.n=null;B.draw(true);onChange(B,'placed')};
 const move=e=>{if(B.n==null)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),s=turn(SHAPES[B.n],B.t);B.x=Math.round(p.x/50-Math.max(...s.map(a=>a[0]))/2);B.y=Math.round(p.y/50-Math.max(...s.map(a=>a[1]))/2);clamp();B.draw()};
 svg.onpointerdown=e=>{if(cfg.tap&&cfg.tap(new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),B)!==false)return;svg.setPointerCapture(e.pointerId);move(e)};
 svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))move(e)};
 svg.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d&&B.n!=null){e.preventDefault();B.x+=d[0];B.y+=d[1];clamp();B.draw()}else if(e.key=='r'||e.key=='R')spin();else if(e.key=='Enter'){e.preventDefault();place()}};
 tb.onclick=spin;pb.onclick=place;B.draw();return B}
/* own field: grid size n -> [sheep, bushes]. Edit these numbers to change them. */
const FIELD={3:[3,1],4:[5,2],5:[7,2],6:[10,3],7:[13,4],8:[15,5]};
const BAD='That does not fit. Turn it or try another spot. No crossing, retracing or bushes.';
/* pages */
const TABS=[['home','Home'],['learn','Learn'],['lab','Try It Lab'],['missions','Missions'],['quiz','Puzzles & Practice'],['downloads','Downloads']];
let timer;
const P={
home(){M.innerHTML=`<div class="mid"><div class="hand">A wolf is on its way!</div><h1>13 Sheep</h1><p>Can the same rolls lead to different scores?</p>${wolf}<div id="live"></div><a class="btn alt" href="#learn">Start</a><div>${TABS.slice(1,5).map(t=>`<a class="btn" href="#${t[0]}">${t[1]}</a>`).join('')}</div></div>`;
 const d=[path('1,0 2,0 2,1 1,1'),path('1,1 0,1 0,2 1,2'),path('1,0 1,1 1,2')];let i=0;
 const show=()=>{$('#live').innerHTML=`<svg class="field" viewBox="-12 -12 174 124" style="max-height:260px">${sheep(1,0,i>2?'safe':'bob')}${sheep(0,1,i>2?'safe':'bob')}${sheep(2,1,'bob')}${bush(bkey('h 2 1'))}${d.slice(0,i).map((f,j)=>line(f,'#066478',j==i-1?'draw':'')).join('')}</svg>`;i=(i+1)%5};show();timer=setInterval(show,1300)},
learn(i=0){const S=[
 ['Posts and fences',`<p>The dots are fence posts. Draw along the lines from post to post. A sheep is <b>safe</b> when fences cover all <b>four edges</b> of its own square.</p><svg class="field" viewBox="-12 -12 74 74" style="max-width:220px">${sheep(0,0,'bob')}${line(path('0,0 1,0 1,1 0,1'),'#066478','draw')}${line(path('0,0 0,1'),'#bd4a22','draw')}</svg>`],
 ['Turn it, never flip it',`<p>Each roll gives one fence. Keep its shape and lengths. You may <b>turn</b> it, but not flip it.</p><div class="row">${SHAPES.map((_,n)=>`<div class="card">Roll ${n+1}<br>${icon(n)}</div>`).join('')}</div><div class="mid"><div class="spin">${icon(0)}</div></div><p>Fences can meet at a post if at least one ends there. Do not cross or retrace a fence, go through a bush or leave the grid.</p>`],
 ['Watch for the wolf',`<p>Rounds 1 to 7: always play. From round 8, check the stop number <b>before</b> drawing. If your roll matches, stop. The game ends after round 11.</p><div class="track">${[8,9,10,11].map(r=>`<b>Round ${r}<br>stop on ${STOP[r]}</b>`).join('')}</div><p>Fence fits nowhere? Pass that round.</p><table><tr><td>Sheep</td>${PTS.map((_,n)=>`<td>${n}</td>`).join('')}</tr><tr><td>Points</td>${PTS.map(n=>`<td>${n}</td>`).join('')}</tr></table><p class="mid">Add 4 points for each sheep beyond eight.</p>`],
 ['Is the sheep safe?',`<p>Check one square at a time. A bush cannot fill a gap.</p><div class="row">${['Open edge','Bush on the edge','Closed fence'].map((t,n)=>`<div class="card">${`<svg viewBox="-14 -12 76 74" width="130">${sheep(0,0)}${line(path('0,0 1,0 1,1 0,1'))}${n==1?bush(bkey('v 0 0')):''}${n==2?line(path('0,0 0,1'),'#bd4a22','draw'):''}</svg>`}<br>${t}</div>`).join('')}</div>`]];
 M.innerHTML=`<div class="panel"><h2>${S[i][0]}</h2>${S[i][1]}</div><div class="mid"><button class="btn" ${i?'':'disabled'}>Back</button><span class="hand">${i+1} of 4</span><button class="btn alt">${i<3?'Next':'Play now'}</button></div>`;
 const[a,b]=$$('main>.mid button');a.onclick=()=>P.learn(i-1);b.onclick=()=>i<3?P.learn(i+1):location.hash='lab'},
missions(i=0){const m=[
 ['Try a fence','Place two rolls on the practice field. Turn them and try new spots.',{...SMALL},[roll(),roll()],b=>b.fences.length==2],
 ['Close the gap','Roll 1. Close three sides around the sheep. Keep the orange fence.',{w:2,h:2,sheep:[[0,0]],pre:['1,0 1,1 1,2']},[1],b=>b.safe().length==1,'Which side is already orange? The opening must face it.'],
 ['Close another gap','Roll 1 again. Which way should the opening face now?',{w:2,h:2,sheep:[[0,0]],pre:['0,1 1,1 2,1']},[1],b=>b.safe().length==1,'The orange fence is at the bottom. Open your fence downwards.'],
 ['Two sheep in one move','Two 1s are drawn. Pick one roll that saves both sheep.',{...TWO,pre:['1,0 2,0 2,1 1,1','1,1 0,1 0,2 1,2']},null,b=>b.safe().length==2,'Both gaps are in one straight line. Pick a straight fence and turn it.'],
 ['Try a different plan','Place two 1s your own way. Then pick a third roll to save both sheep.',{...TWO},[1,1,null],b=>b.safe().length==2,'Start again. Leave gaps that one fence can close together.']][i];
 M.innerHTML=`<div class="mid">${['1','2','3','4','5'].map(n=>`<button class="btn ${n-1==i?'on':''}">${n}</button>`).join('')}</div><div class="panel"><h2>${m[0]}</h2><p>${m[1]}</p><div id="pick" class="mid"></div><div id="bd"></div><p class="msg" aria-live="polite">Press Roll, or choose a fence.</p><div class="mid"><button class="btn" id="again">Start again</button>${i==4?'<a class="btn" href="#lab">Play the full game</a>':''}</div></div>`;
 $$('main>.mid button').forEach((b,n)=>b.onclick=()=>P.missions(n));$('#again').onclick=()=>P.missions(i);
 const q=m[3]?[...m[3]]:[null],say=t=>$('.msg').textContent=t;
 const next=b=>{const n=q.shift();$('#pick').innerHTML='';if(n===null){$('#pick').innerHTML='Choose a roll:<br>'+SHAPES.map((_,k)=>`<button class="btn" data-k="${k}">${k+1} ${icon(k)}</button>`).join('');$$('#pick button').forEach(x=>x.onclick=()=>b.set(+x.dataset.k));b.set(null)}else{b.set(null);$('#pick').innerHTML='<div></div><div></div>';const[d,info]=$$('#pick>div');Die(d).on(v=>{b.set(v-1);info.innerHTML=`Your roll: ${v} ${icon(v-1)}`;say('Drag or tap the field, then place.')},n)}};
 const bd=Board($('#bd'),m[2],(b,r)=>{if(r=='bad')return say(BAD);if(m[4](b)){say('Well done! Mission complete.');$('#pick').innerHTML=''}else if(q.length){say('Good. Now the next fence.');next(b)}else{$('#pick').innerHTML='';say('Not yet. '+(m[5]||'Press Start again.'))}});next(bd)},
lab(){clearInterval(timer);
 let round=1,rolls=[],over=false;
 M.innerHTML=`<h2>Try It Lab</h2><div class="mid"><button class="btn alt">New game</button><button class="btn">Rules</button><button class="btn">My Field</button></div><div class="track"></div><p class="msg" aria-live="polite">Round 1. Press Roll.</p><div class="play"><div id="bd"></div><aside class="side mid"><div id="die"></div><div id="info"></div><div id="score" aria-live="polite"></div></aside></div><div id="end"></div>
 <dialog id="rules" aria-labelledby="rh"><h2 id="rh">Rules</h2><ul><li>Each roll gives one fence. You may turn it, but not flip it.</li><li>Fences can meet at a post if at least one ends there. No crossing, retracing, going through a bush or leaving the grid.</li><li>A sheep is safe when fences cover all four edges of its square. A bush cannot fill a gap.</li><li>Rounds 1 to 7: always play.</li><li>The wolf stops the game if you roll 6 in round 8, 5 in round 9, 4 in round 10 or 1 in round 11.</li><li>If your fence fits nowhere, pass. The game ends after round 11.</li></ul><table><tr><td>Safe sheep</td>${PTS.map((_,n)=>`<td>${n}</td>`).join('')}</tr><tr><td>Points</td>${PTS.map(n=>`<td>${n}</td>`).join('')}</tr></table><p>Add 4 points for each sheep beyond eight.</p><form method="dialog" class="mid"><button class="btn alt">Close</button></form></dialog>`;
 const[a,b,c]=$$('main>.mid button'),dlg=$('#rules');a.onclick=()=>P.lab();b.onclick=()=>dlg.showModal();c.onclick=()=>P.field();
 dlg.onclick=e=>{if(e.target==dlg)dlg.close()};
 const say=t=>$('.msg').textContent=t,die=Die($('#die'));
 const ui=pending=>{$('.track').innerHTML=Array.from({length:11},(_,i)=>`<b class="${i+1==round&&!over?'now':''}">${i+1}: ${rolls[i]||'·'}<br>${STOP[i+1]?'stop '+STOP[i+1]:'play'}</b>`).join('');
  $('#info').innerHTML=pending&&!over?`<p>Roll ${pending} ${icon(pending-1)}</p><button class="btn" id="pass" ${bd.fits(pending-1)?'disabled':''}>Pass</button>`:'';
  if(over)die.hide();else if(pending)die.off();else die.on(take);
  if($('#pass'))$('#pass').onclick=()=>{bd.set(null);step('You passed.')}};
 const take=n=>{rolls[round-1]=n;if(STOP[round]==n)return end('The wolf is here! Do not draw that fence.');bd.set(n-1);ui(n);say(bd.fits(n-1)?'Drag or tap the field. Turn, then place.':'This fence fits nowhere. Press Pass.')};
 const step=t=>{if(round==11)return end('Round 11 done.');round++;ui();say(t+' Round '+round+'.')};
 const end=t=>{over=true;bd.lit=[];bd.set(null);ui();say(t);
  const safe=bd.safe(),box=$('#score');let k=0;
  box.innerHTML=`<div class="card"><h2>Counting sheep</h2><div class="total">0</div><div>points</div><ol></ol></div>`;
  const finish=()=>{clearInterval(timer);$('h2',box).textContent=`${safe.length} safe sheep`;
   $('#end').innerHTML=`<div class="panel mid"><h2>${safe.length} safe sheep, ${points(safe.length)} points</h2><p>Compare with your partner. Same numbers on the die? Same places for the fences? Find a sheep only one of you protected.</p><textarea aria-label="What did you do differently?" placeholder="What did you do differently? Does this game need luck, planning or both?"></textarea></div>`};
  if(!safe.length)return finish();
  timer=setInterval(()=>{if(!box.isConnected)return clearInterval(timer);bd.lit.push(safe[k]);k++;bd.draw();
   $('.total',box).textContent=points(k);$('ol',box).insertAdjacentHTML('beforeend',`<li>+${points(k)-points(k-1)} → ${points(k)}</li>`);
   if(k==safe.length)finish()},800)};
 const bd=Board($('#bd'),BIG,(x,r)=>r=='bad'?say(BAD):step('Fence placed.'));
 const note=$('#bd svg');note.addEventListener('click',e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(note.getScreenCTM().inverse());if(bd.n==null&&Math.floor(p.x/50)==5&&Math.floor(p.y/50)==1)say('This sheep has a bush in the way, so it cannot be made safe.')});ui()},
field(n=7){const[NS,NB]=FIELD[n],F={w:n,h:n,sheep:[],bush:[]};let mode='sheep',i=-1,bd,die;
 M.innerHTML=`<h2>Make your own field</h2><p>Choose a size. Put in ${NS} sheep and ${NB} bush${NB>1?'es':''}. Keep bushes off sheep squares. Then test seven rolls.</p><div class="mid"><label>Grid: <b>${n} × ${n}</b><br><input type="range" id="size" min="3" max="8" value="${n}"></label></div><div class="mid"><button class="btn on">Sheep</button><button class="btn">Bush</button><button class="btn alt">Test the field</button><a class="btn" href="#lab" id="bk">Back</a></div><p class="msg" aria-live="polite">Tap a square.</p><div class="play"><div id="bd"></div><aside class="side mid" hidden><div id="die"></div><div id="info"></div></aside></div>`;
 const[s,u,go]=$$('main>.mid button'),size=$('#size'),say=t=>$('.msg').textContent=t,set=m=>{mode=m;s.classList.toggle('on',m=='sheep');u.classList.toggle('on',m=='bush');say(m=='sheep'?'Tap a square.':'Tap near an edge.')};
 size.onchange=()=>{P.field(+size.value);$('#size').focus()};
 s.onclick=()=>set('sheep');u.onclick=()=>set('bush');$('#bk').onclick=()=>P.lab();
 const next=b=>{if(++i==7){$('#info').innerHTML='';die.hide();b.set(null);return say(`${b.safe().length} sheep safe. Which two sheep would you move to make it harder? Why?`)}b.set(null);$('#info').innerHTML=`<p>Fence ${i+1} of 7. Press Roll.</p>`;
  die.on(v=>{b.set(v-1);$('#info').innerHTML=`<p>Fence ${i+1} of 7: ${icon(v-1)}</p><button class="btn" ${b.fits(v-1)?'disabled':''}>Pass</button>`;$('#info button').onclick=()=>next(b);say(b.fits(v-1)?'Drag or tap, turn, then place.':'This fence fits nowhere. Press Pass.')})};
 F.tap=(p,b)=>{if(i>=0)return false;
  const x=p.x/50,y=p.y/50,cx=Math.floor(x),cy=Math.floor(y),cl=(v,m)=>Math.max(0,Math.min(m,v));if(x<-.2||y<-.2||x>n+.2||y>n+.2)return;
  if(mode=='sheep'){const k=b.sheep.findIndex(a=>a+''==[cx,cy]+'');if(k>=0)b.sheep.splice(k,1);else if(cx>=0&&cx<n&&cy>=0&&cy<n&&b.sheep.length<NS){if(sq(cx,cy).some(e=>b.bush.includes(e)))return say('A bush is on that square. Choose another.');b.sheep.push([cx,cy])}}
  else{const vx=Math.abs(x-Math.round(x))<Math.abs(y-Math.round(y)),e=bkey(vx?`v ${Math.round(x)} ${cl(cy,n-1)}`:`h ${cl(cx,n-1)} ${Math.round(y)}`),k=b.bush.indexOf(e);if(k>=0)b.bush.splice(k,1);else if(b.sheep.some(a=>sq(...a).includes(e)))return say('That edge belongs to a sheep square.');else if(b.bush.length<NB)b.bush.push(e)}
  b.draw();say(`Sheep ${b.sheep.length} of ${NS}. Bushes ${b.bush.length} of ${NB}.`)};
 bd=Board($('#bd'),F,(b,r)=>r=='bad'?say(BAD):next(b));
 go.onclick=()=>{if(bd.sheep.length<NS||bd.bush.length<NB)return say(`Add more first: sheep ${bd.sheep.length}/${NS}, bushes ${bd.bush.length}/${NB}.`);s.disabled=u.disabled=go.disabled=size.disabled=true;$('.side').hidden=false;die=Die($('#die'));say('Press Roll.');next(bd)}},
quiz(i=0,score=0){
 if(i==10){M.innerHTML=`<div class="panel mid">${sheep(0,0)&&wolf}<h2>You scored ${score} out of 10</h2><p>${score>7?'Great fence planning!':'Read the Learn pages, then try again.'}</p><button class="btn alt">Try again</button></div>`;return $('main button').onclick=()=>P.quiz()}
 const pic=t=>icon(0,t);
 const [q,o,c,h,w]=[
 ['Ira counts 3 safe sheep. Kabira counts 1: only the square with a closed fence. The others have an open edge or a bush on the edge. Who is right?',['Ira','Kabira','Both'],1,'Trace all four edges of each square.','Count only squares with four fenced edges.'],
 ['Why does the sheep with a bush on its edge still need a fence?',['A bush cannot fill a gap','Bushes attract wolves','The sheep is too big'],0,'Think about what counts as an edge.','Only a fence can close an edge.'],
 ['Points for 3, 5 and 7 safe sheep are…',['5, 12, 20','4, 10, 14','5, 10, 20'],0,'4 sheep give 8. 6 sheep give 16.','Look at the score chart in Learn step 3.'],
 ['How many extra points does the fifth sheep bring?',['2','4','12'],1,'Compare 4 sheep with 5 sheep.','Take 8 away from 12.'],
 ['You roll 4 in round 8 and again in round 10. Why draw only the first time?',['The stop number changed from 6 to 4','4 is unlucky','The die changed'],0,'Look at each round’s stop number.','Check the stop number for round 8 and round 10.'],
 ['Rolls and stop numbers: (6,6), (4,5), (5,4), (1,1). What do you do?',['Stop, draw, draw, stop','Draw, stop, stop, draw','Stop, draw, stop, stop'],0,'Stop only when the two numbers match.','Check one pair at a time.'],
 ['Fence 1 opens to the left. After a quarter turn clockwise, which way does it open?',['Up','Down','Right'],0,'Move left like a clock hand, from 9 to 12.','Try the Turn button in Mission 2.'],
 ['Which picture shows fence 5 flipped, so it is not allowed?',[icon(4,1),icon(5),icon(4)],1,'Turn each picture in your mind.','Look for a mirror image of fence 5.'],
 ['Your fence cannot fit anywhere. What do you do?',['Pass this round','End the game','Flip the fence'],0,'The others keep playing.','Never break the fence rules.'],
 ['How many points do 10 safe sheep score?',['28','32','40'],1,'8 sheep give 24. Then add for each extra sheep.','Add 4 and then 4 again to 24.']][i];
 const art=i==0||i==1?`<svg viewBox="-20 -12 190 74" width="300">${[0,1,2].map(n=>`<g transform="translate(${n*65} 0)">${sheep(0,0)}${line(path('0,0 1,0 1,1 0,1'))}${n==1?bush(bkey('v 0 0')):n==2?line(path('0,0 0,1'),'#bd4a22'):''}</g>`).join('')}</svg>`:i==6?pic(0):'';
 M.innerHTML=`<div class="panel mid"><div class="hand">Question ${i+1} of 10 · Score ${score}</div><p><b>${q}</b></p>${art}<div>${o.map(x=>`<button class="btn o">${x}</button>`).join('')}</div><p class="msg" aria-live="polite"></p><button class="btn" id="h">Hint</button><button class="btn alt" id="n" disabled>Next</button></div>`;
 let first=true;$('#h').onclick=()=>$('.msg').textContent=h;
 $$('.o').forEach((x,k)=>x.onclick=()=>{if(k==c){if(first)score++;$$('.o').forEach(y=>y.disabled=true);x.classList.add('on');x.disabled=false;$('.msg').textContent='Yes! That is right.';$('#n').disabled=false}else{first=false;x.disabled=true;$('.msg').textContent='Not yet. '+w}});
 $('#n').onclick=()=>P.quiz(i+1,score)},
downloads(){M.innerHTML=`<div class="panel mid"><h2>Downloads</h2>${[['fill-in-pages','Fill-in pages'],['game-board','Game board'],['own-field','Make your own field']].map(f=>`<a class="btn" download href="13-sheep-${f[0]}.pdf">${f[1]} (PDF)</a>`).join('')}</div>`}};
$('nav').innerHTML=TABS.map(t=>`<a href="#${t[0]}">${t[1]}</a>`).join('');
const menu=$('.menu'),openMenu=o=>{$('nav').classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'};
menu.onclick=()=>openMenu(!$('nav').classList.contains('open'));
$('nav').onclick=e=>{if(e.target.closest('a'))openMenu(false)};
function go(){openMenu(false);clearInterval(timer);const h=P[location.hash.slice(1)]&&TABS.some(t=>'#'+t[0]==location.hash)?location.hash.slice(1):'home';$$('nav a').forEach(a=>a.classList.toggle('on',a.hash=='#'+h));M.innerHTML='';P[h]();scrollTo(0,0)}
onhashchange=go;go();