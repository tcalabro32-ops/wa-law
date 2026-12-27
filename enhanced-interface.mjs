import { readFileSync, writeFileSync } from "node:fs";

// Read the current index.html
const currentHtml = readFileSync("public/index.html", "utf8");

// Extract the data sections
const rawStart = currentHtml.indexOf("const RAW=[");
const rawEnd = currentHtml.indexOf("];", rawStart) + 2;
const rawData = currentHtml.substring(rawStart, rawEnd);

const compStart = currentHtml.indexOf("const COMP={");
const compEnd = currentHtml.indexOf("};", compStart) + 2;
const compData = currentHtml.substring(compStart, compEnd);

const areasStart = currentHtml.indexOf("const AREAS=[");
const areasEnd = currentHtml.indexOf("];", areasStart) + 2;
const areasData = currentHtml.substring(areasStart, areasEnd);

const mistakesStart = currentHtml.indexOf("const MISTAKES=[");
const mistakesEnd = currentHtml.indexOf("];", mistakesStart) + 2;
const mistakesData = currentHtml.substring(mistakesStart, mistakesEnd);

const scenariosStart = currentHtml.indexOf("const SCENARIOS=[");
const scenariosEnd = currentHtml.indexOf("];", scenariosStart) + 2;
const scenariosData = currentHtml.substring(scenariosStart, scenariosEnd);

