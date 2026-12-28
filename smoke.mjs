import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const html = readFileSync("public/index.html", "utf8");
const dom = new JSDOM(html, {
  runScripts: "dangerously",
  url: "http://localhost/",
  pretendToBeVisual: true,
  beforeParse(w) {
    w.scrollTo = () => {};
    w.Element.prototype.scrollIntoView = () => {};
  },
});
const { document } = dom.window;
const errors = [];
dom.window.addEventListener("error", (e) => errors.push(e.message));

const ok = [];
const bad = [];
const check = (name, cond, extra = "") => (cond ? ok : bad).push(name + (extra ? " :: " + extra : ""));

const tiles = document.querySelectorAll("#tiles .tile[data-a]");
check("tiles rendered", tiles.length === 13, "got " + tiles.length);
check("group headers", document.querySelectorAll("#tiles .tile.grp").length === 3);
check("no empty count", !/  records/.test(document.getElementById("tiles").innerHTML));
check("az strip 26", document.querySelectorAll("#az button").length === 26);
check("entries 3", document.querySelectorAll("#p-start .entries button").length === 3);
check("total line", /provisions across/.test(document.getElementById("total").textContent));

// criminal must be first tile
check("criminal first", tiles[0].dataset.a === "criminal", tiles[0].dataset.a);
check("purpose is a settled statement", document.querySelectorAll("#p-start .purpose br").length === 3);
check("entry links reach the three panes", ["mistakes", "scenarios", "glossary"].every((p) => document.querySelector('#p-start .entries button[data-p="' + p + '"]')));
check("count is a number", /^\d+ records$/.test(tiles[0].querySelector(".n").textContent), tiles[0].querySelector(".n").textContent);

// open an area
tiles[0].click();
const cards = document.querySelectorAll("#areas .sbs, #areas .card");
check("area opens", cards.length > 0, "got " + cards.length);
check("home chrome hidden", document.getElementById("tiles").style.display === "none");
check("heading shown", /Charged with an offence/.test(document.getElementById("areas").innerHTML));

// D2 segmented control
const seg = document.querySelectorAll("#areas .seg button");
check("seg has 3 modes", seg.length === 3, "got " + seg.length);
check("desktop default is side by side", seg[2].getAttribute("aria-pressed") === "true");
const splits = document.querySelectorAll("#areas .sbs");
check("split rows rendered", splits.length >= 200, "got " + splits.length);
check("split has two columns", splits[0].querySelectorAll(".col").length === 2);
check("official left, plain right", splits[0].querySelector(".col .act") !== null && splits[0].querySelectorAll(".col")[1].querySelector(".plain") !== null);
check("scope group label", document.querySelector("#areas .seg").getAttribute("aria-label") === "Reading mode");

