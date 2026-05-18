
const RANKS=[
  {l:1,name:'Initiate',xp:200,cls:'E-RANK'},
  {l:2,name:'Novice Challenger',xp:400,cls:'E-RANK'},
  {l:3,name:'Apprentice Athlete',xp:650,cls:'D-RANK'},
  {l:4,name:'Rising Hunter',xp:950,cls:'D-RANK'},
  {l:5,name:'Proven Warrior',xp:1300,cls:'C-RANK'},
  {l:6,name:'Consistent Challenger',xp:1700,cls:'C-RANK'},
  {l:7,name:'Iron Resolve',xp:2200,cls:'B-RANK'},
  {l:8,name:'Relentless Hunter',xp:2800,cls:'B-RANK'},
  {l:9,name:'Disciplined Competitor',xp:3500,cls:'A-RANK'},
  {l:10,name:'Shadow Striker',xp:4300,cls:'A-RANK'},
  {l:11,name:'Apex Hunter',xp:5200,cls:'S-RANK'},
  {l:12,name:'Elite Performer',xp:6200,cls:'S-RANK'},
  {l:13,name:'Sovereign Athlete',xp:7400,cls:'SS-RANK'},
  {l:14,name:'Shadow Monarch',xp:8800,cls:'SS-RANK'},
  {l:15,name:'Master of Movement',xp:Infinity,cls:'NATIONAL'},
];
const QUESTS=[
  {id:1,type:'cardio',ico:'',name:'Shadow Sprint',desc:'Sustained cardio — run, cycle, swim.',xpBase:80,min:20},
  {id:2,type:'cardio',ico:'',name:'Endurance Trial',desc:'45+ min non-stop cardiovascular effort.',xpBase:180,min:45},
  {id:3,type:'strength',ico:'',name:'Power Awakening',desc:'Resistance training — weights, bodyweight.',xpBase:120,min:30},
  {id:4,type:'strength',ico:'',name:'Iron Body Protocol',desc:'Full-body strength session, 3+ muscle groups.',xpBase:200,min:45},
  {id:5,type:'flex',ico:'',name:'Inner Stillness',desc:'Stretching, yoga or mobility work.',xpBase:60,min:20},
  {id:6,type:'flex',ico:'',name:'Mind & Muscle',desc:'Yoga or mindful movement session.',xpBase:100,min:30},
  {id:7,type:'outdoor',ico:'',name:'Nature Run',desc:'Trail run, park session or outdoor sport.',xpBase:110,min:30},
  {id:8,type:'outdoor',ico:'',name:'Wilderness Trial',desc:'Extended outdoor challenge — hiking, cycling.',xpBase:250,min:60},
];
const ACHIEVEMENTS=[
  {id:'first',ico:'',nm:'First Strike',ds:'Log your first session',chk:s=>s.sessions>=1},
  {id:'three',ico:'',nm:'Week Warrior',ds:'Complete 3 sessions',chk:s=>s.sessions>=3},
  {id:'ten',ico:'',nm:'Veteran Hunter',ds:'Complete 10 sessions',chk:s=>s.sessions>=10},
  {id:'lv3',ico:'',nm:'D-Rank Ascension',ds:'Reach level 3',chk:s=>s.level>=3},
  {id:'lv6',ico:'',nm:'C-Rank Hunter',ds:'Reach level 6',chk:s=>s.level>=6},
  {id:'lv9',ico:'',nm:'A-Rank Elite',ds:'Reach level 9',chk:s=>s.level>=9},
  {id:'streak5',ico:'',nm:'Streak Ignited',ds:'5-day streak',chk:s=>s.streak>=5},
  {id:'xp1k',ico:'',nm:'Power Surge',ds:'Earn 1,000 XP',chk:s=>s.totalXP>=1000},
  {id:'outdoor',ico:'',nm:'Nature Calls',ds:'Log an outdoor session',chk:s=>s.typesUsed.includes('outdoor')},
  {id:'alltype',ico:'',nm:'Versatile Hunter',ds:'Try all 4 types',chk:s=>['cardio','strength','flex','outdoor'].every(t=>s.typesUsed.includes(t))},
  {id:'morning',ico:'',nm:'Early Riser',ds:'Session before 9 AM',chk:s=>s.loggedMorning},
  {id:'maxmot',ico:'',nm:'Maximal Drive',ds:'Set motivation to 10',chk:s=>s.motivation>=10},
];


function loadS(){try{const d=localStorage.getItem('arise_v4');if(d)return JSON.parse(d);}catch(e){}
  return{profile:null,totalXP:0,level:1,sessions:0,streak:0,lastDate:null,motivation:5,activeQuestId:null,completedQuestIds:[],log:[],typesUsed:[],achievements:[],loggedMorning:false};}
function save(){try{localStorage.setItem('arise_v4',JSON.stringify(S));}catch(e){}}
let S=loadS(),dur=30,intensity='low',adminUnlocked=false;


function show(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0,0);
  if(id==='app-screen')renderAll();
}


document.querySelectorAll('.ob-chip').forEach(c=>c.onclick=()=>c.classList.toggle('on'));
document.querySelectorAll('.ob-day').forEach(d=>d.onclick=()=>{document.querySelectorAll('.ob-day').forEach(x=>x.classList.remove('on'));d.classList.add('on');});