// Create the enhanced HTML structure
const enhancedHtml = `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>WA Law Directory - Plain English Guide</title>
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
.guided-step{margin:20px 0;padding:15px;background:var(--pan);border:1px solid var(--line);border-radius:8px}
.guided-step h3{margin-top:0;color:var(--acc)}
.option-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin:15px 0}
.option-card{background:var(--pan);border:1px solid var(--line);border-radius:6px;padding:12px;cursor:pointer;text-align:center}
.option-card:hover{border-color:var(--acc)}
.option-card.selected{border-color:var(--acc);background:#132a22}
.tab-container{margin:20px 0}
.tab-buttons{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px}
.tab-button{background:var(--pan);border:1px solid var(--line);color:var(--mute);padding:8px 12px;border-radius:4px 4px 0 0;font:600 .8rem inherit;cursor:pointer}
.tab-button.active{background:#132a22;border-color:var(--acc);border-bottom-color:var(--pan);color:var(--acc)}
.tab-content{background:var(--pan);border:1px solid var(--line);border-top:0;border-radius:0 0 6px 6px;padding:15px}
.steps ol{padding-left:20px}
.steps li{margin:0 0 8px}
.cases ul,.traps ul{padding-left:20px}
.cases li,.traps li{margin:0 0 6px}
@media (max-width:760px){
  .sbs{flex-direction:column}
  .seg{width:100%}
  .seg button{flex:1}
  .option-grid{grid-template-columns:1fr}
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
<p class="sub">Plain English explanations of WA laws to help you understand your rights and obligations</p>
<nav>
<button data-p="home" class="on">Home</button>
<button data-p="directory">Directory</button>
<button data-p="search">Search</button>
<button data-p="guided">Guided Search</button>
<button data-p="mistakes">Common Mistakes</button>
<button data-p="scenarios">Common Scenarios</button>
<button data-p="glossary">Glossary</button>
<button data-p="acts">Acts</button>
</nav>
</header>

<main>
<!-- HOME PANE -->
<div id="p-home" class="pane on">
<div class="purpose">
<p>Find the law that applies to your situation in Western Australia.</p>
<p>Understand your rights and obligations in plain English.</p>
<p>Know what the prosecution must prove and what penalties apply.</p>
<p>Arrive at court less lost with this navigable directory of WA law.</p>
</div>

<div class="find">
<input id="home-search" placeholder="Quick search all provisions..." autocomplete="off">
</div>

<div class="tiles" id="area-tiles"></div>

<div class="find">
<p class="count" id="total-count"></p>
</div>

<div class="az" id="alphabetical-index"></div>

<div class="entries">
<button data-p="mistakes">Common mistakes</button>
<button data-p="scenarios">Common scenarios</button>
<button data-p="glossary">Glossary</button>
</div>
</div>

<!-- DIRECTORY PANE -->
<div id="p-directory" class="pane">
<div id="directory-content"></div>
</div>

<!-- SEARCH PANE -->
<div id="p-search" class="pane">
<div class="find">
<input id="search-input" placeholder="Search all provisions..." autocomplete="off">
<span class="count" id="search-count"></span>
</div>
<div id="search-results"></div>
<p class="count"><button class="top-btn" id="back-to-top">Back to top</button></p>
</div>

<!-- GUIDED SEARCH PANE -->
<div id="p-guided" class="pane">
<h2>Guided Search</h2>
<div id="guided-steps">
<div class="guided-step" id="step-1">
<h3>Step 1: Select Legal Domain</h3>
<div class="option-grid">
<button class="option-card" data-domain="criminal">Criminal Law</button>
<button class="option-card" data-domain="civil">Civil Law</button>
<button class="option-card" data-domain="family">Family Law</button>
<button class="option-card" data-domain="traffic">Traffic Offences</button>
<button class="option-card" data-domain="housing">Housing Law</button>
<button class="option-card" data-domain="consumer">Consumer Law</button>
<button class="option-card" data-domain="employment">Employment Law</button>
<button class="option-card" data-domain="other">Other</button>
<button class="option-card" data-domain="unsure">Not Sure</button>
</div>
</div>

<div class="guided-step" id="step-2" style="display:none">
<h3>Step 2: Describe Your Situation</h3>
<div id="situation-options"></div>
</div>

<div class="guided-step" id="step-3" style="display:none">
<h3>Step 3: Review Potential Charges/Issues</h3>
<div id="charge-options"></div>
</div>
</div>
</div>

<!-- COMMON MISTAKES PANE -->
<div id="p-mistakes" class="pane">
<h2>Common Mistakes</h2>
<div id="mistakes-content"></div>
<p class="count"><button class="top-btn" id="back-to-top-mistakes">Back to top</button></p>
</div>

<!-- COMMON SCENARIOS PANE -->
<div id="p-scenarios" class="pane">
<h2>Common Scenarios</h2>
<div id="scenarios-content"></div>
<p class="count"><button class="top-btn" id="back-to-top-scenarios">Back to top</button></p>
</div>

<!-- GLOSSARY PANE -->
<div id="p-glossary" class="pane">
<h2>Glossary</h2>
<div id="glossary-content"></div>
<p class="count"><button class="top-btn" id="back-to-top-glossary">Back to top</button></p>
</div>

<!-- ACTS PANE -->
<div id="p-acts" class="pane">
<h2>Acts</h2>
<div id="acts-content"></div>
<p class="count"><button class="top-btn" id="back-to-top-acts">Back to top</button></p>
</div>
</main>

<script>
// Data sections will be inserted here
${rawData}
${compData}
${areasData}
${mistakesData}
${scenariosData}

// Pane navigation
const PANES = ["home", "directory", "search", "guided", "mistakes", "scenarios", "glossary", "acts"];

function goToPane(pane) {
  document.querySelectorAll("nav button").forEach(btn => btn.classList.toggle("on", btn.dataset.p === pane));
  PANES.forEach(p => {
    const el = document.getElementById("p-" + p);
    if (el) el.classList.toggle("on", p === pane);
  });
  
  if (pane === "home") renderHome();
  if (pane === "directory") renderDirectory();
  if (pane === "mistakes") renderMistakes();
  if (pane === "scenarios") renderScenarios();
  if (pane === "glossary") renderGlossary();
  if (pane === "acts") renderActs();
}

// Render home page
function renderHome() {
  renderPurposeStatement();
  renderAreaTiles();
  document.getElementById("total-count").textContent = RAW.length + " provisions across " + AREAS.length + " areas.";
  renderAlphabeticalIndex();
}

function renderPurposeStatement() {
  // Purpose statement already in HTML
}

function renderAreaTiles() {
  const container = document.getElementById("area-tiles");
  const orderedAreas = ["criminal", "traffic", "family", "bail", "tenancy", "consumer", "work", "debt", "courts", "government", "health", "housing", "land"];
  const groups = ["Criminal and police", "Civil", "Courts, government and services"];
  
  let html = "";
  let currentGroup = -1;
  
  orderedAreas.forEach(areaKey => {
    const area = AREAS.find(a => a[0] === areaKey);
    if (!area) return;
    
    const groupIndex = areaKey === "criminal" || areaKey === "traffic" || areaKey === "family" || areaKey === "bail" ? 0 :
                      areaKey === "tenancy" || areaKey === "consumer" || areaKey === "work" || areaKey === "debt" ? 1 : 2;
    
    if (groupIndex !== currentGroup) {
      currentGroup = groupIndex;
      html += '<div class="tile grp">' + groups[groupIndex] + '</div>';
    }
    
    const count = RAW.filter(r => r.a === areaKey).length;
    html += '<button class="tile" data-area="' + areaKey + '"><b>' + area[1] + '</b><span class="n">' + count + ' records</span></button>';
  });
  
  container.innerHTML = html;
  
  // Add click handlers
  document.querySelectorAll('.tile[data-area]').forEach(tile => {
    tile.addEventListener('click', () => {
      // Would open the area view
      alert("Would open area: " + tile.dataset.area);
    });
  });
}

function renderAlphabeticalIndex() {
  const container = document.getElementById("alphabetical-index");
  if (container.innerHTML) return; // Already rendered
  
  container.innerHTML = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(letter => 
    '<button data-letter="' + letter + '">' + letter + '</button>'
  ).join("");
  
  // Add click handlers
  document.querySelectorAll('#alphabetical-index button').forEach(btn => {
    btn.addEventListener('click', () => {
      const searchInput = document.getElementById("search-input");
      searchInput.value = btn.dataset.letter;
      goToPane("search");
      performSearch(btn.dataset.letter);
    });
  });
}

// Directory rendering
function renderDirectory() {
  const container = document.getElementById("directory-content");
  container.innerHTML = '<p class="empty">Loading directory...</p>';
  
  // Group by Act
  const acts = Object.keys(COMP)
    .map(key => ({key, data: COMP[key], count: RAW.filter(r => r.c === key).length}))
    .filter(item => item.count > 0)
    .sort((a, b) => a.data[0].localeCompare(b.data[0]));
  
  let html = "";
  let currentLetter = "";
  
  acts.forEach(act => {
    const letter = act.data[0][0].toUpperCase();
    if (letter !== currentLetter) {
      currentLetter = letter;
      html += '<div class="dirletter">' + letter + '</div>';
    }
    
    // Get sections for this Act
    const sections = RAW.filter(r => r.c === act.key)
      .map(r => ({section: r.s, heading: r.h}))
      .sort((a, b) => {
        const numA = parseInt(a.section.replace(/\D/g, '')) || 0;
        const numB = parseInt(b.section.replace(/\D/g, '')) || 0;
        return numA - numB;
      });
    
    html += '<div class="dirgroup">';
    html += '<span class="tit">' + act.data[0] + '</span>';
    html += '<span class="cit">' + act.count + ' section' + (act.count === 1 ? '' : 's') + 
            ' &middot; compilation ' + act.data[1] + ' &middot; currency ' + act.data[2] + '</span>';
    
    // Group sections by part/division if applicable
    const parts = {};
    sections.forEach(sec => {
      const partKey = sec.part || sec.division || "General";
      if (!parts[partKey]) parts[partKey] = [];
      parts[partKey].push(sec);
    });
    
    Object.keys(parts).forEach(partKey => {
      if (partKey !== "General") {
        html += '<div class="pdt">' + partKey + '</div>';
      }
      html += '<div class="secs">' + parts[partKey].map(sec => 
        '<button data-section="' + sec.section + '" data-act="' + act.key + '">' + sec.section + '</button>'
      ).join("") + '</div>';
    });
    
    html += '</div>';
  });
  
  container.innerHTML = html || '<p class="empty">No acts found.</p>';
  
  // Add click handlers
  document.querySelectorAll('#directory-content .secs button').forEach(btn => {
    btn.addEventListener('click', () => {
      const actKey = btn.dataset.act;
      const section = btn.dataset.section;
      const record = RAW.find(r => r.c === actKey && r.s === section);
      if (record) {
        showRecordDetails(record);
      }
    });
  });
}

// Search functionality
function performSearch(query) {
  const input = document.getElementById("search-input");
  const results = document.getElementById("search-results");
  const count = document.getElementById("search-count");
  
  if (query.length < 2) {
    results.innerHTML = "";
    count.textContent = "";
    return;
  }
  
  // Search in all relevant fields including new ones
  const hits = RAW.filter(record => 
    [record.h, record.pl, record.s, record.q, record.pen, record.wear, 
     (record.aka || []).join(" "), (record.el || []).join(" "),
     (record.steps || []).join(" "), (record.def || []).join(" "), 
     (record.sup || []).join(" "), (record.opp || []).join(" "), 
     (record.cases || []).join(" "), (record.traps || []).join(" ")]
    .join(" ").toLowerCase().includes(query.toLowerCase())
  );
  
  count.textContent = hits.length + " result" + (hits.length === 1 ? "" : "s");
  
  if (hits.length === 0) {
    results.innerHTML = '<p class="empty">Nothing matched. Try a plainer word.</p>';
    return;
  }
  
  results.innerHTML = hits.map(record => 
    '<div class="card" onclick="showRecordDetails(RAW[' + RAW.indexOf(record) + '])">' +
    '<div class="top"><b>' + record.h + '</b><span class="sec">' + record.s + '</span></div>' +
    '<div class="plain">' + record.pl + '</div>' +
    '<div class="meta">' + COMP[record.c][0] + ' &middot; <a href="' + (record.src || COMP[record.c][3]) + '" target="_blank">official text</a></div>' +
    '</div>'
  ).join("");
}

// Show record details with tabs
function showRecordDetails(record) {
  // Create modal or expand in place
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.8);z-index:1000;display:flex;align-items:center;justify-content:center;';
  modal.innerHTML = 
    '<div style="background:var(--pan);border:1px solid var(--line);border-radius:8px;margin:20px;max-width:90%;width:800px;max-height:90%;overflow:auto;">' +
    '<div style="padding:20px;">' +
    '<h2>' + record.s + ' ' + COMP[record.c][0] + ' - ' + record.h + '</h2>' +
    '<div class="seg" role="group" aria-label="Reading mode">' +
    '<button data-mode="official">Official</button>' +
    '<button data-mode="simple">Simple</button>' +
    '<button data-mode="sbs">Side by Side</button>' +
    '</div>' +
    '<div class="tab-container">' +
    '<div class="tab-buttons">' +
    '<button class="tab-button active" data-tab="elements">Elements</button>' +
    '<button class="tab-button" data-tab="penalty">Penalty</button>' +
    '<button class="tab-button" data-tab="defences">Defences</button>' +
    '<button class="tab-button" data-tab="grounds">Grounds</button>' +
    '<button class="tab-button" data-tab="cases">Cases</button>' +
    '<button class="tab-button" data-tab="steps">Steps</button>' +
    '<button class="tab-button" data-tab="traps">Traps</button>' +
    '</div>' +
    '<div class="tab-content" id="record-tab-content"></div>' +
    '</div>' +
    '<button style="margin-top:15px;" onclick="this.closest(\'div\').parentElement.remove()">Close</button>' +
    '</div>' +
    '</div>';
  
  document.body.appendChild(modal);
  
  // Render initial tab (elements)
  renderRecordTab("elements", record);
  
  // Add tab switching
  modal.querySelectorAll('.tab-button').forEach(btn => {
    btn.addEventListener('click', () => {
      modal.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderRecordTab(btn.dataset.tab, record);
    });
  });
  
  // Add mode switching
  modal.querySelectorAll('[data-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      // Would switch display mode
      alert("Would switch to " + btn.dataset.mode + " mode");
    });
  });
}

function renderRecordTab(tab, record) {
  const content = document.getElementById("record-tab-content");
  
  switch(tab) {
    case "elements":
      content.innerHTML = 
        '<div class="el"><b>Must be proved</b><ul>' +
        (record.el || []).map(item => '<li>' + item + '</li>').join("") +
        '</ul></div>' +
        (record.sup && record.sup.length ? 
          '<div class="sup"><b>Supporting grounds</b><ul>' +
          record.sup.map(item => '<li>' + item + '</li>').join("") +
          '</ul></div>' : '');
      break;
      
    case "penalty":
      content.innerHTML = 
        '<div class="pen"><b>Penalty</b>' + (record.pen || "No penalty specified") + '</div>' +
        (record.wear ? '<div class="wear"><b>Bring and wear</b>' + record.wear + '</div>' : '');
      break;
      
    case "defences":
      content.innerHTML = 
        (record.def && record.def.length ? 
          '<div class="def"><b>Defences</b><ul>' +
          record.def.map(item => '<li>' + item + '</li>').join("") +
          '</ul></div>' : 
          '<p>No defences available for this provision.</p>');
      break;
      
    case "grounds":
      content.innerHTML = 
        (record.sup && record.sup.length ? 
          '<div class="sup"><b>Supporting grounds</b><ul>' +
          record.sup.map(item => '<li>' + item + '</li>').join("") +
          '</ul></div>' : '') +
        (record.opp && record.opp.length ? 
          '<div class="opp"><b>Opposing grounds</b><ul>' +
          record.opp.map(item => '<li>' + item + '</li>').join("") +
          '</ul></div>' : '');
      break;
      
    case "cases":
      content.innerHTML = 
        (record.cases && record.cases.length ? 
          '<div class="cases"><b>Case law</b><ul>' +
          record.cases.map(item => '<li>' + item + '</li>').join("") +
          '</ul></div>' : 
          '<p>No reported cases located.</p>');
      break;
      
    case "steps":
      content.innerHTML = 
        (record.steps && record.steps.length ? 
          '<div class="steps"><b>Steps to take</b><ol>' +
          record.steps.map(item => '<li>' + item + '</li>').join("") +
          '</ol></div>' : 
          '<p>No specific steps identified.</p>');
      break;
      
    case "traps":
      content.innerHTML = 
        (record.traps && record.traps.length ? 
          '<div class="traps"><b>Common traps</b><ul>' +
          record.traps.map(item => '<li>' + item + '</li>').join("") +
          '</ul></div>' : 
          '<p>No common traps identified.</p>');
      break;
  }
}

// Render other sections
function renderMistakes() {
  const container = document.getElementById("mistakes-content");
  container.innerHTML = MISTAKES.map((mistake, index) => 
    '<div class="entry">' +
    '<h3>' + mistake.t + '</h3>' +
    '<span class="lbl">What it costs</span>' +
    '<p class="cost">' + mistake.cost + '</p>' +
    '<span class="lbl">The fix</span>' +
    '<p class="fix">' + mistake.fix + '</p>' +
    '<button class="go" data-index="' + index + '">See related law</button>' +
    '</div>'
  ).join("");
  
  // Add click handlers
  document.querySelectorAll('#mistakes-content .go').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = parseInt(btn.dataset.index);
      const record = RAW[MISTAKES[index].i];
      if (record) {
        showRecordDetails(record);
      }
    });
  });
}

function renderScenarios() {
  const container = document.getElementById("scenarios-content");
  container.innerHTML = SCENARIOS.map((scenario, index) => 
    '<div class="entry">' +
    '<h3>' + scenario.t + '</h3>' +
    scenario.body.map(paragraph => '<p>' + paragraph + '</p>').join("") +
    '<button class="go" data-index="' + index + '">See related law</button>' +
    '</div>'
  ).join("");
  
  // Add click handlers
  document.querySelectorAll('#scenarios-content .go').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = parseInt(btn.dataset.index);
      const links = SCENARIOS[index].links;
      // Would show related laws
      alert("Would show related laws for scenario " + index);
    });
  });
}

function renderGlossary() {
  const container = document.getElementById("glossary-content");
  container.innerHTML = '<p class="empty">Glossary loading...</p>';
  // Would load actual glossary terms
}

function renderActs() {
  const container = document.getElementById("acts-content");
  container.innerHTML = Object.keys(COMP).map(key => {
    const act = COMP[key];
    return '<div class="entry">' +
           '<div class="top"><b>' + act[0] + '</b><span class="sec">' + act[1] + '</span></div>' +
           '<div class="meta">currency ' + act[2] + ' &middot; <a href="' + act[3] + '" target="_blank" rel="noopener">official text</a></div>' +
           '</div>';
  }).join("");
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Set up navigation
  document.querySelectorAll("nav button").forEach(btn => {
    btn.addEventListener('click', () => goToPane(btn.dataset.p));
  });
  
  // Set up search
  const searchInputs = document.querySelectorAll('#search-input, #home-search');
  searchInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      if (e.target.id === 'home-search') {
        // Redirect to search pane
        document.getElementById("search-input").value = e.target.value;
        goToPane("search");
      }
      performSearch(e.target.value);
    });
  });
  
  // Set up back to top buttons
  document.querySelectorAll('.top-btn').forEach(btn => {
    btn.addEventListener('click', () => window.scrollTo(0, 0));
  });
  
  // Initial render
  renderHome();
});

// Guided search functionality
document.addEventListener('click', (e) => {
  if (e.target.matches('[data-domain]')) {
    document.getElementById("step-1").style.display = "none";
    document.getElementById("step-2").style.display = "block";
    // Would load situations based on domain
    loadSituations(e.target.dataset.domain);
  }
});

function loadSituations(domain) {
  const container = document.getElementById("situation-options");
  // This would be populated with real situations based on the domain
  container.innerHTML = 
    '<div class="option-grid">' +
    '<button class="option-card">Situation 1 for ' + domain + '</button>' +
    '<button class="option-card">Situation 2 for ' + domain + '</button>' +
    '<button class="option-card">Situation 3 for ' + domain + '</button>' +
    '</div>';
}
</script>
</body>
</html>`;

// Write the enhanced HTML file
writeFileSync("public/index-enhanced.html", enhancedHtml);
console.log("Enhanced interface created successfully");