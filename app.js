(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var TZ='Asia/Baghdad',LOC='ar-IQ-u-nu-latn';
var COLORS=['#9a7410','#7a1f2b','#1f4e79','#2e6b4f','#5b3a8c','#9a4a1a','#256d7b','#5f6b1f'];
var SKINS=[['noir','أسود ملكي','#0b0b0d','#d4af37'],['emerald','زمرد','#06100c','#3ddc97'],['royal','أزرق ملكي','#070b17','#5b8cff'],['crimson','عنابي','#0f0709','#e5485e'],['pearl','لؤلؤي','#f6f3ec','#8a6a14']];
var FEATS=[['draw','القرعة (العجلة والأسماء)'],['elManage','اعتماد جوائز الموسم'],['pvVote','التصويت على الكرة الذهبية'],['cupManage','إدارة الكأس'],['cupReport','تسجيل نتائج الكأس'],['matchReport','تسجيل نتائج مباريات القرعة'],['season','إدارة الموسم (بدء وإنهاء)'],['post','النشر والرد بالأخبار'],['moderate','حذف منشورات الآخرين'],['file','تقديم شكاوي'],['caseVote','التصويت على أحكام القاضي'],['rule','إصدار أحكام القاضي'],['sanction','عقوبات ومكافآت القاضي (خصم، تجميد، سحب أهداف، إسقاط الرئيس)']];
var DEF={
  player:{draw:0,elManage:0,pvVote:1,cupManage:0,cupReport:1,matchReport:1,season:0,post:1,moderate:0,file:1,caseVote:1,rule:0,sanction:0},
  assistant:{draw:1,elManage:1,pvVote:1,cupManage:1,cupReport:1,matchReport:1,season:0,post:1,moderate:1,file:1,caseVote:1,rule:0,sanction:0}
};
function ic(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var ICON={
  news:ic('<path d="M5 4h11a1 1 0 011 1v14a1 1 0 01-1 1H6a2 2 0 01-2-2V5a1 1 0 011-1z"/><path d="M17 8h2a1 1 0 011 1v8a2 2 0 01-2 2"/><path d="M8 8h6M8 12h6M8 16h4"/>'),
  ball:ic('<circle cx="12" cy="12" r="9"/><path d="M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4z"/><path d="M12 3v5M20 9.5l-4.5 1M17.5 19l-3.3-4.5M6.5 19l3.3-4.5M4 9.5l4.5 1"/>'),
  vote:ic('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>'),
  gavel:ic('<path d="M14 4l6 6-3 3-6-6z"/><path d="M11 7l-7 7 3 3 7-7"/><path d="M4 21h10"/>'),
  menu:ic('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'),
  heart:ic('<path d="M12 20s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.4-7 10-7 10z"/>'),
  reply:ic('<path d="M4 6h16v10H9l-5 4z"/>'),
  trash:ic('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>')
};
var CROWN='<svg class="crown" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8l5 4.5L12 4l5 8.5L22 8l-2 11H4z" fill="currentColor"/></svg>';
var CREST='<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M32 3 8 11v22c0 17 10 30 24 36 14-6 24-19 24-36V11z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="34" r="11" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 27l6 4.5-2.3 7h-7.4l-2.3-7z" fill="currentColor"/></svg>';
var GROUPS=[
  {k:'news',t:'الأخبار',i:'news',leaves:['news']},
  {k:'play',t:'المباريات',i:'ball',leaves:['league','cup','supercup','draw']},
  {k:'ballot',t:'الجوائز',i:'vote',leaves:['awards']},
  {k:'court',t:'القاضي',i:'gavel',leaves:['court']},
  {k:'more',t:'المزيد',i:'menu',leaves:['me','cards','stats','hall','admin']}
];
var LEAF_T={news:'أخبار الاتحاد',draw:'القرعة',cup:'دوري أبطال الخميس',awards:'جوائز الموسم',supercup:'كأس السوبر',court:'قاضي الاتحاد',cards:'بطاقات الاتحاد',stats:'إحصائيات ومواجهات',hall:'قاعة المشاهير',league:'دوري الموسم',admin:'الإدارة',me:'ملفي'};
var LEAF_S={league:'الدوري',draw:'القرعة',cup:'دوري أبطال الخميس',awards:'جوائز الموسم',supercup:'كأس السوبر',me:'ملفي',cards:'البطاقات',stats:'الإحصائيات',hall:'القاعة',admin:'الإدارة'};

var S={sanctions:[],ousted:null,members:[],manual:[],players:[],photoBy:{},roles:{},perms:{},draw:null,config:null,president:null,eVotes:[],superCur:null,superRes:[],supers:[],awards:[],bVotes:[],cup:null,cupRes:[],champs:[],terms:[],posts:[],likes:[],replies:[],cases:[],caseVotes:[],season:null,seasons:[],dayRes:[]};
var db=null,auth=null,uid=null,canWrite=true,signing=false,configMissing=false,authMode='login',booted=false,plLoaded=false,rolesLoaded=false,claimed=false;
var meDefault='',regPhoto='',editingName=false,spinning=false,rot=0,tab='news',loaded=false,sticky='',gateState='',skin='noir';
var lastLeaf={},openThreads={},caseFilter='open',showCaseForm=false,cupSel={};
var chain=Promise.resolve();
var RENDER={};

try{document.documentElement.dir='rtl';document.documentElement.lang='ar'}catch(e){}

/* ---------- helpers ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var tt;
function toast(m){var t=$('#toast');t.innerHTML='<span>'+esc(m)+'</span>';t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},3400)}
function banner(m){var b=$('#banner');if(m){b.textContent=m;b.hidden=false}else{b.hidden=true}}
function run(fn){
  if(!db||!uid){toast('سجّل دخولك أول.');return Promise.resolve()}
  chain=chain.then(fn).catch(onErr);return chain;
}
function onErr(e){
  console.warn(e);var c=e&&e.code;
  toast((c==='invalid_argument'||c==='permission-denied')?'ما عندك صلاحية لهالعملية. القائد يحدد الصلاحيات.':(c==='quota_exceeded'||c==='resource-exhausted')?'انتهت الحصة اليومية المجانية للقاعدة، جرب باجر.':'صار خطأ، جرب مرة ثانية.');
}
function armed(btn,label,fn){
  if(btn.dataset.armed){clearTimeout(+btn.dataset.armed);btn.innerHTML=btn.dataset.html;delete btn.dataset.armed;fn();return}
  btn.dataset.html=btn.innerHTML;btn.textContent=label;
  btn.dataset.armed=setTimeout(function(){btn.innerHTML=btn.dataset.html;delete btn.dataset.armed},4000);
}
function capture(el){
  var o={},f=document.activeElement;
  el.querySelectorAll('input,select,textarea').forEach(function(x){if(x.id)o[x.id]=x.value});
  return {vals:o,focus:(f&&el.contains(f))?f.id:null};
}
function restore(c){
  Object.keys(c.vals).forEach(function(id){var x=document.getElementById(id);if(x&&x.value!==c.vals[id])x.value=c.vals[id]});
  if(c.focus){var f=document.getElementById(c.focus);if(f)f.focus()}
}
function uidNew(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

/* dates (Baghdad) */
function todayKey(){return new Date().toLocaleDateString('en-CA',{timeZone:TZ})}
function dKey(k){return new Date(k+'T00:00:00Z')}
function addDays(k,n){var d=dKey(k);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function nextThu(k){return addDays(k,(4-dKey(k).getUTCDay()+7)%7)}
function daysBetween(a,b){return Math.round((dKey(b)-dKey(a))/864e5)}
function fmtDate(k){try{return new Date(k+'T12:00:00Z').toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})}catch(e){return k}}
function relTime(at){
  var m=Math.floor(Math.max(0,Date.now()-(at||0))/6e4);
  if(m<1)return 'الآن';if(m<60)return 'قبل '+m+' د';
  var h=Math.floor(m/60);if(h<24)return 'قبل '+h+' س';
  try{return new Date(at).toLocaleDateString(LOC,{day:'numeric',month:'long',timeZone:TZ})}catch(e){return ''}
}

/* ---------- skin ---------- */
function applySkin(k){
  if(!SKINS.some(function(s){return s[0]===k}))k='noir';
  var r=document.documentElement;
  if(k==='noir')r.removeAttribute('data-skin');else r.setAttribute('data-skin',k);
  skin=k;
}
try{applySkin(localStorage.getItem('fifaSkin')||'noir')}catch(e){applySkin('noir')}

/* ---------- people & roles ---------- */
function colorOf(n){var h=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;return COLORS[h%COLORS.length]}
function avatar(n,cls){
  var p=S.photoBy&&S.photoBy[n],c='av'+(cls?' '+cls:'');
  if(p)return '<img class="'+c+'" src="'+esc(p)+'" alt="">';
  return '<span class="'+c+' ph" style="background:'+colorOf(n)+'" aria-hidden="true">'+esc(Array.from(n)[0]||'?')+'</span>';
}
function derive(){
  try{S.titles=computeTitles()}catch(e){S.titles={}}
  var seen={},out=[];
  S.manual.concat(S.players.map(function(p){return p.name})).forEach(function(n){if(n&&!seen[n]){seen[n]=1;out.push(n)}});
  S.members=out;
  S.photoBy={};S.players.forEach(function(p){if(p.photo)S.photoBy[p.name]=p.photo});
}
function playerById(id){for(var i=0;i<S.players.length;i++)if(S.players[i].id===id)return S.players[i];return null}
function myPlayer(){return uid?playerById(uid):null}
function registered(){return !!myPlayer()}
function roleOfId(id){
  if(!id)return 'player';
  if(S.roles.captain===id)return 'captain';
  if((S.roles.assistants||[]).indexOf(id)>=0)return 'assistant';
  return 'player';
}
function myRole(){return roleOfId(uid)}
function effPerm(r,k){var o=S.perms[r];if(o&&o[k]!==undefined)return !!o[k];return !!DEF[r][k]}
function can(k){
  if(!uid||!registered()||!canWrite)return false;
  var r=myRole();if(r==='captain')return true;
  return effPerm(r,k);
}
function canManage(){return !!uid&&registered()&&myRole()!=='player'}
function whyNot(k){
  if(!uid)return 'سجّل دخول حتى تشارك.';
  if(!registered())return 'سجّل اسمك أول.';
  if(!canWrite)return 'حسابك مشاهدة فقط. اطلب من القائد يخليك مشارك.';
  if(!can(k))return 'هالخيار مو مفتوح لك. القائد والمساعد يحددون الصلاحيات.';
  return '';
}
function roleBadge(id){var r=roleOfId(id);return r==='captain'?'<span class="rb cap">القائد</span>':r==='assistant'?'<span class="rb ast">مساعد</span>':''}
function maybeClaim(){
  if(claimed||!db||!uid||!rolesLoaded||!registered())return;
  if(S.roles&&S.roles.captain){claimed=true;return}
  claimed=true;
  run(function(){return db.doc('settings/roles').set({captain:uid,assistants:[]})}).then(function(){toast('انت القائد الأول للاتحاد')});
}

function nameTag(n){return avatar(n)+esc(n)}
function barRow(label,n,total,top){
  var p=total?Math.round(n*100/total):0;
  return '<div class="bar'+(top?' top':'')+'"><div class="bl"><span>'+label+'</span><span class="num">'+n+'</span></div><div class="track"><div class="fill" style="width:'+p+'%"></div></div></div>';
}

/* ---------- stats & cup model ---------- */
function stats(){
  var m={};
  function g(n){return m[n]||(m[n]={p:0,w:0,l:0,gf:0,ga:0,t:0})}
  function ko(r){
    if(!r.a||!r.b)return;var A=g(r.a),B=g(r.b);
    A.p++;B.p++;A.gf+=r.sa;A.ga+=r.sb;B.gf+=r.sb;B.ga+=r.sa;
    if(r.w===r.a){A.w++;B.l++}else{B.w++;A.l++}
  }
  S.cupRes.forEach(ko);
  S.superRes.forEach(ko);
  S.dayRes.forEach(function(r){
    if(!r.a||!r.b)return;var A=g(r.a),B=g(r.b);
    A.p++;B.p++;A.gf+=r.sa;A.ga+=r.sb;B.gf+=r.sb;B.ga+=r.sa;
    if(r.sa>r.sb){A.w++;B.l++}else if(r.sb>r.sa){B.w++;A.l++}
  });
  return g;
}
function cupModel(){
  var c=S.cup;if(!c||!c.seeds||c.seeds.length<2)return null;
  var N=c.seeds.length,R=Math.round(Math.log(N)/Math.LN2),res={},rounds=[];
  S.cupRes.forEach(function(r){if(r.cup===c.id)res[r.r+'_'+r.i]=r});
  for(var r=0;r<R;r++){
    rounds[r]=[];
    for(var i=0;i<N/Math.pow(2,r+1);i++){
      var a=r===0?c.seeds[2*i]:rounds[r-1][2*i].w,b=r===0?c.seeds[2*i+1]:rounds[r-1][2*i+1].w;
      var rs=res[r+'_'+i],ok=!!(rs&&rs.a===a&&rs.b===b),w=null;
      if(ok)w=rs.w;else if(r===0&&a&&!b)w=a;else if(r===0&&b&&!a)w=b;
      rounds[r].push({r:r,i:i,a:a||null,b:b||null,res:ok?rs:null,w:w,bye:r===0&&(!a||!b)});
    }
  }
  return {id:c.id,n:c.n||1,rounds:rounds,champion:rounds[R-1][0].w};
}
function roundName(r,R){var e=R-1-r;return e===0?'النهائي':e===1?'نصف النهائي':e===2?'ربع النهائي':e===3?'دور الـ16':'الجولة '+(r+1)}

/* ---------- league ---------- */
function activeSeason(){return S.season&&S.season.id&&!S.season.endedAt?S.season:null}
function leagueMatches(from,to,withSuper){
  var out=[];
  S.dayRes.forEach(function(r){if(r.a&&r.b&&r.at>=from&&r.at<=to)out.push({a:r.a,b:r.b,sa:r.sa,sb:r.sb,at:r.at,k:'يومي'})});
  S.cupRes.forEach(function(r){if(r.a&&r.b&&r.at>=from&&r.at<=to)out.push({a:r.a,b:r.b,sa:r.sa,sb:r.sb,at:r.at,w:r.w,k:'أبطال'})});
  if(withSuper)S.superRes.forEach(function(r){if(r.a&&r.b&&r.at>=from&&r.at<=to)out.push({a:r.a,b:r.b,sa:r.sa,sb:r.sb,at:r.at,w:r.w,k:'سوبر'})});
  return out.sort(function(x,y){return y.at-x.at});
}
function leagueTable(from,to){
  var rows={};
  function g(n){return rows[n]||(rows[n]={n:n,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,t:0,fz:0})}
  S.members.forEach(function(n){g(n)});
  leagueMatches(from,to).forEach(function(m){
    var A=g(m.a),B=g(m.b);A.p++;B.p++;A.gf+=m.sa;A.ga+=m.sb;B.gf+=m.sb;B.ga+=m.sa;
    if(m.sa>m.sb){A.w++;A.pts+=3;B.l++}else if(m.sb>m.sa){B.w++;B.pts+=3;A.l++}else{A.d++;B.d++;A.pts++;B.pts++}
  });
  S.champs.forEach(function(c){if(c.at>=from&&c.at<=to)g(c.name).t++});
  S.sanctions.forEach(function(x){
    if(!x.player||x.at<from||x.at>to||x.status==='lifted'||x.status==='returned'||x.kind==='oust')return;
    var r=g(x.player);
    if(x.kind==='deduct')r.pts-=x.pts;
    else if(x.kind==='bonus')r.pts+=x.pts;
    else if(x.kind==='goals')r.gf=Math.max(0,r.gf-x.goals);
    else if(x.kind==='freeze'){r.pts-=x.pts;if(x.status==='active')r.fz+=x.pts}
  });
  return Object.keys(rows).map(function(k){var r=rows[k];r.gd=r.gf-r.ga;return r}).sort(function(a,b){return b.pts-a.pts||b.gd-a.gd||b.gf-a.gf||a.n.localeCompare(b.n,'ar')});
}
function tableHTML(rows){
  var top=0;rows.forEach(function(r){if(r.gf>top)top=r.gf});
  var nr=rows.length,any=rows.some(function(r){return r.p>0}),ne=any?Math.min(4,Math.ceil(nr/2)):0,nj=any?Math.min(4,Math.floor(nr/2)):0;
  return '<div class="tbl-wrap"><table class="lt"><thead><tr><th class="pl">اللاعب</th><th>نقاط</th><th>لعب</th><th>له</th><th>عليه</th><th>فرق</th><th>فاز</th><th>تعادل</th><th>خسر</th><th>كأس</th></tr></thead><tbody>'+
    rows.map(function(r,i){
      var gd=r.gf-r.ga;
      return '<tr'+(i===0&&r.p>0?' class="first"':'')+'><td class="pl"><span class="muted num">'+(i+1)+'</span> '+avatar(r.n)+'<span class="ln">'+esc(r.n)+'</span>'+(top>0&&r.gf===top?'<span class="star" title="الهداف" aria-label="الهداف">★</span>':'')+(function(){var t=(i<ne?'<span class="tier elite">نخبة</span>':'')+(i>=nr-nj?'<span class="tier">ناشئين</span>':'')+(r.fz>0?'<span class="tier fz">مجمّد '+r.fz+'</span>':'');return t?'<div class="tiers">'+t+'</div>':''})()+'</td><td class="num pts">'+r.pts+'</td><td class="num">'+r.p+'</td><td class="num">'+r.gf+'</td><td class="num">'+r.ga+'</td><td class="num">'+(gd>0?'+':'')+gd+'</td><td class="num">'+r.w+'</td><td class="num">'+r.d+'</td><td class="num">'+r.l+'</td><td class="num">'+r.t+'</td></tr>';
    }).join('')+'</tbody></table></div>'+(ne||nj?'<p class="hint" style="margin-top:-4px">نخبة: أول '+ne+' مراكز · ناشئين: آخر '+nj+' مراكز.</p>':'');
}
/* ---------- stats & head-to-head ---------- */
var stSel={p:'',a:'',b:''};
function sgCell(v,l){return '<div><b>'+v+'</b><span>'+l+'</span></div>'}
RENDER.stats=function(){
  var el=$('#statsBody');
  if(!S.members.length){el.innerHTML='<div class="card"><p class="empty" style="margin:0">لما يسجل اللاعبين أسماءهم تطلع الإحصائيات هنا.</p></div>';return}
  var ms=leagueMatches(0,Infinity,true),M=S.members;
  var me=myPlayer();
  if(M.indexOf(stSel.p)<0)stSel.p=(me&&me.name)||M[0];
  if(M.indexOf(stSel.a)<0)stSel.a=stSel.p;
  if(M.indexOf(stSel.b)<0||stSel.b===stSel.a)stSel.b=M.filter(function(n){return n!==stSel.a})[0]||'';
  function opts(sel){return M.map(function(n){return '<option value="'+esc(n)+'"'+(n===sel?' selected':'')+'>'+esc(n)+'</option>'}).join('')}
  var p=stSel.p,w=0,d=0,l=0,gf=0,ga=0,n=0;
  ms.forEach(function(m){
    if(m.a!==p&&m.b!==p)return;
    var f=m.a===p?m.sa:m.sb,x=m.a===p?m.sb:m.sa;n++;gf+=f;ga+=x;
    if(f>x)w++;else if(f<x)l++;else d++;
  });
  var tc=trophyCounts(p),ac=awardCounts(p),rt=ratingOf(p);
  var h='<div class="card"><h3>ملف اللاعب</h3><select id="stP" aria-label="اللاعب">'+opts(p)+'</select>'+(titlesOf(p).length?'<p style="margin:10px 0 0">'+titleTags(p)+'</p>':'')+
    '<p style="margin:12px 0 0">'+trophyBadge(p,true)+'</p>'+cabinetHTML(p)+'<div class="sg">'+sgCell(rt.o,'التقييم ('+rt.tier.n+')')+sgCell(ac.ball,'كرة ذهبية')+sgCell(ac.boot+' / '+ac.def,'مهاجم / دفاع')+'</div>'+
    '<div class="sg">'+sgCell(n,'مباريات')+sgCell(w+' / '+d+' / '+l,'فوز / تعادل / خسارة')+sgCell(gf+' - '+ga,'له - عليه')+'</div>'+
    '</div>';
  var A=stSel.a,B=stSel.b,hh={a:0,d:0,b:0,ga:0,gb:0},last=[];
  if(A&&B)ms.forEach(function(m){
    var sa,sb;
    if(m.a===A&&m.b===B){sa=m.sa;sb=m.sb}else if(m.a===B&&m.b===A){sa=m.sb;sb=m.sa}else return;
    hh.ga+=sa;hh.gb+=sb;if(sa>sb)hh.a++;else if(sb>sa)hh.b++;else hh.d++;
    last.push(m);
  });
  h+='<div class="card"><h3>المواجهات المباشرة</h3><div class="vsrow"><select id="stA" aria-label="اللاعب الأول">'+opts(A)+'</select><span class="vs">ضد</span><select id="stB" aria-label="اللاعب الثاني">'+opts(B)+'</select></div>';
  if(!B)h+='<p class="hint">لازم لاعبين اثنين على الأقل.</p>';
  else if(!last.length)h+='<p class="empty" style="margin:12px 0 0">ما لعبوا ضد بعض بعد (حسب النتائج المسجلة).</p>';
  else h+='<div class="sg">'+sgCell(hh.a,'فوز '+esc(A))+sgCell(hh.d,'تعادل')+sgCell(hh.b,'فوز '+esc(B))+'</div><p class="hint" style="margin:12px 0 0">الأهداف: '+esc(A)+' '+hh.ga+' - '+hh.gb+' '+esc(B)+'. آخر المواجهات:</p><ul class="matches">'+last.slice(0,5).map(resultRow).join('')+'</ul>';
  h+='</div>';
  el.innerHTML=h;
};
/* ---------- auto titles & hall of fame ---------- */
function allMatches(){return leagueMatches(0,Infinity,true).slice().sort(function(x,y){return x.at-y.at})}
function chrono(){return allMatches()}
function playerAgg(ms){
  var st={};
  function g(n){return st[n]||(st[n]={p:0,gf:0,ga:0,w:0,d:0,l:0,cur:0,best:0})}
  ms.forEach(function(m){
    var A=g(m.a),B=g(m.b);A.p++;B.p++;A.gf+=m.sa;A.ga+=m.sb;B.gf+=m.sb;B.ga+=m.sa;
    if(m.sa>m.sb){A.w++;B.l++;A.cur++;if(A.cur>A.best)A.best=A.cur;B.cur=0}
    else if(m.sb>m.sa){B.w++;A.l++;B.cur++;if(B.cur>B.best)B.best=B.cur;A.cur=0}
    else{A.d++;B.d++;A.cur=0;B.cur=0}
  });
  return st;
}
function computeTitles(){
  var st=playerAgg(chrono()),names=Object.keys(st),T={};
  function add(n,t){(T[n]=T[n]||[]).push(t)}
  function pick(val,ok,tag){
    var best=null;
    names.forEach(function(n){
      var s=st[n];if(!ok(s,n))return;var v=val(s,n);
      if(!best||v>best.v)best={n:n,v:v,tie:false};else if(v===best.v)best.tie=true;
    });
    if(best&&!best.tie&&best.v>0)add(best.n,tag);
  }
  pick(function(s){return s.gf},function(s){return s.p>=2},'الهداف');
  pick(function(s){return 1/(1+s.ga/s.p)},function(s){return s.p>=3},'الجدار');
  pick(function(s){return s.p},function(s){return s.p>=3},'المحارب');
  pick(function(s){return s.cur},function(s){return s.cur>=3},'ناري');
  pick(function(s,n){return trophiesOf(n)},function(s,n){return trophiesOf(n)>=1},'الأسطورة');
  pick(function(s){return s.d},function(s){return s.d>=2},'ملك التعادل');
  pick(function(s){return s.l},function(s){return s.l>=3},'الفريسة');
  pick(function(s){return s.ga/s.p},function(s){return s.p>=3&&s.ga/s.p>=2},'مصيبة الدفاع');
  pick(function(s){return s.gf/s.p},function(s){return s.p>=3&&s.gf/s.p>=3},'مجنون الأهداف');
  return T;
}
function titlesOf(n){return (S.titles&&S.titles[n])||[]}
function titleTag(n){var t=titlesOf(n);return t.length?'<span class="ttl">'+esc(t[0])+'</span>':''}
function titleTags(n){return titlesOf(n).map(function(t){return '<span class="ttl">'+esc(t)+'</span>'}).join('')}
var TITLE_D={'الهداف':'أكثر لاعب سجّل أهداف','الجدار':'أقل أهداف تدخل مرماه بالمباراة (3 مباريات فأكثر)','المحارب':'أكثر لاعب لعب مباريات','ناري':'3 انتصارات متتالية أو أكثر حالياً','الأسطورة':'أكثر ألقاب (كأس + دوري)','ملك التعادل':'أكثر لاعب يتعادل','الفريسة':'أكثر لاعب يخسر (3 خسارات فأكثر)','مصيبة الدفاع':'يدخل مرماه أكثر من غيره (معدل 2 فأكثر)','مجنون الأهداف':'معدل أهدافه 3 بالمباراة فأكثر'};
function ordMap(arr){var m={};arr.slice().sort(function(a,b){return (a.at||0)-(b.at||0)}).forEach(function(c,i){m[c.id]=i+1});return m}
function dateAr(at){try{return new Date(at).toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric',timeZone:TZ})}catch(e){return ''}}
RENDER.hall=function(){
  var el=$('#hallBody'),ms=chrono(),h='';
  var st=playerAgg(ms),names=Object.keys(st);
  /* titles now */
  var tl=Object.keys(TITLE_D).map(function(t){
    var who=Object.keys(S.titles||{}).filter(function(n){return S.titles[n].indexOf(t)>=0});
    return who.length?'<li><span><span class="ttl" style="margin:0">'+esc(t)+'</span> <span class="muted">'+esc(TITLE_D[t])+'</span></span><b>'+who.map(esc).join('، ')+'</b></li>':'';
  }).join('');
  h+='<div class="card"><h3>الألقاب الحالية</h3><p class="hint" style="margin:0">تنمنح تلقائياً حسب النتائج وتتغير بتغيرها. التعادل بين لاعبين ما يعطي اللقب لأحد.</p><ul class="hl">'+(tl||'<li class="muted">تظهر بعد تسجيل كم مباراة.</li>')+'</ul></div>';
  /* records */
  var big=null,most=null;
  ms.forEach(function(m){
    var mg=Math.abs(m.sa-m.sb),tot=m.sa+m.sb;
    if(!big||mg>big.mg)big={m:m,mg:mg};
    if(!most||tot>most.tot)most={m:m,tot:tot};
  });
  var streak=null,gp=null,tr=null;
  names.forEach(function(n){
    var s=st[n];
    if(!streak||s.best>streak.v)streak={n:n,v:s.best};
    if(!gp||s.p>gp.v)gp={n:n,v:s.p};
  });
  S.members.forEach(function(n){var t=trophiesOf(n);if(!tr||t>tr.v)tr={n:n,v:t}});
  function mt(x){return esc(x.m.a)+' '+x.m.sa+' - '+x.m.sb+' '+esc(x.m.b)}
  if(ms.length){
    h+='<div class="card"><h3>الأرقام القياسية</h3><ul class="hl">'+
      '<li><span>أكبر فوز</span><b>'+(big&&big.mg>0?mt(big):'-')+'</b></li>'+
      '<li><span>أكثر أهداف بمباراة</span><b>'+(most&&most.tot>0?mt(most):'-')+'</b></li>'+
      '<li><span>أطول سلسلة انتصارات</span><b>'+(streak&&streak.v>0?esc(streak.n)+' ('+streak.v+')':'-')+'</b></li>'+
      '<li><span>أكثر مباريات</span><b>'+(gp&&gp.v>0?esc(gp.n)+' ('+gp.v+')':'-')+'</b></li>'+
      '<li><span>أكثر ألقاب</span><b>'+(tr&&tr.v>0?esc(tr.n)+' ('+tr.v+')':'-')+'</b></li></ul></div>';
  }else h+='<div class="card"><h3>الأرقام القياسية</h3><p class="empty" style="margin:0">تظهر بعد تسجيل نتائج المباريات.</p></div>';
  /* cabinet */
  var cab=S.members.map(function(n){return {n:n,t:trophiesOf(n)}}).filter(function(x){return x.t>0}).sort(function(a,b){return b.t-a.t});
  h+='<div class="card"><h3>خزانة البطولات</h3><p class="hint" style="margin:0 0 6px">كل بطولة نجمة. وإذا صارت أكثر من 5 تتحول إلى كأس الأبطال.</p>'+(cab.length?'<ul class="hl">'+cab.map(function(x){return '<li class="cabrow"><span>'+nameTag(x.n)+'</span>'+trophyBadge(x.n)+'</li>'}).join('')+'</ul>':'<p class="empty" style="margin:0">لسا ما اكو بطولات.</p>')+'</div>';
  /* honours */
  var champs=S.champs.slice().sort(function(a,b){return (b.at||0)-(a.at||0)}),cOrd=ordMap(S.champs),sOrd=ordMap(S.supers);
  h+='<div class="card"><h3>أبطال دوري أبطال الخميس</h3><ul class="hl">'+(champs.length?champs.map(function(c){return '<li><span>كأس رقم '+cOrd[c.id]+' <span class="muted">'+esc(cityOf(c))+'</span></span><b>'+esc(c.name)+'</b></li>'}).join(''):'<li class="muted">ما اكو أبطال بعد.</li>')+'</ul></div>';
  var seas=S.seasons.slice().sort(function(a,b){return (b.n||0)-(a.n||0)}).filter(function(x){return x.table&&x.table[0]&&x.table[0].p>0});
  h+='<div class="card"><h3>أبطال الدوري</h3><ul class="hl">'+(seas.length?seas.map(function(x){return '<li><span>الموسم '+esc(x.n)+'</span><b>'+esc(x.table[0].n)+' ('+x.table[0].pts+' نقطة)</b></li>'}).join(''):'<li class="muted">ما انتهى موسم بعد.</li>')+'</ul></div>';
  var sps=S.supers.slice().sort(function(a,b){return (b.at||0)-(a.at||0)});
  h+='<div class="card"><h3>أبطال كأس السوبر</h3><ul class="hl">'+(sps.length?sps.map(function(c){return '<li><span>سوبر رقم '+sOrd[c.id]+' <span class="muted">'+esc(cityOf({n:c.n,city:c.city,kind:'s'}))+'</span></span><b>'+esc(c.name)+'</b></li>'}).join(''):'<li class="muted">ما اكو أبطال بعد.</li>')+'</ul></div>';
  var aws=S.awards.slice().sort(function(a,b){return (b.n||0)-(a.n||0)});
  h+='<div class="card"><h3>جوائز المواسم</h3><ul class="hl">'+(aws.length?aws.map(function(a){return '<li class="awrow"><span>الموسم '+esc(a.n)+'</span><b>'+(a.ballon?'الكرة الذهبية: '+esc(a.ballon.name):'')+(a.striker?'<br>المهاجم: '+esc(a.striker.name):'')+(a.defender?'<br>الدفاع: '+esc(a.defender.name):'')+'</b></li>'}).join(''):'<li class="muted">تنعلن بنهاية كل موسم.</li>')+'</ul></div>';
  el.innerHTML=h;
};
function seasonSummary(t){
  if(!t||!t.length)return '';
  var sc=t.slice().sort(function(a,b){return b.gf-a.gf})[0],ls=t.slice().sort(function(a,b){return b.l-a.l})[0],ch=t[0];
  return '<div class="sg">'+sgCell(esc(ch.n),'بطل الدوري ('+ch.pts+' نقطة)')+sgCell(esc(sc.n),'الهداف ('+sc.gf+' هدف)')+sgCell(ls.l>0?esc(ls.n):'-','أكثر خسارة'+(ls.l>0?' ('+ls.l+')':''))+'</div>';
}
function resultRow(m){
  return '<li class="match"><span class="p">'+nameTag(m.a)+'</span><span class="num" style="font-weight:700;color:var(--accent2)">'+m.sa+' - '+m.sb+'</span><span class="p">'+nameTag(m.b)+'</span><span class="vs">'+m.k+'</span></li>';
}
RENDER.league=function(){
  var as=activeSeason(),mg=can('season'),h='';
  if(as){
    var now=Date.now()+1,ms=leagueMatches(as.startedAt,now),d='';
    try{d=new Date(as.startedAt).toLocaleDateString(LOC,{day:'numeric',month:'long',timeZone:TZ})}catch(e){}
    h+='<div class="card"><p class="eyebrow">الموسم '+as.n+' جاري</p><p class="hint" style="margin:0">بدأ '+esc(d)+' · '+ms.length+' مباراة. الموسم ما ينتهي إلا لما القائد ينهيه.</p>'+(mg?'<div class="row" style="margin-top:12px"><button type="button" class="btn ghost sm" data-act="seasonend">إنهاء الموسم</button></div>':'')+'</div>';
    h+=tableHTML(leagueTable(as.startedAt,now));
    h+=seasonSanHTML(as.startedAt,now);
    h+='<p class="hint">فوز 3 نقاط وتعادل نقطة. تنحسب مباريات القرعة اليومية ودوري أبطال الخميس، وتعادل الكأس بركلات الترجيح ينحسب تعادل. عمود "كأس" هو عدد ألقاب الكأس بهالموسم.</p>';
    h+='<h2>آخر النتائج</h2>'+(ms.length?'<ul class="matches">'+ms.slice(0,10).map(resultRow).join('')+'</ul>':'<p class="empty">ما اكو نتائج بعد. سجّل نتائج مباريات القرعة أو الكأس.</p>');
  }else{
    h+='<div class="card"><p class="eyebrow">ما اكو موسم شغال</p><p class="hint">النتائج ما تنحسب بالدوري لين القائد يبدأ موسم.</p>'+(mg?'<button type="button" class="btn" data-act="seasonstart">'+(S.season?'ابدأ موسم جديد':'ابدأ الموسم الأول')+'</button>':'')+(lastSeason()?'<div class="row2"><button type="button" class="btn ghost" data-tab="supercup">كأس السوبر</button><button type="button" class="btn ghost" data-tab="awards">جوائز الموسم</button></div>':'')+'</div>';
  }
  var past=S.seasons.slice().sort(function(a,b){return (b.n||0)-(a.n||0)});
  if(past.length){
    h+='<h2>المواسم السابقة</h2>'+past.map(function(s){
      var w=s.table&&s.table[0];
      return '<details class="card"><summary>الموسم '+s.n+(w?' · البطل '+esc(w.n)+' ('+w.pts+' نقطة)':'')+'</summary>'+(s.table&&s.table.length?seasonSummary(s.table)+tableHTML(s.table):'<p class="empty">ما كانت اكو نتائج.</p>')+'</details>';
    }).join('');
  }
  $('#leagueBody').innerHTML=h;
};
function startSeason(){
  if(!can('season')||activeSeason())return;
  var n=((S.season&&S.season.n)||0)+1;
  run(async function(){
    await db.doc('season/current').set({id:Date.now().toString(36),n:n,startedAt:Date.now()});
    await postSys('بدأ الموسم '+n+' من دوري الاتحاد. كل مباراة تنحسب من الحين.');
    toast('بدأ الموسم');
  });
}
function endSeason(){
  var s=activeSeason();if(!s||!can('season'))return;
  var end=Date.now(),rows=leagueTable(s.startedAt,end).filter(function(r){return r.p>0||r.t>0});
  var champ=rows.length&&rows[0].p>0?rows[0]:null;
  run(async function(){
    await db.doc('seasons/'+s.id).set({n:s.n,start:s.startedAt,end:end,table:rows});
    await db.doc('season/current').set({id:s.id,n:s.n,startedAt:s.startedAt,endedAt:end});
    await postSys('انتهى الموسم '+s.n+(champ?'. بطل الدوري: '+champ.n+' بـ '+champ.pts+' نقطة. الهداف: '+rows.slice().sort(function(a,b){return b.gf-a.gf})[0].n+'.':'.')+' تبويب كأس السوبر وجوائز الموسم صار مفتوح.');
    toast('انتهى الموسم');
  });
}
function dayRow(m,i,r,d){
  var ok=!!(r&&r.a===m.a&&r.b===m.b),me=myPlayer(),mine=!!me&&(me.name===m.a||me.name===m.b);
  var mid=ok?'<span class="score num">'+r.sa+' - '+r.sb+'</span>':'<span class="vs">ضد</span>';
  var h='<li class="match dm"><div class="dmrow"><span class="n num">'+(i+1)+'</span><span class="p">'+nameTag(m.a)+'</span>'+mid+'<span class="p">'+nameTag(m.b)+'</span></div>';
  if(ok){
    if(can('cupManage'))h+='<div class="cf" style="flex:1 1 100%"><button type="button" class="btn ghost" data-act="dayclr" data-i="'+i+'">مسح النتيجة</button></div>';
  }else if(d.id&&(can('cupManage')||(can('matchReport')&&mine))){
    h+='<form class="resForm" data-kind="day" data-i="'+i+'" data-a="'+esc(m.a)+'" data-b="'+esc(m.b)+'" data-draw="'+esc(d.id)+'" autocomplete="off"><label>'+esc(m.a)+'<input type="number" inputmode="numeric" min="0" max="99" id="da_'+i+'"></label><label>'+esc(m.b)+'<input type="number" inputmode="numeric" min="0" max="99" id="db_'+i+'"></label><button class="btn full" type="submit">سجّل النتيجة</button></form>';
  }
  return h+'</li>';
}
function saveDay(f){
  var i=+f.dataset.i,a=f.dataset.a,b=f.dataset.b,did=f.dataset.draw;
  var sa=parseInt($('#da_'+i).value,10),sb=parseInt($('#db_'+i).value,10);
  if(!(sa>=0&&sa<=99&&sb>=0&&sb<=99)){toast('اكتب نتيجة صحيحة للاعبين');return}
  run(function(){return db.doc('dayRes/'+did+'_'+i).set({kind:'day',draw:did,i:i,a:a,b:b,sa:sa,sb:sb,by:uid||null,at:Date.now()}).then(function(){return sa>sb?punishPost(b,a,sb,sa):sb>sa?punishPost(a,b,sa,sb):0}).then(function(){toast(activeSeason()?'انحفظت النتيجة':'انحفظت، بس ما تنحسب لأن ما اكو موسم شغال')})});
}

/* ---------- gate ---------- */
function authFormHTML(){
  var su=authMode==='signup';
  return '<form id="authForm" class="reg" data-mode="'+authMode+'" autocomplete="on">'+
    (su?'<button type="button" class="reg-photo" data-act="regphoto" aria-label="اختر صورتك"><span id="regPrev"><span class="av lg ph" style="background:var(--surface2);color:var(--accent)">+</span></span><span class="reg-cam">أضف صورتك (اختياري)</span></button><input type="file" id="regFile" accept="image/*" hidden>':'')+
    '<label for="aName">اسمك بالاتحاد</label><input type="text" id="aName" maxlength="30" autocomplete="username" autocapitalize="off">'+
    '<label for="aPin">الرمز السري (6 أرقام)</label><input type="password" id="aPin" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="'+(su?'new-password':'current-password')+'">'+
    (su?'<label for="aPin2">أعد كتابة الرمز</label><input type="password" id="aPin2" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password"><p class="hint">اختر رمز تتذكره. بعد التسجيل ما يكدر أحد يدخل باسمك بدون الرمز.</p>':'')+
    '<p class="err" id="aErr" role="alert"></p>'+
    '<button class="btn block" type="submit">'+(su?'سجّل حسابي':'دخول')+'</button>'+
    '<button type="button" class="btn link" data-act="authmode" data-m="'+(su?'login':'signup')+'">'+(su?'عندي حساب، أريد أدخل':'أول مرة؟ سجّل حساب جديد')+'</button></form>';
}
function renderGate(){
  var st=configMissing?'setup':(!booted||signing)?'load':!uid?'auth':!plLoaded?'load':!registered()?'reg':'app';
  if(st==='auth')st='auth:'+authMode;
  if(st!==gateState){
    gateState=st;var b=$('#gateBody');
    if(st==='load')b.innerHTML='<p class="hint">جاري فتح الاتحاد...</p>';
    else if(st==='setup')b.innerHTML='<div class="card"><h3>باقي إعداد القاعدة</h3><p class="hint">لازم تحط إعدادات Firebase داخل ملف firebase-config.js. الخطوات بملف README.</p></div>';
    else if(st.indexOf('auth')===0)b.innerHTML=authFormHTML();
    else if(st==='reg'){
      var first=!(S.roles&&S.roles.captain);
      var note=first?'انت أول واحد، راح تصير قائد الاتحاد.':'راح تدخل بصفة لاعب. القائد يحدد صلاحياتك.';
      b.innerHTML='<form id="regForm" class="reg" autocomplete="off"><button type="button" class="reg-photo" data-act="regphoto" aria-label="اختر صورتك"><span id="regPrev"><span class="av lg ph" style="background:var(--surface2);color:var(--accent)">+</span></span><span class="reg-cam">أضف صورتك</span></button><input type="file" id="regFile" accept="image/*" hidden><label for="regName">اسمك بالاتحاد</label><input type="text" id="regName" maxlength="30" value="'+esc(meDefault)+'" autocomplete="off"><p class="hint">'+note+'</p><button class="btn block" type="submit">دخول الاتحاد</button></form>';
    }
  }
  $('#gate').hidden=st==='app';$('#shell').hidden=st!=='app';
  return st==='app';
}

/* ---------- auth (name + PIN -> Firebase email/password) ---------- */
function cyrb53(str,seed){
  var h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;
  for(var i=0;i<str.length;i++){var ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(16).padStart(14,'0');
}
function nameKey(n){return String(n).replace(/\s+/g,' ').trim().toLowerCase()}
function emailOf(n){var k='fifa-union:'+nameKey(n);return 'u'+cyrb53(k,1)+cyrb53(k,7)+'@fifa-union.app'}
function pinPass(p){return 'fifa'+p}
function authMsg(e){
  var c=e&&e.code||'';
  if(c==='auth/email-already-in-use')return 'هالاسم مسجل من قبل. اضغط "عندي حساب" وادخل برمزك.';
  if(c==='auth/invalid-credential'||c==='auth/wrong-password'||c==='auth/user-not-found'||c==='auth/invalid-login-credentials')return 'الاسم أو الرمز غلط.';
  if(c==='auth/network-request-failed')return 'تأكد من الإنترنت وجرب مرة ثانية.';
  if(c==='auth/too-many-requests')return 'محاولات كثيرة. انتظر شوية وجرب.';
  if(c==='auth/operation-not-allowed')return 'تسجيل الدخول بالبريد مو مفعّل بـ Firebase (راجع README).';
  if(c==='auth/weak-password')return 'الرمز ضعيف، استخدم 6 أرقام.';
  return 'صار خطأ: '+(c||'جرب مرة ثانية');
}
function authFail(m){var el=$('#aErr');if(el)el.textContent=m}
function doAuth(f){
  var su=f.dataset.mode==='signup',name=$('#aName').value.replace(/\s+/g,' ').trim(),pin=$('#aPin').value.trim();
  if(!name){authFail('اكتب اسمك');return}
  if(!/^\d{6}$/.test(pin)){authFail('الرمز السري لازم 6 أرقام');return}
  if(su&&$('#aPin2').value.trim()!==pin){authFail('الرمزين مو متطابقين');return}
  authFail('');
  var btn=f.querySelector('button[type=submit]');if(btn)btn.disabled=true;
  var em=emailOf(name),pw=pinPass(pin),p;
  if(su){
    signing=true;
    p=auth.createUserWithEmailAndPassword(em,pw).then(function(c){
      return c.user.updateProfile({displayName:name}).catch(function(){}).then(function(){
        return db.doc('players/'+c.user.uid).set({name:name,login:name,photo:regPhoto||null,at:Date.now()});
      });
    }).then(function(){signing=false;gateState='';renderAll()});
  }else p=auth.signInWithEmailAndPassword(em,pw);
  p.catch(function(e){signing=false;gateState='';renderAll();setTimeout(function(){authFail(authMsg(e))},0)});
}
/* ---------- push notifications (FCM) ---------- */
var pushBusy=false;
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent||'')}
function isStandalone(){return !!(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
function pushSupported(){
  try{return !!(window.VAPID_OK()&&'serviceWorker' in navigator&&'Notification' in window&&window.firebase&&firebase.messaging&&(!firebase.messaging.isSupported||firebase.messaging.isSupported()))}catch(e){return false}
}
window.VAPID_OK=function(){var k=window.FCM_VAPID_KEY;return !!k&&!/PASTE/i.test(k)};
function pushOn(){var on=false;try{on=localStorage.getItem('fifaPush')==='1'}catch(e){}return on&&window.Notification&&Notification.permission==='granted'}
function pushToken(){
  return navigator.serviceWorker.ready.then(function(reg){
    return firebase.messaging().getToken({vapidKey:window.FCM_VAPID_KEY,serviceWorkerRegistration:reg});
  });
}
function enablePush(){
  if(pushBusy||!uid)return;
  if(!pushSupported()){toast('هالجهاز أو المتصفح ما يدعم الإشعارات');return}
  if(isIOS()&&!isStandalone()){toast('بالآيفون ثبّت التطبيق على الشاشة الرئيسية أول');return}
  pushBusy=true;
  Notification.requestPermission().then(function(perm){
    if(perm!=='granted')throw {code:'denied'};
    return pushToken();
  }).then(function(tok){
    if(!tok)throw {code:'notoken'};
    return db.doc('tokens/'+uid).set({token:tok,at:Date.now()});
  }).then(function(){
    try{localStorage.setItem('fifaPush','1')}catch(e){}
    pushBusy=false;toast('انفعّلت الإشعارات');RENDER.me();
  }).catch(function(e){
    pushBusy=false;console.warn(e);
    toast(e&&e.code==='denied'?'ما انسمح بالإشعارات. فعّلها من إعدادات المتصفح للموقع.':'ما كدرت أفعّل الإشعارات، جرب مرة ثانية');
    RENDER.me();
  });
}
function disablePush(){
  if(pushBusy||!uid)return;
  pushBusy=true;
  var done=function(){try{localStorage.removeItem('fifaPush')}catch(e){}pushBusy=false;toast('انطفت الإشعارات');RENDER.me()};
  var del=function(){return db.doc('tokens/'+uid).delete()};
  var tk=pushSupported()?firebase.messaging().deleteToken().catch(function(){}):Promise.resolve();
  Promise.resolve(tk).then(del).then(done,done);
}
function refreshPush(){
  if(!pushSupported()||!pushOn()||!uid)return;
  pushToken().then(function(tok){if(tok)return db.doc('tokens/'+uid).set({token:tok,at:Date.now()})}).catch(function(e){console.warn(e)});
}
function doLogout(){if(!auth)return;auth.signOut().then(function(){try{location.reload()}catch(e){}})}
function changePin(f){
  var o=$('#pinOld').value.trim(),n=$('#pinNew').value.trim(),u=auth&&auth.currentUser;
  if(!u)return;
  if(!/^\d{6}$/.test(o)||!/^\d{6}$/.test(n)){toast('الرمز لازم 6 أرقام');return}
  var cred=firebase.auth.EmailAuthProvider.credential(u.email,pinPass(o));
  u.reauthenticateWithCredential(cred).then(function(){return u.updatePassword(pinPass(n))}).then(function(){$('#pinOld').value='';$('#pinNew').value='';toast('انغيّر الرمز السري')},function(e){toast(authMsg(e))});
}

/* ---------- header, nav, tabs ---------- */
function groupOf(leaf){for(var i=0;i<GROUPS.length;i++)if(GROUPS[i].leaves.indexOf(leaf)>=0)return GROUPS[i];return GROUPS[0]}
function leavesOf(g){return g.leaves.filter(function(l){return l!=='admin'||canManage()})}
function buildNav(){
  $('#navIn').innerHTML=GROUPS.map(function(g){return '<button type="button" class="nb" data-g="'+g.k+'" data-gk="'+g.k+'">'+ICON[g.i]+'<span>'+g.t+'</span></button>'}).join('');
}
function newsSeen(){var v=0;try{v=+localStorage.getItem('fifaNewsSeen')||0}catch(e){}return v}
function markNewsSeen(){var m=Date.now();S.posts.forEach(function(p){if(p.at>m)m=p.at});try{localStorage.setItem('fifaNewsSeen',String(m))}catch(e){}}
function updBadge(){
  if(!newsSeen())markNewsSeen();
  var seen=newsSeen(),n=tab==='news'?0:S.posts.filter(function(p){return p.at>seen&&p.uid!==uid}).length;
  var b=document.querySelector('.nb[data-gk="news"]');
  if(b){var o=b.querySelector('.bdg');if(n>0){if(!o){o=document.createElement('i');o.className='bdg';b.appendChild(o)}o.textContent=n>99?'99+':String(n)}else if(o)o.remove()}
  try{if(navigator.setAppBadge){if(n>0)navigator.setAppBadge(n);else navigator.clearAppBadge()}}catch(e){}
}
function renderHeader(){
  var me=myPlayer();
  $('#meBtn').innerHTML=me?avatar(me.name):'<span class="muted">·</span>';
  $('#pageT').textContent=LEAF_T[tab]||'';
  var g=groupOf(tab);
  if(tab==='news')markNewsSeen();
  updBadge();
  document.querySelectorAll('.nb').forEach(function(b){if(b.dataset.gk===g.k)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  var ls=leavesOf(g),seg=$('#seg');
  if(ls.length>1){
    seg.hidden=false;
    seg.innerHTML=ls.map(function(l){return '<button type="button" role="tab" data-tab="'+l+'" aria-selected="'+(l===tab)+'">'+LEAF_S[l]+'</button>'}).join('');
  }else seg.hidden=true;
}
function renderTab(){var f=RENDER[tab];if(f)f()}
var pend=false;
function renderAll(){
  if(pend)return;pend=true;
  requestAnimationFrame(function(){
    pend=false;derive();maybeClaim();
    if(renderGate()){renderHeader();renderTab()}
  });
}
function showTab(t){
  if(!RENDER[t])t='news';
  if(t==='admin'&&!canManage())t='me';
  tab=t;lastLeaf[groupOf(t).k]=t;
  try{document.body.classList.toggle('ucl-cup-bg',t==='cup')}catch(e){}
  Object.keys(RENDER).forEach(function(n){$('#p-'+n).hidden=n!==t});
  if(gateState==='app'){renderHeader();renderTab()}
  try{window.scrollTo(0,0)}catch(e){}
}
function go(t){showTab(t);try{location.hash=t}catch(x){}}

/* ---------- news ---------- */
function postHTML(p,lc,liked,reps){
  var pl=p.sys?null:playerById(p.uid),name=p.sys?'أخبار الاتحاد':(pl?pl.name:'لاعب');
  var av=p.sys?'<span class="av md sysav">'+CREST+'</span>':avatar(name,'md');
  var canDel=(!!p.uid&&p.uid===uid)||can('moderate');
  var open=!!openThreads[p.id],lk=(!registered()||!canWrite)?' disabled':'';
  return '<article class="post"><div class="pav">'+av+'</div><div class="pb"><div class="pt"><b class="pn">'+esc(name)+'</b>'+
    (p.sys?'<span class="rb cap">رسمي</span>':roleBadge(p.uid)+titleTag(name))+
    '<span class="pa">· '+relTime(p.at)+'</span>'+(canDel?'<button type="button" class="ico" data-act="delpost" data-id="'+esc(p.id)+'" aria-label="حذف المنشور">'+ICON.trash+'</button>':'')+
    '</div><p class="px">'+esc(p.text)+'</p><div class="pact"><button type="button" class="act" data-act="thread" data-id="'+esc(p.id)+'" aria-label="الردود">'+ICON.reply+'<span class="num">'+reps.length+'</span></button>'+
    '<button type="button" class="act'+(liked?' on':'')+'" data-act="like" data-id="'+esc(p.id)+'" aria-pressed="'+liked+'" aria-label="إعجاب"'+lk+'>'+ICON.heart+'<span class="num">'+lc+'</span></button></div>'+
    (open?threadHTML(p,reps):'')+'</div></article>';
}
function threadHTML(p,reps){
  return '<div class="thread">'+reps.map(function(r){
    var rp=playerById(r.uid),rn=rp?rp.name:'لاعب',cd=(!!r.uid&&r.uid===uid)||can('moderate');
    return '<div class="rep">'+avatar(rn)+'<div><div class="pt"><b class="pn">'+esc(rn)+'</b>'+roleBadge(r.uid)+'<span class="pa">· '+relTime(r.at)+'</span>'+(cd?'<button type="button" class="ico" data-act="delrep" data-id="'+esc(r.id)+'" aria-label="حذف الرد">'+ICON.trash+'</button>':'')+'</div><p class="px">'+esc(r.text)+'</p></div></div>';
  }).join('')+(can('post')?'<form class="repForm row" data-id="'+esc(p.id)+'" autocomplete="off"><input type="text" id="rp_'+esc(p.id)+'" maxlength="200" placeholder="اكتب ردّك" aria-label="ردّك"><button class="btn sm" type="submit">رد</button></form>':'')+'</div>';
}
RENDER.news=function(){
  var me=myPlayer(),ok=can('post');
  $('#cmpAv').innerHTML=me?avatar(me.name,'md'):'';
  $('#postIn').disabled=!ok;$('#postBtn').disabled=!ok;
  $('#postIn').placeholder=ok?'شنو الأخبار بالاتحاد؟':'النشر مو متاح لحسابك حالياً.';
  var el=$('#feed'),cap=capture(el),lb={},ml={},rb={};
  S.likes.forEach(function(l){lb[l.post]=(lb[l.post]||0)+1;if(l.uid===uid)ml[l.post]=1});
  S.replies.forEach(function(r){(rb[r.post]=rb[r.post]||[]).push(r)});
  var list=S.posts.slice().sort(function(a,b){return (b.at||0)-(a.at||0)}).slice(0,80);
  el.innerHTML=list.length?list.map(function(p){
    var reps=(rb[p.id]||[]).sort(function(a,b){return (a.at||0)-(b.at||0)});
    return postHTML(p,lb[p.id]||0,!!ml[p.id],reps);
  }).join(''):'<div class="card"><p class="empty" style="margin:0">ما اكو أخبار بعد. انشر أول خبر بالاتحاد.</p></div>';
  restore(cap);
};
function updCount(){$('#cmpCount').textContent=String(280-$('#postIn').value.length)}
function newPost(){
  var t=$('#postIn').value.trim();if(!t||!can('post'))return;
  run(function(){return db.collection('posts').add({uid:uid,text:t.slice(0,280),at:Date.now()}).then(function(){$('#postIn').value='';updCount()})});
}
function postSys(text){return db.collection('posts').add({sys:true,text:text,at:Date.now()})}
var PUNISH=['يغيّر صورته بالتطبيق لصورة مضحكة 24 ساعة','يكتب منشور "أنا ضعيف بالفيفا" ويثبته','يشتري للفايز شاي أو قهوة','يغني مقطع بالجروب ويرسله صوت','ينشر أسوأ صورة عنده بالواتساب','يلعب المباراة الجاية بدون ما يختار فريقه (الفايز يختار له)','يقول "الفايز أحسن مني" 3 مرات بالجروب','يلبس قميص الفايز بصورة ويرسلها'];
function punishPost(loser,winner,sl,sw){
  if(!(sw-sl>=3))return Promise.resolve();
  var p=PUNISH[Math.floor(Math.random()*PUNISH.length)];
  return postSys('عاجل: '+winner+' يكتسح '+loser+' '+sw+'-'+sl+'! عقوبة '+loser+': '+p+'.').catch(function(){});
}
function toggleLike(id){
  if(!registered())return;
  var liked=S.likes.some(function(l){return l.post===id&&l.uid===uid}),ref=db.doc('likes/'+id+'_'+uid);
  run(function(){return liked?ref.delete():ref.set({post:id,uid:uid,at:Date.now()})});
}
function delPost(id){
  run(async function(){
    await db.doc('posts/'+id).delete();
    var a=S.replies.filter(function(r){return r.post===id}),b=S.likes.filter(function(l){return l.post===id});
    for(var i=0;i<a.length;i++)await db.doc('replies/'+a[i].id).delete();
    for(var j=0;j<b.length;j++)await db.doc('likes/'+b[j].id).delete();
  });
}
function sendReply(f){
  var id=f.dataset.id,inp=document.getElementById('rp_'+id),t=inp?inp.value.trim():'';
  if(!t||!can('post'))return;
  run(function(){return db.collection('replies').add({post:id,uid:uid,text:t.slice(0,200),at:Date.now()}).then(function(){if(inp)inp.value=''})});
}

/* ---------- draw ---------- */
var cv=$('#wheel'),ctx=cv.getContext('2d');
function poolActive(){var d=S.draw;return !!(d&&d.pool&&d.pool.length>0)}
function wheelNames(){return poolActive()?S.draw.pool:S.members}
function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#888'}
function drawWheel(){
  var size=cv.clientWidth;if(!size)return;
  var dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=Math.round(size*dpr);cv.height=Math.round(size*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,size,size);
  var c=size/2,R=c-8,names=wheelNames(),n=names.length,edge=cssVar('--bg2'),acc=cssVar('--accent');
  if(!n){
    ctx.beginPath();ctx.arc(c,c,R,0,7);ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.strokeStyle=cssVar('--line2');ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=cssVar('--muted');ctx.textAlign='center';ctx.font='500 16px "IBM Plex Sans Arabic",Tajawal,sans-serif';ctx.fillText('أضف أسماء اللاعبين',c,c+5);return;
  }
  var seg=Math.PI*2/n,fs=Math.max(11,Math.min(19,230/n));
  ctx.direction='ltr';
  for(var i=0;i<n;i++){
    ctx.beginPath();ctx.moveTo(c,c);ctx.arc(c,c,R,rot+i*seg,rot+(i+1)*seg);ctx.closePath();
    ctx.fillStyle=COLORS[i%COLORS.length];ctx.fill();ctx.lineWidth=n>1?2:0;ctx.strokeStyle=edge;ctx.stroke();
    ctx.save();ctx.translate(c,c);ctx.rotate(rot+(i+.5)*seg);
    ctx.fillStyle='#fff';ctx.textAlign='right';ctx.textBaseline='middle';ctx.font='600 '+fs+'px "IBM Plex Sans Arabic",Tajawal,sans-serif';
    var t=names[i];if(t.length>13)t=t.slice(0,12)+'…';
    ctx.fillText(t,R-16,0);ctx.restore();
  }
  ctx.beginPath();ctx.arc(c,c,R,0,7);ctx.lineWidth=4;ctx.strokeStyle=acc;ctx.stroke();
  ctx.beginPath();ctx.arc(c,c,18,0,7);ctx.fillStyle=edge;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=acc;ctx.stroke();
}
async function spin(){
  if(spinning||!poolActive()||!db||!can('draw'))return;
  var pool=S.draw.pool.slice(),n=pool.length,TAU=Math.PI*2,seg=TAU/n;
  var idx=Math.floor(Math.random()*n),jit=(Math.random()-.5)*seg*.7;
  var base=1.5*Math.PI-(idx+.5)*seg+jit;
  var fin=base+TAU*Math.ceil((rot+6*TAU-base)/TAU);
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var start=rot,t0=performance.now(),dur=reduce?500:4600;
  spinning=true;RENDER.draw();
  await new Promise(function(res){
    function f(t){var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);rot=start+(fin-start)*e;drawWheel();if(p<1)requestAnimationFrame(f);else res()}
    requestAnimationFrame(f);
  });
  rot=fin%TAU;
  var name=pool[idx];
  toast('طلع: '+name);
  await run(function(){return applyPick(name)});
  spinning=false;RENDER.draw();
}
function applyPick(name){
  var st=S.draw||{};
  if(!st.pool||st.pool.indexOf(name)<0)return;
  var pool=st.pool.filter(function(x){return x!==name}),matches=(st.matches||[]).slice(),pending=st.pending||null,bye=st.bye||null;
  if(!pending){pending=name}else{matches.push({a:pending,b:name});pending=null}
  if(pool.length===1){
    if(pending){matches.push({a:pending,b:pool[0]});pending=null}else{bye=pool[0]}
    pool=[];
  }else if(pool.length===0&&pending){bye=pending;pending=null}
  return db.doc('draw/state').set({pool:pool,matches:matches,pending:pending,bye:bye,id:st.id||null,at:Date.now()});
}
function newDraw(){
  if(S.members.length<2||!can('draw'))return;
  return run(function(){return db.doc('draw/state').set({pool:S.members.slice(),matches:[],pending:null,bye:null,id:uidNew(),at:Date.now()})});
}
RENDER.draw=function(){
  var d=S.draw||{},active=poolActive(),matches=d.matches||[],cd=can('draw');
  $('#addForm').hidden=!cd;
  $('#members').innerHTML=S.members.length?S.members.map(function(n){
    var x='';
    if(cd&&S.manual.indexOf(n)>=0)x='<button type="button" class="x" data-act="rm" data-name="'+esc(n)+'" aria-label="حذف '+esc(n)+'">×</button>';
    else if(myRole()==='captain'){var pl=S.players.filter(function(p){return p.name===n})[0];if(pl&&pl.id!==uid)x='<button type="button" class="x" data-act="rmp" data-id="'+esc(pl.id)+'" aria-label="حذف '+esc(n)+'">×</button>'}
    return '<span class="chip">'+nameTag(n)+(x||'<span style="width:10px"></span>')+'</span>';
  }).join(''):'<p class="empty">ما اكو لاعبين بعد. الأصدقاء يظهرون هنا لما يسجلون أسماءهم.</p>';
  $('#mcount').textContent=S.members.length?'('+S.members.length+')':'';
  var st='';
  if(!spinning){
    if(active&&d.pending)st='الدور الجاي: منو يلعب ضد <b>'+esc(d.pending)+'</b>؟ · باقي '+d.pool.length+' بالعجلة';
    else if(active)st='لفة تختار أول لاعب، واللفة اللي بعدها تختار منافسه · باقي '+d.pool.length+' بالعجلة';
    else if(matches.length||d.bye)st='خلصت القرعة.'+(d.bye?' <b>'+esc(d.bye)+'</b> يستريح هالجولة.':'');
    else st='أضف الأسماء وابدأ القرعة.';
    if(!cd)st+=' · القرعة للقائد والمساعد.';
  }
  $('#drawStatus').innerHTML=st;
  var b=$('#spinBtn');
  if(spinning){b.disabled=true;b.textContent='تدور...'}
  else if(active){b.disabled=!cd;b.textContent='لفّ العجلة';b.onclick=spin}
  else{
    b.disabled=!cd||S.members.length<2;
    b.textContent=S.members.length<2?'أضف لاعبين اثنين على الأقل':(matches.length?'ابدأ قرعة جديدة':'ابدأ القرعة');
    b.onclick=newDraw;
  }
  $('#resetBtn').hidden=!(active||matches.length||d.bye)||!cd;
  var dayMap={};S.dayRes.forEach(function(r){if(d.id&&r.draw===d.id)dayMap[r.i]=r});
  var mEl=$('#matches'),mcap=capture(mEl);
  var rows=matches.map(function(m,i){return dayRow(m,i,dayMap[i],d)});
  if(d.pending)rows.push('<li class="match side"><span class="n">؟</span><span class="p">'+nameTag(d.pending)+'</span><span class="vs">ينتظر منافس</span></li>');
  if(d.bye)rows.push('<li class="match side"><span class="n">—</span><span class="p">'+nameTag(d.bye)+'</span><span class="vs">استراحة</span></li>');
  mEl.innerHTML=rows.length?'<ul class="matches">'+rows.join('')+'</ul>':'<p class="empty">المباريات تظهر هنا بعد القرعة.</p>';
  restore(mcap);
  $('#copyBtn').hidden=!matches.length;
  drawWheel();
};
function addMember(name){
  name=name.replace(/\s+/g,' ').trim();if(!name||!can('draw'))return;
  if(S.members.indexOf(name)>=0){toast('هالاسم موجود');return}
  if(S.members.length>=30){toast('أقصى عدد 30 لاعب');return}
  var names=S.manual.concat([name]);
  run(function(){return db.doc('members/list').set({names:names})});
}
function removeMember(name){
  if(!can('draw'))return;
  var names=S.manual.filter(function(n){return n!==name});
  run(function(){return db.doc('members/list').set({names:names})});
}
function copySchedule(){
  var d=S.draw||{},lines=(d.matches||[]).map(function(m,i){return 'المباراة '+(i+1)+': '+m.a+' ضد '+m.b});
  if(d.bye)lines.push('يستريح: '+d.bye);
  var txt='قرعة اتحاد الفيفا\n'+lines.join('\n');
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(function(){toast('اننسخ الجدول')},function(){toast('ما كدرت أنسخ، حدد الجدول ونسخه يدوياً')});
  }else toast('ما كدرت أنسخ، حدد الجدول ونسخه يدوياً');
}

/* ---------- cup ---------- */
function teamRow(n,score,win,empty){
  return '<div class="tr'+(win?' w':'')+'"><span class="tn">'+(n?nameTag(n):'<span class="tbd">'+empty+'</span>')+'</span><span class="sc num">'+(score==null?'':score)+'</span></div>';
}
function matchHTML(x,m){
  var rs=x.res,h='<div class="cm">';
  h+=teamRow(x.a,rs?rs.sa:null,rs&&rs.w===x.a,x.bye?'—':'ينتظر الفائز')+teamRow(x.b,rs?rs.sb:null,rs&&rs.w===x.b,x.bye?'—':'ينتظر الفائز');
  if(x.bye){h+='<p class="cf">يعبر للجولة الجاية بدون منافس</p>'}
  else if(rs){
    var nx=m.rounds[x.r+1]&&m.rounds[x.r+1][x.i>>1],canClr=can('cupManage')&&!(nx&&nx.res);
    h+='<p class="cf"><span>'+(rs.sa===rs.sb?'فاز بركلات الترجيح':'انتهت')+'</span>'+(canClr?'<button type="button" class="btn ghost" data-act="clr" data-r="'+x.r+'" data-i="'+x.i+'">مسح النتيجة</button>':'')+'</p>';
  }else if(x.a&&x.b){
    var me=myPlayer(),mine=me&&(me.name===x.a||me.name===x.b);
    if(can('cupManage')||(can('cupReport')&&mine)){
      var id=x.r+'_'+x.i;
      h+='<form class="resForm" data-r="'+x.r+'" data-i="'+x.i+'" data-a="'+esc(x.a)+'" data-b="'+esc(x.b)+'" autocomplete="off">'+
        '<label>'+esc(x.a)+'<input type="number" inputmode="numeric" min="0" max="99" id="sa_'+id+'"></label>'+
        '<label>'+esc(x.b)+'<input type="number" inputmode="numeric" min="0" max="99" id="sb_'+id+'"></label>'+
        '<label class="full">إذا تعادلوا، منو فاز بالركلات؟<select id="pen_'+id+'"><option value="">لا أحد (ما تعادلوا)</option><option value="a">'+esc(x.a)+'</option><option value="b">'+esc(x.b)+'</option></select></label>'+
        '<button class="btn full" type="submit">سجّل النتيجة</button></form>';
    }else h+='<p class="cf">بانتظار النتيجة</p>';
  }else h+='<p class="cf">ينتظر نتيجة المباراة السابقة</p>';
  return h+'</div>';
}
var CUP_IMG='icons/cup.png';
function cupImg(c){return '<img class="'+(c||'cupimg')+'" src="'+CUP_IMG+'" alt="" aria-hidden="true">'}
RENDER.cup=function(){
  var el=$('#cupBody'),cap=capture(el),m=cupModel(),h='',mg=can('cupManage');
  var last=S.champs.slice().sort(function(a,b){return (b.at||0)-(a.at||0)})[0];
  h+='<div class="cuphero"><div class="halo"></div>'+cupImg('cupbig')+'<h2 class="cht">'+(last?esc(last.name):'بانتظار أول بطل')+'</h2><p class="chs">'+(last?'بطل آخر نسخة · '+S.champs.length+' نسخة سابقة':'النسخة الأولى لسا ما انتهت')+'</p></div>';
  if(!m){
    h+='<div class="card"><p class="empty" style="margin:0">ما اكو كأس شغالة حالياً. '+(mg?'اختر المشاركين وابدأ من تحت.':'ننتظر القائد أو المساعد يبدأ الكأس.')+'</p></div>';
  }else{
    var R=m.rounds.length;
    if(m.champion)h+='<div class="card win cupwin">'+cupImg('cupwinimg')+'<p class="eyebrow">بطل الكأس رقم '+m.n+'</p><p class="winner">'+nameTag(m.champion)+'</p></div>';
    m.rounds.forEach(function(rd,r){
      h+='<h3 class="rh">'+roundName(r,R)+'</h3><div class="ms">'+rd.map(function(x){return matchHTML(x,m)}).join('')+'</div>';
    });
  }
  if(mg&&S.members.length>=2){
    h+='<div class="card admin-note"><h3>'+(m?'كأس جديدة':'ابدأ الكأس')+'</h3><p class="hint">اختر المشاركين، والترتيب يطلع عشوائي. اللي ما عنده منافس يعبر تلقائياً.</p><div class="picks">'+
      S.members.map(function(n){var on=cupSel[n]!==false;return '<button type="button" class="pick'+(on?' on':'')+'" data-act="cupsel" data-name="'+esc(n)+'" aria-pressed="'+on+'">'+nameTag(n)+'</button>'}).join('')+
      '</div><button type="button" class="btn" data-act="cupstart">'+(m?'ابدأ كأس جديدة':'ابدأ الكأس')+'</button></div>';
  }
  var cOrd=ordMap(S.champs),ch=S.champs.slice().sort(function(a,b){return (b.at||0)-(a.at||0)});
  h+='<h2>لوحة الأبطال</h2>'+(ch.length?'<ul class="matches">'+ch.map(function(c){
    return '<li class="match"><span class="n num">'+cOrd[c.id]+'</span><span class="p">'+cupImg('cupmini')+nameTag(c.name)+'</span><span class="vs">'+esc(cityOf(c))+'</span></li>';
  }).join('')+'</ul>':'<p class="empty">لسا ما اكو بطل. أول كأس تنتهي يطلع بطلها هنا.</p>');
  el.innerHTML=h;restore(cap);
};
function startCup(){
  if(!can('cupManage'))return;
  var names=S.members.filter(function(n){return cupSel[n]!==false});
  if(names.length<2){toast('اختر لاعبين اثنين على الأقل');return}
  var N=2;while(N<names.length)N*=2;
  var p=shuffle(names),byes=N-p.length,pairs=[];
  for(var i=0;i<byes;i++)pairs.push([p.pop(),null]);
  while(p.length)pairs.push([p.pop(),p.pop()]);
  var seeds=[];shuffle(pairs).forEach(function(x){seeds.push(x[0],x[1])});
  var n=S.champs.length+1;
  run(async function(){
    await db.doc('cup/current').set({id:Date.now().toString(36),n:n,seeds:seeds,at:Date.now()});
    await postSys('بدأت دوري أبطال الخميس رقم '+n+' بمشاركة '+names.length+' لاعبين.');
    toast('بدأت الكأس');
  });
}
function saveResult(f){
  var m=cupModel();if(!m)return;
  var r=+f.dataset.r,i=+f.dataset.i,a=f.dataset.a,b=f.dataset.b,id=r+'_'+i;
  var sa=parseInt($('#sa_'+id).value,10),sb=parseInt($('#sb_'+id).value,10),pen=$('#pen_'+id).value;
  if(!(sa>=0&&sa<=99&&sb>=0&&sb<=99)){toast('اكتب نتيجة صحيحة للاعبين');return}
  var w=sa>sb?a:sb>sa?b:(pen==='a'?a:pen==='b'?b:null);
  if(!w){toast('تعادل! اختر الفائز بركلات الترجيح');return}
  var cid=m.id,R=m.rounds.length,n=m.n;
  run(async function(){
    await db.doc('cupRes/'+cid+'_'+id).set({cup:cid,r:r,i:i,a:a,b:b,sa:sa,sb:sb,w:w,by:uid||null,at:Date.now()});
    if(r===R-1){
      var city=pickCity(S.champs.concat(S.supers));
      await db.doc('champions/'+cid).set({name:w,n:n,cup:cid,city:city,at:Date.now()});
      await postSys('بطل دوري أبطال الخميس رقم '+n+': '+w+' في مدينة '+city+'. مبروك!');
    }
    toast('انحفظت النتيجة');
  });
}
function clearRes(r,i){
  var m=cupModel();if(!m||!can('cupManage'))return;var cid=m.id,R=m.rounds.length;
  run(async function(){
    await db.doc('cupRes/'+cid+'_'+r+'_'+i).delete();
    if(r===R-1)await db.doc('champions/'+cid).delete();
  });
}

/* ---------- host cities ---------- */
var CITIES=['مدريد','بغداد','دبي','باريس','طوكيو','ميونخ','الدوحة','لندن','سيول','ميلانو','الرياض','برشلونة','إسطنبول','أبوظبي','ليفربول','بكين','روما','عمّان','أمستردام','سنغافورة','لشبونة','الكويت','مانشستر','بانكوك','تورينو','مسقط','برلين','دلهي','فيينا','المنامة','مرسيليا','جاكرتا','براغ','أربيل','أثينا','كوالالمبور','زيورخ','البصرة','فالنسيا','هونغ كونغ'];
function cityOf(c){
  if(!c)return '';if(c.city)return c.city;
  var n=+c.n||0;return CITIES[(n*7+(c.kind==='s'?3:0))%CITIES.length];
}
function pickCity(list){
  var used={};list.forEach(function(c){if(c.city)used[c.city]=1});
  var free=CITIES.filter(function(x){return !used[x]});if(!free.length)free=CITIES;
  return free[Math.floor(Math.random()*free.length)];
}
/* ---------- rating, trophies ---------- */
var TIERS=[{k:'red',n:'أحمر',min:110,stars:5,rib:'أسطورة الاتحاد',wm:'♛'},{k:'diamond',n:'دايموند',min:101,stars:4,rib:'نخبة الاتحاد',wm:'♛'},{k:'gold',n:'ذهبي',min:80,stars:3,rib:'بطل الاتحاد',wm:'♛'},{k:'silver',n:'فضي',min:65,stars:2,rib:'نجم الاتحاد',wm:'★'},{k:'bronze',n:'برونزي',min:0,stars:1,rib:'عضو الاتحاد',wm:'★'}];
function tierOf(o){for(var i=0;i<TIERS.length;i++)if(o>=TIERS[i].min)return TIERS[i];return TIERS[TIERS.length-1]}
function trophyCounts(n){
  return {
    cup:S.champs.filter(function(c){return c.name===n}).length,
    league:S.seasons.filter(function(x){var t=x.table&&x.table[0];return t&&t.p>0&&t.n===n}).length,
    sup:S.supers.filter(function(c){return c.name===n}).length
  };
}
function trophiesOf(n){var c=trophyCounts(n);return c.cup+c.league+c.sup}
function awardCounts(n){
  var o={ball:0,boot:0,def:0};
  S.awards.forEach(function(a){
    if(a.ballon&&a.ballon.name===n)o.ball++;
    if(a.striker&&a.striker.name===n)o.boot++;
    if(a.defender&&a.defender.name===n)o.def++;
  });
  return o;
}
function ratingOf(n){
  var o=55,last=null;
  allMatches().forEach(function(m){
    if(m.a!==n&&m.b!==n)return;
    var f=m.a===n?m.sa:m.sb,x=m.a===n?m.sb:m.sa,gd=f-x,d=0;
    if(gd>0)d=3+Math.min(2,gd-1);
    else if(gd<0)d=-(2+Math.min(2,-gd-1));
    else if(m.w)d=m.w===n?1:-1;
    o=Math.max(35,Math.min(120,o+d));last=d;
  });
  var c=trophyCounts(n),a=awardCounts(n);
  o+=c.cup*5+c.league*8+c.sup*3+a.ball*5+a.boot*3+a.def*3;
  o=Math.max(35,Math.min(120,Math.round(o)));
  return {o:o,d:last,tier:tierOf(o)};
}
function cupSvg(){return cupImg('tcup')}
function trophyBadge(n,lg){
  var t=trophiesOf(n),cls='tb'+(lg?' lg':'');
  if(!t)return '<div class="'+cls+' none">'+cupSvg()+'<span>لسا بدون بطولات</span></div>';
  if(t>5){
    var fs=t>=100?11:t>=10?14:17;
    return '<div class="'+cls+' multi" title="'+t+' بطولات"><svg class="patch" viewBox="0 0 72 84" aria-hidden="true"><use href="#ucl-patch"/><image x="18" y="8" width="36" height="52" preserveAspectRatio="xMidYMid meet" href="'+CUP_IMG+'"/><text x="36" y="31" text-anchor="middle" font-size="'+fs+'" font-weight="800" fill="#3a2300" font-family="sans-serif">'+t+'</text></svg><span><b>'+t+' بطولات</b>كأس الأبطال</span></div>';
  }
  var c='';for(var i=0;i<t;i++)c+=cupSvg();
  return '<div class="'+cls+'"><span class="cups" aria-hidden="true">'+c+'</span><span>'+t+(t===1?' بطولة':' بطولات')+'</span></div>';
}
function cabinetHTML(n){
  var c=trophyCounts(n);
  return '<div class="cab"><span>دوري أبطال الخميس <b class="num">'+c.cup+'</b></span><span>الدوري <b class="num">'+c.league+'</b></span><span>السوبر <b class="num">'+c.sup+'</b></span></div>';
}

/* ---------- super cup ---------- */
function lastSeason(){return S.seasons.slice().sort(function(a,b){return (b.n||0)-(a.n||0)})[0]||null}
function superModel(){
  var c=S.superCur;if(!c||!c.seeds||c.seeds.length<4)return null;
  var res={};S.superRes.forEach(function(r){if(r.sup===c.id)res[r.st]=r});
  function mk(st,a,b,auto){
    var rs=res[st],ok=!!(rs&&rs.a===(a||null)&&rs.b===(b||null)),w=null;
    if(ok)w=rs.w;else if(auto&&a&&!b)w=a;else if(auto&&b&&!a)w=b;
    return {st:st,a:a||null,b:b||null,res:ok?rs:null,w:w,bye:!!auto&&(!a||!b)};
  }
  var sd=c.seeds,sf1=mk('sf1',sd[0],sd[3],true),sf2=mk('sf2',sd[1],sd[2],true),f=mk('f',sf1.w,sf2.w,false);
  return {id:c.id,n:c.n||1,sid:c.sid,season:c.season,rounds:[sf1,sf2,f],champion:f.w};
}
function superMatchHTML(x,m){
  var rs=x.res,h='<div class="cm">';
  h+=teamRow(x.a,rs?rs.sa:null,rs&&rs.w===x.a,x.bye?'—':'ينتظر الفائز')+teamRow(x.b,rs?rs.sb:null,rs&&rs.w===x.b,x.bye?'—':'ينتظر الفائز');
  if(x.bye)h+='<p class="cf">يعبر للنهائي بدون منافس</p>';
  else if(rs){
    var canClr=can('cupManage')&&!(x.st!=='f'&&m.rounds[2].res);
    h+='<p class="cf"><span>'+(rs.sa===rs.sb?'فاز بركلات الترجيح':'انتهت')+'</span>'+(canClr?'<button type="button" class="btn ghost" data-act="supclr" data-st="'+x.st+'">مسح النتيجة</button>':'')+'</p>';
  }else if(x.a&&x.b){
    var me=myPlayer(),mine=me&&(me.name===x.a||me.name===x.b);
    if(can('cupManage')||(can('cupReport')&&mine)){
      h+='<form class="resForm" data-kind="super" data-st="'+x.st+'" data-a="'+esc(x.a)+'" data-b="'+esc(x.b)+'" autocomplete="off">'+
        '<label>'+esc(x.a)+'<input type="number" inputmode="numeric" min="0" max="99" id="ssa_'+x.st+'"></label>'+
        '<label>'+esc(x.b)+'<input type="number" inputmode="numeric" min="0" max="99" id="ssb_'+x.st+'"></label>'+
        '<label class="full">إذا تعادلوا، منو فاز بالركلات؟<select id="spen_'+x.st+'"><option value="">لا أحد (ما تعادلوا)</option><option value="a">'+esc(x.a)+'</option><option value="b">'+esc(x.b)+'</option></select></label>'+
        '<button class="btn full" type="submit">سجّل النتيجة</button></form>';
    }else h+='<p class="cf">بانتظار النتيجة</p>';
  }else h+='<p class="cf">ينتظر نتيجة المباراة السابقة</p>';
  return h+'</div>';
}
RENDER.supercup=function(){
  var el=$('#superBody'),cap=capture(el),m=superModel(),ls=lastSeason(),mg=can('cupManage'),h='';
  h+='<div class="card"><p class="hint" style="margin:0">قبل بداية كل موسم جديد: أول 4 مراكز بالموسم اللي خلص يلعبون. الأول ضد الرابع، والثاني ضد الثالث، والفائزان بالنهائي.</p></div>';
  if(m){
    if(m.champion)h+='<div class="card win supwin"><svg class="supcup" viewBox="0 0 64 64" aria-hidden="true"><use href="#ucl-cup"/></svg><p class="eyebrow">بطل كأس السوبر رقم '+m.n+'</p><p class="winner">'+nameTag(m.champion)+'</p></div>';
    h+='<p class="hint" style="margin:0 0 4px">من الموسم '+esc(m.season)+'</p>';
    h+='<h3 class="rh">نصف النهائي</h3><div class="ms">'+superMatchHTML(m.rounds[0],m)+superMatchHTML(m.rounds[1],m)+'</div>';
    h+='<h3 class="rh">النهائي</h3><div class="ms">'+superMatchHTML(m.rounds[2],m)+'</div>';
  }
  var fresh=ls&&(!m||m.sid!==ls.id);
  if(!ls)h+='<div class="card"><p class="empty" style="margin:0">لما ينتهي أول موسم تنفتح كأس السوبر.</p></div>';
  else if(fresh){
    var top=(ls.table||[]).filter(function(r){return r.p>0}).slice(0,4).map(function(r){return r.n});
    h+='<div class="card admin-note"><h3>كأس السوبر للموسم '+esc(ls.n)+'</h3>'+(top.length>=2?'<ul class="hl">'+top.map(function(n,i){return '<li><span class="muted num">'+(i+1)+'</span><b>'+nameTag(n)+'</b></li>'}).join('')+'</ul>':'<p class="empty">ما اكو لاعبين كفاية بالموسم.</p>')+
      (mg&&top.length>=2?'<button type="button" class="btn" data-act="supstart">ابدأ كأس السوبر</button>':'<p class="hint">ننتظر القائد أو المساعد يبدأها.</p>')+'</div>';
  }
  var sOrd=ordMap(S.supers),sp=S.supers.slice().sort(function(a,b){return (b.at||0)-(a.at||0)});
  h+='<h2>أبطال السوبر</h2>'+(sp.length?'<ul class="matches">'+sp.map(function(c){
    return '<li class="match"><span class="n num">'+sOrd[c.id]+'</span><span class="p">'+nameTag(c.name)+'</span><span class="vs">'+esc(cityOf({n:c.n,city:c.city,kind:'s'}))+'</span></li>';
  }).join('')+'</ul>':'<p class="empty">لسا ما اكو بطل للسوبر.</p>');
  el.innerHTML=h;restore(cap);
};
function startSuper(){
  if(!can('cupManage'))return;
  var ls=lastSeason();if(!ls){toast('لازم ينتهي موسم أول');return}
  var t=(ls.table||[]).filter(function(r){return r.p>0}).slice(0,4).map(function(r){return r.n});
  if(t.length<2){toast('ما اكو لاعبين كفاية بالموسم');return}
  while(t.length<4)t.push(null);
  var n=S.supers.length+1;
  run(async function(){
    await db.doc('super/current').set({id:Date.now().toString(36),n:n,sid:ls.id,season:ls.n,seeds:t,at:Date.now()});
    await postSys('بدأت كأس السوبر رقم '+n+' (الموسم '+ls.n+'): '+t[0]+' ضد '+(t[3]||'—')+'، و'+t[1]+' ضد '+(t[2]||'—')+'.');
    toast('بدأت كأس السوبر');
  });
}
function saveSuper(f){
  var m=superModel();if(!m)return;
  var st=f.dataset.st,a=f.dataset.a,b=f.dataset.b;
  var sa=parseInt($('#ssa_'+st).value,10),sb=parseInt($('#ssb_'+st).value,10),pen=$('#spen_'+st).value;
  if(!(sa>=0&&sa<=99&&sb>=0&&sb<=99)){toast('اكتب نتيجة صحيحة للاعبين');return}
  var w=sa>sb?a:sb>sa?b:(pen==='a'?a:pen==='b'?b:null);
  if(!w){toast('تعادل! اختر الفائز بركلات الترجيح');return}
  var sid=m.id,n=m.n,season=m.season;
  run(async function(){
    await db.doc('superRes/'+sid+'_'+st).set({sup:sid,st:st,a:a,b:b,sa:sa,sb:sb,w:w,by:uid||null,at:Date.now()});
    if(st==='f'){
      var scity=pickCity(S.champs.concat(S.supers));
      await db.doc('supers/'+sid).set({name:w,n:n,season:season,city:scity,at:Date.now()});
      await postSys('بطل كأس السوبر رقم '+n+': '+w+'. مبروك!');
    }
    toast('انحفظت النتيجة');
  });
}
function clearSuper(st){
  var m=superModel();if(!m||!can('cupManage'))return;var sid=m.id;
  run(async function(){
    await db.doc('superRes/'+sid+'_'+st).delete();
    if(st==='f')await db.doc('supers/'+sid).delete();
  });
}

/* ---------- season awards ---------- */
function awardOf(sid){for(var i=0;i<S.awards.length;i++)if(S.awards[i].id===sid)return S.awards[i];return null}
function bCounts(sid){var m={};S.bVotes.forEach(function(v){if(v.sid===sid&&v.pick)m[v.pick]=(m[v.pick]||0)+1});return m}
function myB(sid){for(var i=0;i<S.bVotes.length;i++){var v=S.bVotes[i];if(v.sid===sid&&v.uid===uid)return v}return null}
function seasonRace(sea){
  var rows=(sea.table||[]).filter(function(r){return r.p>0}),mx=0;
  rows.forEach(function(r){if(r.p>mx)mx=r.p});
  var minP=Math.min(3,mx);
  var st=rows.filter(function(r){return r.p>=minP}).map(function(r){return {n:r.n,p:r.p,gf:r.gf,ga:r.ga,a:r.gf/r.p,d:r.ga/r.p}});
  var by=function(x,y){return x.localeCompare(y,'ar')};
  return {
    rows:rows,minP:minP,
    strikers:st.slice().sort(function(x,y){return y.a-x.a||y.gf-x.gf||by(x.n,y.n)}),
    defenders:st.slice().sort(function(x,y){return x.d-y.d||x.ga-y.ga||y.p-x.p||by(x.n,y.n)})
  };
}
function ballonRace(sea){
  var race=seasonRace(sea),cups={};
  S.champs.forEach(function(c){if(c.at>=sea.start&&c.at<=sea.end)cups[c.name]=(cups[c.name]||0)+1});
  S.supers.forEach(function(c){if(c.season===sea.n)cups[c.name]=(cups[c.name]||0)+1});
  var rank={};(sea.table||[]).forEach(function(r,i){rank[r.n]=i});
  return race.rows.filter(function(r){return r.p>=race.minP}).map(function(r){
    var k=cups[r.n]||0;return {n:r.n,pts:r.pts,cups:k,score:r.pts+10*k,rank:rank[r.n]==null?99:rank[r.n]};
  }).sort(function(x,y){return y.score-x.score||x.rank-y.rank});
}
function ballonWinner(sea){
  var r=ballonRace(sea)[0];if(!r)return null;
  return {name:r.n,pts:r.pts,cups:r.cups,score:r.score};
}
function f1(x){return (Math.round(x*100)/100).toString()}
function awTpl(kind,icon,title,name,line){
  return '<div class="aw '+kind+'"><svg class="awi" viewBox="0 0 64 64" aria-hidden="true"><use href="#'+icon+'"/></svg><div class="awt"><p class="awk">'+title+'</p>'+
    (name?'<div class="awn">'+avatar(name,'lg')+'<b>'+esc(name)+'</b></div>':'')+'<p class="aws">'+line+'</p></div></div>';
}
function awardsBlock(a){
  var h='';
  h+=a.ballon?awTpl('ballon','ucl-ball','الكرة الذهبية',a.ballon.name,a.ballon.v!=null?a.ballon.v+' صوت من '+a.ballon.t:a.ballon.pts+' نقطة بالدوري · '+a.ballon.cups+' كأس'):awTpl('ballon','ucl-ball','الكرة الذهبية','','ما اكو مباريات كفاية');
  h+=a.striker?awTpl('striker','ucl-bolt','أفضل مهاجم',a.striker.name,a.striker.gf+' هدف بـ '+a.striker.p+' مباراة · '+f1(a.striker.gf/a.striker.p)+' للمباراة'):awTpl('striker','ucl-bolt','أفضل مهاجم','','ما اكو مباريات كفاية');
  h+=a.defender?awTpl('defender','ucl-shield','أفضل دفاع',a.defender.name,'دخل مرماه '+a.defender.ga+' هدف بـ '+a.defender.p+' مباراة · '+f1(a.defender.ga/a.defender.p)+' للمباراة'):awTpl('defender','ucl-shield','أفضل دفاع','','ما اكو مباريات كفاية');
  return h;
}
function raceList(arr,fmt){
  return '<ol class="race">'+arr.slice(0,4).map(function(x,i){return '<li><span class="muted num">'+(i+1)+'</span><span class="rn">'+avatar(x.n)+esc(x.n)+'</span><span class="num">'+fmt(x)+'</span></li>'}).join('')+'</ol>';
}
RENDER.awards=function(){
  var el=$('#awBody'),sea=lastSeason(),h='';
  if(!sea){
    el.innerHTML='<div class="card"><p class="empty" style="margin:0">الجوائز تنفتح لما ينتهي أول موسم: الكرة الذهبية وأفضل مهاجم وأفضل دفاع، كلها تلقائياً.</p></div>';
    return;
  }
  var aw=awardOf(sea.id),race=seasonRace(sea);
  h+='<p class="eyebrow" style="margin:4px 0 10px">جوائز الموسم '+esc(sea.n)+'</p>';
  if(aw){
    h+=awardsBlock(aw);
  }else{
    var br=ballonRace(sea);
    h+='<div class="aw ballon open"><svg class="awi" viewBox="0 0 64 64" aria-hidden="true"><use href="#ucl-ball"/></svg><div class="awt"><p class="awk">الكرة الذهبية (تلقائي)</p><p class="aws" style="margin:2px 0 6px">نقاط الدوري + 10 نقاط عن كل كأس (دوري أبطال الخميس والسوبر) بالموسم.</p>'+(br.length?raceList(br,function(x){return x.score+' ('+x.pts+' + '+x.cups+' كأس)'}):'<p class="aws">ما اكو مباريات كفاية</p>')+'</div></div>';
    var st=race.strikers[0],df=race.defenders[0];
    h+='<div class="aw striker"><svg class="awi" viewBox="0 0 64 64" aria-hidden="true"><use href="#ucl-bolt"/></svg><div class="awt"><p class="awk">أفضل مهاجم (تلقائي)</p><p class="aws" style="margin:2px 0 6px">الأكثر أهداف بالنسبة لمبارياته (من '+race.minP+' مباريات فأكثر)</p>'+(st?raceList(race.strikers,function(x){return f1(x.a)+' هدف/مباراة'}):'<p class="aws">ما اكو مباريات كفاية</p>')+'</div></div>';
    h+='<div class="aw defender"><svg class="awi" viewBox="0 0 64 64" aria-hidden="true"><use href="#ucl-shield"/></svg><div class="awt"><p class="awk">أفضل دفاع (تلقائي)</p><p class="aws" style="margin:2px 0 6px">الأقل أهداف تدخل مرماه بالنسبة لمبارياته</p>'+(df?raceList(race.defenders,function(x){return f1(x.d)+' هدف/مباراة'}):'<p class="aws">ما اكو مباريات كفاية</p>')+'</div></div>';
    if(can('elManage'))h+='<div class="card admin-note"><p class="hint">اعتماد الجوائز ينشر الفائزين بالأخبار ويثبتهم بقاعة الشهرة.</p><button type="button" class="btn" data-act="awclose">اعتماد الجوائز وإعلان الفائزين</button></div>';
  }
  var old=S.awards.filter(function(a){return a.sid!==sea.id}).sort(function(a,b){return (b.n||0)-(a.n||0)});
  if(old.length)h+='<h2>جوائز المواسم السابقة</h2>'+old.map(function(a){return '<details class="card"><summary>جوائز الموسم '+esc(a.n)+'</summary><div style="margin-top:12px">'+awardsBlock(a)+'</div></details>'}).join('');
  el.innerHTML=h;
};
function castB(name){
  var sea=lastSeason();if(!sea||awardOf(sea.id)||!can('pvVote'))return;
  var me=myPlayer();if(me&&me.name===name){toast('ما تكدر تصوت لنفسك');return}
  run(function(){return db.doc('bVotes/'+sea.id+'_'+uid).set({sid:sea.id,uid:uid,pick:name,at:Date.now()})});
}
function closeAwards(){
  var sea=lastSeason();if(!sea||!can('elManage')||awardOf(sea.id))return;
  var race=seasonRace(sea),b=ballonWinner(sea),st=race.strikers[0],df=race.defenders[0];
  var rec={sid:sea.id,n:sea.n,ballon:b||null,striker:st?{name:st.n,gf:st.gf,p:st.p}:null,defender:df?{name:df.n,ga:df.ga,p:df.p}:null,at:Date.now()};
  run(async function(){
    await db.doc('awards/'+sea.id).set(rec);
    var parts=[];
    if(b)parts.push('الكرة الذهبية: '+b.name+' ('+b.pts+' نقطة و'+b.cups+' كأس)');
    if(st)parts.push('أفضل مهاجم: '+st.n+' ('+st.gf+' هدف بـ '+st.p+' مباراة)');
    if(df)parts.push('أفضل دفاع: '+df.n+' (دخل مرماه '+df.ga+' هدف بـ '+df.p+' مباراة)');
    await postSys('جوائز الموسم '+sea.n+'. '+parts.join('. ')+'. مبروك للفائزين!');
    toast('انعلنت الجوائز');
  });
}

/* ---------- judge powers: sanctions, freezes, bonuses, ousting ---------- */
function sanText(x){
  var k=x.kind,p=esc(x.player);
  if(k==='deduct')return 'خصم '+x.pts+' نقطة من '+p;
  if(k==='freeze')return 'تجميد '+x.pts+' نقطة من '+p;
  if(k==='bonus')return 'مكافأة '+p+' بـ '+x.pts+' نقطة';
  if(k==='goals')return 'سحب '+x.goals+' هدف من '+p;
  if(k==='oust')return 'إسقاط رئيس الاتحاد '+p;
  return '';
}
function sanState(x){
  if(x.status==='lifted')return 'مُلغى';
  if(x.kind==='freeze')return x.status==='active'?'مجمّدة لحين الحسم':x.status==='withdrawn'?'انسحبت نهائياً':x.status==='returned'?'رجعت':'';
  return '';
}
function sanItem(x,acts){
  var c=x.caseId?S.cases.filter(function(k){return k.id===x.caseId})[0]:null,st=sanState(x),id=esc(x.id);
  var h='<li class="san'+(x.status==='lifted'?' off':'')+'"><div><b>'+sanText(x)+'</b>'+(st?' <span class="tier'+(x.kind==='freeze'&&x.status==='active'?' fz':'')+'">'+st+'</span>':'')+
    '<p class="meta" style="margin:3px 0 0">'+esc(x.reason||'')+(c?' · قضية "'+esc(c.title)+'"':'')+' · '+relTime(x.at)+'</p></div>';
  if(acts&&x.status==='active'){
    if(x.kind==='freeze')h+='<div class="row"><button type="button" class="btn ghost sm" data-act="sanwd" data-id="'+id+'">سحبها نهائياً</button><button type="button" class="btn ghost sm" data-act="sanrt" data-id="'+id+'">إرجاعها</button></div>';
    else if(x.kind!=='oust')h+='<div class="row"><button type="button" class="btn ghost sm" data-act="sanlift" data-id="'+id+'">إلغاء القرار</button></div>';
  }
  return h+'</li>';
}
function seasonSanHTML(from,to){
  var a=S.sanctions.filter(function(x){return x.kind!=='oust'&&x.at>=from&&x.at<=to}).sort(function(x,y){return (y.at||0)-(x.at||0)});
  if(!a.length)return '';
  return '<details class="card"><summary>قرارات القاضي بالموسم ('+a.length+')</summary><ul class="hl">'+a.map(function(x){return sanItem(x,false)}).join('')+'</ul></details>';
}
function caseSanHTML(c){
  var a=S.sanctions.filter(function(x){return x.caseId===c.id&&x.kind==='freeze'&&x.status==='active'});
  if(!a.length)return '';
  return '<p class="eyebrow" style="margin:12px 0 0">نقاط مجمدة لحين الحسم</p><ul class="hl">'+a.map(function(x){return sanItem(x,can('sanction'))}).join('')+'</ul>';
}
function sanToggle(){
  var k=$('#sKind');if(!k)return;var v=k.value;
  $('#sCaseW').hidden=!(v==='freeze'||v==='deduct');
  $('#sAmtL').textContent=v==='goals'?'عدد الأهداف':'عدد النقاط';
}
function renderSan(){
  var el=$('#sanBox');if(!el)return;
  var cap=capture(el),h='';
  if(can('sanction')){
    var ops=S.members.map(function(n){return '<option value="'+esc(n)+'">'+esc(n)+'</option>'}).join('');
    var cs=S.cases.filter(function(c){return c.status!=='ruled'}).map(function(c){return '<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>'}).join('');
    h+='<form id="sanForm" class="card" autocomplete="off"><h3>صلاحيات القاضي</h3><p class="hint">كل قرار ينزل تلقائياً بأخبار الاتحاد.</p>'+
      '<label for="sKind">نوع القرار</label><select id="sKind"><option value="deduct">خصم نقاط</option><option value="freeze">تجميد نقاط لحين الحسم</option><option value="bonus">مكافأة نقاط</option><option value="goals">سحب أهداف</option></select>'+
      '<div id="sPlW"><label for="sPlayer">اللاعب</label><select id="sPlayer">'+ops+'</select></div>'+
      '<div id="sAmtW"><label for="sAmt" id="sAmtL">عدد النقاط</label><input type="number" id="sAmt" min="1" max="99" inputmode="numeric" value="1"></div>'+
      '<div id="sCaseW"><label for="sCase">ربط بقضية (اختياري)</label><select id="sCase"><option value="">بدون</option>'+cs+'</select></div>'+
      '<label for="sWhy">السبب</label><input type="text" id="sWhy" maxlength="200" placeholder="اكتب سبب القرار"><div class="row" style="margin-top:10px"><button class="btn" type="submit">إصدار القرار</button></div></form>';
  }
  var list=S.sanctions.slice().sort(function(a,b){return (b.at||0)-(a.at||0)}).slice(0,20);
  h+='<div class="card"><h3>سجل قرارات القاضي</h3>'+(list.length?'<ul class="hl">'+list.map(function(x){return sanItem(x,can('sanction'))}).join('')+'</ul>':'<p class="empty" style="margin:0">ما صدرت قرارات بعد.</p>')+'</div>';
  el.innerHTML=h;restore(cap);sanToggle();
}
function submitSan(){
  if(!can('sanction'))return;
  var k=$('#sKind').value,why=$('#sWhy').value.trim();
  if(why.length<3){toast('اكتب سبب القرار');return}
  var pl=$('#sPlayer').value,amt=parseInt($('#sAmt').value,10),cid=(k==='freeze'||k==='deduct')?($('#sCase').value||''):'';
  if(!pl){toast('اختر اللاعب');return}
  if(!(amt>0)){toast('اكتب رقم أكبر من صفر');return}
  var c=cid?S.cases.filter(function(x){return x.id===cid})[0]:null,doc={kind:k,player:pl,reason:why,status:'active',by:uid,at:Date.now()};
  if(k==='goals')doc.goals=amt;else doc.pts=amt;
  if(cid)doc.caseId=cid;
  var tx={deduct:'خصم '+amt+' نقطة من '+pl,freeze:'تجميد '+amt+' نقطة من '+pl+' لحين الحسم'+(c?' بقضية "'+c.title+'"':''),bonus:'مكافأة '+pl+' بـ '+amt+' نقطة',goals:'سحب '+amt+' هدف من '+pl}[k];
  run(async function(){
    await db.collection('sanctions').add(doc);
    await postSys('قرار القاضي: '+tx+'. السبب: '+why);
    $('#sWhy').value='';toast('انسجّل القرار');
  });
}
function resolveFreeze(id,how){
  var x=S.sanctions.filter(function(k){return k.id===id})[0];
  if(!x||x.kind!=='freeze'||x.status!=='active'||!can('sanction'))return;
  run(async function(){
    await db.doc('sanctions/'+id).update({status:how,resolvedAt:Date.now()});
    await postSys('قرار القاضي: '+(how==='withdrawn'?'سحب '+x.pts+' نقطة مجمدة من '+x.player+' نهائياً':'إرجاع '+x.pts+' نقطة مجمدة إلى '+x.player)+'.');
  });
}
function liftSan(id){
  var x=S.sanctions.filter(function(k){return k.id===id})[0];
  if(!x||x.status!=='active'||x.kind==='oust'||!can('sanction'))return;
  run(async function(){
    await db.doc('sanctions/'+id).update({status:'lifted',resolvedAt:Date.now()});
    await postSys('قرار القاضي: إلغاء القرار ('+sanText(x).replace(/<[^>]*>/g,'')+').');
  });
}

/* ---------- court ---------- */
function caseNo(c){var a=S.cases.slice().sort(function(x,y){return (x.at||0)-(y.at||0)});for(var i=0;i<a.length;i++)if(a[i].id===c.id)return i+1;return 0}
function cvotes(id){
  var r={agree:0,disagree:0,mine:null};
  S.caseVotes.forEach(function(v){if(v.case!==id)return;if(v.v==='agree')r.agree++;else if(v.v==='disagree')r.disagree++;if(v.uid===uid)r.mine=v.v});
  return r;
}
function verdictText(v){return v==='for'?'الحكم لصالح المشتكي':v==='against'?'الحكم لصالح المشتكى عليه':'رُدّت الشكوى'}
function caseHTML(c){
  var by=playerById(c.by),byN=by?by.name:'لاعب',ruled=c.status==='ruled',me=myPlayer();
  var party=!!me&&(c.by===uid||me.name===c.against);
  var h='<article class="card case"><div class="case-h"><span class="eyebrow" style="margin:0">قضية رقم '+caseNo(c)+'</span><span class="state'+(ruled?' ok':'')+'">'+(ruled?'محسومة':'مفتوحة')+'</span></div>'+
    '<div class="vs-head" style="font-size:1rem;margin-bottom:8px"><span>'+nameTag(byN)+'</span><b>ضد</b><span>'+nameTag(c.against)+'</span></div>'+
    '<h3>'+esc(c.title)+'</h3><p class="case-b">'+esc(c.body)+'</p><p class="meta">'+relTime(c.at)+'</p>'+caseSanHTML(c);
  if(ruled){
    h+='<div class="verdict"><p class="eyebrow">قرار القاضي</p><p class="vtxt">'+verdictText(c.verdict)+'</p><p style="margin:0;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(c.ruling||'')+'</p></div>';
    var cv=cvotes(c.id),tot=cv.agree+cv.disagree,why=party?'أنت طرف بالقضية، ما تصوّت على حكمها.':whyNot('caseVote'),dis=why?' disabled':'';
    h+='<div class="cvote"><p class="eyebrow">تصويت الاتحاد على الحكم</p><div class="cands"><button type="button" class="cand sm'+(cv.mine==='agree'?' on':'')+'" data-act="cv" data-id="'+esc(c.id)+'" data-v="agree"'+dis+'>أؤيد الحكم</button><button type="button" class="cand sm'+(cv.mine==='disagree'?' on':'')+'" data-act="cv" data-id="'+esc(c.id)+'" data-v="disagree"'+dis+'>أعارض الحكم</button></div>'+
      barRow('مؤيدين',cv.agree,tot,cv.agree>=cv.disagree&&cv.agree>0)+barRow('معارضين',cv.disagree,tot,cv.disagree>cv.agree)+(why?'<p class="hint" style="margin:10px 0 0">'+why+'</p>':'')+'</div>';
  }else if(can('rule')){
    h+='<form class="ruleForm" data-id="'+esc(c.id)+'" autocomplete="off"><label for="rv_'+esc(c.id)+'">الحكم</label><select id="rv_'+esc(c.id)+'"><option value="for">لصالح المشتكي</option><option value="against">لصالح المشتكى عليه</option><option value="dismiss">ردّ الشكوى</option></select><label for="rt_'+esc(c.id)+'">تعليل القرار</label><textarea id="rt_'+esc(c.id)+'" rows="3" maxlength="500" placeholder="اشرح سبب الحكم"></textarea><div class="row" style="margin-top:10px"><button class="btn" type="submit">إصدار الحكم</button></div></form>';
  }
  var canDel=can('rule')||(c.by===uid&&!ruled);
  if(canDel)h+='<div class="row" style="margin-top:10px"><button type="button" class="btn ghost sm" data-act="delcase" data-id="'+esc(c.id)+'">'+(ruled||c.by!==uid?'حذف القضية':'سحب الشكوى')+'</button></div>';
  return h+'</article>';
}
RENDER.court=function(){
  var cap=S.roles.captain?playerById(S.roles.captain):null;
  $('#judgeCard').innerHTML='<div class="judge-in">'+(cap?avatar(cap.name,'lg'):'<span class="av lg ph">'+ICON.gavel+'</span>')+'<div><p class="eyebrow">قاضي الاتحاد</p><h2 class="judge-n">'+esc(cap?cap.name:'القائد')+'</h2><p class="hint" style="margin:0">يستلم الشكاوي ويصدر الأحكام، والكل يصوّت على الحكم.</p></div></div>';
  var n={open:0,ruled:0};S.cases.forEach(function(c){n[c.status==='ruled'?'ruled':'open']++});
  $('#filters').innerHTML=[['open','مفتوحة'],['ruled','محسومة']].map(function(f){return '<button type="button" data-act="cf" data-f="'+f[0]+'" aria-pressed="'+(caseFilter===f[0])+'">'+f[1]+' <span class="num">'+n[f[0]]+'</span></button>'}).join('');
  var nb=$('#newCaseBtn');nb.disabled=!can('file');nb.title=whyNot('file');
  var cf=$('#caseForm');cf.hidden=!(showCaseForm&&can('file'));
  var el=$('#cases'),cap2=capture(el);
  var list=S.cases.filter(function(c){return (c.status==='ruled'?'ruled':'open')===caseFilter}).sort(function(a,b){return (b.at||0)-(a.at||0)});
  el.innerHTML=list.length?list.map(caseHTML).join(''):'<div class="card"><p class="empty" style="margin:0">'+(caseFilter==='open'?'ما اكو شكاوي مفتوحة.':'ما اكو أحكام بعد.')+'</p></div>';
  restore(cap2);
  renderSan();
};
function openCaseForm(){
  if(!can('file')){toast(whyNot('file'));return}
  var me=myPlayer(),sel=$('#cDef');
  sel.innerHTML=S.members.filter(function(x){return x!==me.name}).map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+'</option>'}).join('');
  if(!sel.options.length){toast('ما اكو لاعبين غيرك للشكوى عليهم');return}
  showCaseForm=true;RENDER.court();
}
function submitCase(){
  if(!can('file'))return;
  var against=$('#cDef').value,title=$('#cTitle').value.trim(),body=$('#cBody').value.trim();
  if(!against||!title||body.length<3){toast('اكتب العنوان والتفاصيل');return}
  run(function(){return db.collection('cases').add({by:uid,against:against,title:title,body:body,status:'open',at:Date.now()}).then(function(){
    $('#cTitle').value='';$('#cBody').value='';showCaseForm=false;caseFilter='open';RENDER.court();toast('انرفعت الشكوى للقاضي');
  })});
}
function ruleCase(f){
  if(!can('rule'))return;
  var id=f.dataset.id,v=$('#rv_'+id).value,t=$('#rt_'+id).value.trim(),c=S.cases.filter(function(x){return x.id===id})[0];
  if(!c)return;
  if(t.length<3){toast('اكتب تعليل القرار');return}
  run(async function(){
    await db.doc('cases/'+id).update({status:'ruled',verdict:v,ruling:t,rby:uid,rat:Date.now()});
    await postSys('حكم القاضي بقضية "'+c.title+'": '+verdictText(v)+'.');
    caseFilter='ruled';toast('انصدر الحكم');
  });
}
function castCV(id,v){
  var c=S.cases.filter(function(x){return x.id===id})[0],me=myPlayer();
  if(!c||!me||c.by===uid||me.name===c.against||!can('caseVote'))return;
  run(function(){return db.doc('caseVotes/'+id+'_'+uid).set({case:id,uid:uid,v:v,at:Date.now()})});
}
function delCase(id){
  run(async function(){
    await db.doc('cases/'+id).delete();
    var a=S.caseVotes.filter(function(v){return v.case===id});
    for(var i=0;i<a.length;i++)await db.doc('caseVotes/'+a[i].id).delete();
  });
}

/* ---------- cards ---------- */
function cardFrame(uid){
  var pts=[[50,0],[86,4],[100,8.5],[100,71],[94,81],[50,100],[6,81],[0,71],[0,8.5],[14,4]];
  function poly(i){var k=1-i;return pts.map(function(p){return (50+(p[0]-50)*k).toFixed(2)+','+(50+(p[1]-50)*k).toFixed(2)}).join(' ')}
  return '<svg class="frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fg'+uid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--m1)"/><stop offset=".5" style="stop-color:var(--m2)"/><stop offset="1" style="stop-color:var(--m1)"/></linearGradient></defs><polygon points="'+poly(.045)+'" fill="none" stroke="url(#fg'+uid+')" stroke-width="1.6" vector-effect="non-scaling-stroke"/><polygon points="'+poly(.085)+'" fill="none" stroke="url(#fg'+uid+')" stroke-width=".8" vector-effect="non-scaling-stroke" opacity=".8"/></svg>';
}
RENDER.cards=function(){
  var el=$('#cardsBody');
  if(!S.members.length){el.innerHTML='<div class="card"><p class="empty" style="margin:0">لما يسجل اللاعبين أسماءهم تطلع بطاقاتهم هنا.</p></div>';return}
  var g=stats();
  var list=S.members.map(function(n){return {n:n,s:g(n),r:ratingOf(n)}}).sort(function(a,b){return b.r.o-a.r.o||a.n.localeCompare(b.n,'ar')});
  var leg='<div class="tleg">'+TIERS.slice().reverse().map(function(t){return '<span class="tl '+t.k+'"><i></i>'+t.n+' '+(t.k==='red'?'من 110':t.k==='diamond'?'101 - 109':t.k==='bronze'?'تحت 65':t.min+' وأكثر')+'</span>'}).join('')+'</div>';
  function st(v,l){return '<div class="stt"><b class="num">'+v+'</b><span>'+l+'</span></div>'}
  el.innerHTML=leg+'<div class="cards">'+list.map(function(c,ci){
    var s=c.s,r=c.r,ab=awardCounts(c.n);
    var tr=r.d==null?'':'<span class="trend '+(r.d>0?'up':r.d<0?'dn':'eq')+'">'+(r.d>0?'▲ +'+r.d:r.d<0?'▼ '+r.d:'● 0')+'</span>';
    var T=r.tier;
    var tpl=true,tc=trophiesOf(c.n);
    return '<div class="pcw '+T.k+(tpl?' tpl':'')+'"><article class="pc"><div class="pc-in"></div><i class="pc-ring"></i>'+
      '<div class="pc-left"><div class="pc-b1"><span class="ovr num'+(String(r.o).length>2?' l3':'')+'">'+r.o+'</span><span class="tname">'+T.n+'</span></div><i class="hl"></i>'+
      '<div class="pc-b2"><div class="pc-cup'+(tc?(tc>9?' big':''):' z')+'"><img src="'+CUP_IMG+'" alt=""><b class="num">'+tc+'</b></div></div><i class="hl"></i>'+
      '<div class="pc-b3"><svg class="pc-crest" viewBox="0 0 64 72" aria-hidden="true"><path d="M32 3 8 11v22c0 17 10 30 24 36 14-6 24-19 24-36V11z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="34" r="11" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 27l6 4.5-2.3 7h-7.4l-2.3-7z" fill="currentColor"/></svg><span class="pc-st">'+new Array(T.stars+1).join('\u2605')+'</span>'+(titleTag(c.n)||'<span class="ttl">'+T.rib+'</span>')+'</div></div>'+(tr?'<div class="pc-trend">'+tr+'</div>':'')+
      '<div class="pc-photo'+(/^data:image\/(webp|png)/.test(S.photoBy[c.n]||'')?' cut':'')+'">'+avatar(c.n,'lg')+'</div>'+
      '<h3 class="fn">'+esc(c.n)+'</h3><i class="fnl"></i>'+
      '<div class="pc-stats"><div class="fcol">'+st(s.p,'مباريات')+st(s.w,'فوز')+st(s.l,'خسارة')+'</div><div class="fcol">'+st(s.gf,'أهداف')+st(tc,'بطولات')+st(ab.ball,'كرة ذهبية')+'</div></div></article></div>';
  }).join('')+'</div>';
};

/* ---------- admin ---------- */
function sw(on,attrs,label,dis){return '<button type="button" class="sw" role="switch" aria-checked="'+on+'" aria-label="'+esc(label)+'" '+attrs+(dis?' disabled':'')+'><i></i></button>'}
RENDER.admin=function(){
  var cap=myRole()==='captain';
  var rows=S.players.slice().sort(function(a,b){return (a.at||0)-(b.at||0)}).map(function(p){
    var r=roleOfId(p.id),ctl='';
    if(r==='captain')ctl='<span class="rb cap" style="margin:0">القائد</span>';
    else ctl='<span class="hint" style="margin:0">مساعد</span>'+sw(r==='assistant','data-act="ast" data-id="'+esc(p.id)+'"','مساعد: '+p.name,!cap);
    return '<li><span class="who">'+avatar(p.name)+esc(p.name)+'</span><span class="row" style="align-items:center;flex-wrap:nowrap">'+ctl+'</span></li>';
  }).join('');
  var pr=FEATS.map(function(f){
    return '<tr><td>'+f[1]+'</td><td>'+sw(effPerm('player',f[0]),'data-act="perm" data-r="player" data-k="'+f[0]+'"','لاعب: '+f[1],false)+'</td><td>'+sw(effPerm('assistant',f[0]),'data-act="perm" data-r="assistant" data-k="'+f[0]+'"','مساعد: '+f[1],false)+'</td></tr>';
  }).join('');
  $('#adminBody').innerHTML=
    '<div class="card"><h3>الفريق الإداري</h3><p class="hint" style="margin-bottom:0">'+(cap?'اختر المساعدين من القائمة.':'القائد فقط يختار المساعدين.')+'</p><ul class="plist">'+(rows||'<li class="hint">ما اكو لاعبين مسجلين بعد.</li>')+'</ul></div>'+
    '<div class="card"><h3>الصلاحيات</h3><p class="hint" style="margin-bottom:0">القائد عنده كل الصلاحيات دائماً. التغيير يسري فوراً على الكل.</p><table class="ptab"><thead><tr><th>الصلاحية</th><th>لاعب</th><th>مساعد</th></tr></thead><tbody>'+pr+'</tbody></table><div class="row" style="margin-top:14px"><button type="button" class="btn ghost sm" data-act="permreset">رجّع الافتراضي</button></div></div>';
};
function togglePerm(r,k){
  if(!canManage())return;
  var np={player:{},assistant:{}};
  ['player','assistant'].forEach(function(rr){FEATS.forEach(function(f){np[rr][f[0]]=effPerm(rr,f[0])})});
  np[r][k]=!effPerm(r,k);
  run(function(){return db.doc('settings/perms').set(np)});
}
function toggleAssistant(id){
  if(myRole()!=='captain')return;
  var a=(S.roles.assistants||[]).slice(),i=a.indexOf(id);
  if(i>=0)a.splice(i,1);else a.push(id);
  run(function(){return db.doc('settings/roles').set({captain:S.roles.captain||uid,assistants:a})});
}

/* ---------- me ---------- */
RENDER.me=function(){
  var el=$('#meBody'),cap=capture(el),me=myPlayer(),h='';
  if(me){
    var r=roleOfId(uid),role=myRole();
    h+='<div class="card"><div class="prof">'+avatar(me.name,'lg')+'<div><p class="prof-n">'+esc(me.name)+'</p><p class="hint" style="margin:0">'+(role==='captain'?'القائد':role==='assistant'?'مساعد':'لاعب')+'</p></div></div>';
    if(editingName)h+='<form id="nameForm" class="row" style="margin-top:14px" autocomplete="off"><input type="text" id="nameEdit" maxlength="30" value="'+esc(me.name)+'" aria-label="اسمك الجديد"><button class="btn" type="submit">حفظ</button><button type="button" class="btn ghost" data-act="cancelname">إلغاء</button></form>';
    else h+='<div class="row" style="margin-top:14px"><button type="button" class="btn ghost sm" data-act="editname">تغيير الاسم</button><button type="button" class="btn ghost sm" data-act="photo">تغيير الصورة</button><button type="button" class="btn ghost sm" data-act="logout">تسجيل الخروج</button></div>'+(me.login&&me.login!==me.name?'<p class="hint" style="margin:10px 0 0">اسم الدخول عندك يبقى: '+esc(me.login)+'</p>':'');
    h+='</div>';
  }
  if(me){
    var ps=pushSupported(),on=pushOn(),pn='';
    if(!window.VAPID_OK())pn='الإشعارات تحتاج إعداد مفتاح VAPID (راجع ملف PUSH-SETUP).';
    else if(!ps)pn='هالمتصفح ما يدعم الإشعارات.';
    else if(isIOS()&&!isStandalone())pn='بالآيفون ثبّت التطبيق على الشاشة الرئيسية (مشاركة ← Add to Home Screen) وافتحه منها، وبعدين فعّل الإشعارات.';
    else if(typeof Notification!=='undefined'&&Notification.permission==='denied')pn='الإشعارات ممنوعة لهالموقع. فعّلها من إعدادات المتصفح.';
    else pn=on?'الإشعارات شغالة على هالجهاز: نتائج، جوائز، أحكام وشكاوي.':'فعّلها حتى توصلك النتائج والأحكام والانتخابات وهذا التطبيق مسكّر. تصل بتأخير دقائق.';
    h+='<div class="card"><h3>الإشعارات</h3><p class="hint">'+pn+'</p>'+(ps&&!(isIOS()&&!isStandalone())?'<div class="row"><button type="button" class="btn'+(on?' ghost':'')+'" data-act="'+(on?'pushoff':'pushon')+'"'+(pushBusy?' disabled':'')+'>'+(on?'أوقف الإشعارات':'فعّل الإشعارات')+'</button></div>':'')+'</div>';
  }
  if(me)h+='<form id="pinForm" class="card reg" autocomplete="off"><h3>تغيير الرمز السري</h3><input type="password" id="pinOld" inputmode="numeric" maxlength="6" placeholder="الرمز الحالي" autocomplete="current-password"><input type="password" id="pinNew" inputmode="numeric" maxlength="6" placeholder="الرمز الجديد (6 أرقام)" autocomplete="new-password"><button class="btn" type="submit">غيّر الرمز</button></form>';
  h+='<div class="card"><h3>ألوان التطبيق</h3><p class="hint" style="margin-bottom:0">يتغير عندك بس، ما يتأثر الباقين.</p><div class="skins">'+
    SKINS.map(function(s){return '<button type="button" class="skin" data-act="skin" data-k="'+s[0]+'" aria-pressed="'+(skin===s[0])+'"><span class="dots"><i style="background:'+s[2]+'"></i><i style="background:'+s[3]+'"></i></span>'+s[1]+'</button>'}).join('')+'</div></div>';
  el.innerHTML=h;restore(cap);
  if(editingName){var ne=$('#nameEdit');if(ne&&document.activeElement!==ne)ne.focus()}
};
function saveName(){
  var me=myPlayer();if(!me)return;
  var name=$('#nameEdit').value.replace(/\s+/g,' ').trim();if(!name)return;
  if(S.players.some(function(p){return p.name===name&&p.id!==uid})){toast('هالاسم أخذه شخص ثاني');return}
  run(function(){return db.doc('players/'+uid).update({name:name}).then(function(){editingName=false;toast('انحفظ الاسم');renderAll()})});
}
function resizePhoto(file,size){
  return new Promise(function(res,rej){
    var img=new Image(),url=URL.createObjectURL(file);
    img.onload=function(){
      if(/image\/(png|webp)/.test(file.type)){
        var k=Math.min(1,420/img.height),cw=Math.round(img.width*k),ch=Math.round(img.height*k),cc=document.createElement('canvas');
        cc.width=cw;cc.height=ch;cc.getContext('2d').drawImage(img,0,0,cw,ch);
        URL.revokeObjectURL(url);var wp=cc.toDataURL('image/webp',.88);res(/^data:image\/webp/.test(wp)?wp:cc.toDataURL('image/png'));return;
      }
      var s=Math.min(img.width,img.height),c=document.createElement('canvas');
      c.width=c.height=size;
      c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,size,size);
      URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.82));
    };
    img.onerror=function(){URL.revokeObjectURL(url);rej(new Error('img'))};
    img.src=url;
  });
}
function savePhoto(file){
  if(!registered())return;
  resizePhoto(file,144).then(function(d){
    run(function(){return db.doc('players/'+uid).update({photo:d}).then(function(){toast('انحفظت الصورة')})});
  },function(){toast('ما كدرت أقرأ هالصورة، جرب صورة ثانية')});
}
function regPick(file){
  resizePhoto(file,144).then(function(d){
    regPhoto=d;var p=$('#regPrev');if(p)p.innerHTML='<img class="av lg" src="'+esc(d)+'" alt="">';
  },function(){toast('ما كدرت أقرأ هالصورة، جرب صورة ثانية')});
}
function register(){
  if(!uid)return;
  var name=$('#regName').value.replace(/\s+/g,' ').trim();
  if(!name){toast('اكتب اسمك');return}
  if(S.players.some(function(p){return p.name===name&&p.id!==uid})){toast('هالاسم أخذه شخص ثاني');return}
  run(function(){return db.doc('players/'+uid).set({name:name,login:name,photo:regPhoto||null,at:Date.now()}).then(function(){toast('أهلاً '+name)})});
}