function submitProfile(){
  const name=document.getElementById('ob-name').value.trim();
  const dob=document.getElementById('ob-dob').value.trim();
  const h=parseFloat(document.getElementById('ob-height').value);
  const w=parseFloat(document.getElementById('ob-weight').value);
  let ok=true;
  const setErr=(fid,eid,msg)=>{document.getElementById(eid).textContent=msg;document.getElementById(fid).classList.toggle('err',!!msg);if(msg)ok=false;};
  setErr('f-name','e-name',name?'':'Name is required');
  const dobOk=/^\d{8}$/.test(dob)&&+dob.slice(0,4)>=1920&&+dob.slice(0,4)<=new Date().getFullYear()-5&&+dob.slice(4,6)>=1&&+dob.slice(4,6)<=12&&+dob.slice(6,8)>=1&&+dob.slice(6,8)<=31;
  setErr('f-dob','e-dob',dobOk?'':'Use YYYYMMDD (e.g. 19950320)');
  setErr('f-height','e-height',(!isNaN(h)&&h>=100&&h<=250)?'':'Enter height 100–250 cm');
  setErr('f-weight','e-weight',(!isNaN(w)&&w>=30&&w<=300)?'':'Enter weight 30–300 kg');
  if(!ok)return;
  const yr=+dob.slice(0,4),mo=+dob.slice(4,6),dy=+dob.slice(6,8);
  const now=new Date();let age=now.getFullYear()-yr;
  if(now.getMonth()+1<mo||(now.getMonth()+1===mo&&now.getDate()<dy))age--;
  const dayEl=document.querySelector('#ob-days .ob-day.on');
  S.profile={
    name,dob,age,
    gender:document.getElementById('ob-gender').value||'Not specified',
    height:h,weight:w,
    fitness:document.getElementById('ob-fitness').value,
    lifestyle:document.getElementById('ob-life').value,
    goals:[...document.querySelectorAll('#ob-goals .ob-chip.on')].map(c=>c.dataset.v),
    prefs:[...document.querySelectorAll('#ob-prefs .ob-chip.on')].map(c=>c.dataset.v),
    daysTarget:dayEl?+dayEl.dataset.v:3,
    notes:document.getElementById('ob-notes').value.trim(),
    registeredAt:new Date().toISOString(),
  };
  save();show('app-screen');toast('Welcome, '+name+'! Profile created.');
}


function getRank(lv){return RANKS[Math.min(lv-1,RANKS.length-1)];}
function getProgress(){let xp=S.totalXP;for(let i=0;i<RANKS.length;i++){const n=RANKS[i].xp;if(n===Infinity||xp<n)return{cur:xp,need:n,pct:n===Infinity?100:Math.min(100,xp/n*100)};xp-=n;}return{cur:0,need:Infinity,pct:100};}
function calcLevel(xp){let x=xp,lv=1;for(let i=0;i<RANKS.length;i++){if(RANKS[i].xp===Infinity||x<RANKS[i].xp){lv=i+1;break;}x-=RANKS[i].xp;lv=i+2;}return Math.min(lv,15);}
function calcXP(type,d,intens){const b={cardio:80,strength:100,flex:55,outdoor:95}[type]||80;const dm=d<=15?.6:d<=30?1:d<=45?1.4:d<=60?1.8:2.2;const im=intens==='low'?.7:intens==='medium'?1:1.35;return Math.round(b*dm*im);}


function goTo(page,btn){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
  document.getElementById('page-'+page).classList.add('active');
  if(btn)btn.classList.add('active');
  if(page==='dashboard')renderDash();
  if(page==='quests')renderQuests();
  if(page==='profile')renderProfile();
  if(page==='log')upXP();
}

function renderAll(){renderNav();renderDash();renderProfile();}

function renderNav(){
  const p=getProgress();
  document.getElementById('nav-lv').textContent='LV '+S.level;
  document.getElementById('nav-xp-lbl').textContent=p.cur+'/'+(p.need===Infinity?'MAX':p.need);
  document.getElementById('nav-xp-fill').style.width=p.pct+'%';
  document.getElementById('nav-user').textContent=(S.profile?.name||'HUNTER').toUpperCase();
}

function renderDash(){
  const r=getRank(S.level),p=getProgress();
  document.getElementById('d-lv').textContent=S.level;
  document.getElementById('d-rank').textContent=r.name;
  document.getElementById('d-cls').textContent=r.cls+' · SYSTEM ACTIVE';
  document.getElementById('d-xp-lbl').textContent=p.cur+'/'+(p.need===Infinity?'MAX':p.need);
  document.getElementById('d-xp-fill').style.width=p.pct+'%';
  document.getElementById('d-sess').textContent=S.sessions;
  document.getElementById('d-txp').textContent=S.totalXP;
  document.getElementById('d-str').textContent=S.streak;
  document.getElementById('d-ach').textContent=S.achievements.length;
  document.getElementById('sess-count').textContent=S.sessions+' TOTAL';
  renderMot();renderStreak();renderSessions();
}

