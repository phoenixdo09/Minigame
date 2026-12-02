/* Mini Game Party - phiên bản khởi đầu.
   Chế độ demo chạy ngay không cần tài khoản. Multiplayer online cần cấu hình Supabase. */
const SUPABASE_URL = ""; // Dán Project URL tại đây
const SUPABASE_ANON_KEY = ""; // Dán anon/public key tại đây
const supabaseReady = !!(SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase);
const db = supabaseReady ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const games = [
 {id:"exploding",name:"Mèo Nổ",desc:"Rút bài, né bom và sống sót đến cuối.",icon:"💣",color:"#fff0e9"},
 {id:"uno",name:"UNO",desc:"Đánh hết bài trước những người còn lại.",icon:"🃏",color:"#fff0f0"},
 {id:"spy",name:"Ai là gián điệp?",desc:"Tìm ra người không biết từ khóa bí mật.",icon:"🕵️",color:"#edf2ff"},
 {id:"truth",name:"Truth or Dare",desc:"Chọn thật lòng hay nhận thử thách.",icon:"🎯",color:"#fff0f7"},
 {id:"word",name:"Đoán từ",desc:"Gợi ý khéo léo để đồng đội đoán từ.",icon:"💡",color:"#fff8df"},
 {id:"draw",name:"Vẽ và đoán",desc:"Vẽ bằng trí tưởng tượng, đoán thật nhanh.",icon:"🎨",color:"#eafaf4"}
];
const $=id=>document.getElementById(id);
let playerName=localStorage.getItem("mgp_name")||"";
let room=null, playerId=localStorage.getItem("mgp_player_id")||crypto.randomUUID(), isHost=false;
let players=[], channel=null, pollTimer=null, currentGame=null, gameData={};
localStorage.setItem("mgp_player_id",playerId);

function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderCards(target,clickable=true){$(target).innerHTML=games.map(g=>`<button class="game-card" data-game="${g.id}" ${clickable?"":"disabled"}><span class="game-icon" style="background:${g.color}">${g.icon}</span><span><h3>${g.name}</h3><p>${g.desc}</p></span></button>`).join("");$(target).querySelectorAll("[data-game]").forEach(b=>b.addEventListener("click",()=>selectGame(b.dataset.game)))}
renderCards("games-grid");renderCards("room-games-grid");
$("connection-label").textContent=supabaseReady?"Đã cấu hình kết nối online":"Chế độ demo • cần cấu hình để chơi online";

