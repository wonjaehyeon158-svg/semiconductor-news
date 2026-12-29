/* ask-muse:start — 초대받은 사람만 반도체 뉴스용 Muse에게 질문 (semi-ask) */
(function(){
"use strict";
var API="https://semi-ask.wonjaehyeon158.workers.dev";
var LS_INV="semiAskInvite", LS_MINE="semiAskMine";
function lsGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
// 초대 링크(#invite=... 또는 ?invite=...)로 들어오면 기기에 오래 저장 = 링크 자체가 인증
(function captureInvite(){
  var m=(location.hash||"").match(/invite=([A-Za-z0-9\-_]+)/)||(location.search||"").match(/[?&]invite=([A-Za-z0-9\-_]+)/);
  if(m){ lsSet(LS_INV,m[1]); try{history.replaceState(null,"",location.pathname);}catch(e){} }
})();
function invite(){return lsGet(LS_INV,"");}
var css=document.createElement("style");
css.textContent=
"#askFab{position:fixed;right:16px;bottom:92px;z-index:9000;background:#0E4F4A;color:#fff;border:0;border-radius:999px;padding:12px 18px;font-size:15px;font-weight:700;box-shadow:0 6px 20px rgba(14,79,74,.35);cursor:pointer;font-family:inherit}"+
"#askFab:active{transform:scale(.97)}"+
"#askWrap{position:fixed;inset:0;z-index:9001;background:rgba(20,20,20,.45);display:none}"+
"#askWrap.open{display:block}"+
"#askSheet{position:absolute;left:0;right:0;bottom:0;max-height:88vh;overflow:auto;background:#FAF7F0;border-radius:20px 20px 0 0;padding:20px 16px 28px;max-width:520px;margin:0 auto;box-sizing:border-box;font-family:inherit;color:#1A1A1A}"+
"#askSheet h2{margin:0 0 2px;font-size:20px;color:#0E4F4A}"+
"#askSheet .sub{margin:0 0 12px;color:#6B7280;font-size:13px}"+
"#askCtx{background:#fff;border:1px solid #E8E2D6;border-radius:16px;padding:10px 12px;font-size:13px;margin-bottom:12px}"+
"#askCtx b{color:#0E4F4A}"+
"#askQ{width:100%;box-sizing:border-box;border:1px solid #E8E2D6;border-radius:16px;padding:12px;font-size:16px;font-family:inherit;min-height:84px;resize:vertical;background:#fff}"+
"#askSend{width:100%;margin-top:10px;background:#111;color:#fff;border:0;border-radius:999px;padding:14px;font-size:16px;font-weight:700;cursor:pointer;font-family:inherit}"+
"#askSend:disabled{opacity:.45}"+
"#askMsg{margin-top:10px;font-size:14px;color:#0E4F4A;min-height:20px}"+
".askItem{background:#fff;border:1px solid #E8E2D6;border-radius:16px;padding:12px;margin-top:10px;font-size:14px;white-space:pre-wrap;word-break:break-word}"+
".askItem .q{font-weight:700;color:#0E4F4A}"+
".askItem .st{color:#6B7280;font-size:12px;margin-top:6px}"+
"#askClose{position:absolute;top:14px;right:16px;background:none;border:0;font-size:22px;cursor:pointer;color:#6B7280}"+
"#askInviteWarn{display:none;background:#FFF7D6;border:1px solid #E8C96A;border-radius:16px;padding:12px;font-size:14px;margin-bottom:12px;line-height:1.5}"+
"#askInviteWarn b{color:#7A5A00}"+
"#askDrag{display:none}"+
/* PC 2단 구조(2026-12-29 사용자 지시): 1024px 이상에서는 왼쪽 뉴스, 오른쪽 고정 Muse 패널. 모바일은 우하단 버튼+바텀시트 유지 */
"@media(min-width:1024px){"+
"body{padding-right:var(--askW,400px)}"+
"main{max-width:760px}"+
".topbar-in,.tabbar-in{max-width:760px}"+
".tabbar{right:var(--askW,400px)}"+
"#askFab{display:none!important}"+
"#askWrap{display:block;left:auto;width:var(--askW,400px);background:transparent}"+
"#askSheet{left:auto;right:0;top:0;bottom:0;width:var(--askW,400px);max-width:var(--askW,400px);max-height:none;height:100dvh;margin:0;border-radius:0;border-left:1px solid #E8E2D6;padding:24px 20px 40px;box-shadow:-8px 0 24px rgba(26,26,26,.06)}"+
"#askClose{display:none}"+
"#askQ{min-height:120px}"+
"#askDrag{display:block;position:fixed;top:0;bottom:0;right:calc(var(--askW,400px) - 4px);width:9px;cursor:col-resize;z-index:9002;touch-action:none}"+
"#askDrag:hover,#askDrag.dragging{background:rgba(14,79,74,.25)}"+
"}";
document.head.appendChild(css);
var fab=document.createElement("button");fab.id="askFab";fab.type="button";fab.textContent="반도체 뉴스용 Muse에게 질문";
var wrap=document.createElement("div");wrap.id="askWrap";
wrap.innerHTML='<div id="askSheet" role="dialog" aria-label="반도체 뉴스용 Muse에게 질문"><button id="askClose" type="button" aria-label="닫기">×</button>'+
'<h2>반도체 뉴스용 Muse에게 질문</h2><p class="sub">초대받은 분만 질문할 수 있어요. 답은 반도체 뉴스용 Muse가 직접 써서 이 화면에 올려요. 조금 걸릴 수 있어요.</p>'+
'<div id="askInviteWarn"></div><div id="askCtx"></div>'+
'<textarea id="askQ" maxlength="1000" placeholder="이 기사에서 궁금한 점을 적어주세요 (최대 1000자, Enter 전송·Shift+Enter 줄바꿈)"></textarea>'+
'<button id="askSend" type="button">질문 보내기</button><div id="askMsg"></div><div id="askMine"></div></div>';
document.body.appendChild(fab);document.body.appendChild(wrap);
var drag=document.createElement("div");drag.id="askDrag";drag.title="드래그해서 패널 너비 조절";document.body.appendChild(drag);
function clampW(w){return Math.max(300,Math.min(720,Math.min(w,Math.floor(window.innerWidth*0.6))));}
function applyW(w){document.documentElement.style.setProperty("--askW",clampW(w)+"px");}
applyW(lsGet("semiAskWidth",400)||400);
drag.addEventListener("pointerdown",function(e){
  if(window.innerWidth<1024)return;
  e.preventDefault();drag.classList.add("dragging");drag.setPointerCapture(e.pointerId);
  function mv(ev){applyW(window.innerWidth-ev.clientX);}
  function up(ev){drag.classList.remove("dragging");lsSet("semiAskWidth",clampW(window.innerWidth-ev.clientX));
    drag.removeEventListener("pointermove",mv);drag.removeEventListener("pointerup",up);}
  drag.addEventListener("pointermove",mv);drag.addEventListener("pointerup",up);
});
function articleCtx(){
  var a=document.querySelector(".article");
  if(!a) return {title:document.title,date:"",source:"",url:location.href.split("#")[0],context:""};
  var h=a.querySelector("h1"), meta=a.querySelector(".meta");
  var parts=[];
  a.querySelectorAll(".intro,.points li,.meaning p,.comment p").forEach(function(el){parts.push(el.textContent.trim());});
  var src=a.querySelector(".source-link");
  return {title:h?h.textContent.trim():"",date:meta?meta.textContent.trim():"",source:"",url:src?src.href:location.href.split("#")[0],context:parts.join("\n").slice(0,8000)};
}
function renderCtx(){
  var c=articleCtx();
  document.getElementById("askCtx").innerHTML=c.context?("<b>지금 읽는 기사</b><br>"+c.title.replace(/</g,"&lt;")):"<b>반도체 뉴스</b><br>기사를 열고 질문하면 그 기사 맥락이 함께 전달돼요.";
}
function renderInviteWarn(){
  var el=document.getElementById("askInviteWarn");
  if(invite()){el.style.display="none";el.innerHTML="";return;}
  el.style.display="block";
  el.innerHTML="<b>이 기기에는 초대가 없어서 질문이 안 보내져요.</b><br>초대 링크를 <b>이 브라우저</b>에서 한 번 열어주세요. 폰에서 열었어도 PC 브라우저에서는 따로 열어야 해요. 한 번 열면 이후에는 그냥 쓸 수 있어요.";
}
function mine(){return lsGet(LS_MINE,[]);}
function renderMine(){
  var el=document.getElementById("askMine"),list=mine();
  if(!list.length){el.innerHTML="";return;}
  el.innerHTML="<h3 style='margin:18px 0 0;color:#0E4F4A;font-size:16px'>내 질문</h3>"+list.slice().reverse().map(function(it){
    var st=it.status==="answered"?"답변 완료":it.status==="expired"?"답변 기한이 지났어요":it.status==="failed"?"답변에 실패했어요. 다시 질문해주세요":"반도체 뉴스용 Muse가 답을 준비 중이에요…";
    return '<div class="askItem"><div class="q">'+it.q.replace(/</g,"&lt;")+'</div>'+
      (it.answer?'<div style="margin-top:8px">'+it.answer.replace(/</g,"&lt;")+'</div>':"")+
      '<div class="st">'+st+"</div></div>";
  }).join("");
}
var polling=null;
function poll(){
  var list=mine(),pend=list.filter(function(i){return i.status==="pending"||i.status==="claimed";});
  if(!pend.length){if(polling){clearInterval(polling);polling=null;}return;}
  pend.forEach(function(it){
    fetch(API+"/api/ask/"+it.id+"?token="+encodeURIComponent(it.token)).then(function(r){return r.json();}).then(function(d){
      if(d.status){it.status=d.status;it.answer=d.answer||null;lsSet(LS_MINE,list);renderMine();}
    }).catch(function(){});
  });
}
function startPoll(){poll();if(!polling)polling=setInterval(poll,15000);}
fab.addEventListener("click",function(){
  renderCtx();renderMine();wrap.classList.add("open");startPoll();
  renderInviteWarn();
});
document.getElementById("askClose").addEventListener("click",function(){wrap.classList.remove("open");});
wrap.addEventListener("click",function(e){if(e.target===wrap)wrap.classList.remove("open");});
document.getElementById("askSend").addEventListener("click",function(){
  var btn=this,msg=document.getElementById("askMsg"),q=document.getElementById("askQ").value.trim();
  if(!invite()){renderInviteWarn();msg.textContent="초대가 없어서 안 보내졌어요. 위 안내대로 초대 링크를 이 브라우저에서 한 번 열어주세요.";document.getElementById("askInviteWarn").scrollIntoView({behavior:"smooth",block:"center"});return;}
  if(!q){msg.textContent="질문을 적어주세요.";return;}
  btn.disabled=true;msg.textContent="보내는 중…";
  var clientKey=(crypto.randomUUID?crypto.randomUUID():"c"+Date.now()+Math.random());
  fetch(API+"/api/ask",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({invite:invite(),question:q,client_key:clientKey,article:articleCtx()})})
  .then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d};});})
  .then(function(res){
    btn.disabled=false;
    if(!res.ok){
      msg.textContent=res.d.error==="invite_invalid"?"초대가 만료됐거나 취소됐어요. 초대해준 분께 다시 받아주세요.":
        res.d.error==="rate_limited"?"질문이 너무 잦아요. 잠시 뒤에 다시 해주세요.":"전송에 실패했어요. 다시 시도해주세요.";
      return;
    }
    var list=mine();list.push({id:res.d.id,token:res.d.view_token,q:q,status:"pending",answer:null,ts:Date.now()});
    lsSet(LS_MINE,list.slice(-20));
    document.getElementById("askQ").value="";
    msg.textContent="질문이 접수됐어요. 반도체 뉴스용 Muse 답이 오면 여기 표시돼요.";
    renderMine();startPoll();
  }).catch(function(){btn.disabled=false;msg.textContent="전송에 실패했어요. 연결을 확인해주세요.";});
});
document.getElementById("askQ").addEventListener("keydown",function(e){
  if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){
    e.preventDefault();document.getElementById("askSend").click();
  }
});
/* PC 오른쪽 고정 패널은 클릭 없이 바로 보이므로 처음부터 기사 맥락·내 질문·초대 안내를 채우고,
   왼쪽에서 다른 기사를 열면 맥락 표시를 따라 바꾼다. 모바일(숨은 시트)에서도 미리 채워둘 뿐 동작은 같다. */
var lastCtxKey=null;
function refreshCtx(){
  var c=articleCtx(),key=c.title+"|"+(c.context?"1":"0");
  if(key!==lastCtxKey){lastCtxKey=key;renderCtx();}
}
renderMine();refreshCtx();startPoll();
renderInviteWarn();
setInterval(refreshCtx,1000);
})();
/* ask-muse:end */