function renderMot(){
  const el=document.getElementById('mot-pips');el.innerHTML='';
  for(let i=1;i<=10;i++){
    const d=document.createElement('div');
    d.className='mot-pip'+(S.motivation>=i?' on':'');d.textContent=i;
    d.onclick=()=>{S.motivation=i;save();renderMot();d.style.transform='scale(1.15)';setTimeout(()=>d.style.transform='',180);if(i>=10)checkAch();};
    el.appendChild(d);
  }
  const v=S.motivation;
  document.getElementById('mot-lbl').textContent=v?v+'/10 — '+(v<=3?'LOW':v<=6?'MODERATE':v<=8?'HIGH':'MAXIMUM'):'—';
}

function renderStreak(){
  const row=document.getElementById('streak-row');row.innerHTML='';
  const today=new Date();
  for(let i=6;i>=0;i--){
    const d=new Date(today);d.setDate(today.getDate()-i);
    const done=S.log.some(s=>new Date(s.date).toDateString()===d.toDateString());
    const isToday=i===0;
    const div=document.createElement('div');
    div.className='streak-day'+(done&&isToday?' today':done?' done':'');
    div.textContent=done?'✓':['S','M','T','W','T','F','S'][d.getDay()];
    div.title=d.toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short'});
    row.appendChild(div);
  }
  const td=S.log.some(s=>new Date(s.date).toDateString()===today.toDateString());
  document.getElementById('streak-tip').textContent=td?'✓ Session logged today.':'Log a session today to keep your streak.';
}

function renderSessions(){
  const el=document.getElementById('sess-list');
  if(!S.log.length){el.innerHTML='<div class="empty">NO SESSIONS YET — LOG YOUR FIRST WORKOUT</div>';return;}
  const ico={cardio:'⚡',strength:'💪',flex:'🌀',outdoor:'🌿'};
  const feel={great:'⚡',good:'✅',hard:'😤',forced:'🔥'};
  el.innerHTML=[...S.log].reverse().slice(0,8).map(s=>`
    <div class="sess-row">
      <div class="sess-ico">${ico[s.type]||'✦'}</div>
      <div style="flex:1">
        <div class="sess-name">${s.name||s.type}</div>
        <div class="sess-meta">${s.dur} MIN · ${s.intensity.toUpperCase()} · ${new Date(s.date).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit'})}</div>
      </div>
      <div style="font-size:16px">${feel[s.feel]||''}</div>
      <div class="sess-xp">+${s.xp} XP</div>
    </div>`).join('');
}

function renderQuests(filter='all'){
  const qs=filter==='all'?QUESTS:QUESTS.filter(q=>q.type===filter);
  document.getElementById('quest-grid').innerHTML=qs.map(q=>{
    const isA=S.activeQuestId===q.id,isD=S.completedQuestIds.includes(q.id);
    const acts=isA?`<button class="btn ghost sm" onclick="dropQ()">DROP</button><button class="btn primary sm" onclick="goTo('log',document.querySelectorAll('.nav-tab')[1])">LOG →</button>`:isD?`<button class="btn ghost sm" style="opacity:.45;cursor:default">DONE ✓</button>`:`<button class="btn primary sm" onclick="acceptQ(${q.id})">ACCEPT</button>`;
    return`<div class="qcard ${isA?'active':isD?'done':''}">
      <div class="qc-top"><span class="qc-ico">${q.ico}</span><span class="qc-xp">+${q.xpBase} XP</span></div>
      <div class="qc-name">${q.name}</div><div class="qc-desc">${q.desc}</div>
      <div class="qc-meta"><span class="tag ${q.type}">${q.type.toUpperCase()}</span><span class="tag" style="color:var(--tx3);border-color:var(--bd2)">MIN ${q.min} MIN</span>${isA?'<span class="tag" style="color:var(--blue-t);border-color:var(--blue-d)">IN PROGRESS</span>':''}${isD?'<span class="tag" style="color:var(--green);border-color:var(--green-d)">DONE</span>':''}</div>
      <div class="qc-acts">${acts}</div></div>`;
  }).join('');
}

function filtQ(f,btn){document.querySelectorAll('#qfilters .btn').forEach(b=>b.className='btn ghost sm');btn.className='btn primary sm';renderQuests(f);}

function renderProfile(){
  const p=S.profile,info=document.getElementById('hunter-info');
  if(p){
    info.innerHTML=[['NAME',p.name],['AGE',p.age+' years'],['DATE OF BIRTH',p.dob],['GENDER',p.gender||'—'],['HEIGHT',p.height+' cm'],['WEIGHT',p.weight+' kg'],['FITNESS',p.fitness],['LIFESTYLE',p.lifestyle],['DAYS/WEEK TARGET',p.daysTarget],['GOALS',(p.goals||[]).join(', ')||'—'],['PREF TYPES',(p.prefs||[]).join(', ')||'—'],p.notes?['NOTES',p.notes]:null].filter(Boolean).map(([k,v])=>`<div class="info-row"><span class="info-k">${k}</span><span class="info-v">${v}</span></div>`).join('');
  }else{info.innerHTML='<div class="empty">NO PROFILE</div>';}
  document.getElementById('rank-list').innerHTML=RANKS.map((r,i)=>{const lv=i+1,now=lv===S.level,done=lv<S.level,cls=now?'cur':done?'done':'lock';const b=done?'<span class="rr-b d">DONE</span>':now?'<span class="rr-b c">NOW</span>':'<span class="rr-b l">LOCKED</span>';return`<div class="rank-row ${cls}"><span class="rr-n">${lv}</span><span class="rr-nm">${r.name}</span><span class="rr-cl">${r.cls}</span>${b}</div>`;}).join('');
  document.getElementById('ach-count').textContent=S.achievements.length+'/'+ACHIEVEMENTS.length;
  document.getElementById('ach-grid').innerHTML=ACHIEVEMENTS.map(a=>{const e=S.achievements.includes(a.id);return`<div class="ach ${e?'earned':'locked'}"><span class="ach-i">${a.ico}</span><span class="ach-n">${a.nm}</span><span class="ach-d">${a.ds}</span></div>`;}).join('');
}

