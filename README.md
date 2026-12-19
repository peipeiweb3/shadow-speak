# shadow-speak
<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>シャドスピ – 英語シャドーイング＆スピーキング</title>
<style>
:root{--bg:#f6f7fb;--card:#fff;--tx:#1d2433;--sub:#6b7488;--pri:#2f5bea;--pri-t:#fff;--ok:#1a9f5b;--ng:#d6455d;--bd:#e3e6ef;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#10131a;--card:#1a1f2b;--tx:#e8ebf3;--sub:#8e98ae;--pri:#6c8cff;--pri-t:#0b1020;--ok:#4cd68b;--ng:#ff7a8e;--bd:#2a3142}}
:root[data-theme="dark"]{--bg:#10131a;--card:#1a1f2b;--tx:#e8ebf3;--sub:#8e98ae;--pri:#6c8cff;--pri-t:#0b1020;--ok:#4cd68b;--ng:#ff7a8e;--bd:#2a3142}
html{scroll-padding-top:env(safe-area-inset-top,0px)}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--tx);font-family:-apple-system,"Hiragino Sans","Noto Sans JP",system-ui,sans-serif;line-height:1.6}
.app{max-width:480px;margin:0 auto;padding:16px}
h1{font-size:18px;margin:4px 0 12px}
.stats{display:flex;gap:8px;margin-bottom:12px}
.stat{flex:1;background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:8px 12px}
.stat b{display:block;font-size:20px}.stat span{font-size:12px;color:var(--sub)}
.tabs{display:flex;background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:4px;margin-bottom:12px}
.tab{flex:1;border:0;background:none;color:var(--sub);padding:10px;border-radius:9px;font-size:15px;font-weight:600}
.tab.on{background:var(--pri);color:var(--pri-t)}
.card{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:20px}
.cnt{font-size:12px;color:var(--sub)}
.en{font-size:22px;font-weight:600;margin:12px 0 4px;min-height:70px}
.en.hide{filter:blur(9px);user-select:none}
.ja{color:var(--sub);font-size:14px;margin-bottom:16px}
.row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
button.b{flex:1;min-width:90px;border:1px solid var(--bd);background:var(--card);color:var(--tx);padding:12px;border-radius:12px;font-size:15px;font-weight:600}
button.p{background:var(--pri);color:var(--pri-t);border-color:var(--pri)}
button.b.on{border-color:var(--pri);color:var(--pri)}
.big{width:100%;padding:16px;font-size:17px}
.step{font-size:13px;color:var(--sub);margin:14px 0 4px}
.res{margin-top:14px;padding:14px;border-radius:12px;background:var(--bg)}
.score{font-size:32px;font-weight:700}
.w-ok{color:var(--ok)}.w-ng{color:var(--ng);text-decoration:underline}
textarea{width:100%;border:1px solid var(--bd);border-radius:12px;padding:10px;background:var(--bg);color:var(--tx);font-size:16px;font-family:inherit}
.note{font-size:12px;color:var(--sub);margin-top:10px}
</style>
</head>
<body>
<div class="app">
  <h1>🎧 シャドスピ</h1>
  <div class="stats">
    <div class="stat"><b id="sToday">0</b><span>今日の練習数</span></div>
    <div class="stat"><b id="sStreak">0</b><span>連続日数</span></div>
  </div>
  <div class="tabs">
    <button class="tab on" id="t1">シャドーイング</button>
    <button class="tab" id="t2">スピーキング</button>
  </div>
  <div id="view"></div>