function askName(){if(playerName)return Promise.resolve(playerName);return new Promise(resolve=>{$("name-dialog").showModal();$("player-name").focus();$("name-form").onsubmit=()=>{const n=$("player-name").value.trim();if(!n){toast("Bạn hãy nhập tên nhé");return}playerName=n;localStorage.setItem("mgp_name",n);resolve(n)}})}
function makeCode(){return Math.random().toString(36).slice(2,7).toUpperCase()}
async function createRoom(){await askName();room=makeCode();isHost=true;players=[{id:playerId,name:playerName,host:true}];gameData={};if(supabaseReady){const {error}=await db.from("rooms").insert({code:room,state:{players,game:null,gameData:{},updated:Date.now()}});if(error){toast("Không tạo được phòng: "+error.message);return}subscribeRoom()}showRoom()}
async function joinRoom(code){await askName();code=code.trim().toUpperCase();if(!/^[A-Z0-9]{5}$/.test(code)){toast("Mã phòng cần gồm 5 ký tự");return}if(supabaseReady){const {data,error}=await db.from("rooms").select("state").eq("code",code).maybeSingle();if(error||!data){toast("Không tìm thấy phòng này");return}room=code;isHost=false;players=data.state.players||[];if(players.length>=10){toast("Phòng đã đủ 10 người");return}if(!players.some(p=>p.id===playerId))players.push({id:playerId,name:playerName,host:false});gameData=data.state.gameData||{};await saveRoom(data.state.game||null);subscribeRoom()}else{room=code;isHost=false;players=[{id:playerId,name:playerName,host:false}];toast("Đang ở chế độ demo: bạn cần cấu hình Supabase để người khác cùng vào phòng.")}showRoom()}
function showRoom(){$("home-screen").classList.add("hidden");$("room-screen").classList.remove("hidden");$("room-code-display").textContent=room;$("room-title").textContent=`Xin chào, ${playerName}!`;$("game-stage").classList.add("hidden");renderPlayers()}
function renderPlayers(){$("player-count").textContent=`${players.length}/10`;$("players-list").innerHTML=players.map((p,i)=>`<div class="player-row"><span class="avatar">${["🦊","🐼","🐸","🐯","🐱","🐻","🐵","🐰","🐨","🦄"][i%10]}</span><span>${safe(p.name)}</span>${p.host?'<span class="host-tag">CHỦ PHÒNG</span>':""}</div>`).join("")}
async function saveRoom(game){if(!supabaseReady||!room)return;const state={players,game,gameData,updated:Date.now()};const {error}=await db.from("rooms").update({state}).eq("code",room);if(error)toast("Lỗi đồng bộ: "+error.message)}
function subscribeRoom(){if(!supabaseReady)return;if(channel)db.removeChannel(channel);channel=db.channel("room-"+room).on("postgres_changes",{event:"UPDATE",schema:"public",table:"rooms",filter:"code=eq."+room},payload=>{const s=payload.new.state;if(!s)return;players=s.players||[];gameData=s.gameData||{};renderPlayers();if(s.game&&s.game!==currentGame)renderGame(s.game)}).subscribe();if(pollTimer)clearInterval(pollTimer);pollTimer=setInterval(async()=>{const {data}=await db.from("rooms").select("state").eq("code",room).maybeSingle();if(data?.state){players=data.state.players||[];renderPlayers();if(data.state.game&&data.state.game!==currentGame){gameData=data.state.gameData||{};renderGame(data.state.game)}}},3500)}
function selectGame(id){if(!room){toast("Hãy tạo hoặc tham gia phòng trước");return}if(!isHost){toast("Chỉ chủ phòng được chọn game trong bản đầu tiên");return}currentGame=id;gameData={};saveRoom(id);renderGame(id)}
function stage(html){$("game-stage").innerHTML=html;$("game-stage").classList.remove("hidden");$("game-stage").scrollIntoView({behavior:"smooth",block:"nearest"})}
function renderGame(id){currentGame=id;const g=games.find(x=>x.id===id);if(!g)return;let html=`<span class="eyebrow">ĐANG CHƠI</span><h2>${g.icon} ${g.name}</h2><p class="muted">${g.desc}</p>`;
if(id==="exploding")html+=explodingUI();
if(id==="uno")html+=unoUI();
if(id==="spy")html+=spyUI();
if(id==="truth")html+=truthUI();
if(id==="word")html+=wordUI();
if(id==="draw")html+=drawUI();
stage(html);wireGame(id)}
function explodingUI(){if(!gameData.deck){gameData.deck=["💣","🛡️","🔀","👀","🐱","🐱","🐱","🐱","🐱","🐱","🐱","🐱"];gameData.drawn=[]}return `<div class="game-result">Luật nhanh: mỗi lượt bốc một lá. Bốc trúng 💣 là bị loại nếu không có 🛡️. Người trụ lại cuối cùng thắng.</div><div class="game-actions"><button data-act="draw-explode">Rút một lá bài</button><button data-act="reset-explode">Chơi lại (chủ phòng)</button></div><div id="game-output" class="game-result">${(gameData.drawn||[]).map(x=>x).join(" · ")||"Chưa có lá bài nào được rút."}</div>`}
function unoUI(){if(!gameData.deck){gameData.deck=["🔴 1","🔵 2","🟡 3","🟢 4","🔴 5","🔵 6","🟡 7","🟢 8","🔴 +2","🌈 Đổi màu"];gameData.hand=gameData.deck.splice(0,5);gameData.top="🟡 1"}return `<div class="game-result">Bản thử UNO: lần lượt đánh lá có cùng màu hoặc cùng số với lá trên bàn. Nếu không có, bốc một lá.</div><p><b>Lá trên bàn:</b> <span id="uno-top">${gameData.top}</span></p><p><b>Bài của bạn:</b></p><div class="game-actions">${gameData.hand.map((c,i)=>`<button data-act="uno-play" data-index="${i}">${c}</button>`).join("")}<button data-act="uno-draw">＋ Bốc bài</button></div><div id="game-output" class="game-result">Còn ${gameData.hand.length} lá trên tay.</div>`}
function spyUI(){if(!gameData.secret){const words=["Bãi biển","Sân bay","Rạp chiếu phim","Bệnh viện","Trường học","Siêu thị","Nhà hàng","Thư viện"];gameData.secret=words[Math.floor(Math.random()*words.length)];gameData.spy=players[Math.floor(Math.random()*players.length)]?.id;gameData.revealed={}}return `<div class="game-result">Mỗi người lần lượt xem vai trò bí mật trên thiết bị. Một người là gián điệp và không biết địa điểm. Hãy hỏi nhau để tìm ra gián điệp!</div><div class="game-actions">${players.map(p=>`<button data-act="spy-reveal" data-id="${p.id}">${safe(p.name)} xem vai trò</button>`).join("")}</div><div id="game-output" class="game-result">Chủ phòng tạo ván mới để chia vai.</div><div class="game-actions"><button data-act="spy-reset">Chia vai mới</button></div>`}
function truthUI(){return `<div class="game-result">Đến lượt ai thì chọn một trong hai lựa chọn. Có thể thay phiên nhau chọn câu hỏi hoặc thử thách.</div><div class="game-actions"><button data-act="truth">💬 Sự thật</button><button data-act="dare">🔥 Thử thách</button></div><div id="game-output" class="game-result">Chọn một lựa chọn để bắt đầu!</div>`}
function wordUI(){if(!gameData.word){const words=["Khủng long","Máy bay","Bánh mì","Cầu vồng","Điện thoại","Bóng đá","Cà phê","Mặt trăng","Con mèo","Xe đạp"];gameData.word=words[Math.floor(Math.random()*words.length)];gameData.hint=false}return `<div class="game-result">Một người xem từ bí mật rồi diễn tả bằng lời, không được nói chính xác từ đó. Những người khác đoán!</div><div class="game-actions"><button data-act="word-show">Người ra câu xem từ</button><button data-act="word-new">Từ mới</button></div><div id="game-output" class="game-result">Bấm “Người ra câu xem từ” và nhớ không để người khác nhìn nhé.</div>`}
function drawUI(){return `<div class="game-result">Một người vẽ trên bảng, những người khác đoán. Bản đầu tiên dùng vùng vẽ trên thiết bị hiện tại; để đồng bộ nét vẽ trực tiếp giữa các máy cần nâng cấp kênh realtime.</div><p><b>Từ cần vẽ:</b> <span id="draw-word">Ẩn</span></p><canvas id="draw-canvas" width="700" height="300" style="width:100%;max-width:700px;background:#fbfaff;border:1px solid #e9e5f4;border-radius:12px;touch-action:none"></canvas><div class="game-actions"><button data-act="draw-word">Xem từ cần vẽ</button><button data-act="draw-clear">Xóa bảng</button></div><input class="game-input" id="draw-guess" placeholder="Nhập đáp án đoán..."><button class="choice-btn" data-act="draw-check">Kiểm tra</button><div id="game-output" class="game-result">Vẽ lên bảng bằng chuột hoặc ngón tay.</div>`}
function wireGame(id){$("game-stage").querySelectorAll("[data-act]").forEach(b=>b.addEventListener("click",()=>act(b.dataset.act,b.dataset)));if(id==="draw")setupCanvas()}
const truthQuestions=["Bạn từng nói dối chuyện gì gần đây?","Điều ngại nhất bạn từng làm trước đám đông?","Ai trong nhóm hiểu bạn nhất?","Kỷ niệm đáng nhớ nhất của bạn?","Bạn có bí mật nhỏ nào chưa kể?"];
const dares=["Hát 10 giây một bài bất kỳ.","Nói lời khen chân thành với người bên cạnh.","Nhảy một điệu bất kỳ trong 15 giây.","Đọc một câu bằng giọng robot.","Kể chuyện cười trong 20 giây."];
async function act(a,d){
 const out=$("game-output");
 if(a==="draw-explode"){if(!gameData.deck?.length){out.textContent="Hết bài!";return}const c=gameData.deck.splice(Math.floor(Math.random()*gameData.deck.length),1)[0];gameData.drawn.push(c);out.textContent="Bạn rút được: "+c+(c==="💣"?" — BÙM! Bạn bị loại nếu không có khiên.":"");}
 if(a==="reset-explode"){gameData={};renderGame("exploding");return}
 if(a==="uno-play"){const i=+d.index,c=gameData.hand[i];if(!c)return;const color=c.slice(0,2),top=gameData.top.slice(0,2);if(color!==top&&!c.includes(gameData.top.slice(-1))&&!c.includes("🌈")){out.textContent="Lá này chưa khớp màu hoặc số!";return}gameData.top=c;gameData.hand.splice(i,1);$("uno-top").textContent=c;renderGame("uno");return}
 if(a==="uno-draw"){gameData.hand.push(["🔴 2","🔵 5","🟡 8","🟢 1"][Math.floor(Math.random()*4)]);renderGame("uno");return}
 if(a==="spy-reveal"){const p=players.find(x=>x.id===d.id);out.textContent=(p?.name||"Người chơi")+(d.id===gameData.spy?" là GIÁN ĐIỆP 🕵️":" — Địa điểm: "+gameData.secret+" 📍");}
 if(a==="spy-reset"){gameData={};renderGame("spy");return}
 if(a==="truth")out.textContent="💬 "+truthQuestions[Math.floor(Math.random()*truthQuestions.length)];
 if(a==="dare")out.textContent="🔥 "+dares[Math.floor(Math.random()*dares.length)];
 if(a==="word-show")out.textContent="Từ bí mật: "+gameData.word+" 🤫";
 if(a==="word-new"){gameData={};renderGame("word");return}
 if(a==="draw-word")$("draw-word").textContent=["Cây kem","Máy tính","Con voi","Ô tô","Ngôi sao","Cây dừa"][Math.floor(Math.random()*6)];
 if(a==="draw-clear"){const c=$("draw-canvas").getContext("2d");c.clearRect(0,0,700,300)}
 if(a==="draw-check"){const v=$("draw-guess").value.trim();out.textContent=v?"Đã ghi nhận đáp án: "+v:"Bạn hãy nhập đáp án."}
 await saveRoom(currentGame);
}
function setupCanvas(){const canvas=$("draw-canvas");if(!canvas)return;const ctx=canvas.getContext("2d");ctx.lineWidth=4;ctx.lineCap="round";ctx.strokeStyle="#4f3aa8";let drawing=false;function pos(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}canvas.onpointerdown=e=>{drawing=true;const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y);canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(!drawing)return;const p=pos(e);ctx.lineTo(p.x,p.y);ctx.stroke()};canvas.onpointerup=()=>drawing=false;canvas.onpointercancel=()=>drawing=false}

$("create-room-btn").onclick=createRoom;$("join-scroll-btn").onclick=()=>$("join-code").focus();$("join-room-btn").onclick=async()=>{await askName();joinRoom($("join-code").value)};$("join-code").addEventListener("keydown",e=>{if(e.key==="Enter")$("join-room-btn").click()});
$("copy-code-btn").onclick=()=>{navigator.clipboard?.writeText(room);toast("Đã sao chép mã phòng "+room)};
$("back-home-btn").onclick=()=>{if(channel&&db)db.removeChannel(channel);if(pollTimer)clearInterval(pollTimer);room=null;currentGame=null;$("room-screen").classList.add("hidden");$("home-screen").classList.remove("hidden")};
if(!supabaseReady)console.info("Demo mode: add Supabase URL and anon key to app.js, then run supabase.sql to enable online rooms.");