function upXP(){const xp=calcXP(document.getElementById('l-type')?.value||'cardio',dur,intensity);const el=document.getElementById('xp-prev');if(el){el.textContent=xp;el.style.transform='scale(1.1)';setTimeout(()=>el.style.transform='',150);}}
function pickDur(v,btn){document.querySelectorAll('.dur-opt').forEach(d=>d.classList.remove('on'));btn.classList.add('on');dur=v;upXP();}
function pickInt(v,btn){document.querySelectorAll('.int-opt').forEach(d=>d.className='int-opt');btn.classList.add('sel-'+v);intensity=v;upXP();}

function logSession(){
  const type=document.getElementById('l-type').value;
  const name=document.getElementById('l-name').value.trim();
  const feel=document.getElementById('l-feel').value;
  const notes=document.getElementById('l-notes').value.trim();
  const xp=calcXP(type,dur,intensity);
  const prevLv=S.level;
  S.totalXP+=xp;S.sessions++;S.level=calcLevel(S.totalXP);
  const today=new Date().toDateString(),yest=new Date(Date.now()-86400000).toDateString();
  if(S.lastDate===today){}else if(S.lastDate===yest)S.streak++;else S.streak=1;
  S.lastDate=today;
  if(!S.typesUsed.includes(type))S.typesUsed.push(type);
  if(new Date().getHours()<9)S.loggedMorning=true;
  S.log.push({type,name:name||type,dur,intensity,feel,notes,xp,date:new Date().toISOString()});
  if(S.activeQuestId&&!S.completedQuestIds.includes(S.activeQuestId)){S.completedQuestIds.push(S.activeQuestId);S.activeQuestId=null;}
  checkAch();save();
  document.getElementById('l-name').value='';document.getElementById('l-notes').value='';
  const f=document.createElement('div');f.className='xp-float';f.textContent='+'+xp+' XP';f.style.left=(window.innerWidth/2-36)+'px';f.style.top=(window.innerHeight/2-40)+'px';document.body.appendChild(f);setTimeout(()=>f.remove(),900);
  if(S.level>prevLv){const r=getRank(S.level);document.getElementById('lu-n').textContent=S.level;document.getElementById('lu-rank').textContent=r.name;document.getElementById('lu-cls').textContent=r.cls;setTimeout(()=>document.getElementById('lu-ov').classList.add('show'),500);}
  else{toast('+'+xp+' XP earned!');renderAll();goTo('dashboard',document.querySelector('.nav-tab'));}
}
function closeLU(){document.getElementById('lu-ov').classList.remove('show');renderAll();goTo('dashboard',document.querySelector('.nav-tab'));}


function acceptQ(id){S.activeQuestId=id;save();renderQuests();toast('Quest accepted!');}
function dropQ(){S.activeQuestId=null;save();renderQuests();}


function checkAch(){ACHIEVEMENTS.forEach(a=>{if(!S.achievements.includes(a.id)&&a.chk(S)){S.achievements.push(a.id);toast('Achievement: '+a.nm+'!');}});save();}


let tT;function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(tT);tT=setTimeout(()=>el.classList.remove('show'),2800);}

function openAdmin(btn){
  document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
  document.getElementById('admin-ov').classList.add('show');
  if(!adminUnlocked){
    document.getElementById('admin-login').style.display='flex';
    document.getElementById('admin-data').style.display='none';
    document.getElementById('adm-pw').value='';document.getElementById('adm-err').textContent='';
    setTimeout(()=>document.getElementById('adm-pw').focus(),80);
  }else{showAdminData();}
}
function closeAdmin(){
  document.getElementById('admin-ov').classList.remove('show');
  const a=document.querySelector('.page.active');
  if(a){const m={dashboard:0,log:1,quests:2,profile:3},idx=m[a.id.replace('page-','')];if(idx!=null)document.querySelectorAll('.nav-tab')[idx].classList.add('active');}
}
function adminBg(e){if(e.target===document.getElementById('admin-ov'))closeAdmin();}
function checkPw(){
  if(document.getElementById('adm-pw').value==='12345'){adminUnlocked=true;document.getElementById('adm-err').textContent='';showAdminData();}
  else{const inp=document.getElementById('adm-pw');inp.classList.remove('shake');void inp.offsetWidth;inp.classList.add('shake');document.getElementById('adm-err').textContent='INCORRECT PASSWORD';inp.value='';setTimeout(()=>inp.classList.remove('shake'),320);}
}
function showAdminData(){document.getElementById('admin-login').style.display='none';document.getElementById('admin-data').style.display='flex';renderAdmin();}

