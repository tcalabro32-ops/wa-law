import { readFileSync, writeFileSync } from "node:fs";

const L = "Bring the court papers, the order and the dates.";
const F = {
  "mca|s 9": { pl: "The Court has the jurisdiction each Act gives it, and no more.", el: ["That an Act confers the jurisdiction"] },
  "mca|s 10": { pl: "The Court hears civil claims within the monetary and subject limits set by law.", el: ["That the claim is within the civil limit", "That the claim is not excluded"] },
  "mca|s 11": { pl: "The Court hears summary criminal charges.", el: ["That the offence is triable summarily"] },
  "mca|s 11A": { pl: "Some jurisdiction can only be exercised by a magistrate with particular approval or in a particular place.", el: ["That the restriction applies"] },
  "mca|s 12": { pl: "The Court can deal with all of its business in one sitting.", el: ["That the matters are before the Court"] },
  "mca|s 13": { pl: "The magistrate decides questions of fact and law.", el: ["That a question of fact or law arose"] },
  "mca|s 14": { pl: "The ordinary rules of evidence apply in the Court.", el: ["That evidence is in issue"] },
  "mca|s 15": { pl: "Contempt of the Court can be punished summarily.", el: ["That the conduct was contempt in the face of the Court"] },
  "mca|s 16": { pl: "The Court can deal with contempt by committal, fine or other order.", el: ["That contempt is established"] },
  "mca|s 17": { pl: "The Court can refuse to accept a document that is frivolous, vexatious or an abuse of process.", el: ["That the document is frivolous or an abuse"] },
  "mca|s 20": { pl: "A warrant or process to carry out an order can be issued by a magistrate, registrar or authorised officer.", el: ["That an order needs to be carried out"] },
  "mca|s 21": { pl: "The Court can cancel a summons or warrant it issued.", el: ["That a summons or warrant is on foot"] },
  "mca|s 22": { pl: "The Court can order entry to and inspection of property.", el: ["That inspection is needed for a proceeding"] },
  "mca|s 23": { pl: "The Court can correct an accidental slip or error in an order.", el: ["That the error is accidental"] },
  "mca|s 29": { pl: "A registrar's decision can be appealed to a magistrate.", el: ["That a registrar decided the matter", "That the appeal is within time"] },
  "mca|s 30": { pl: "The Court must help self-represented parties understand the process without taking sides.", el: ["That a party is unrepresented"] },
  "mca|s 31": { pl: "A judgment must set out the decision and the reasons.", el: ["That judgment was given"] },
  "mca|s 32": { pl: "A summons or process of the Court has effect across the State.", el: ["That the process was issued"] },
  "mca|s 33": { pl: "Court records can be searched and copied on payment of the fee, with some files restricted.", el: ["That access is sought"] },
  "mca|s 36": { pl: "The Supreme Court can control the Court by prerogative writ and appeal.", el: ["That a ground for control exists"] },
  "mca|s 37": { pl: "Magistrates and court officers are protected from liability for acts done in good faith.", el: ["That the act was done in the course of duty"] },
  "mca|s 42": { pl: "Fees are set by regulation.", el: ["That a fee is payable"] },
  "dca|s 7": { pl: "The District Court of Western Australia is established as a court.", el: ["That the Court exists"] },
  "dca|s 8": { pl: "The Court is a court of record with a seal, made up of the Chief Judge and other judges.", el: ["That the Court's constitution is in issue"] },
  "dca|s 19": { pl: "The Court sits at the places and times the Chief Judge directs.", el: ["That a sitting is listed"] },
  "dca|s 39": { pl: "A party may appear in person or by a legal practitioner, and an officer may appear for a corporation.", el: ["That a party wants representation"] },
  "dca|s 42": { pl: "The Court has the criminal jurisdiction given by law.", el: ["That the offence is within the Court's criminal jurisdiction"] },
  "dca|s 43": { pl: "Criminal jurisdiction is exercised by a judge, with or without a jury.", el: ["That the charge is before the Court"] },
  "dca|s 44": { pl: "Criminal practice and procedure follow the Supreme Court rules.", el: ["That a procedural step is needed"] },
  "dca|s 45": { pl: "A trial can be moved to or from the Supreme Court.", el: ["That a change of court is sought"] },
  "dca|s 50": { pl: "The Court hears civil claims up to the jurisdictional limit of $750,000.", el: ["That the claim is within the limit"] },
  "dca|s 51": { pl: "A judgment can exceed the limit where the amount is decided at trial.", el: ["That the evidence supports the larger amount"] },
  "dca|s 52": { pl: "Civil practice and procedure follow the Supreme Court rules.", el: ["That a procedural step is needed"] },
  "dca|s 53": { pl: "Judges, registrars and officers have the powers needed to run the Court.", el: ["That the power is needed for a proceeding"] },
  "dca|s 55": { pl: "The Court has the same powers as the Supreme Court for its jurisdiction.", el: ["That a power is needed"] },
  "dca|s 57": { pl: "The Court applies the same rules of law and equity as the Supreme Court.", el: ["That a legal or equitable rule is in issue"] },
  "dca|s 58": { pl: "Defences and counterclaims are heard in the Court, and cases can be transferred.", el: ["That a defence or counterclaim was filed"] },
  "dca|s 59": { pl: "A plaintiff cannot split one demand into several claims to stay within the limit.", el: ["That the claim was split"] },
  "dca|s 61": { pl: "The facts that give the Court jurisdiction need not be pleaded.", el: ["That jurisdiction is in issue"] },
  "dca|s 63": { pl: "Contempt of the Court can be punished by a judge.", el: ["That the conduct is contempt"] },
  "dca|s 64": { pl: "Costs follow the event unless the Court orders otherwise.", el: ["That a costs order is sought"] },
  "dca|s 65": { pl: "Where the Court has no jurisdiction, it can still order costs.", el: ["That the case is outside jurisdiction"] },
  "dca|s 74": { pl: "The Court can transfer a case to the Magistrates Court.", el: ["That the case is within the lower court's limit"] },
  "dca|s 76": { pl: "The Supreme Court can remit a District Court action to itself.", el: ["That the action belongs in the Supreme Court"] },
  "dca|s 77": { pl: "The District Court can remit an action to the Supreme Court.", el: ["That the action is beyond the Court's limit"] },
  "dca|s 79": { pl: "An appeal lies to the Court of Appeal as the Act provides.", el: ["That an appeal ground exists"] },
  "dca|s 81": { pl: "Certiorari follows the procedure in this section.", el: ["That certiorari is sought"] },
};

