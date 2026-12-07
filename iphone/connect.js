const status=document.getElementById('bridgeStatus');
let stored;
try{stored=JSON.parse(localStorage.getItem('ppyok.data')||'null');}catch(e){}
const tasks=(stored?.todos||[]).filter(t=>!t.done).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')));
const memos=[...(stored?.memos||[])].sort((a,b)=>(Number(b.pin)-Number(a.pin))||(b.ts-a.ts));
status.textContent=`이 브라우저의 뾱 기록: 남은 할 일 ${tasks.length}개 · 메모 ${memos.length}개`;
document.getElementById('applyWallpaper').onclick=()=>{
 const payload={type:'ppyok-wallpaper',updatedAt:Date.now(),todos:tasks.slice(0,20).map(t=>({text:String(t.text||'').slice(0,90),date:t.date,time:t.time||'',done:false})),memos:memos.slice(0,4).map(m=>({text:String(m.text||'').slice(0,90)}))};
 const value=JSON.stringify(payload);
 if(encodeURIComponent(value).length>24000){status.textContent='기록이 많아 전송할 수 없어요. 메모 길이를 줄여 다시 시도하세요.';return;}
 location.href='shortcuts://run-shortcut?name='+encodeURIComponent('뾱 배경화면')+'&input=text&text='+encodeURIComponent(value);
};
document.getElementById('copyScript').onclick=async()=>{try{const r=await fetch('./ppyok-wallpaper.js');if(!r.ok)throw Error();await navigator.clipboard.writeText(await r.text());document.getElementById('copyScript').textContent='스크립트를 복사했어요';}catch(e){status.textContent='복사가 안 되면 스크립트 파일 링크를 열어 전체 내용을 복사하세요.';}};