function renderAdmin(){
  const p=S.profile,logs=S.log;


  const grid=document.getElementById('adm-prof-grid');
  if(p){
    const fields=[
      ['NAME',p.name],['AGE',p.age+' yrs'],['DATE OF BIRTH',p.dob],
      ['GENDER',p.gender||'—'],['HEIGHT',p.height+' cm'],['WEIGHT',p.weight+' kg'],
      ['FITNESS',p.fitness],['LIFESTYLE',p.lifestyle],
      ['DAYS/WEEK',p.daysTarget],['REGISTERED',new Date(p.registeredAt).toLocaleDateString('en-GB')],
      ['GOALS',(p.goals||[]).join(', ')||'—'],
      ['PREF TYPES',(p.prefs||[]).join(', ')||'—'],
      p.notes?['NOTES',p.notes]:null,
    ].filter(Boolean);
    grid.innerHTML=fields.map(([k,v])=>`<div class="adm-pf"><div class="adm-pk">${k}</div><div class="adm-pv">${v}</div></div>`).join('');
  }else{grid.innerHTML='<div style="font-family:var(--mn);font-size:8px;color:var(--tx3);padding:8px">NO PROFILE DATA</div>';}


  const totalXP=logs.reduce((a,s)=>a+s.xp,0);
  const totalMin=logs.reduce((a,s)=>a+s.dur,0);
  const avgXP=logs.length?Math.round(totalXP/logs.length):0;
  const tc={};logs.forEach(s=>tc[s.type]=(tc[s.type]||0)+1);
  const top=Object.entries(tc).sort((a,b)=>b[1]-a[1])[0];
  document.getElementById('adm-stats').innerHTML=`
    <div class="adm-s"><span class="adm-sn">${logs.length}</span><span class="adm-sl">SESSIONS</span></div>
    <div class="adm-s"><span class="adm-sn">${totalXP}</span><span class="adm-sl">TOTAL XP</span></div>
    <div class="adm-s"><span class="adm-sn">${totalMin}</span><span class="adm-sl">TOTAL MIN</span></div>
    <div class="adm-s"><span class="adm-sn">${avgXP}</span><span class="adm-sl">AVG XP</span></div>
    <div class="adm-s"><span class="adm-sn">${top?top[0].toUpperCase():'—'}</span><span class="adm-sl">TOP TYPE</span></div>`;


  setTimeout(()=>drawCharts(logs),30);


  const feel={great:' Great',good:' Good',hard:' Hard',forced:' Pushed'};
  const tbody=document.getElementById('adm-tbody');
  if(!logs.length){tbody.innerHTML='<tr><td colspan="9" style="text-align:center;padding:40px;font-family:var(--mn);font-size:9px;color:var(--tx3);letter-spacing:.1em">NO SESSIONS YET</td></tr>';return;}
  tbody.innerHTML=[...logs].reverse().map((s,i)=>{
    const dt=new Date(s.date);
    return`<tr>
      <td style="color:var(--tx3);font-family:var(--mn);font-size:10px">${logs.length-i}</td>
      <td style="font-family:var(--mn);font-size:10px;color:var(--tx)">${dt.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})} ${dt.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</td>
      <td><span class="tag ${s.type}">${s.type.toUpperCase()}</span></td>
      <td style="color:var(--white);font-weight:600">${s.name||'—'}</td>
      <td style="font-family:var(--mn);color:var(--tx)">${s.dur} min</td>
      <td style="font-family:var(--mn);color:var(--tx);text-transform:uppercase;font-size:10px">${s.intensity}</td>
      <td style="color:var(--tx)">${feel[s.feel]||s.feel}</td>
      <td><span class="adm-xp">+${s.xp}</span></td>
      <td style="color:var(--tx3);max-width:160px;overflow:hidden;text-overflow:ellipsis">${s.notes||'—'}</td>
    </tr>`;
  }).join('');
}



const C = {
  bg:'#0b0e18', panel:'#0d1220', bd:'#1a2438',
  blue:'#3b82f6',blueDim:'rgba(59,130,246,.15)',
  gold:'#f59e0b',goldDim:'rgba(245,158,11,.15)',
  green:'#22c55e',red:'#ef4444',purple:'#a78bfa',
  tx:'#94a3b8',tx2:'#64748b',tx3:'#3d5070',white:'#f1f5f9',
  cardio:'#f87171',strength:'#fb923c',flex:'#a78bfa',outdoor:'#4ade80',
  low:'#22c55e',medium:'#f59e0b',high:'#ef4444',
};

function getCanvas(id){
  const el=document.getElementById(id);
  if(!el)return null;
  const rect=el.parentElement.getBoundingClientRect();
  const dpr=window.devicePixelRatio||1;
  const w=rect.width-28; 
  const h=130;
  el.width=w*dpr; el.height=h*dpr;
  el.style.width=w+'px'; el.style.height=h+'px';
  const ctx=el.getContext('2d');
  ctx.scale(dpr,dpr);
  ctx.fillStyle=C.bg; ctx.fillRect(0,0,w,h);
  return{ctx,w,h};
}

function drawGrid(ctx,w,h,pad,steps,maxY){
  ctx.strokeStyle=C.bd; ctx.lineWidth=1;
  for(let i=0;i<=steps;i++){
    const y=pad.t+(h-pad.t-pad.b)*i/steps;
    ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(w-pad.r,y); ctx.stroke();
    if(i<steps){
      const val=Math.round(maxY*(steps-i)/steps);
      ctx.fillStyle=C.tx3;
      ctx.font='9px Share Tech Mono,monospace';
      ctx.textAlign='right';
      ctx.fillText(val,pad.l-4,y+3);
    }
  }
}