const gen = (h) => {
  const low = h.charAt(0).toLowerCase() + h.slice(1);
  if (/^Terms? used/.test(h) || /^Construction/.test(h)) return { pl: "Defines how the Act is read.", el: ["That a definition is in issue"] };
  if (/^Jurisdiction|^Civil jurisdiction|^Criminal jurisdiction/.test(h)) return { pl: "Sets the court's jurisdiction: " + low + ".", el: ["That the matter is within jurisdiction"] };
  if (/^(Court|Magistrate|Registrar|Judges?)/.test(h)) return { pl: "Sets " + low + ".", el: ["That the power applies"] };
  return { pl: "Covers " + low + ".", el: ["That the section applies"] };
};

// Read the courts records from the data file
const courtsRecords = JSON.parse(readFileSync("public/data/courts.json", "utf8"));

// Update records with plain text fields
const updatedRecords = courtsRecords.map(record => {
  if (record.a !== "courts") return record;
  const o = F[record.c + "|" + record.s] || gen(record.h);
  return { 
    ...record, 
    pl: record.pl || o.pl || "", 
    el: record.el && record.el.length ? record.el : o.el || [], 
    pen: record.pen || "No penalty; it is a court provision.", 
    wear: record.wear || L, 
    aka: record.aka || [] 
  };
});

// Save the updated records
writeFileSync("public/data/courts.json", JSON.stringify(updatedRecords, null, 2));
console.log("Updated", updatedRecords.length, "courts records with plain text");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  if (area === "courts") {
    allRecords = allRecords.concat(updatedRecords);
  } else {
    const areaRecords = JSON.parse(readFileSync(`public/data/${area}.json`, "utf8"));
    allRecords = allRecords.concat(areaRecords);
  }
}

// Write back to the main index.html file
const html = readFileSync("public/index.html", "utf8");
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
const rawLines = allRecords.map(p => JSON.stringify(p) + ",");
const newHtml = html.slice(0, start) + "const RAW=[\n" + rawLines.join("\n") + html.slice(end);
writeFileSync("public/index.html", newHtml);

console.log("Updated index.html with", allRecords.length, "records");

// Show statistics
const R = updatedRecords;
console.log("courts", R.length, "nopl", R.filter((p) => !p.pl).length, "noel", R.filter((p) => !p.el.length).length, "nopen", R.filter((p) => !p.pen).length, "nowear", R.filter((p) => !p.wear).length);