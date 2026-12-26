import { readFileSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const W = {
  dfa: "Bring the notice to fence, the photos and the quote.",
  pla: "Bring the title, the survey and the correspondence.",
};

const F = {
  "dfa|s 3": { pl: "The Act does not affect the listed Acts, which prevail if inconsistent.", el: ["That another listed Act applies"] },
  "dfa|s 5": { pl: "Defines the terms used in the Act, including dividing fence and owner.", el: ["That a defined term is in issue"] },
  "dfa|s 6": { pl: "The Act does not override an agreement or community titles by-law about fencing.", el: ["That an agreement or by-law applies"] },
  "dfa|s 7": { pl: "Adjoining owners must share the cost of a sufficient dividing fence.", el: ["That the owners adjoin", "That a fence is needed"] },
  "dfa|s 8": { pl: "A notice to fence must be given to the neighbour before work.", el: ["That a notice was given", "That it meets the form"] },
  "dfa|s 9": { pl: "If the neighbour does not agree, either owner can go to court for an order.", el: ["That no agreement was reached"] },
  "dfa|s 10": { pl: "If an agreement or order is ignored, the other owner can build and claim half.", el: ["That an agreement or order exists", "That it was not carried out"] },
  "dfa|s 11": { pl: "Where the neighbour cannot be found, the owner can build and recover after notice.", el: ["That the neighbour cannot be found"] },
  "dfa|s 12": { pl: "A boundary dispute is referred to a surveyor to fix the line.", el: ["That the boundary is in dispute"] },
  "dfa|s 13": { pl: "Contribution to the cost is set by the value of the fence and the work needed.", el: ["That contribution is claimed"] },
  "dfa|s 14": { pl: "Adjoining owners must share the cost of repairing a dividing fence.", el: ["That the fence needs repair"] },
  "dfa|s 15": { pl: "A repair notice can be given, then the court can order contribution.", el: ["That a repair notice was given"] },
  "dfa|s 16": { pl: "A person using a fence on the far side of a road must contribute.", el: ["That the person uses the fence"] },
  "dfa|s 17": { pl: "Costs in fencing proceedings are in the court's discretion.", el: ["That costs are sought"] },
  "dfa|s 18": { pl: "Money payable under the Act is recovered as a debt in court.", el: ["That money is owed"] },
  "dfa|s 19": { pl: "Fencing costs between landlord and tenant are apportioned under the Act.", el: ["That the land is rented"] },
  "dfa|s 20": { pl: "A purchaser under an option to purchase must repay the owner's fencing contribution.", el: ["That an option to purchase exists"] },
  "dfa|s 21": { pl: "An owner can enter adjoining land to build or repair the fence.", el: ["That entry is needed"] },
  "dfa|s 22": { pl: "Notices and demands must be in writing and given as the Act requires.", el: ["That a notice was given"] },
  "dfa|s 23": { pl: "Regulations can be made under the Act.", el: ["That a regulation is needed"] },
  "pla|s 121": { pl: "An easement of light or air exists only by registered grant or instrument.", el: ["That the easement is claimed"] },
  "pla|s 122": { pl: "The court can give relief where a building encroaches on neighbouring land, including by granting land or an easement.", el: ["That a building encroaches"] },
  "pla|s 123": { pl: "The court can fix a boundary or title where land is held under a mistake about the boundary.", el: ["That the boundary was mistaken"] },
  "pla|s 126": { pl: "In a partition action the court can order the land sold instead of divided.", el: ["That partition is sought"] },
  "pla|s 127": { pl: "Sets how the proceeds of a partition sale are applied.", el: ["That land was sold"] },
  "pla|s 129": { pl: "The court can divide chattels held in common, or order a sale.", el: ["That chattels are co-owned"] },
};

const gen = (h) => {
  const low = h.charAt(0).toLowerCase() + h.slice(1);
  if (/^Terms? used/.test(h)) return { pl: "Defines the term used here.", el: ["That the term is in issue"] };
  if (/^Regulations/.test(h)) return { pl: "Allows regulations.", el: ["That a regulation is needed"] };
  return { pl: "Covers " + low + ".", el: ["That the section applies"] };
};

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
const html = readFileSync("public/index.html", "utf8");
const rows = dom.window.eval("P").map((p) => {
  if (p.a !== "land") return p;
  const o = F[p.c + "|" + p.s] || gen(p.h);
  const pen = p.pen || o.pen || (p.c === "dfa" ? "No penalty; it is a fencing provision." : "No penalty; it is a land provision.");
  return { ...p, pl: p.pl || o.pl, el: p.el && p.el.length ? p.el : o.el, pen, wear: p.wear || W[p.c] || "Bring the papers and the dates.", aka: p.aka || [] };
});
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
writeFileSync("public/index.html", html.slice(0, start) + "const RAW=[\r\n" + rows.map((p) => JSON.stringify(p) + ",").join("\r\n") + html.slice(end));
const R = rows.filter((p) => p.a === "land");
console.log("land", R.length, "nopl", R.filter((p) => !p.pl).length, "noel", R.filter((p) => !p.el.length).length, "nopen", R.filter((p) => !p.pen).length, "nowear", R.filter((p) => !p.wear).length);