function drawAxisLabel(ctx,w,h,pad,label,x){
  ctx.fillStyle=C.tx3;
  ctx.font='8px Share Tech Mono,monospace';
  ctx.textAlign='center';
  ctx.fillText(label,x,h-pad.b+12);
}


function drawXPLine(logs){
  const r=getCanvas('chart-xp'); if(!r||!logs.length)return;
  const{ctx,w,h}=r;
  const pad={l:36,r:12,t:10,b:22};
  const sorted=[...logs].sort((a,b)=>new Date(a.date)-new Date(b.date));
  let cumXP=0;
  const pts=sorted.map(s=>{cumXP+=s.xp;return cumXP;});
  const maxY=Math.max(...pts,100);
  const chartW=w-pad.l-pad.r, chartH=h-pad.t-pad.b;

  drawGrid(ctx,w,h,pad,4,maxY);


  const step=Math.max(1,Math.floor(sorted.length/4));
  sorted.forEach((s,i)=>{
    if(i===0||i===sorted.length-1||(i%step===0)){
      const x=pad.l+chartW*(i/(Math.max(sorted.length-1,1)));
      drawAxisLabel(ctx,w,h,pad,new Date(s.date).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}),x);
    }
  });


  const grd=ctx.createLinearGradient(0,pad.t,0,h-pad.b);
  grd.addColorStop(0,'rgba(59,130,246,.25)');
  grd.addColorStop(1,'rgba(59,130,246,.02)');
  ctx.beginPath();
  pts.forEach((v,i)=>{
    const x=pad.l+chartW*(i/(Math.max(pts.length-1,1)));
    const y=pad.t+chartH*(1-v/maxY);
    i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
  });
  ctx.lineTo(pad.l+chartW,h-pad.b);
  ctx.lineTo(pad.l,h-pad.b);
  ctx.closePath(); ctx.fillStyle=grd; ctx.fill();


  ctx.beginPath(); ctx.strokeStyle=C.blue; ctx.lineWidth=2; ctx.lineJoin='round';
  pts.forEach((v,i)=>{
    const x=pad.l+chartW*(i/(Math.max(pts.length-1,1)));
    const y=pad.t+chartH*(1-v/maxY);
    i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
  });
  ctx.stroke();


  pts.forEach((v,i)=>{
    const x=pad.l+chartW*(i/(Math.max(pts.length-1,1)));
    const y=pad.t+chartH*(1-v/maxY);
    ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2);
    ctx.fillStyle=C.blue; ctx.fill();
  });
}


function drawSessionsPerWeek(logs){
  const r=getCanvas('chart-sessions'); if(!r)return;
  const{ctx,w,h}=r;
  if(!logs.length){ctx.fillStyle=C.tx3;ctx.font='10px Share Tech Mono,monospace';ctx.textAlign='center';ctx.fillText('NO DATA',w/2,h/2);return;}
  const pad={l:28,r:8,t:10,b:22};


  const weeks={};
  logs.forEach(s=>{
    const d=new Date(s.date);
    const jan4=new Date(d.getFullYear(),0,4);
    const wk=Math.ceil(((d-jan4)/86400000+jan4.getDay()+1)/7);
    const key=d.getFullYear()+'-W'+String(wk).padStart(2,'0');
    weeks[key]=(weeks[key]||0)+1;
  });
  const keys=Object.keys(weeks).sort().slice(-8);
  const vals=keys.map(k=>weeks[k]);
  const maxY=Math.max(...vals,1);
  const chartW=w-pad.l-pad.r, chartH=h-pad.t-pad.b;

  drawGrid(ctx,w,h,pad,Math.min(maxY,4),maxY);

  const bw=Math.max(8,(chartW/keys.length)-6);
  keys.forEach((k,i)=>{
    const x=pad.l+chartW*(i+0.5)/keys.length;
    const bh=chartH*(vals[i]/maxY);
    const y=pad.t+chartH-bh;
 
    const grd=ctx.createLinearGradient(0,y,0,y+bh);
    grd.addColorStop(0,C.blue); grd.addColorStop(1,'rgba(59,130,246,.4)');
    ctx.fillStyle=grd;
    ctx.fillRect(x-bw/2,y,bw,bh);  
    if(bh>16){ctx.fillStyle=C.white;ctx.font='9px Share Tech Mono,monospace';ctx.textAlign='center';ctx.fillText(vals[i],x,y+bh-4);}
    ctx.fillStyle=C.tx3; ctx.font='7px Share Tech Mono,monospace';ctx.textAlign='center';
    ctx.fillText('W'+k.split('-W')[1],x,h-pad.b+11);
  });
}


