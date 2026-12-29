/* ask-muse:start — 초대받은 사람만 반도체 뉴스용 Muse와 대화 (semi-ask) */
(function(){
"use strict";
var API="https://semi-ask.wonjaehyeon158.workers.dev";
var LS_INV="semiAskInvite", LS_CONVS="semiAskConvs", LS_MINE="semiAskMine", LS_ACTIVE="semiAskActiveConv";
function lsGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function uid(){return crypto.randomUUID?crypto.randomUUID():"c"+Date.now()+"-"+Math.random().toString(16).slice(2);}
// 초대 링크(#invite=... 또는 ?invite=...)로 들어오면 기기에 오래 저장 = 링크 자체가 인증
(function captureInvite(){
  var m=(location.hash||"").match(/invite=([A-Za-z0-9\-_]+)/)||(location.search||"").match(/[?&]invite=([A-Za-z0-9\-_]+)/);
  if(m){ lsSet(LS_INV,m[1]); try{history.replaceState(null,"",location.pathname);}catch(e){} }
})();
function invite(){return lsGet(LS_INV,"");}
/* 대화 저장: [{id,title,articleKey,ts,turns:[{id,token,q,answer,status,ts}]}] */
function convs(){return lsGet(LS_CONVS,[]);}
function saveConvs(list){lsSet(LS_CONVS,list.slice(-30));}
(function migrateMine(){
  if(lsGet(LS_CONVS,null))return;
  var old=lsGet(LS_MINE,[]);
  if(old&&old.length)saveConvs([{id:uid(),title:"이전 질문",articleKey:"",ts:old[0].ts||Date.now(),turns:old}]);
  else saveConvs([]);
})();
var activeId=lsGet(LS_ACTIVE,"");
function activeConv(){
  var list=convs(),c=null;
  for(var i=0;i<list.length;i++)if(list[i].id===activeId)c=list[i];
  if(!c){c={id:uid(),title:"새 대화",articleKey:"",ts:Date.now(),turns:[]};list.push(c);saveConvs(list);activeId=c.id;lsSet(LS_ACTIVE,activeId);}
  return c;
}
function setActive(id){activeId=id;lsSet(LS_ACTIVE,id);renderAll(true);}
function newConv(articleKey,title){
  var list=convs();
  var c={id:uid(),title:title||"새 대화",articleKey:articleKey||"",ts:Date.now(),turns:[]};
  list.push(c);saveConvs(list);activeId=c.id;lsSet(LS_ACTIVE,activeId);
  return c;
}
var css=document.createElement("style");
css.textContent=
"#askFab{position:fixed;right:16px;bottom:92px;z-index:9000;background:#0E4F4A;color:#fff;border:0;border-radius:999px;padding:12px 18px;font-size:15px;font-weight:700;box-shadow:0 6px 20px rgba(14,79,74,.35);cursor:pointer;font-family:inherit}"+
"#askFab:active{transform:scale(.97)}"+
"#askWrap{position:fixed;inset:0;z-index:9001;background:rgba(20,20,20,.45);display:none}"+
"#askWrap.open{display:block}"+
"#askSheet{position:absolute;left:0;right:0;bottom:0;height:88dvh;display:flex;flex-direction:column;background:#FAF7F0;border-radius:20px 20px 0 0;padding:20px 16px 16px;max-width:520px;margin:0 auto;box-sizing:border-box;font-family:inherit;color:#1A1A1A}"+
"#askSheet h2{margin:0 0 2px;font-size:20px;color:#0E4F4A}"+
"#askSheet .sub{margin:0 0 10px;color:#6B7280;font-size:13px}"+
"#askCtx{background:#fff;border:1px solid #E8E2D6;border-radius:16px;padding:10px 12px;font-size:13px;margin-bottom:10px}"+
"#askCtx b{color:#0E4F4A}"+
"#askConvBar{display:flex;gap:8px;margin-bottom:10px}"+
"#askConvSel{flex:1;min-width:0;border:1px solid #E8E2D6;border-radius:999px;padding:8px 12px;font-size:13px;font-family:inherit;background:#fff;color:#1A1A1A}"+
"#askNew{border:1px solid #0E4F4A;background:#fff;color:#0E4F4A;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap}"+
"#askChat{flex:1;overflow-y:auto;padding:4px 2px 10px;display:flex;flex-direction:column;gap:8px}"+
".askBubble{max-width:88%;padding:10px 12px;border-radius:16px;font-size:14px;line-height:1.55;white-space:pre-wrap;word-break:break-word}"+
".askBubble.me{align-self:flex-end;background:#0E4F4A;color:#fff;border-bottom-right-radius:4px}"+
".askBubble.muse{align-self:flex-start;background:#fff;border:1px solid #E8E2D6;border-bottom-left-radius:4px}"+
".askBubble.wait{color:#6B7280;font-size:13px}"+
".askProg{align-self:flex-start;display:flex;align-items:center;gap:6px;font-size:12px;color:#6B7280;padding:2px 4px;flex-wrap:wrap}"+
".askProg .step{display:inline-flex;align-items:center;gap:4px}"+
".askProg .dot{width:8px;height:8px;border-radius:50%;background:#E8E2D6;display:inline-block}"+
".askProg .step.on{color:#0E4F4A;font-weight:700}"+
".askProg .step.on .dot{background:#0E4F4A}"+
".askProg .step.now .dot{animation:askPulse 1s infinite}"+
"@keyframes askPulse{0%,100%{opacity:1}50%{opacity:.35}}"+
".askProg .bar{width:18px;height:2px;background:#E8E2D6;border-radius:2px}"+
".askProg .bar.on{background:#0E4F4A}"+
".askProg .elapsed{color:#9CA3AF}"+
"#askEmpty{color:#6B7280;font-size:14px;text-align:center;margin:auto 0;line-height:1.6}"+
"#askQ{width:100%;box-sizing:border-box;border:1px solid #E8E2D6;border-radius:16px;padding:12px;font-size:16px;font-family:inherit;min-height:64px;max-height:140px;resize:vertical;background:#fff}"+
"#askSend{width:100%;margin-top:8px;background:#111;color:#fff;border:0;border-radius:999px;padding:14px;font-size:16px;font-weight:700;cursor:pointer;font-family:inherit}"+
"#askSend:disabled{opacity:.45}"+
"#askMsg{margin-top:8px;font-size:14px;color:#0E4F4A;min-height:20px}"+
"#askClose{position:absolute;top:14px;right:16px;background:none;border:0;font-size:22px;cursor:pointer;color:#6B7280}"+
"#askInviteWarn{display:none;background:#FFF7D6;border:1px solid #E8C96A;border-radius:16px;padding:12px;font-size:14px;margin-bottom:10px;line-height:1.5}"+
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
"#askSheet{left:auto;right:0;top:0;bottom:0;width:var(--askW,400px);max-width:var(--askW,400px);height:100dvh;margin:0;border-radius:0;border-left:1px solid #E8E2D6;padding:24px 20px 20px;box-shadow:-8px 0 24px rgba(26,26,26,.06)}"+
"#askClose{display:none}"+
"#askDrag{display:block;position:fixed;top:0;bottom:0;right:calc(var(--askW,400px) - 4px);width:9px;cursor:col-resize;z-index:9002;touch-action:none}"+
"#askDrag:hover,#askDrag.dragging{background:rgba(14,79,74,.25)}"+
"}";
document.head.appendChild(css);
var fab=document.createElement("button");fab.id="askFab";fab.type="button";fab.textContent="반도체 뉴스용 Muse에게 질문";
var wrap=document.createElement("div");wrap.id="askWrap";
wrap.innerHTML='<div id="askSheet" role="dialog" aria-label="반도체 뉴스용 Muse와 대화"><button id="askClose" type="button" aria-label="닫기">×</button>'+
'<h2>반도체 뉴스용 Muse와 대화</h2><p class="sub">초대받은 분만 대화할 수 있어요. 이어서 후속 질문도 돼요. 답은 반도체 뉴스용 Muse가 직접 써서 올려요. 조금 걸릴 수 있어요.</p>'+
'<div id="askInviteWarn"></div><div id="askCtx"></div>'+
'<div id="askConvBar"><select id="askConvSel" aria-label="이전 대화"></select><button id="askNew" type="button">새 대화</button></div>'+
'<div id="askChat"></div>'+
'<textarea id="askQ" maxlength="1000" placeholder="궁금한 점을 적어주세요 (최대 1000자, Enter 전송·Shift+Enter 줄바꿈)"></textarea>'+
'<button id="askSend" type="button">보내기</button><div id="askMsg"></div></div>';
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
  document.getElementById("askCtx").innerHTML=c.context?("<b>지금 읽는 기사</b><br>"+esc(c.title)):"<b>반도체 뉴스</b><br>기사를 열고 질문하면 그 기사 맥락이 함께 전달돼요.";
}
function renderInviteWarn(){
  var el=document.getElementById("askInviteWarn");
  if(invite()){el.style.display="none";el.innerHTML="";return;}
  el.style.display="block";
  el.innerHTML="<b>이 기기에는 초대가 없어서 질문이 안 보내져요.</b><br>초대 링크를 <b>이 브라우저</b>에서 한 번 열어주세요. 폰에서 열었어도 PC 브라우저에서는 따로 열어야 해요. 한 번 열면 이후에는 그냥 쓸 수 있어요.";
}
function renderConvSel(){
  var sel=document.getElementById("askConvSel"),list=convs().slice().reverse();
  sel.innerHTML=list.map(function(c){
    var label=(c.title||"새 대화")+(c.turns.length?" ("+c.turns.length+"턴)":"");
    return '<option value="'+c.id+'"'+(c.id===activeId?" selected":"")+">"+esc(label.slice(0,60))+"</option>";
  }).join("");
}
function elapsedText(it){
  if(!it.ts)return "";
  var end=it.answeredTs||Date.now(),s=Math.max(0,Math.round((end-it.ts)/1000));
  if(s<60)return s+"초";
  return Math.floor(s/60)+"분 "+(s%60)+"초";
}
/* 실제 큐 상태만 표시: 1=접수됨(pending) 2=답 준비 중(claimed) 3=답변 완료(answered) */
function progHtml(it,stage){
  var labels=["접수됨","답 준비 중","답변 완료"],h='<div class="askProg">';
  for(var i=1;i<=3;i++){
    if(i>1)h+='<span class="bar'+(stage>=i?" on":"")+'"></span>';
    h+='<span class="step'+(stage>=i?" on":"")+(stage===i&&stage<3?" now":"")+'"><span class="dot"></span>'+labels[i-1]+"</span>";
  }
  if(it.ts)h+='<span class="elapsed" data-elapsed="'+it.ts+'" data-answered="'+(it.answeredTs||"")+'">'+elapsedText(it)+(stage<3?" 경과":" 걸림")+"</span>";
  return h+"</div>";
}
function renderChat(scrollBottom){
  var el=document.getElementById("askChat"),c=activeConv();
  if(!c.turns.length){
    el.innerHTML='<div id="askEmpty">아직 대화가 없어요.<br>지금 읽는 기사에서 궁금한 점을 물어보세요.<br>답을 보고 이어서 후속 질문도 할 수 있어요.</div>';
    return;
  }
  var nearBottom=el.scrollHeight-el.scrollTop-el.clientHeight<120;
  el.innerHTML=c.turns.map(function(it){
    var h='<div class="askBubble me">'+esc(it.q)+"</div>";
    if(it.answer){
      h+='<div class="askBubble muse">'+esc(it.answer)+"</div>";
      h+=progHtml(it,3);
    }
    else if(it.status==="expired")h+='<div class="askBubble muse wait">답변 기한이 지났어요. 다시 물어봐주세요.</div>';
    else if(it.status==="failed")h+='<div class="askBubble muse wait">답변에 실패했어요. 다시 물어봐주세요.</div>';
    else h+=progHtml(it,it.status==="claimed"?2:1);
    return h;
  }).join("");
  if(scrollBottom||nearBottom)el.scrollTop=el.scrollHeight;
}
function renderAll(scrollBottom){renderConvSel();renderChat(scrollBottom);renderInviteWarn();}
var polling=null;
function poll(){
  var list=convs(),pend=[];
  list.forEach(function(c){c.turns.forEach(function(it){if(it.status==="pending"||it.status==="claimed")pend.push(it);});});
  if(!pend.length){if(polling){clearInterval(polling);polling=null;}return;}
  pend.forEach(function(it){
    fetch(API+"/api/ask/"+it.id+"?token="+encodeURIComponent(it.token)).then(function(r){return r.json();}).then(function(d){
      if(d.status&&(d.status!==it.status||d.answer!==it.answer)){
        it.status=d.status;it.answer=d.answer||null;
        if(d.status==="answered"&&!it.answeredTs)it.answeredTs=Date.now();
        saveConvs(list);renderChat(false);
      }
    }).catch(function(){});
  });
}
function startPoll(){poll();if(!polling)polling=setInterval(poll,5000);}
/* 경과 시간만 1초마다 갱신 (상태 자체는 폴링 결과로만 바뀐다) */
setInterval(function(){
  document.querySelectorAll("[data-elapsed]").forEach(function(el){
    if(el.getAttribute("data-answered"))return;
    var ts=+el.getAttribute("data-elapsed");if(!ts)return;
    el.textContent=elapsedText({ts:ts})+" 경과";
  });
},1000);
fab.addEventListener("click",function(){
  renderCtx();renderAll(true);wrap.classList.add("open");startPoll();
});
document.getElementById("askClose").addEventListener("click",function(){wrap.classList.remove("open");});
wrap.addEventListener("click",function(e){if(e.target===wrap)wrap.classList.remove("open");});
document.getElementById("askNew").addEventListener("click",function(){
  var c=articleCtx();
  newConv(c.context?c.title:"",c.context?c.title:"새 대화");
  renderAll(true);document.getElementById("askQ").focus();
});
document.getElementById("askConvSel").addEventListener("change",function(){setActive(this.value);});
document.getElementById("askSend").addEventListener("click",function(){
  var btn=this,msg=document.getElementById("askMsg"),q=document.getElementById("askQ").value.trim();
  if(!invite()){renderInviteWarn();msg.textContent="초대가 없어서 안 보내졌어요. 위 안내대로 초대 링크를 이 브라우저에서 한 번 열어주세요.";document.getElementById("askInviteWarn").scrollIntoView({behavior:"smooth",block:"center"});return;}
  if(!q){msg.textContent="질문을 적어주세요.";return;}
  btn.disabled=true;msg.textContent="보내는 중…";
  var conv=activeConv(),art=articleCtx();
  fetch(API+"/api/ask",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({invite:invite(),question:q,client_key:uid(),conversation_id:conv.id,article:art})})
  .then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d};});})
  .then(function(res){
    btn.disabled=false;
    if(!res.ok){
      msg.textContent=res.d.error==="invite_invalid"?"초대가 만료됐거나 취소됐어요. 초대해준 분께 다시 받아주세요.":
        res.d.error==="rate_limited"?"질문이 너무 잦아요. 잠시 뒤에 다시 해주세요.":"전송에 실패했어요. 다시 시도해주세요.";
      return;
    }
    var list=convs(),c=null;
    for(var i=0;i<list.length;i++)if(list[i].id===conv.id)c=list[i];
    if(!c){c=conv;list.push(c);}
    if(!c.turns.length&&art.context){c.title=art.title;c.articleKey=art.title;}
    c.turns.push({id:res.d.id,token:res.d.view_token,q:q,status:"pending",answer:null,ts:Date.now()});
    saveConvs(list);
    document.getElementById("askQ").value="";
    msg.textContent="";
    renderAll(true);startPoll();
  }).catch(function(){btn.disabled=false;msg.textContent="전송에 실패했어요. 연결을 확인해주세요.";});
});
document.getElementById("askQ").addEventListener("keydown",function(e){
  if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){
    e.preventDefault();document.getElementById("askSend").click();
  }
});
/* PC 오른쪽 고정 패널은 클릭 없이 바로 보인다. 왼쪽에서 다른 기사를 열면 맥락 표시를 따라 바꾸고,
   진행 중인 대화가 다른 기사 것이면 새 대화를 기본으로 시작한다(이전 대화는 목록에서 다시 볼 수 있다).
   빈 대화면 기사 제목만 따라 바꾼다. */
var lastCtxKey=null;
function refreshCtx(){
  var c=articleCtx(),key=c.title+"|"+(c.context?"1":"0");
  if(key===lastCtxKey)return;
  var first=lastCtxKey===null;
  lastCtxKey=key;renderCtx();
  if(!c.context)return;
  var conv=activeConv();
  if(!conv.turns.length){
    if(conv.articleKey!==c.title){
      var list=convs();
      for(var i=0;i<list.length;i++)if(list[i].id===conv.id){list[i].articleKey=c.title;list[i].title=c.title;}
      saveConvs(list);renderConvSel();
    }
  }else if(conv.articleKey&&conv.articleKey!==c.title&&!first){
    newConv(c.title,c.title);renderAll(true);
  }
}
renderAll(true);refreshCtx();startPoll();
setInterval(refreshCtx,1000);
})();
/* ask-muse:end */
