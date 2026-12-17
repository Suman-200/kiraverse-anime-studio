import { createAnimeAvatar } from "./avatar3d.js";
const $ = s => document.querySelector(s);
let characters=[], selected=null, activeAnime="All", avatar=null, motion="idle", speed=1;
const viewer=$("#viewer");
function initials(n){return n.split(" ").slice(0,2).map(x=>x[0]).join("").toUpperCase()}
function animeList(){return ["All",...new Set(characters.map(c=>c.anime))]}
function renderFilters(){
 $("#animeFilters").innerHTML=animeList().map(a=>`<button class="filter ${a===activeAnime?"selected":""}" data-anime="${esc(a)}">${a==="All"?"All":esc(a)}</button>`).join("");
 document.querySelectorAll(".filter").forEach(b=>b.onclick=()=>{activeAnime=b.dataset.anime;renderFilters();renderList()});
}
function renderList(){
 const q=$("#search").value.toLowerCase();
 const items=characters.filter(c=>(activeAnime==="All"||c.anime===activeAnime)&&(`${c.name} ${c.anime}`.toLowerCase().includes(q)));
 $("#count").textContent=items.length;
 $("#characterList").innerHTML=items.map(c=>`<button class="character ${selected?.id===c.id?"selected":""}" data-id="${c.id}"><span class="avatar-dot" style="--c:${c.hair}">${initials(c.name)}</span><span class="char-copy"><b>${esc(c.name)}</b><small>${esc(c.anime)}</small></span></button>`).join("");
 document.querySelectorAll(".character").forEach(b=>b.onclick=()=>selectCharacter(characters.find(c=>c.id===b.dataset.id)));
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function selectCharacter(c){
 if(!c)return; selected=c; renderList();
 $("#animeName").textContent=c.anime.toUpperCase();$("#characterName").textContent=c.name;$("#roleName").textContent=c.role+" · fan-made 3D avatar";$("#chatCharacter").textContent=c.name;
 if(avatar)avatar.dispose(); avatar=createAnimeAvatar(viewer,c); avatar.setMotion(motion);avatar.setSpeed(speed);$("#loading").style.display="none";
}
$("#search").addEventListener("input",renderList);
document.querySelectorAll("[data-motion]").forEach(b=>b.onclick=()=>{motion=b.dataset.motion;document.querySelectorAll("[data-motion]").forEach(x=>x.classList.toggle("selected",x===b));avatar?.setMotion(motion)});
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("selected",x===b));avatar?.setView(b.dataset.view)});
$("#spin").onclick=()=>{$("#spin").classList.toggle("active");avatar?.setAutoRotate($("#spin").classList.contains("active"))};
$("#resetView").onclick=()=>avatar?.resetView();
$("#speed").oninput=e=>{speed=Number(e.target.value);$("#speedValue").textContent=speed.toFixed(1)+"×";avatar?.setSpeed(speed)};
$("#chatForm").onsubmit=async e=>{
 e.preventDefault();const input=$("#message"),message=input.value.trim();if(!message||!selected)return;
 addMessage("user",message);input.value="";
 const waiting=addMessage("bot","Thinking…");
 try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,character:selected.name,language:$("#language").value})});const d=await r.json();waiting.textContent=d.reply||d.error||"No response."}
 catch{waiting.textContent="Unable to reach the chat service right now."}
};
function addMessage(kind,text){const el=document.createElement("div");el.className="msg "+kind;el.textContent=(kind==="user"?"You: ":"Character: ")+text;$("#messages").append(el);$("#messages").scrollTop=$("#messages").scrollHeight;return el}
async function init(){try{const r=await fetch("/api/characters");characters=await r.json();renderFilters();renderList();selectCharacter(characters.find(c=>c.id==="waguri")||characters[0])}catch(e){$("#loading").textContent="Could not load character data. Refresh the page."}}
init();