function drawTypeDonut(logs){
  const r=getCanvas('chart-types'); if(!r)return;
  const{ctx,w,h}=r;
  const typeColors={cardio:C.cardio,strength:C.strength,flex:C.flex,outdoor:C.outdoor};
  const tc={};
  logs.forEach(s=>tc[s.type]=(tc[s.type]||0)+1);
  const entries=Object.entries(tc);

  if(!entries.length){ctx.fillStyle=C.tx3;ctx.font='10px Share Tech Mono,monospace';ctx.textAlign='center';ctx.fillText('NO DATA',w/2,h/2);return;}

  const total=entries.reduce((a,[,v])=>a+v,0);
  const cx=w/2, cy=h/2, outer=Math.min(cx,cy)-8, inner=outer*0.55;

  let angle=-Math.PI/2;
  entries.forEach(([type,count])=>{
    const sweep=(count/total)*Math.PI*2;
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,outer,angle,angle+sweep);
    ctx.closePath();
    ctx.fillStyle=typeColors[type]||C.tx;
    ctx.fill();
   
    if(sweep>0.4){
      const mid=angle+sweep/2;
      const lx=cx+Math.cos(mid)*(outer+inner)/2*0.85;
      const ly=cy+Math.sin(mid)*(outer+inner)/2*0.85;
      ctx.fillStyle='#000'; ctx.font='bold 9px Share Tech Mono,monospace'; ctx.textAlign='center';
      ctx.fillText(Math.round(count/total*100)+'%',lx,ly+3);
    }
    angle+=sweep;
  });


  ctx.beginPath(); ctx.arc(cx,cy,inner,0,Math.PI*2);
  ctx.fillStyle=C.bg; ctx.fill();


  ctx.fillStyle=C.white; ctx.font='bold 14px Barlow Condensed,sans-serif'; ctx.textAlign='center';
  ctx.fillText(total,cx,cy+2);
  ctx.fillStyle=C.tx3; ctx.font='7px Share Tech Mono,monospace';
  ctx.fillText('SESSIONS',cx,cy+13);


  const legend=document.getElementById('chart-types-legend');
  if(legend){legend.innerHTML=entries.map(([t,v])=>`<div class="chart-legend-item"><div class="chart-legend-dot" style="background:${typeColors[t]||C.tx}"></div>${t.toUpperCase()} (${v})</div>`).join('');}
}


function drawXPPerSession(logs){
  const r=getCanvas('chart-xp-per'); if(!r||!logs.length)return;
  const{ctx,w,h}=r;
  const pad={l:36,r:8,t:10,b:22};
  const sorted=[...logs].sort((a,b)=>new Date(a.date)-new Date(b.date));
  const maxY=Math.max(...sorted.map(s=>s.xp),50);
  const chartW=w-pad.l-pad.r, chartH=h-pad.t-pad.b;
  const typeColors={cardio:C.cardio,strength:C.strength,flex:C.flex,outdoor:C.outdoor};

  drawGrid(ctx,w,h,pad,4,maxY);


  const avg=sorted.reduce((a,s)=>a+s.xp,0)/sorted.length;
  const avgY=pad.t+chartH*(1-avg/maxY);
  ctx.beginPath(); ctx.strokeStyle='rgba(245,158,11,.5)'; ctx.lineWidth=1; ctx.setLineDash([4,3]);
  ctx.moveTo(pad.l,avgY); ctx.lineTo(w-pad.r,avgY); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='rgba(245,158,11,.7)'; ctx.font='7px Share Tech Mono,monospace'; ctx.textAlign='left';
  ctx.fillText('AVG '+Math.round(avg),pad.l+2,avgY-3);

  const bw=Math.max(4,(chartW/sorted.length)-3);
  sorted.forEach((s,i)=>{
    const x=pad.l+chartW*(i+0.5)/sorted.length;
    const bh=chartH*(s.xp/maxY);
    const y=pad.t+chartH-bh;
    ctx.fillStyle=typeColors[s.type]||C.blue;
    ctx.globalAlpha=0.85;
    ctx.fillRect(x-bw/2,y,bw,bh);
    ctx.globalAlpha=1;
  });

  if(sorted.length){
    const s0=sorted[0],sl=sorted[sorted.length-1];
    ctx.fillStyle=C.tx3;ctx.font='7px Share Tech Mono,monospace';ctx.textAlign='center';
    ctx.fillText(new Date(s0.date).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}),pad.l,h-pad.b+11);
    if(sorted.length>1)ctx.fillText(new Date(sl.date).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}),w-pad.r,h-pad.b+11);
  }
}

