// Scriptable: save this script as PPYOK Wallpaper.
// Shortcut: Run Script (Parameter = Shortcut Input) -> Base64 Decode -> Get Images from Input -> Set Wallpaper Photo.
// No network requests. Calendar access is optional; set false to disable it.
const INCLUDE_IPHONE_CALENDAR = true;
const fm = FileManager.local();
const cache = fm.joinPath(fm.documentsDirectory(), 'ppyok-wallpaper-data.json');
let state = {todos:[],memos:[],updatedAt:0};
if(fm.fileExists(cache)){try{state=JSON.parse(fm.readString(cache));}catch(e){}}
let input=args.shortcutParameter;if(Array.isArray(input))input=input[0];if(input&&typeof input==='object'&&!Array.isArray(input))input=JSON.stringify(input);
if(input&&typeof input==='string'&&input.trim().startsWith('{')){
  const payload=JSON.parse(input);
  if(payload.type!=='ppyok-wallpaper'||!Array.isArray(payload.todos)||!Array.isArray(payload.memos))throw Error('뾱 배경화면 입력 형식이 맞지 않습니다.');
  state={todos:payload.todos.slice(0,20),memos:payload.memos.slice(0,8),updatedAt:Number(payload.updatedAt)||Date.now()};
  fm.writeString(cache,JSON.stringify(state));
}
const now=new Date();
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=dateKey(now);
let events=[],calendarNote='';
if(INCLUDE_IPHONE_CALENDAR){try{events=await CalendarEvent.between(new Date(now.getFullYear(),now.getMonth(),1),new Date(now.getFullYear(),now.getMonth()+1,1));}catch(e){calendarNote='캘린더 권한을 허용하면 일정도 표시돼요';}}
// 이 아이폰의 화면 크기에 맞춰 그린다(기준 1170x2532). 크기를 못 읽으면 기준값을 쓴다.
let W=1170,H=2532;try{const r=Device.screenResolution();if(r&&r.width>300&&r.height>500){W=Math.round(Math.min(r.width,r.height));H=Math.round(Math.max(r.width,r.height));}}catch(e){}
const kx=W/1170,ky=H/2532,kf=Math.min(kx,ky);
const R=(x,y,w,h)=>new Rect(x*kx,y*ky,w*kx,h*ky);
const c=new DrawContext();c.size=new Size(W,H);c.opaque=true;c.respectScreenScale=false;
c.setFillColor(new Color('#FBF8EE'));c.fillRect(new Rect(0,0,W,H));
function text(value,x,y,w,h,size=38,color='#332b27',bold=false){c.setTextColor(new Color(color));c.setFont(bold?Font.boldSystemFont(size*kf):Font.systemFont(size*kf));c.drawTextInRect(String(value),R(x,y,w,h));}
text('뾱 · 오늘을 가볍게',90,690,1000,84,64,'#332b27',true);
text(now.toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'long'}),90,785,1000,60,34,'#796547');
const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),first=new Date(now.getFullYear(),now.getMonth(),1).getDay();
const busy=new Set(events.map(e=>dateKey(new Date(e.startDate))));
for(let i=0;i<7;i++)text(['일','월','화','수','목','금','토'][i],100+i*140,890,100,45,30,i===0?'#D93A40':'#796547');
for(let day=1;day<=days;day++){
 const index=first+day-1,x=100+(index%7)*140,y=950+Math.floor(index/7)*66,key=dateKey(new Date(now.getFullYear(),now.getMonth(),day));
 if(day===now.getDate()){c.setFillColor(new Color('#FFD84D'));c.fillEllipse(R(x-12,y-6,66,58));}
 text(day,x,y,100,52,34,index%7===0?'#D93A40':'#332b27',day===now.getDate());
 if(busy.has(key)){c.setFillColor(new Color('#796547'));c.fillEllipse(R(x+13,y+46,8,8));}
}
let y=1400;
const line=(value,label=false)=>{if(y>2240)return false;text(String(value).slice(0,76),90,y,990,label?54:96,label?32:37,label?'#796547':'#332b27',label);y+=label?64:100;return true;};
const todaysEvents=events.filter(e=>new Date(e.startDate)<=new Date(now.getFullYear(),now.getMonth(),now.getDate(),23,59,59)&&new Date(e.endDate)>=new Date(now.getFullYear(),now.getMonth(),now.getDate()));
if(todaysEvents.length){line('아이폰 캘린더 · 오늘',true);for(const e of todaysEvents.slice(0,2))line((e.isAllDay?'종일':new Date(e.startDate).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}))+' · '+e.title);}
line('뾱 할 일',true);
const tasks=(state.todos||[]).filter(t=>!t.done&&String(t.date||today)<=today).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')));
if(!tasks.length)line('오늘 남은 할 일이 없어요');
for(const task of tasks.slice(0,5)){if(!line('□ '+(task.time?task.time+' · ':'')+task.text))break;}
if(y<2100&&(state.memos||[]).length){line('기억할 메모',true);for(const memo of state.memos.slice(0,2)){if(!line('• '+memo.text))break;}}
text(calendarNote||'뾱 기록 전달: '+(state.updatedAt?new Date(state.updatedAt).toLocaleString('ko-KR'):'웹앱에서 배경화면 반영을 눌러 주세요'),90,2380,990,72,25,'#796547');
text('이미지 갱신: '+now.toLocaleString('ko-KR'),90,2460,990,42,24,'#796547');
const image=c.getImage();
Script.setShortcutOutput(Data.fromPNG(image).toBase64String());
if(config.runsInApp&&!args.shortcutParameter)await QuickLook.present(image);
Script.complete();