/* ---------- events ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-tab],[data-act],[data-g]');if(!t)return;
  var d=t.dataset;
  if(d.g){var g=GROUPS.filter(function(x){return x.k===d.g})[0];go(lastLeaf[g.k]&&leavesOf(g).indexOf(lastLeaf[g.k])>=0?lastLeaf[g.k]:g.leaves[0]);return}
  if(d.tab){go(d.tab);return}
  switch(d.act){
    case 'rm':removeMember(d.name);break;
    case 'rmp':run(function(){return db.doc('players/'+d.id).delete()});break;
    case 'bv':castB(d.name);break;
    case 'awclose':armed(t,'تأكيد إعلان الجوائز؟',closeAwards);break;
    case 'supstart':startSuper();break;
    case 'supclr':clearSuper(d.st);break;
    case 'cupsel':cupSel[d.name]=cupSel[d.name]===false;RENDER.cup();break;
    case 'cupstart':if(S.cup)armed(t,'تأكيد؟ الكأس الحالية تنمسح من الشاشة',startCup);else startCup();break;
    case 'clr':clearRes(+d.r,+d.i);break;
    case 'dayclr':if(S.draw&&S.draw.id&&can('cupManage')){var di=d.i;run(function(){return db.doc('dayRes/'+S.draw.id+'_'+di).delete()})}break;
    case 'seasonstart':{var ls0=lastSeason();if(ls0&&(!S.superCur||S.superCur.sid!==ls0.id))armed(t,'كأس السوبر ما انلعبت. ابدأ بأي حال؟',startSeason);else startSeason()}break;
    case 'seasonend':armed(t,'تأكيد إنهاء الموسم؟',endSeason);break;
    case 'like':toggleLike(d.id);break;
    case 'thread':openThreads[d.id]=!openThreads[d.id];RENDER.news();break;
    case 'delpost':armed(t,'؟',function(){delPost(d.id)});break;
    case 'delrep':run(function(){return db.doc('replies/'+d.id).delete()});break;
    case 'cf':caseFilter=d.f;RENDER.court();break;
    case 'cv':castCV(d.id,d.v);break;
    case 'sanwd':armed(t,'تأكيد السحب النهائي؟',function(){resolveFreeze(d.id,'withdrawn')});break;
    case 'sanrt':resolveFreeze(d.id,'returned');break;
    case 'sanlift':armed(t,'تأكيد الإلغاء؟',function(){liftSan(d.id)});break;
    case 'delcase':armed(t,'تأكيد الحذف؟',function(){delCase(d.id)});break;
    case 'cancelcase':showCaseForm=false;RENDER.court();break;
    case 'ast':toggleAssistant(d.id);break;
    case 'perm':togglePerm(d.r,d.k);break;
    case 'permreset':armed(t,'تأكيد؟',function(){run(function(){return db.doc('settings/perms').set({})})});break;
    case 'editname':editingName=true;RENDER.me();break;
    case 'cancelname':editingName=false;RENDER.me();break;
    case 'photo':$('#photoIn').click();break;
    case 'regphoto':var rf=$('#regFile');if(rf)rf.click();break;
    case 'skin':applySkin(d.k);try{localStorage.setItem('fifaSkin',d.k)}catch(x){}RENDER.me();drawWheel();break;
    case 'pushon':enablePush();break;
    case 'pushoff':disablePush();break;
    case 'logout':doLogout();break;
    case 'authmode':authMode=d.m;gateState='';renderAll();break;
    case 'reload':try{location.reload()}catch(x){}break;
  }
});
document.addEventListener('submit',function(e){
  var f=e.target;e.preventDefault();
  if(f.id==='addForm'){var i=$('#nameIn');addMember(i.value);i.value='';i.focus()}
  else if(f.id==='regForm')register();
  else if(f.id==='authForm')doAuth(f);
  else if(f.id==='pinForm')changePin(f);
  else if(f.id==='nameForm')saveName();
  else if(f.id==='caseForm')submitCase();
  else if(f.id==='sanForm')submitSan();
  else if(f.classList.contains('resForm')){if(f.dataset.kind==='day')saveDay(f);else if(f.dataset.kind==='super')saveSuper(f);else saveResult(f)}
  else if(f.classList.contains('repForm'))sendReply(f);
  else if(f.classList.contains('ruleForm'))ruleCase(f);
});
document.addEventListener('change',function(e){
  var t=e.target,f=t.files&&t.files[0];
  if(t.id==='stP'){stSel.p=t.value;RENDER.stats()}
  else if(t.id==='stA'){stSel.a=t.value;RENDER.stats()}
  else if(t.id==='stB'){stSel.b=t.value;RENDER.stats()}
  else if(t.id==='sKind'){sanToggle()}
  else if(t.id==='photoIn'){t.value='';if(f)savePhoto(f)}
  else if(t.id==='regFile'){t.value='';if(f)regPick(f)}
});
$('#postBtn').addEventListener('click',newPost);
$('#postIn').addEventListener('input',updCount);
$('#newCaseBtn').addEventListener('click',openCaseForm);
$('#copyBtn').addEventListener('click',copySchedule);
$('#resetBtn').addEventListener('click',function(e){
  armed(e.currentTarget,'تأكيد المسح؟',function(){run(function(){return db.doc('draw/state').set({pool:[],matches:[],pending:null,bye:null,at:Date.now()})})});
});
window.addEventListener('hashchange',function(){showTab(location.hash.slice(1))});
window.addEventListener('resize',function(){if(tab==='draw')drawWheel()});

/* ---------- boot ---------- */
buildNav();
showTab(location.hash.slice(1)||'news');
renderAll();