function drawDurationDonut(logs){
  const r=getCanvas('chart-duration'); if(!r)return;
  const{ctx,w,h}=r;
  const buckets={'15 min':0,'30 min':0,'45 min':0,'60 min':0,'90 min':0};
  const colors=['#3b82f6','#a78bfa','#22c55e','#f59e0b','#f87171'];
  logs.forEach(s=>{
    const k=s.dur+' min';
    if(buckets[k]!==undefined)buckets[k]++;else buckets['60 min']++;
  });
  const entries=Object.entries(buckets).filter(([,v])=>v>0);
  if(!entries.length){ctx.fillStyle=C.tx3;ctx.font='10px Share Tech Mono,monospace';ctx.textAlign='center';ctx.fillText('NO DATA',w/2,h/2);return;}
  const total=entries.reduce((a,[,v])=>a+v,0);
  const cx=w/2,cy=h/2,outer=Math.min(cx,cy)-8,inner=outer*0.55;
  let angle=-Math.PI/2;
  const bkeys=Object.keys(buckets);
  entries.forEach(([dur,count])=>{
    const sweep=(count/total)*Math.PI*2;
    const col=colors[bkeys.indexOf(dur)%colors.length];
    ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,outer,angle,angle+sweep);ctx.closePath();
    ctx.fillStyle=col;ctx.fill();
    if(sweep>0.4){const mid=angle+sweep/2;const lx=cx+Math.cos(mid)*(outer+inner)/2*.85;const ly=cy+Math.sin(mid)*(outer+inner)/2*.85;ctx.fillStyle='#000';ctx.font='bold 9px Share Tech Mono,monospace';ctx.textAlign='center';ctx.fillText(Math.round(count/total*100)+'%',lx,ly+3);}
    angle+=sweep;
  });
  ctx.beginPath();ctx.arc(cx,cy,inner,0,Math.PI*2);ctx.fillStyle=C.bg;ctx.fill();
  ctx.fillStyle=C.white;ctx.font='bold 14px Barlow Condensed,sans-serif';ctx.textAlign='center';
  ctx.fillText(total,cx,cy+2);ctx.fillStyle=C.tx3;ctx.font='7px Share Tech Mono,monospace';ctx.fillText('SESSIONS',cx,cy+13);
  const legend=document.getElementById('chart-dur-legend');
  if(legend){legend.innerHTML=entries.map(([d,v],i)=>`<div class="chart-legend-item"><div class="chart-legend-dot" style="background:${colors[bkeys.indexOf(d)%colors.length]}"></div>${d} (${v})</div>`).join('');}
}

function drawIntensityDonut(logs){
  const r=getCanvas('chart-intensity'); if(!r)return;
  const{ctx,w,h}=r;
  const ic={low:0,medium:0,high:0};
  logs.forEach(s=>{if(ic[s.intensity]!==undefined)ic[s.intensity]++;});
  const colMap={low:C.low,medium:C.gold,high:C.red};
  const entries=Object.entries(ic).filter(([,v])=>v>0);
  if(!entries.length){ctx.fillStyle=C.tx3;ctx.font='10px Share Tech Mono,monospace';ctx.textAlign='center';ctx.fillText('NO DATA',w/2,h/2);return;}
  const total=entries.reduce((a,[,v])=>a+v,0);
  const cx=w/2,cy=h/2,outer=Math.min(cx,cy)-8,inner=outer*0.55;
  let angle=-Math.PI/2;
  entries.forEach(([intens,count])=>{
    const sweep=(count/total)*Math.PI*2;
    ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,outer,angle,angle+sweep);ctx.closePath();
    ctx.fillStyle=colMap[intens]||C.blue;ctx.fill();
    if(sweep>0.4){const mid=angle+sweep/2;const lx=cx+Math.cos(mid)*(outer+inner)/2*.85;const ly=cy+Math.sin(mid)*(outer+inner)/2*.85;ctx.fillStyle='#000';ctx.font='bold 9px Share Tech Mono,monospace';ctx.textAlign='center';ctx.fillText(Math.round(count/total*100)+'%',lx,ly+3);}
    angle+=sweep;
  });
  ctx.beginPath();ctx.arc(cx,cy,inner,0,Math.PI*2);ctx.fillStyle=C.bg;ctx.fill();
  ctx.fillStyle=C.white;ctx.font='bold 14px Barlow Condensed,sans-serif';ctx.textAlign='center';ctx.fillText(total,cx,cy+2);ctx.fillStyle=C.tx3;ctx.font='7px Share Tech Mono,monospace';ctx.fillText('SESSIONS',cx,cy+13);
  const legend=document.getElementById('chart-int-legend');
  if(legend){legend.innerHTML=entries.map(([i,v])=>`<div class="chart-legend-item"><div class="chart-legend-dot" style="background:${colMap[i]}"></div>${i.toUpperCase()} (${v})</div>`).join('');}
}

function drawCharts(logs){
  drawXPLine(logs);
  drawSessionsPerWeek(logs);
  drawTypeDonut(logs);
  drawXPPerSession(logs);
  drawDurationDonut(logs);
  drawIntensityDonut(logs);
}

function exportCSV(){
  const p=S.profile;
  let csv='# ARISE WORKOUT TRACKER\n';
  if(p){csv+=`# Hunter: ${p.name}, Age ${p.age}, DOB ${p.dob}, ${p.gender}, ${p.height}cm, ${p.weight}kg, ${p.fitness}, ${p.lifestyle}\n# Goals: ${(p.goals||[]).join('; ')||'—'} | Pref: ${(p.prefs||[]).join('; ')||'—'} | Days/wk: ${p.daysTarget}\n`;}
  csv+='\n#,Date,Time,Type,Activity,Duration(min),Intensity,Feel,XP,Notes\n';
  csv+=[...S.log].reverse().map((s,i)=>{const dt=new Date(s.date);return[S.log.length-i,dt.toLocaleDateString('en-GB'),dt.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),s.type,s.name||'',s.dur,s.intensity,s.feel,s.xp,(s.notes||'').replace(/,/g,' ')].join(',');}).join('\n');
  const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);a.download='arise_'+new Date().toISOString().slice(0,10)+'.csv';a.click();toast('CSV exported');
}

function clearAll(){if(!confirm('Delete ALL data?'))return;localStorage.removeItem('arise_v4');location.reload();}
function resetAll(){if(!confirm('Reset profile?'))return;localStorage.removeItem('arise_v4');location.reload();}

if(S.profile)show('app-screen');