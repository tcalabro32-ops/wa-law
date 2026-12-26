import { readFileSync, writeFileSync } from "node:fs";

// Read the current index.html
const currentHtml = readFileSync("public/index.html", "utf8");

// Extract the RAW data
const rawStart = currentHtml.indexOf("const RAW=[");
const rawEnd = currentHtml.indexOf("];", rawStart) + 2;
const rawData = currentHtml.substring(rawStart, rawEnd);

// Extract COMP data
const compStart = currentHtml.indexOf("const COMP={");
const compEnd = currentHtml.indexOf("};", compStart) + 2;
const compData = currentHtml.substring(compStart, compEnd);

// Extract AREAS data
const areasStart = currentHtml.indexOf("const AREAS=[");
const areasEnd = currentHtml.indexOf("];", areasStart) + 2;
const areasData = currentHtml.substring(areasStart, areasEnd);

// Extract other constants
const mistakesStart = currentHtml.indexOf("const MISTAKES=[");
const mistakesEnd = currentHtml.indexOf("];", mistakesStart) + 2;
const mistakesData = currentHtml.substring(mistakesStart, mistakesEnd);

const scenariosStart = currentHtml.indexOf("const SCENARIOS=[");
const scenariosEnd = currentHtml.indexOf("];", scenariosStart) + 2;
const scenariosData = currentHtml.substring(scenariosStart, scenariosEnd);