function snap(ref,fn){
  return ref.onSnapshot(function(s){
    if(!s.metadata.fromCache){loaded=true;if(!sticky)banner('')}
    fn(s);renderAll();
  },function(err){console.warn(err);banner('انقطع الاتصال بالبيانات المشتركة. أعد فتح الصفحة.')});
}
function docs(q){return q.docs.map(function(d){var o=Object.assign({},d.data());o.id=d.id;return o})}
function one(s){return s.exists?s.data():null}

function subscribe(){
  setTimeout(function(){if(!loaded&&!sticky)banner('تعذر الوصول للبيانات حالياً. تأكد من الاتصال.')},10000);
  snap(db.collection('players'),function(q){S.players=docs(q);plLoaded=true});
  snap(db.doc('settings/roles'),function(s){S.roles=one(s)||{};rolesLoaded=true});
  snap(db.doc('settings/perms'),function(s){S.perms=one(s)||{}});
  snap(db.doc('members/list'),function(s){S.manual=(s.exists&&s.data().names)||[]});
  snap(db.doc('draw/state'),function(s){S.draw=one(s)});
  snap(db.doc('super/current'),function(s){S.superCur=one(s)});
  snap(db.collection('superRes'),function(q){S.superRes=docs(q)});
  snap(db.collection('supers'),function(q){S.supers=docs(q)});
  snap(db.collection('awards'),function(q){S.awards=docs(q)});
  snap(db.collection('bVotes'),function(q){S.bVotes=docs(q)});
  snap(db.doc('cup/current'),function(s){S.cup=one(s)});
  snap(db.collection('cupRes'),function(q){S.cupRes=docs(q)});
  snap(db.collection('champions'),function(q){S.champs=docs(q)});
  snap(db.collection('posts'),function(q){S.posts=docs(q)});
  snap(db.collection('likes'),function(q){S.likes=docs(q)});
  snap(db.collection('replies'),function(q){S.replies=docs(q)});
  snap(db.collection('cases'),function(q){S.cases=docs(q)});
  snap(db.collection('caseVotes'),function(q){S.caseVotes=docs(q)});
  snap(db.doc('season/current'),function(s){S.season=one(s)});
  snap(db.collection('seasons'),function(q){S.seasons=docs(q)});
  snap(db.collection('dayRes'),function(q){S.dayRes=docs(q)});
  snap(db.collection('sanctions'),function(q){S.sanctions=docs(q)});
}
(function(){
  var cfg=window.FIREBASE_CONFIG;
  if(!window.firebase||!cfg||!cfg.apiKey||/PASTE|YOUR/i.test(cfg.apiKey)){configMissing=true;booted=true;renderAll();return}
  firebase.initializeApp(cfg);
  auth=firebase.auth();db=firebase.firestore();
  try{auth.languageCode='ar'}catch(e){}
  try{db.enablePersistence({synchronizeTabs:true}).catch(function(){})}catch(e){}
  var subscribed=false;
  auth.onAuthStateChanged(function(u){
    booted=true;
    if(!u){uid=null;renderAll();return}
    uid=u.uid;meDefault=u.displayName||'';
    if(!subscribed){subscribed=true;subscribe();refreshPush()}
    renderAll();
  });
})();
})();