// official mode
seg[0].click();
check("official mode pressed", document.querySelector('#areas .seg button[data-m="official"]').getAttribute("aria-pressed") === "true");
check("official shows quote, no plain", document.querySelector("#areas .quote") !== null && document.querySelector("#areas .plain") === null);
check("official shows act title", document.querySelector("#areas .act") !== null);
check("mode stored", dom.window.localStorage.getItem("waLawMode") === "official");
check("split keeps the columns on one line", dom.window.eval("typeof syncSplit") === "function");
check("split stacks under 760px", /@media \(max-width:760px\)\{[\s\S]*?\.sbs\{grid-template-columns:1fr\}/.test(html));

// simple mode keeps the old card body
document.querySelector('#areas .seg button[data-m="simple"]').click();
check("simple has plain", document.querySelector("#areas .plain") !== null);
check("simple has no split", document.querySelector("#areas .sbs") === null);
check("simple keeps official term above plain", document.querySelector("#areas .plainhead i") !== null);

// back
document.getElementById("back").click();
check("back restores", document.getElementById("tiles").style.display === "" && document.querySelectorAll("#areas .card").length === 0);
check("back clears area", document.getElementById("areas").innerHTML === "");

// reopening remembers the mode
document.querySelectorAll("#tiles .tile[data-a]")[1].click();
check("mode remembered", document.querySelector('#areas .seg button[aria-pressed="true"]').dataset.m === "simple");
document.getElementById("back").click();

// entry links route
document.querySelector('#p-start .entries button[data-p="mistakes"]').click();
check("mistakes pane on", document.getElementById("p-mistakes").classList.contains("on"));
check("start pane off", !document.getElementById("p-start").classList.contains("on"));

// home search routes to search pane and filters
document.querySelector('nav button[data-p="start"]').click();
const homeq = document.getElementById("homeq");
homeq.value = "bail";
homeq.dispatchEvent(new dom.window.Event("input"));
check("search pane on", document.getElementById("p-search").classList.contains("on"));
check("search box synced", document.getElementById("q").value === "bail");

// az strip routes
document.querySelector('nav button[data-p="start"]').click();
document.querySelector('#az button[data-l="B"]').click();
check("az routes to search", document.getElementById("p-search").classList.contains("on"));

// D3 shape: every record carries every field, arrays where stated.
const RAW = dom.window.eval("RAW");
const STR = ["a", "c", "s", "h", "q", "pl", "pen", "wear", "src", "ver"];
const ARR = ["el", "aka"];
check("records are objects", RAW.every((r) => r && typeof r === "object" && !Array.isArray(r)));
check("string fields present", RAW.every((r) => STR.every((k) => typeof r[k] === "string")));
check("array fields present", RAW.every((r) => ARR.every((k) => Array.isArray(r[k]))));
check("every record has src", RAW.every((r) => /^https:/.test(r.src)));
check("ver is a known state", RAW.every((r) => r.ver === "VERIFIED" || r.ver === "UNVERIFIED"));
check("no leftover old index shape", RAW.every((r) => !("tr" in r) || typeof r.tr === "string"));
check("the shape is exactly the twelve fields", RAW.every((r) => Object.keys(r).filter((k) => !["pt", "dv", "tr"].includes(k)).sort().join() === ["a", "aka", "c", "el", "h", "pen", "pl", "q", "s", "src", "ver", "wear"].sort().join()));
check("search indexes the plain, proof and penalty fields", /p\.h,p\.pl,p\.tr,p\.s,p\.q,p\.pen,p\.wear/.test(html));
check("ask context carries the plain text and the penalty", /\[plain: /.test(html) && /\[penalty: /.test(html));

// exercise the optional-field render path on a real record
const P = dom.window.eval("P");
const target = P.find((p) => p.a === "criminal");
Object.assign(target, {
  el: ["the thing happened", "the person meant it"],
  pen: "2 years and 40 PU, s 99",
  wear: "Closed shoes, tidy clothes",
  aka: ["aggravated offence"],
});
document.querySelector('nav button[data-p="start"]').click();
document.querySelectorAll("#tiles .tile[data-a]")[0].click();
document.querySelector('#areas .seg button[data-m="simple"]').click();
check("el list renders", document.querySelectorAll("#areas .el li").length > 2);
check("penalty renders", document.querySelector("#areas .pen").textContent.length > 6);
check("wear renders", document.querySelectorAll("#areas .wear").length > 2);
check("aka renders", document.querySelectorAll("#areas .aka span").length > 0);
check("ver badge renders", /VERIFIED/.test(document.querySelector("#areas .ver").textContent));
document.getElementById("back").click();

// D4 panes exist, route, and the directory builds from real data
for (const pane of ["mistakes", "scenarios", "glossary", "directory"]) {
  check(pane + " pane exists", document.getElementById("p-" + pane) !== null);
  const btn = document.querySelector('nav button[data-p="' + pane + '"]');
  check(pane + " has nav button", btn !== null);
  btn.click();
  check(pane + " pane routes", document.getElementById("p-" + pane).classList.contains("on"));
  check(pane + " nav marks active", btn.classList.contains("on"));
  check(pane + " has a heading", document.querySelector("#p-" + pane + " h2") !== null);
}
const dl = document.querySelectorAll("#directory .dirgroup");
check("directory lists every act held", dl.length === new Set(P.map((p) => p.c)).size, "got " + dl.length);
const chips = document.querySelectorAll("#directory .secs button");
check("directory lists every section", chips.length === P.length, chips.length + " vs " + P.length);
chips[0].click();
check("chip opens the record", document.getElementById("r-" + chips[0].dataset.i) !== null);
check("chip lands on start pane", document.getElementById("p-start").classList.contains("on"));
check("directory has letters", document.querySelectorAll("#directory .dirletter").length > 5);
const CR = P.filter((p) => p.a === "criminal");
check("criminal area has the full Code set", CR.filter((p) => p.c === "code").length >= 225, CR.length + "");
check("criminal rows all carry official text", CR.every((p) => p.q && p.h && /^s |^Sch /.test(p.s) && p.src));
check("criminal rows all have a known Act", CR.every((p) => dom.window.eval("COMP")[p.c]));
check("every criminal row is written up", CR.every((p) => p.pl && p.pl.length > 30 && p.el.length && p.pen));
check("every criminal penalty reads as a penalty", CR.every((p) => /imprison|fine|\$|penalt|year|life|punish|see s|See s|no penalty|No penalty|right/i.test(p.pen)));
const TR = P.filter((p) => p.a === "traffic");
check("traffic set covers the Road Traffic Act", TR.filter((p) => p.c === "rta").length >= 45, TR.filter((p) => p.c === "rta").length + "");
check("traffic rows carry official text", TR.every((p) => p.q && p.h && /^s |^Sch |^r /.test(p.s) && p.src));
check("every Road Traffic Act record has a penalty line", TR.filter((p) => p.c === "rta").every((p) => p.pen && p.pen.length > 3));
check("every traffic record is written up", TR.every((p) => p.pl && p.pl.length > 20 && p.el && p.el.length && p.pen && p.wear));
const FA = P.filter((p) => p.a === "family");
check("family set covers the Restraining Orders Act", FA.filter((p) => p.c === "roa").length >= 90, FA.length + "");
check("every family row carries official text", FA.every((p) => p.q && p.q.length > 40 && p.h && p.src));
check("every family record is written up", FA.every((p) => p.pl && p.el && p.el.length && p.pen && p.wear));
const BA = P.filter((p) => p.a === "bail");
check("bail set covers the Bail Act", BA.length >= 65, BA.length + "");
check("every bail row carries official text and a penalty line", BA.every((p) => p.q && p.q.length > 30 && p.h && p.src && p.pen));
check("every bail record is written up", BA.every((p) => p.pl && p.pl.length > 25 && p.el && p.el.length && p.pen && p.wear));
const TN = P.filter((p) => p.a === "tenancy");
check("tenancy set covers the Residential Tenancies Act", TN.filter((p) => p.c === "rta1987").length >= 55, TN.length + "");
check("tenancy rows carry official text", TN.every((p) => p.q && p.q.length > 30 && p.h && p.s.startsWith("s ") && p.src));
check("every tenancy offence has a penalty line", TN.filter((p) => p.c === "rta1987" && /\$/.test(p.pen)).length >= 40, TN.filter((p) => /\$/.test(p.pen)).length + "");
check("the bond and social housing rows survive in housing", ["s 11AA", "s 18A", "s 71F", "s 71G", "s 71I", "s 59D"].every((s) => P.some((p) => p.a === "housing" && p.c === "rta1987" && p.s === s)));
check("every tenancy record is written up", TN.every((p) => p.pl && p.pl.length > 20 && p.el && p.el.length && p.pen && p.wear));
const CO = P.filter((p) => p.a === "consumer");
check("consumer set covers the ACL", CO.filter((p) => p.c === "acl").length >= 280, CO.filter((p) => p.c === "acl").length + "");
check("consumer rows carry official text", CO.every((p) => p.q && p.q.length > 25 && p.h && p.s.startsWith("s ") && p.src));
check("the Fair Trading Act application row survives", CO.some((p) => p.c === "fta" && p.s === "s 19"));
check("every ACL offence section has a penalty line", CO.filter((p) => p.c === "acl" && /offence|contraven/i.test(p.q)).every((p) => p.pen && /penalty|fine|\$/i.test(p.pen)));
check("every consumer record is written up", CO.every((p) => p.pl && p.pl.length > 20 && p.el && p.el.length && p.pen && p.wear));
const WK = P.filter((p) => p.a === "work");
const DB = P.filter((p) => p.a === "debt");
check("work set covers the employment Acts", WK.filter((p) => ["mces", "lsl", "whs", "ira"].includes(p.c)).length >= 120, WK.length + "");
check("debt set covers the enforcement Acts", DB.filter((p) => ["cje", "fpi", "lim"].includes(p.c)).length >= 140, DB.length + "");
check("work and debt rows carry official text", [...WK, ...DB].every((p) => p.q && p.h && p.s.startsWith("s ") && p.src));
check("every work and debt record is written up", [...WK, ...DB].every((p) => p.pl && p.pl.length > 20 && p.el && p.el.length && p.pen && p.wear));
check("the core work terms are present", [["mces", "s 20"], ["lsl", "s 8"], ["whs", "s 19"], ["whs", "s 31"]].every(([c, s]) => WK.some((p) => p.c === c && p.s === s)));
check("the core debt steps are present", [["cje", "s 33"], ["cje", "s 59"], ["fpi", "s 21C"], ["lim", "s 14"]].every(([c, s]) => DB.some((p) => p.c === c && p.s === s)));
const CT = P.filter((p) => p.a === "courts");
check("courts set covers both court Acts and the rules", CT.filter((p) => ["mca", "dca"].includes(p.c)).length >= 45 && CT.some((p) => p.c === "rsc"), CT.length + "");
check("every courts record is written up", CT.every((p) => p.pl && p.pl.length > 20 && p.el && p.el.length && p.pen));
check("the core court limits are present", [["mca", "s 10"], ["mca", "s 15"], ["dca", "s 50"], ["dca", "s 79"]].every(([c, s]) => CT.some((p) => p.c === c && p.s === s)));
check("court records cite the register", CT.filter((p) => ["mca", "dca"].includes(p.c)).every((p) => /law_a\d+\.html/.test(p.src)));
const GV = P.filter((p) => p.a === "government");
check("government set covers access, investigations and review", ["foi", "pca", "sat"].every((c) => GV.filter((p) => p.c === c).length >= 20), GV.length + "");
check("every government record is written up", GV.every((p) => p.pl && p.pl.length > 20 && p.el && p.el.length && p.pen));
check("the core access and review steps are present", [["foi", "s 10"], ["foi", "s 39"], ["foi", "s 67"], ["foi", "s 85"], ["pca", "s 14"], ["pca", "s 24"], ["sat", "s 18"]].every(([c, s]) => GV.some((p) => p.c === c && p.s === s)));
check("the obstruction offence points to the general penalty", GV.some((p) => p.c === "pca" && p.s === "s 24" && /general penalty in s 31/.test(p.pen)));
check("government records cite the register", GV.filter((p) => ["foi", "pca", "sat"].includes(p.c)).every((p) => /law_a\d+\.html/.test(p.src)));
const HL = P.filter((p) => p.a === "health");
check("health set covers consent, treatment and complaints", HL.filter((p) => p.c === "mha").length >= 80 && HL.filter((p) => p.c === "hdc").length >= 45, HL.length + "");
check("every health record is written up", HL.every((p) => p.pl && p.pl.length > 20 && p.el && p.el.length && p.pen));
check("the core mental health rights are present", [["mha", "s 13"], ["mha", "s 17"], ["mha", "s 178"], ["mha", "s 248"], ["mha", "s 386"], ["hdc", "s 19"], ["hdc", "s 25"]].every(([c, s]) => HL.some((p) => p.c === c && p.s === s)));
check("health records cite the register", HL.every((p) => /law_a\d+\.html/.test(p.src)));
const HS = P.filter((p) => p.a === "housing");
check("housing keeps the bond and social housing rules", HS.filter((p) => p.c === "rta1987").length === 7 && HS.filter((p) => p.c === "ha").length >= 28, HS.length + "");
check("every housing record is written up", HS.every((p) => p.pl && p.pl.length > 20 && p.el && p.el.length && p.pen && p.wear));
check("the core housing rules are present", [["ha", "s 29"], ["ha", "s 30"], ["ha", "s 62B"], ["ha", "s 62G"]].every(([c, s]) => HS.some((p) => p.c === c && p.s === s)));
check("housing records cite the register", HS.every((p) => /law_a\d+\.html/.test(p.src)));
const LD = P.filter((p) => p.a === "land");
check("land set covers fencing and boundaries", LD.filter((p) => p.c === "dfa").length >= 20 && LD.some((p) => p.c === "pla"), LD.length + "");
check("every land record is written up", LD.every((p) => p.pl && p.pl.length > 20 && p.el && p.el.length && p.pen && p.wear));
check("the core fencing rules are present", [["dfa", "s 7"], ["dfa", "s 8"], ["dfa", "s 15"], ["pla", "s 122"]].every(([c, s]) => LD.some((p) => p.c === c && p.s === s)));
check("land records cite the register", LD.every((p) => /law_a\d+\.html/.test(p.src)));
check("every record carries a register source", P.every((p) => /^https:\/\/www\.legislation\.wa\.gov\.au\//.test(p.src)));
check("every record carries a verification state", P.every((p) => p.ver === "VERIFIED" || p.ver === "UNVERIFIED"));
const COMPD = dom.window.eval("COMP");
check("every record has a compiled Act with compilation and currency", P.every((p) => COMPD[p.c] && COMPD[p.c][1] && COMPD[p.c][2]));
check("most records are verified against the register", P.filter((p) => p.ver === "VERIFIED").length > 1400, P.filter((p) => p.ver === "VERIFIED").length + "");
check("saved work talks to the site database", dom.window.eval("typeof post") === "function" && /\/\.netlify\/functions\/store/.test(dom.window.eval("STORE")));
check("saved work keeps a local offline copy", dom.window.eval("typeof enqueue") === "function" && dom.window.eval("typeof loadServer") === "function" && dom.window.eval("typeof save") === "function");
check("the settings text names the database", /site database/.test(dom.window.document.getElementById("p-set").textContent));
check("the store function covers every saved pane", ["trail_cases", "trail_comm", "trail_events", "trail_queries", "watch"].every((t) => readFileSync("netlify/functions/store.js", "utf8").includes(t)));
check("mistakes filled", document.querySelectorAll("#mistakes .entry").length === 15);
const MK = dom.window.eval("MISTAKES");
check("each mistake has cost and fix", MK.every((m) => m.t && m.cost && m.fix && P[m.i]));
check("each mistake cites its record's Act and section", [...document.querySelectorAll("#mistakes .entry")].every((el, k) => { const p = P[MK[k].i]; return el.querySelector(".where").textContent === dom.window.eval("COMP")[p.c][0] + " " + p.s; }));
check("mistake link opens record", (() => { document.querySelector("#mistakes .go").click(); return document.querySelector("#areas .card, #areas .sbs") !== null; })());
check("no pane is still a placeholder", !/Nothing here yet/.test(
  ["mistakes", "scenarios", "glossary", "directory"].map((k) => document.getElementById(k).innerHTML).join("")));
check("scenarios filled", document.querySelectorAll("#scenarios .entry").length === 10);
const SC = dom.window.eval("SCENARIOS");
check("each scenario links records", SC.every((s) => s.links.length >= 2 && s.links.every((i) => P[i])));
check("each scenario is written out", SC.every((s) => s.body.length >= 2 && s.body.every((x) => x.length > 30)));
check("scenario links do not repeat", SC.every((s) => new Set(s.links).size === s.links.length));
check("scenario every link has a label", document.querySelectorAll("#scenarios .links .go").length === SC.reduce((n, s) => n + s.links.length, 0));
check("scenario link opens record", (() => { document.querySelector("#scenarios .links .go").click(); return document.querySelector("#areas .card, #areas .sbs") !== null; })());
check("glossary filled", document.querySelectorAll("#glossary .term").length === 40);
check("glossary sorted", [...document.querySelectorAll("#glossary .term b")].map((b) => b.textContent).join("|") === [...document.querySelectorAll("#glossary .term b")].map((b) => b.textContent).sort().join("|"));
check("glossary cites where", /Act|s /.test(document.querySelector("#glossary .where").textContent));
const GLOSS = dom.window.eval("GLOSS");
check("gloss has 40 rows", GLOSS.length === 40);
check("gloss rows point at real records", GLOSS.every((g) => P[g.i] && g.t && g.pl));
check("gloss has no duplicate terms", new Set(GLOSS.map((g) => g.t)).size === GLOSS.length);
check("gloss ver states are known", GLOSS.every((g) => g.ver === "VERIFIED" || g.ver === "ACT"));
check("gloss rows keep the record's Act and section", [...document.querySelectorAll("#glossary .term")].every((el, i) => { const p = P[GLOSS[i].i]; const w = el.querySelector(".where").textContent; return w.includes(p.s) && w.includes(dom.window.eval("COMP")[p.c][0]); }));
document.querySelector("#glossary .go").click();
check("glossary link opens record", document.querySelector("#areas .card, #areas .sbs") !== null);

// matters module
document.querySelector('nav button[data-p="cases"]').click();
check("matters pane named", /Matters/.test(document.getElementById("p-cases").querySelector("h2").textContent));
check("matters empty state", /No matters yet/.test(document.getElementById("clist").textContent));
document.getElementById("ct").value = "Smith v Jones";
document.getElementById("cr").value = "Magistrates Court";
document.getElementById("co").value = "Applicant";
document.getElementById("cd").value = "2027-03-01";
document.getElementById("cx").value = "Directions hearing";
document.getElementById("cn").value = "Claim for unpaid invoice.";
document.getElementById("cc").value = "File claim\nServe the other side";
document.getElementById("cadd").click();
check("matter added", document.querySelectorAll("#clist .matter").length === 1);
check("matter checks render", document.querySelectorAll("#clist .checks li").length === 2);
check("matter next step kept", /Next: Directions hearing/.test(document.querySelector("#clist .plain").textContent));
check("matter stage pill", document.querySelector("#clist .pill").textContent === "Preparing");
document.querySelector("#clist .checks input").click();
check("matter check toggles", document.querySelector("#clist .checks li").classList.contains("done"));
document.querySelector("#clist .note").value = "Claim lodged at court.";
document.querySelector("#clist [data-log]").click();
check("matter log entry", /Claim lodged at court/.test(document.querySelector("#clist .upd").textContent));
const stg = document.querySelector("#clist .stg");
stg.value = "hearing";
stg.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
check("matter stage changes", document.querySelector("#clist .pill").textContent === "Hearing");
dom.window.confirm = () => true;
document.querySelector("#clist [data-del]").click();
check("matter deletes", document.querySelectorAll("#clist .matter").length === 0);

// fundraiser module
document.querySelector('nav button[data-p="queries"]').click();
check("fundraisers pane named", /Fundraisers/.test(document.getElementById("p-queries").querySelector("h2").textContent));
check("fundraisers empty state", /Nothing in this view yet/.test(document.getElementById("qlist").textContent));
check("fundraiser filters", document.querySelectorAll("#qfilters button[data-f]").length === 4);
const setV = (id, v) => { document.getElementById(id).value = v; };
setV("qt", "Court filing fees"); setV("qo", "A. Tenant"); setV("qg", "500"); setV("qd", "2027-06-30");
setV("ql", "https://example.org/donate"); setV("qw", "Fees to lodge the application before the deadline."); setV("qb", "Filing fee | 400\nPrinting | 100");
document.getElementById("qadd").click();
check("fundraiser added", document.querySelectorAll("#qlist .fund").length === 1);
check("fundraiser progress bar", document.querySelector("#qlist .bar").getAttribute("aria-valuenow") === "0");
check("fundraiser budget totals", /\$500/.test(document.querySelector("#qlist .budget").textContent));
check("fundraiser disclosure block", /holds the money/.test(document.querySelector("#qlist .disc").textContent) && /ACL s 18/.test(document.querySelector("#qlist .disc").textContent));
check("nine exposures listed", document.querySelectorAll("#p-queries details ol li").length === 9);
document.querySelector("#qlist [data-acl]").click();
check("ACL disclosure opens the record", document.querySelector("#areas .card, #areas .sbs") !== null);
document.querySelector('nav button[data-p="queries"]').click();
check("fundraiser donation link", document.querySelector("#qlist a[href='https://example.org/donate']") !== null);
check("fundraiser open filter count", /Open \(1\)/.test(document.querySelector('#qfilters button[data-f="open"]').textContent));
document.querySelector("#qlist .amt").value = "500";
document.querySelector("#qlist [data-add]").click();
check("fundraiser amount adds", /\$500/.test(document.querySelector("#qlist .money").textContent));
check("fundraiser turns funded", document.querySelector("#qlist .pill").textContent === "funded");
check("fundraiser update logged", /Amount/.test(document.querySelector("#qlist .upd").textContent) === false && document.querySelectorAll("#qlist .upd li").length === 1);
document.querySelector('#qfilters button[data-f="funded"]').click();
check("funded filter lists it", document.querySelectorAll("#qlist .fund").length === 1);
document.querySelector('#qfilters button[data-f="closed"]').click();
check("closed filter is empty", /Nothing in this view yet/.test(document.getElementById("qlist").textContent));
document.querySelector('#qfilters button[data-f="all"]').click();
document.querySelector("#qlist [data-close]").click();
check("fundraiser closes", document.querySelector("#qlist .pill").textContent === "closed");
dom.window.confirm = () => true;
document.querySelector("#qlist [data-del]").click();
check("fundraiser deletes", document.querySelectorAll("#qlist .fund").length === 0);

check("no script errors", errors.length === 0, errors.join(" | "));

console.log("PASS " + ok.length);
if (bad.length) {
  console.log("FAIL " + bad.length);
  for (const b of bad) console.log("  - " + b);
  process.exitCode = 1;
}