</div>
<script>
var SH=[
{en:"I’d like to make a reservation for two at seven.",ja:"7時に2名で予約をお願いしたいです。"},
{en:"Could you tell me how to get to the station?",ja:"駅までの行き方を教えていただけますか。"},
{en:"I’ve been studying English for about a year.",ja:"英語を約1年間勉強しています。"},
{en:"It depends on the weather, but I usually walk to work.",ja:"天気次第ですが、普段は歩いて通勤します。"},
{en:"I think we should postpone the meeting until next week.",ja:"会議は来週まで延期すべきだと思います。"},
{en:"Thanks for waiting. I’m sorry it took so long.",ja:"お待たせしました。時間がかかってすみません。"}];
var SP=[
{ja:"自己紹介をしてください。",en:"Hi, my name is Yuki. I work at a software company in Tokyo. In my free time, I enjoy running and reading."},
{ja:"昨日は何をしましたか？",en:"Yesterday I worked from home in the morning, and then I went to the gym after work."},
{ja:"週末の予定を教えてください。",en:"This weekend I’m going to visit my parents and have dinner with them."},
{ja:"好きな食べ物とその理由は？",en:"I like ramen because it is warm, filling, and there are so many different styles."},
{ja:"なぜ英語を勉強しているのですか？",en:"I’m studying English because I want to communicate with my coworkers overseas."},
{ja:"最近ハマっていることは？",en:"Recently I’ve been into cooking. I try a new recipe every weekend."}];
var tab=1,i=0,j=0,rate=0.85,hide=false,heard="",res=null,rec=null,listening=false;
var $=function(id){return document.getElementById(id)};
function load(){try{return JSON.parse(localStorage.getItem("shadospi")||"{}")}catch(e){return{}}}
function save(o){try{localStorage.setItem("shadospi",JSON.stringify(o))}catch(e){}}
function day(d){return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function stats(bump){
  var o=load(),t=day(new Date()),y=new Date();y.setDate(y.getDate()-1);
  if(o.date!==t){o.streak=(o.date===day(y))?(o.streak||0):0;o.date=t;o.count=0;o.counted=false}
  if(bump){o.count=(o.count||0)+1;if(!o.counted){o.streak=(o.streak||0)+1;o.counted=true}}
  save(o);$("sToday").textContent=o.count||0;$("sStreak").textContent=o.streak||0;
}
function msg(t){var m=$("msg");if(m)m.textContent=t}
function speak(t){
  if(!("speechSynthesis" in window)){msg("この環境では音声再生に対応していません。");return}
  try{
    var ss=window.speechSynthesis;ss.cancel();ss.resume();
    var u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=rate;u.volume=1;
    var vs=ss.getVoices();
    var v=vs.filter(function(x){return x.lang&&x.lang.replace("_","-").indexOf("en-US")===0})[0]||vs.filter(function(x){return x.lang&&x.lang.indexOf("en")===0})[0];
    if(v)u.voice=v;
    u.onstart=function(){msg("再生中…")};
    u.onend=function(){msg("")};
    u.onerror=function(e){if(e.error!=="interrupted"&&e.error!=="canceled")msg("音声を再生できませんでした（"+e.error+"）。ブラウザで直接開くと改善する場合があります。")};
    window._u=u;
    setTimeout(function(){ss.speak(u)},80);
  }catch(e){msg("音声エラー: "+e.message)}
}
try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=function(){}}catch(e){}
function norm(s){return s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9\s]/g,"").split(/\s+/).filter(Boolean)}
function score(model,said){
  var set={};norm(said).forEach(function(w){set[w]=1});
  var words=model.replace(/[’]/g,"’").split(/\s+/),ok=0,html=words.map(function(w){
    var n=norm(w)[0]||"";var hit=!n||set[n];if(n&&hit)ok++;
    return '<span class="'+(hit?"w-ok":"w-ng")+'">'+w+"</span>"}).join(" ");
  var total=words.filter(function(w){return norm(w).length}).length||1;
  return{pct:Math.round(ok/total*100),html:html};
}
function render(){
  $("t1").className="tab"+(tab===1?" on":"");$("t2").className="tab"+(tab===2?" on":"");
  var v=$("view");
  if(tab===1){
    var s=SH[i];
    v.innerHTML='<div class="card"><div class="cnt">'+(i+1)+" / "+SH.length+'</div>'+
    '<div class="en'+(hide?" hide":"")+'" id="en">'+s.en+'</div><div class="ja">'+s.ja+'</div>'+
    '<div class="step">① 速度を選ぶ</div><div class="row">'+
    [0.7,0.85,1].map(function(r){return '<button class="b'+(rate===r?" on":"")+'" data-r="'+r+'">×'+r+'</button>'}).join("")+'</div>'+
    '<div class="step">② 聞く → ③ 少し遅れて声に出す</div>'+
    '<button class="b p big" id="play">▶ 音声を再生</button><div class="note" id="msg">音が出ない場合は、マナーモードを解除して音量を確認してください。</div>'+
    '<div class="row"><button class="b" id="tg">'+(hide?"👁 英文を表示":"🙈 英文を隠す")+'</button></div>'+
    '<div class="step">④ 録音して聞き直す・フィードバック</div><button class="b big'+(recording?" p":"")+'" id="rec">'+(recording?"⏹ 録音を止める":"🎙 録音する")+'</button><div class="note" id="msg3"></div><div id="fb"></div>'+
    '<div class="step">⑤ 言えましたか？</div><div class="row">'+
    '<button class="b" id="again">もう一度</button><button class="b p" id="done">言えた！次へ</button></div></div>';
    v.querySelectorAll("[data-r]").forEach(function(b){b.onclick=function(){rate=parseFloat(b.dataset.r);render()}});
    $("play").onclick=function(){speak(s.en)};
    $("tg").onclick=function(){hide=!hide;render()};
    $("again").onclick=function(){speak(s.en)};
    $("rec").onclick=toggleRec;showFb();
    $("done").onclick=function(){if(recording)return;stats(true);i=(i+1)%SH.length;recURL=null;fbd=null;fbText="";render()};
  }else{
    var q=SP[j];
    v.innerHTML='<div class="card"><div class="cnt">'+(j+1)+" / "+SP.length+'</div>'+
    '<div class="en" style="font-size:20px">'+q.ja+'</div><div class="ja">英語で答えてみましょう</div>'+
    '<button class="b p big" id="mic">'+(listening?"⏹ 停止":"🎤 話す")+'</button>'+
    '<div class="note" id="msg2"></div><div class="step">マイクが使えない場合は、キーボードの🎤（音声入力）でも入力できます</div>'+
    '<textarea id="ta" rows="2" placeholder="Type your answer in English">'+heard+'</textarea>'+
    '<div class="row"><button class="b" id="chk">採点する</button><button class="b" id="model">模範解答を聞く</button></div>'+
    '<div id="out"></div>'+
    '<div class="row"><button class="b" id="next">次の質問 ▶</button></div></div>';
    if(res)showRes(q);
    if(err){msg2(errText(err));err=""}
    $("ta").oninput=function(){heard=this.value};
    $("mic").onclick=toggleMic;
    $("chk").onclick=function(){heard=$("ta").value;if(!heard.trim())return;res=score(q.en,heard);stats(true);showRes(q)};
    $("model").onclick=function(){speak(q.en)};
    $("next").onclick=function(){j=(j+1)%SP.length;heard="";res=null;render()};
  }
}
function showRes(q){
  $("out").innerHTML='<div class="res"><div class="score">'+res.pct+'<small style="font-size:14px"> 点</small></div>'+
  '<div class="note">模範解答（<span class="w-ng">赤</span>は言えていない単語）</div><div>'+res.html+'</div></div>';
}
var recording=false,recURL=null,fbd=null,mr=null,chunks=[],strm=null,t0=0,said="",DICT=null,SAMPLE=null,srRec=null,fbText="";
try{claude.use("dictation").then(function(d){DICT=d;if(d)d.onFinal(function(x){said+=(said?" ":"")+x.text})}).catch(function(){});claude.use("sample").then(function(s){SAMPLE=s}).catch(function(){})}catch(e){}
function m3(t){var m=$("msg3");if(m)m.textContent=t}
function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;")}
function toggleRec(){
  if(recording){stopRec();return}
  said="";fbd=null;fbText="";recURL=null;chunks=[];var tr=false;
  if(DICT){try{DICT.start().catch(function(){m3("音声の文字起こしが許可されませんでした。録音のみ行います。")});tr=true}catch(e){}}
  else{var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(SR){try{srRec=new SR();srRec.lang="en-US";srRec.continuous=true;srRec.onresult=function(e){var t="";for(var k=0;k<e.results.length;k++)t+=e.results[k][0].transcript+" ";said=t};srRec.onerror=function(){};srRec.start();tr=true}catch(e){srRec=null}}}
  recording=true;t0=Date.now();render();
  m3(tr?"録音中です。お手本に少し遅れて英文を声に出してください。":"録音中です（この環境では自動採点は使えません）。");
  if(navigator.mediaDevices&&window.MediaRecorder){
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){strm=s;mr=new MediaRecorder(s);mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};mr.start()}).catch(function(){m3("この画面では録音の許可が得られませんでした。リンクをブラウザで直接開くと使える場合があります。")});
  }else m3("この環境では録音に対応していません。");
}
function stopRec(){
  recording=false;var secs=Math.max(1,(Date.now()-t0)/1000),p=[],rr=mr,ss=strm;mr=null;strm=null;
  if(DICT)p.push(Promise.resolve(DICT.stop()).catch(function(){}));
  try{if(srRec){srRec.stop();srRec=null}}catch(e){}
  if(rr&&rr.state==="recording")p.push(new Promise(function(ok){rr.onstop=function(){if(chunks.length)recURL=URL.createObjectURL(new Blob(chunks,{type:rr.mimeType||"audio/webm"}));try{ss.getTracks().forEach(function(t){t.stop()})}catch(e){}ok()};rr.stop()}));
  Promise.all(p).then(function(){setTimeout(function(){fbd={secs:secs,text:said.trim()};render()},400)});
}
function showFb(){
  var o=$("fb");if(!o||(!recURL&&!fbd))return;
  var s=SH[i],h="";
  if(recURL)h+='<div class="step">あなたの録音（お手本と聞き比べ）</div><audio controls src="'+recURL+'" style="width:100%"></audio>';
  if(fbd){
    if(!fbd.text){h+='<div class="res">声が文字として認識できませんでした。マイクに近づいて、もう少しはっきり話してみてください。</div>'}
    else{
      var r=score(s.en,fbd.text),sd=norm(fbd.text),mset={};norm(s.en).forEach(function(w){mset[w]=1});
      var extra=sd.filter(function(w){return !mset[w]}).join(", ");
      var wpm=Math.round(sd.length/(fbd.secs/60)),tg=Math.round(150*rate);
      var pace=wpm<tg*0.7?"ゆっくりめ":(wpm>tg*1.3?"速めです":"ちょうど良い速さ");
      h+='<div class="res"><div class="score">'+r.pct+'<small style="font-size:14px"> 点（一致率）</small></div>'+
      '<div class="note">認識結果</div><div>'+esc(fbd.text)+'</div>'+
      '<div class="note">模範文（<span class="w-ng">赤</span>は認識されなかった語）</div><div>'+r.html+'</div>'+
      (extra?'<div class="note">模範にない語・聞き間違い: '+esc(extra)+'</div>':'')+
      '<div class="note">話す速さ: 約'+wpm+'語/分（目安 '+tg+'）→ '+pace+'</div>'+
      (SAMPLE?'<div class="row"><button class="b" id="ai">🤖 AIにコメントをもらう</button></div><div id="aiout" style="white-space:pre-wrap;font-size:14px">'+esc(fbText)+'</div>':'')+
      '<div class="note">※ 録音そのものではなく、音声認識の結果と模範文を比べています。認識ミスの影響を受けることがあります。</div></div>';
    }
  }
  o.innerHTML=h;var b=$("ai");if(b)b.onclick=askAI;
}
function askAI(){
  var s=SH[i],nt=norm(fbd.text),miss=s.en.split(/\s+/).filter(function(w){var n=norm(w)[0];return n&&nt.indexOf(n)<0}).join(", "),out=$("aiout");
  out.textContent="コメントを作成中…";
  SAMPLE("英語シャドーイング練習へのフィードバックを日本語で3〜4文、励ます口調で書いてください。音声そのものは聞けていないので、模範文と音声認識結果の差から推測できる範囲で、言えていない語・言い換え・発音で注意すべき点（連結、弱形、語尾の音など）を具体的に伝えてください。模範文: "+s.en+" / 認識結果: "+fbd.text+" / 認識されなかった語: "+(miss||"なし"),{onText:function(x){out.textContent=x.text;fbText=x.text}}).catch(function(){out.textContent="コメントを取得できませんでした。"});
}
var err="";
function msg2(t){var m=$("msg2");if(m)m.textContent=t}
function errText(c){
  if(c==="not-allowed"||c==="service-not-allowed")return "このページではマイクが許可されていません。入力欄をタップし、キーボード右下の🎤で英語を話してから、「採点する」を押してください。";
  if(c==="no-speech")return "声が聞き取れませんでした。もう一度どうぞ。";
  return "音声認識エラー（"+c+"）。入力欄をお使いください。";
}
function toggleMic(){
  if(DICT){
    if(listening){listening=false;Promise.resolve(DICT.stop()).catch(function(){}).then(function(){setTimeout(function(){heard=said.trim();if(heard){res=score(SP[j].en,heard);stats(true)}render()},300)});return}
    said="";heard="";res=null;listening=true;
    DICT.start().catch(function(){listening=false;err="not-allowed";render()});
    render();return;
  }
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){msg2("この環境では音声認識が使えません。下の入力欄でキーボードの🎤（音声入力）をお使いください。");return}
  if(listening&&rec){rec.stop();return}
  try{
    rec=new SR();rec.lang="en-US";rec.interimResults=false;
    rec.onresult=function(e){heard=e.results[0][0].transcript;res=score(SP[j].en,heard);stats(true)};
    rec.onend=function(){listening=false;render()};
    rec.onerror=function(e){listening=false;err=e.error||"unknown";render()};
    rec.start();listening=true;render();
  }catch(e){listening=false;msg2("音声認識を開始できませんでした（"+e.message+"）。入力欄をお使いください。")}
}
$("t1").onclick=function(){tab=1;render()};
$("t2").onclick=function(){tab=2;render()};
stats(false);render();
</script>
</body>
</html>
