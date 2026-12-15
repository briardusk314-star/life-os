const KEY = "life-os-data-v1";
const $ = (id) => document.getElementById(id);
const today = () => new Date().toLocaleDateString("en-CA");
const dateText = (d=today()) => new Date(d+"T12:00:00").toLocaleDateString("zh-CN",{year:"numeric",month:"long",day:"numeric",weekday:"long"});
const defaultData = () => ({tasks:[],goals:[],notes:[],journals:{},habits:{},settings:{habitNames:["专业学习","英语学习","阅读输入","运动或散步"]}});
let data;
try { data = {...defaultData(), ...JSON.parse(localStorage.getItem(KEY) || "{}")}; } catch { data = defaultData(); }
let taskFilter = "all";
function save(){ localStorage.setItem(KEY, JSON.stringify(data)); render(); }
function id(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1900);}
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));window.scrollTo({top:0,behavior:"smooth"});}
function priorityLabel(p){return p==="high"?"重要":p==="low"?"较低":"普通";}
function taskHTML(t){return `<div class="task-item ${t.done?"done":""}"><input type="checkbox" data-task-check="${t.id}" ${t.done?"checked":""} aria-label="完成任务"><div class="task-main"><div class="task-title">${esc(t.title)}</div><div class="task-meta">${esc(t.area)} · ${t.date?esc(t.date):"未设置日期"}</div></div><span class="priority ${t.priority}">${priorityLabel(t.priority)}</span><button class="delete-btn" data-task-delete="${t.id}" aria-label="删除任务">×</button></div>`;}
function renderTasks(){
 const list=$("allTasks"); if(!list)return;
 let arr=[...data.tasks].sort((a,b)=>(a.done-b.done)||({high:0,medium:1,low:2}[a.priority]-{high:0,medium:1,low:2}[b.priority])||(a.date||"9999").localeCompare(b.date||"9999"));
 if(taskFilter==="open")arr=arr.filter(t=>!t.done);if(taskFilter==="done")arr=arr.filter(t=>t.done);
 list.innerHTML=arr.length?arr.map(taskHTML).join(""):'<div class="empty-state">这里还没有任务。添加一个清晰、可执行的下一步吧。</div>';
}
function renderHome(){
 $("todayLabel").textContent=dateText().toUpperCase();
 const todays=data.tasks.filter(t=>!t.date||t.date===today());
 const completed=todays.filter(t=>t.done).length;
 $("todayDone").textContent=`${completed}/${todays.length}`;
 $("goalCount").textContent=data.goals.filter(g=>!g.done).length;
 const days=Object.keys(data.journals).sort().reverse();let streak=0, cursor=new Date();cursor.setHours(12,0,0,0);
 for(const d of days){const ds=cursor.toLocaleDateString("en-CA");if(d===ds){streak++;cursor.setDate(cursor.getDate()-1);}else if(d<ds)break;}
 $("streak").textContent=streak;
 const focus=data.tasks.filter(t=>!t.done).sort((a,b)=>({high:0,medium:1,low:2}[a.priority]-{high:0,medium:1,low:2}[b.priority])).slice(0,3);
 $("focusTasks").className=focus.length?"task-list":"task-list empty-state";
 $("focusTasks").innerHTML=focus.length?focus.map(taskHTML).join(""):"还没有未完成任务。给今天设定一个明确的重点。";
 const names=data.settings.habitNames, checks=data.habits[today()]||[];
 $("habitProgress").textContent=`${checks.length}/${names.length}`;
 $("habitList").innerHTML=names.map((n,i)=>`<label class="habit-row ${checks.includes(i)?"done":""}"><input type="checkbox" data-habit="${i}" ${checks.includes(i)?"checked":""}><span>${esc(n)}</span></label>`).join("");
}
function renderGoals(){
 const el=$("goalList");if(!el)return;
 el.innerHTML=data.goals.length?[...data.goals].reverse().map(g=>`<article class="goal-card"><div class="goal-top"><div><h3>${esc(g.title)}</h3><span class="muted">${g.date?"计划日期："+esc(g.date):"长期目标"}</span></div><span class="note-tag">${g.done?"已完成":"进行中"}</span></div>${g.why?`<p>${esc(g.why)}</p>`:""}<div class="progress-track"><div class="progress-fill" style="width:${g.done?100:0}%"></div></div><div class="goal-actions"><span class="muted">${g.done?"100%":"持续推进中"}</span><div><button class="small-btn" data-goal-done="${g.id}">${g.done?"恢复":"标记完成"}</button> <button class="small-btn" data-goal-delete="${g.id}">删除</button></div></div></article>`).join(""):'<div class="empty-state">还没有目标。建议先建立一个未来30天内可以推进的目标。</div>';
}
function renderNotes(){
 const el=$("noteList");if(!el)return;
 el.innerHTML=data.notes.length?[...data.notes].reverse().map(n=>`<article class="note-card"><span class="note-tag">${esc(n.category)}</span><h3 style="margin-top:9px">${esc(n.title)}</h3><p>${esc(n.body)}</p><div class="goal-actions"><span class="muted">${dateText(n.date)}</span><button class="small-btn" data-note-delete="${n.id}">删除</button></div></article>`).join(""):'<div class="empty-state">还没有笔记。把今天学到的重要知识记录下来。</div>';
}
function loadJournal(){
 const j=data.journals[today()]||{};$("journalDate").textContent=dateText();
 $("jDone").value=j.done||"";$("jHard").value=j.hard||"";$("jLearn").value=j.learn||"";$("jNext").value=j.next||"";
 $("journalSaved").textContent=j.updated?"上次保存："+new Date(j.updated).toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"}):"尚未保存";
}
function render(){renderHome();renderTasks();renderGoals();renderNotes();}
function addTask(title,priority="medium",area="学习",date=today()){data.tasks.push({id:id(),title,priority,area,date,done:false,created:Date.now()});save();}
$("taskForm").addEventListener("submit",e=>{e.preventDefault();addTask($("taskTitle").value.trim(),$("taskPriority").value,$("taskArea").value,$("taskDate").value);e.target.reset();$("taskDate").value=today();toast("任务已添加");});
$("goalForm").addEventListener("submit",e=>{e.preventDefault();data.goals.push({id:id(),title:$("goalTitle").value.trim(),why:$("goalWhy").value.trim(),date:$("goalDate").value,done:false});e.target.reset();save();toast("目标已创建");});
$("journalForm").addEventListener("submit",e=>{e.preventDefault();data.journals[today()]={done:$("jDone").value,hard:$("jHard").value,learn:$("jLearn").value,next:$("jNext").value,updated:Date.now()};save();$("journalSaved").textContent="已保存："+new Date().toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"});toast("今日复盘已保存");});
$("noteForm").addEventListener("submit",e=>{e.preventDefault();data.notes.push({id:id(),title:$("noteTitle").value.trim(),body:$("noteBody").value.trim(),category:$("noteCategory").value,date:today()});e.target.reset();save();toast("笔记已保存");});
document.addEventListener("change",e=>{
 const t=e.target;
 if(t.matches("[data-task-check]")){const x=data.tasks.find(v=>v.id===t.dataset.taskCheck);if(x)x.done=t.checked;save();}
 if(t.matches("[data-habit]")){const i=Number(t.dataset.habit),a=data.habits[today()]||[];data.habits[today()]=t.checked?[...new Set([...a,i])]:a.filter(v=>v!==i);save();}
});
document.addEventListener("click",e=>{
 const t=e.target.closest("button");if(!t)return;
 if(t.dataset.view){showView(t.dataset.view);if(t.dataset.view==="journal")loadJournal();}
 if(t.dataset.go)showView(t.dataset.go);
 if(t.dataset.taskDelete){data.tasks=data.tasks.filter(x=>x.id!==t.dataset.taskDelete);save();toast("任务已删除");}
 if(t.dataset.goalDone){const g=data.goals.find(x=>x.id===t.dataset.goalDone);if(g)g.done=!g.done;save();}
 if(t.dataset.goalDelete){data.goals=data.goals.filter(x=>x.id!==t.dataset.goalDelete);save();}
 if(t.dataset.noteDelete){data.notes=data.notes.filter(x=>x.id!==t.dataset.noteDelete);save();}
 if(t.dataset.filter){taskFilter=t.dataset.filter;document.querySelectorAll(".chip").forEach(b=>b.classList.toggle("selected",b===t));renderTasks();}
 if(t.dataset.action==="quick-task"){showView("tasks");$("taskTitle").focus();}
});
function exportData(){const blob=new Blob([JSON.stringify({...data,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`life-os-backup-${today()}.json`;a.click();URL.revokeObjectURL(a.href);toast("备份文件已导出");}
$("exportBtn").onclick=exportData;$("exportBtn2").onclick=exportData;
$("importFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const imported=JSON.parse(await f.text());if(!imported||!Array.isArray(imported.tasks)||!Array.isArray(imported.goals))throw Error();if(!confirm("导入将覆盖当前 LIFE OS 数据，确定继续吗？"))return;data={...defaultData(),...imported};save();loadJournal();toast("数据恢复成功");}catch{alert("文件格式不正确，无法导入。");}e.target.value="";});
$("clearBtn").onclick=()=>{if(confirm("确定清空当前设备上的全部 LIFE OS 数据吗？建议先导出备份。")){localStorage.removeItem(KEY);data=defaultData();save();loadJournal();toast("本机数据已清空");}};
$("installHelp").onclick=()=>alert("iPhone 安装方法：使用 Safari 打开部署后的网站 → 点击分享按钮 → 选择“添加到主屏幕” → 添加。");
$("taskDate").value=today();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();loadJournal();