// Create the new HTML structure with updated interface
const newHtml = `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>WA law in plain English</title>
<style>
:root{--bg:#0a0c0b;--pan:#0e1211;--line:#1e2624;--ink:#dfe6e3;--mute:#7d8b87;--acc:#5fd6a4;--amber:#f0b73f;--amberbg:#1a1408}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
.wrap{max-width:900px;margin:0 auto;padding:0 16px}
.build{background:#070908;border-bottom:1px solid var(--line);color:var(--mute);font-size:.72rem;padding:6px 0}
header{padding:22px 0 12px;border-bottom:1px solid var(--line)}
h1{font-size:1.45rem;margin:0 0 6px;letter-spacing:-.01em}
.sub{color:var(--mute);margin:0 0 14px;font-size:.9rem}
nav{display:flex;gap:4px;flex-wrap:wrap}
nav button{background:var(--pan);border:1px solid var(--line);color:var(--mute);padding:7px 11px;border-radius:6px;font:600 .78rem inherit;cursor:pointer}
nav button.on{background:#132a22;border-color:var(--acc);color:var(--acc)}
main{padding:18px 0 40px}
.pane{display:none}
.pane.on{display:block}
h2{font-size:1.05rem;margin:0 0 10px}
h3{font-size:.95rem;margin:20px 0 8px;color:var(--acc)}
p{margin:0 0 10px}
input,textarea,select{width:100%;background:var(--pan);border:1px solid var(--line);color:var(--ink);padding:9px 10px;border-radius:6px;font:inherit}
textarea{min-height:80px;resize:vertical}
.btn{background:#132a22;border:1px solid var(--acc);color:var(--acc);padding:9px 14px;border-radius:6px;font:600 .82rem inherit;cursor:pointer;margin-top:8px}
.btn.ghost{background:none;border-color:var(--line);color:var(--mute)}
.card{background:var(--pan);border:1px solid var(--line);border-radius:8px;padding:13px 14px;margin:0 0 11px}
.card.warn{border-color:var(--amber)}
.card .top{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap}
.card b{font-size:.93rem}
.card .sec{color:var(--acc);font-size:.76rem;font-weight:600;white-space:nowrap}
.card .quote{border-left:2px solid var(--line);padding-left:10px;color:#b9c5c1;font-size:.86rem;margin:9px 0}
.card .plain{font-size:.9rem}
.trap{background:var(--amberbg);border-left:3px solid var(--amber);color:#f2d79b;padding:9px 11px;border-radius:0 6px 6px 0;font-size:.84rem;margin-top:9px}
.trap b{color:var(--amber);display:block;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;margin-bottom:3px}
.el,.pen,.wear,.aka{margin-top:9px;font-size:.84rem}
.el b,.pen b,.wear b,.aka b{display:block;font-size:.68rem;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin-bottom:4px}
.el ul{margin:0;padding-left:18px}
.el li{margin:0 0 3px}
.pen{background:#101514;border-left:3px solid var(--acc);padding:8px 11px;border-radius:0 6px 6px 0}
.aka span{display:inline-block;border:1px solid var(--line);border-radius:4px;padding:2px 7px;margin:0 4px 4px 0;font-size:.76rem;color:var(--mute)}
.ver{display:inline-block;border:1px solid var(--line);border-radius:4px;padding:1px 5px;margin-left:6px;font-size:.64rem;letter-spacing:.05em;color:var(--amber)}
.ver.ok{color:var(--acc);border-color:#1d3b30}
.entry{background:var(--pan);border:1px solid var(--line);border-left:2px solid var(--line);border-radius:6px;padding:12px 13px;margin:0 0 9px}
.entry:target,.entry.flash{border-left-color:var(--acc)}
.entry h3{font-size:.92rem;margin:0 0 6px;color:var(--ink)}
.entry .lbl{display:block;color:var(--mute);font-size:.66rem;letter-spacing:.07em;text-transform:uppercase;margin:8px 0 2px}
.entry p{margin:0 0 6px;font-size:.87rem}
.meta{color:var(--mute);font-size:.72rem;margin-top:8px}
.meta a{color:var(--acc)}
.empty{color:var(--mute);text-align:center;padding:30px 0}
.top-btn{background:var(--pan);border:1px solid var(--line);color:var(--mute);padding:6px 10px;border-radius:6px;font:600 .78rem inherit;cursor:pointer}
.tile{background:var(--pan);border:1px solid var(--line);border-left:2px solid var(--acc);border-radius:6px;padding:12px 13px;margin:0 0 9px;text-align:left;width:100%}
.tile b{display:block;font-size:.92rem;margin:0 0 4px}
.tile .n{color:var(--mute);font-size:.76rem}
.tile.grp{border-left-color:var(--line);font-weight:600;color:var(--acc)}
.dirletter{font-size:1.2rem;font-weight:600;margin:20px 0 10px;color:var(--acc)}
.dirgroup{margin:0 0 20px}
.dirgroup .tit{font-size:1rem;font-weight:600;display:block;margin:0 0 4px}
.dirgroup .cit{color:var(--mute);font-size:.76rem;display:block;margin:0 0 10px}
.pdt{color:var(--acc);font-size:.82rem;margin:10px 0 5px}
.secs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.secs button{background:var(--pan);border:1px solid var(--line);color:var(--mute);padding:4px 8px;border-radius:4px;font:600 .72rem inherit;cursor:pointer}
.secs button:hover{border-color:var(--acc);color:var(--acc)}
.go{background:var(--pan);border:1px solid var(--line);color:var(--mute);padding:4px 8px;border-radius:4px;font:600 .72rem inherit;cursor:pointer;margin:0 4px 4px 0}
.go:hover{border-color:var(--acc);color:var(--acc)}
.links{margin:10px 0}
.where{color:var(--mute);font-size:.76rem;display:block;margin:4px 0}
.cost,.fix{margin:0 0 6px}
.lbl{display:block;color:var(--mute);font-size:.66rem;letter-spacing:.07em;text-transform:uppercase;margin:8px 0 2px}
.count{color:var(--mute);font-size:.82rem;margin:10px 0;text-align:center}
.areatop{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin:0 0 15px}
.seg{display:flex;gap:4px}
.seg button{background:var(--pan);border:1px solid var(--line);color:var(--mute);padding:5px 9px;border-radius:4px;font:600 .72rem inherit;cursor:pointer}
.seg button[aria-pressed="true"]{background:#132a22;border-color:var(--acc);color:var(--acc)}
.sbs{display:flex;gap:15px;margin:0 0 11px}
.sbs .col{flex:1;background:var(--pan);border:1px solid var(--line);border-radius:8px;padding:13px 14px}
.sbs .col .meta{margin-top:8px}
.plainhead{margin:0 0 8px}
.offh{margin:0 0 8px}
.offh b{font-size:.93rem}
.pd{color:var(--acc);font-size:.76rem;margin:0 0 4px}
.act{color:var(--mute);font-size:.76rem;margin:0 0 4px}
.find{margin:15px 0}
#az{display:flex;flex-wrap:wrap;gap:4px;margin:15px 0}
#az button{background:var(--pan);border:1px solid var(--line);color:var(--mute);padding:6px 8px;border-radius:4px;font:600 .72rem inherit;cursor:pointer;flex:1;min-width:30px}
#az button:hover{border-color:var(--acc);color:var(--acc)}
@media (max-width:760px){
  .sbs{flex-direction:column}
  .seg{width:100%}
  .seg button{flex:1}
}
.print-only{display:none}
@media print{
  .print-only{display:block}
  nav,.seg,#az,.find,.top-btn{display:none}
  body{background:white;color:black}
  .card,.entry,.tile,.dirgroup{border:1px solid #ccc!important;background:white!important}
  :root{--bg:white;--pan:white;--line:#ccc;--ink:black;--mute:#666;--acc:black}
}
</style>
</head>
<body>
<div class="wrap">
<header>
<h1>Western Australian Law Directory</h1>
<p class="sub">Plain English explanations of WA laws</p>
<nav>
<button data-p="start" class="on">Home</button>
<button data-p="directory">Directory</button>
<button data-p="search">Search</button>
<button data-p="guidance">Guided Search</button>
<button data-p="mistakes">Common Mistakes</button>
<button data-p="scenarios">Common Scenarios</button>
<button data-p="glossary">Glossary</button>
<button data-p="acts">Acts</button>
</nav>
</header>

<main>
<!-- START PANE -->
<div id="p-start" class="pane on">
<div class="purpose">
<p>Find the law that applies to your situation in Western Australia.</p>
<p>Understand your rights and obligations in plain English.</p>
<p>Know what the prosecution must prove and what penalties apply.</p>
<p>Arrive at court less lost with this navigable directory of WA law.</p>
</div>

<div class="find">
<input id="homeq" placeholder="Search all provisions..." autocomplete="off">
</div>

<div class="tiles" id="tiles"></div>

<div class="find">
<p class="count" id="total"></p>
</div>

<div class="az" id="az"></div>

<div class="entries">
<button data-p="mistakes">Common mistakes</button>
<button data-p="scenarios">Common scenarios</button>
<button data-p="glossary">Glossary</button>
</div>
</div>

<!-- DIRECTORY PANE -->
<div id="p-directory" class="pane">
<div id="directory"></div>
</div>

<!-- SEARCH PANE -->
<div id="p-search" class="pane">
<div class="find">
<input id="q" placeholder="Search all provisions..." autocomplete="off">
<span class="count" id="scount"></span>
</div>
<div id="results"></div>
<p class="count"><button class="top-btn" id="totop">Back to top</button></p>
</div>

<!-- GUIDED SEARCH PANE -->
<div id="p-guidance" class="pane">
<h2>Guided Search</h2>
<div id="guided-search">
<!-- Domain selection -->
<div id="domain-step">
<h3>Select Domain</h3>
<div class="domains">
<button data-domain="criminal">Criminal Law</button>
<button data-domain="civil">Civil Law</button>
<button data-domain="other">Other</button>
<button data-domain="unsure">Not Sure</button>
</div>
</div>

<!-- Situation selection -->
<div id="situation-step" style="display:none">
<h3>Select Situation</h3>
<div id="situations-list"></div>
</div>

<!-- Charge selection -->
<div id="charge-step" style="display:none">
<h3>Select Charge</h3>
<div id="charges-list"></div>
</div>
</div>
</div>

<!-- COMMON MISTAKES PANE -->
<div id="p-mistakes" class="pane">
<h2>Common Mistakes</h2>
<div id="mistakes"></div>
<p class="count"><button class="top-btn" id="totop2">Back to top</button></p>
</div>

<!-- COMMON SCENARIOS PANE -->
<div id="p-scenarios" class="pane">
<h2>Common Scenarios</h2>
<div id="scenarios"></div>
<p class="count"><button class="top-btn" id="totop3">Back to top</button></p>
</div>

<!-- GLOSSARY PANE -->
<div id="p-glossary" class="pane">
<h2>Glossary</h2>
<div id="glossary"></div>
<p class="count"><button class="top-btn" id="totop4">Back to top</button></p>
</div>

<!-- ACTS PANE -->
<div id="p-acts" class="pane">
<h2>Acts</h2>
<div id="acts"></div>
<p class="count"><button class="top-btn" id="totop5">Back to top</button></p>
</div>
</div>

<!-- CHARGE DETAIL MODAL -->
<div id="charge-modal" style="display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.8);z-index:1000;">
<div style="background:var(--pan);border:1px solid var(--line);border-radius:8px;margin:20px;max-width:800px;height:calc(100% - 40px);overflow:auto;">
<div style="padding:20px;">
<h2 id="modal-title">Charge Details</h2>
<div class="seg" role="group" aria-label="Reading mode">
<button data-m="official">Official</button>
<button data-m="simple">Simple</button>
<button data-m="sbs">Side by Side</button>
</div>
<div id="charge-tabs">
<button data-tab="elements">Elements</button>
<button data-tab="penalty">Penalty</button>
<button data-tab="defences">Defences</button>
<button data-tab="grounds">Grounds</button>
<button data-tab="cases">Cases</button>
<button data-tab="steps">Steps</button>
<button data-tab="traps">Traps</button>
</div>
<div id="tab-content"></div>
<button id="close-modal">Close</button>
</div>
</div>
</div>

<script>
${rawData}
${compData}
${areasData}
${mistakesData}
${scenariosData}

const PANES=["start","directory","search","guidance","mistakes","scenarios","glossary","acts"];
const MODES=["official","simple","sbs"];
const MODE_KEY="waLawMode";

// New record shape fields
// {j, a, c, s, h, q, pl, el, pen, wear, aka, src, ver, steps, def, sup, opp, cases, traps}

// DOM ready function
function domReady(fn) {
  if (document.readyState !== 'loading') fn();
  else document.addEventListener('DOMContentLoaded', fn);
}

// Escape HTML function
function esc(s){return (s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}

// Navigation
function goPane(p){
  document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("on",x.dataset.p===p));
  PANES.forEach(k=>{const el=document.getElementById("p-"+k);if(el)el.classList.toggle("on",k===p);});
  if(p==="start")renderStart();
  if(p==="directory")renderDirectory();
  if(p==="mistakes")renderMistakes();
  if(p==="scenarios")renderScenarios();
  if(p==="glossary")renderGlossary();
  if(p==="acts")renderActs();
  window.scrollTo(0,0);
}

// Render start page
function renderStart(){
  // Purpose statement already in HTML
  renderTiles();
  document.getElementById("total").textContent=RAW.length+" provisions across "+AREAS.length+" areas.";
  renderAZ();
}

// Render tiles
function renderTiles(){
  const sorted=["criminal","traffic","family","bail","tenancy","consumer","work","debt","courts","government","health","housing","land"]
    .map(a=>AREAS.find(x=>x[0]===a))
    .filter(Boolean)
    .concat(AREAS.filter(x=>!["criminal","traffic","family","bail","tenancy","consumer","work","debt","courts","government","health","housing","land"].includes(x[0])));
  let html="",grp=-1,groups=["Criminal and police","Civil","Courts, government and services"];
  sorted.forEach(a=>{
    const g=a[0]==="criminal"||a[0]==="traffic"||a[0]==="family"||a[0]==="bail"?0:
           a[0]==="tenancy"||a[0]==="consumer"||a[0]==="work"||a[0]==="debt"?1:2;
    if(g!==grp&&g>grp){grp=g;html+='<div class="tile grp">'+groups[g]+'</div>';}
    html+='<button class="tile" data-a="'+a[0]+'"><b>'+esc(a[1])+'</b><span class="n">'+countOf(a[0])+' records</span></button>';
  });
  document.getElementById("tiles").innerHTML=html;
  document.querySelectorAll(".tile[data-a]").forEach(t=>t.onclick=()=>openArea(t.dataset.a));
}

// Count records for an area
function countOf(a){
  return RAW.filter(p=>p.a===a).length;
}

// Render A-Z strip
function renderAZ(){
  const az=document.getElementById("az");
  if(!az.innerHTML){
    az.innerHTML="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(c=>'<button data-l="'+c+'">'+c+'</button>').join("");
    az.querySelectorAll("button").forEach(b=>b.onclick=()=>{
      const q=document.getElementById("q");q.value=b.dataset.l;goPane("search");
      q.dispatchEvent(new Event("input"));
    });
  }
}

// Render directory
function renderDirectory(){
  const box=document.getElementById("directory");
  box.innerHTML='<p class="empty">Loading the register...</p>';
  
  // Group by Act
  const acts=Object.keys(COMP)
    .map(k=>({k,c:COMP[k],n:RAW.filter(p=>p.c===k).length}))
    .filter(x=>x.n>0)
    .sort((a,b)=>a.c[0].localeCompare(b.c[0]));
  
  let html="",letter="";
  acts.forEach(a=>{
    const l=a.c[0][0].toUpperCase();
    if(l!==letter){letter=l;html+='<div class="dirletter">'+l+'</div>';}
    
    // Get records for this Act
    const recs=RAW.map((p,i)=>({p,i})).filter(x=>x.p.c===a.k);
    
    // Group by parts/divisions
    const groups=new Map();
    recs.forEach(x=>{
      const g=x.p.pt?"Part "+x.p.pt:(x.p.dv?"Division "+x.p.dv:"");
      if(!groups.has(g))groups.set(g,[]);
      groups.get(g).push(x);
    });
    
    html+='<div class="dirgroup"><span class="tit">'+esc(a.c[0])+'</span>'
      +'<span class="cit">'+a.n+' section'+(a.n===1?"":"s")+' &middot; compilation '+esc(a.c[1])+' &middot; currency '+esc(a.c[2])+'</span>';
    
    groups.forEach((list,g)=>{
      if(g)html+='<div class="pdt">'+esc(g)+'</div>';
      html+='<div class="secs">'+list.map(x=>'<button data-i="'+x.i+'">'+esc(x.p.s)+'</button>').join("")+'</div>';
    });
    
    html+='</div>';
  });
  
  box.innerHTML=html||'<p class="empty">Nothing here yet.</p>';
  box.querySelectorAll(".secs button").forEach(b=>b.onclick=()=>openRecord(Number(b.dataset.i)));
}

// Render mistakes
function renderMistakes(){
  const box=document.getElementById("mistakes");
  box.innerHTML=MISTAKES.map((m,k)=>{
    return '<div class="entry"><h3>'+esc(m.t)+'</h3>'
      +'<span class="lbl">What it costs</span><p class="cost">'+esc(m.cost)+'</p>'
      +'<span class="lbl">The fix</span><p class="fix">'+esc(m.fix)+'</p>'
      +'<button class="go" data-k="'+k+'">See related law</button></div>';
  }).join("");
  box.querySelectorAll(".go").forEach(b=>b.onclick=()=>alert("Link to law would open here"));
}

// Render scenarios
function renderScenarios(){
  const box=document.getElementById("scenarios");
  box.innerHTML=SCENARIOS.map((s,k)=>
    '<div class="entry"><h3>'+esc(s.t)+'</h3>'
    +s.body.map(x=>'<p>'+esc(x)+'</p>').join("")
    +'<button class="go" data-k="'+k+'">See related law</button></div>').join("");
  box.querySelectorAll(".go").forEach(b=>b.onclick=()=>alert("Link to law would open here"));
}

// Render glossary
function renderGlossary(){
  // This would use the actual glossary data
  document.getElementById("glossary").innerHTML='<p class="empty">Glossary loading...</p>';
}

// Render acts
function renderActs(){
  document.getElementById("acts").innerHTML=Object.keys(COMP).map(k=>{
    const c=COMP[k];
    return '<div class="entry"><div class="top"><b>'+esc(c[0])+'</b><span class="sec">'+esc(c[1])+'</span></div>'
     +'<div class="meta">currency '+esc(c[2])+' &middot; <a href="'+c[3]+'" target="_blank" rel="noopener">official text</a></div></div>';
  }).join("");
}

// Open area
function openArea(a){
  // Would navigate to area view
  alert("Opening area: "+a);
}

// Open record
function openRecord(i){
  const p=RAW[i];
  if(!p)return;
  
  // Show modal with charge details
  document.getElementById("modal-title").textContent=p.s+" "+COMP[p.c][0]+" - "+p.h;
  document.getElementById("charge-modal").style.display="block";
  
  // Render initial tab (elements)
  renderTab("elements", p);
}

// Render tab content
function renderTab(tab, p){
  const content=document.getElementById("tab-content");
  switch(tab){
    case "elements":
      content.innerHTML='<div class="el"><b>Must be proved</b><ul>'+
        (p.el||[]).map(x=>'<li>'+esc(x)+'</li>').join("")+
        '</ul></div>'+
        (p.sup&&p.sup.length?'<div class="sup"><b>Supporting grounds</b><ul>'+
        p.sup.map(x=>'<li>'+esc(x)+'</li>').join("")+
        '</ul></div>':'')+
        (p.opp&&p.opp.length?'<div class="opp"><b>Opposing grounds</b><ul>'+
        p.opp.map(x=>'<li>'+esc(x)+'</li>').join("")+
        '</ul></div>':'');
      break;
    case "penalty":
      content.innerHTML='<div class="pen"><b>Penalty</b>'+esc(p.pen||"No penalty specified")+'</div>'+
        (p.wear?'<div class="wear"><b>Bring and wear</b>'+esc(p.wear)+'</div>':'');
      break;
    case "defences":
      content.innerHTML=(p.def&&p.def.length?'<div class="def"><b>Defences</b><ul>'+
        p.def.map(x=>'<li>'+esc(x)+'</li>').join("")+
        '</ul></div>':'<p>No defences available for this provision.</p>');
      break;
    case "grounds":
      content.innerHTML=(p.sup&&p.sup.length?'<div class="sup"><b>Supporting grounds</b><ul>'+
        p.sup.map(x=>'<li>'+esc(x)+'</li>').join("")+
        '</ul></div>':'')+
        (p.opp&&p.opp.length?'<div class="opp"><b>Opposing grounds</b><ul>'+
        p.opp.map(x=>'<li>'+esc(x)+'</li>').join("")+
        '</ul></div>':'');
      break;
    case "cases":
      content.innerHTML=(p.cases&&p.cases.length?'<div class="cases"><b>Case law</b><ul>'+
        p.cases.map(x=>'<li>'+esc(x)+'</li>').join("")+
        '</ul></div>':'<p>No reported cases located.</p>');
      break;
    case "steps":
      content.innerHTML=(p.steps&&p.steps.length?'<div class="steps"><b>Steps to take</b><ol>'+
        p.steps.map(x=>'<li>'+esc(x)+'</li>').join("")+
        '</ol></div>':'<p>No specific steps identified.</p>');
      break;
    case "traps":
      content.innerHTML=(p.traps&&p.traps.length?'<div class="traps"><b>Common traps</b><ul>'+
        p.traps.map(x=>'<li>'+esc(x)+'</li>').join("")+
        '</ul></div>':'<p>No common traps identified.</p>');
      break;
  }
}

// Initialize
domReady(()=>{
  // Set up navigation
  document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>goPane(b.dataset.p));
  
  // Set up search
  document.getElementById("q").oninput=e=>{
    const t=e.target.value.trim().toLowerCase();
    const box=document.getElementById("results"),cnt=document.getElementById("scount");
    if(t.length<2){box.innerHTML="";cnt.textContent="";return;}
    
    // Search in all relevant fields including new ones
    const hits=RAW.filter(p=>
      [p.h,p.pl,p.s,p.q,p.pen,p.wear,(p.aka||[]).join(" "),(p.el||[]).join(" "),
       (p.steps||[]).join(" "),(p.def||[]).join(" "),(p.sup||[]).join(" "),
       (p.opp||[]).join(" "),(p.cases||[]).join(" "),(p.traps||[]).join(" ")]
      .join(" ").toLowerCase().includes(t));
    
    cnt.textContent=hits.length+" result"+(hits.length===1?"":"s");
    box.innerHTML=hits.length?hits.map(p=>
      '<div class="card" onclick="openRecord('+RAW.indexOf(p)+')">'+
      '<div class="top"><b>'+esc(p.h)+'</b><span class="sec">'+esc(p.s)+'</span></div>'+
      '<div class="plain">'+esc(p.pl||"")+'</div>'+
      '<div class="meta">'+esc(COMP[p.c][0])+' &middot; <a href="'+esc(p.src||COMP[p.c][3])+'" target="_blank">official text</a></div>'+
      '</div>'
    ).join(""):'<p class="empty">Nothing matched. Try a plainer word.</p>';
  };
  
  // Set up modal
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('[data-tab]').forEach(x=>x.classList.remove('on'));
    b.classList.add('on');
    const p=RAW[0]; // Would be current record
    if(p)renderTab(b.dataset.tab, p);
  });
  
  document.getElementById("close-modal").onclick=()=>{
    document.getElementById("charge-modal").style.display="none";
  };
  
  // Set up guided search
  document.querySelectorAll('[data-domain]').forEach(b=>b.onclick=()=>{
    document.getElementById("domain-step").style.display="none";
    document.getElementById("situation-step").style.display="block";
    // Would load situations based on domain
  });
  
  // Initial render
  renderStart();
});

// Back to top buttons
document.getElementById("totop").onclick=()=>window.scrollTo(0,0);
document.getElementById("totop2").onclick=()=>window.scrollTo(0,0);
document.getElementById("totop3").onclick=()=>window.scrollTo(0,0);
document.getElementById("totop4").onclick=()=>window.scrollTo(0,0);
document.getElementById("totop5").onclick=()=>window.scrollTo(0,0);
</script>
</body>
</html>`;

// Write the new HTML file
writeFileSync("public/index-new.html", newHtml);
console.log("New interface created successfully");