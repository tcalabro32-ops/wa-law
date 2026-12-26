import { readFileSync, writeFileSync } from "node:fs";

const W = "Bring the tenancy agreement, the rent records and the Authority's letters.";
const P0 = "No penalty; it is a housing provision.";

const F = {
  "ha|s 4": { pl: "The Act aims to improve housing conditions and provide housing and land for housing.", el: ["That housing assistance is in issue"] },
  "ha|s 5": { pl: "Defines the terms used in the Act, including house and land.", el: ["That a defined term is in issue"] },
  "ha|s 11A": { pl: "The Minister can give the Authority written directions on policy.", el: ["That a direction was given"] },
  "ha|s 12": { pl: "The Authority has the powers it needs to carry out its housing functions.", el: ["That a power is used for a housing purpose"] },
  "ha|s 14": { pl: "The Authority can advise on and investigate housing matters.", el: ["That advice or investigation is needed"] },
  "ha|s 15": { pl: "A person can apply to the Authority for housing assistance.", el: ["That an application was made"] },
  "ha|s 22": { pl: "The Authority can develop and manage land for housing.", el: ["That the land is used for housing"] },
  "ha|s 25": { pl: "The Authority can lease land.", el: ["That a lease is made"] },
  "ha|s 26": { pl: "The Authority can sell land, with the Minister's approval where required.", el: ["That a sale is made"] },
  "ha|s 28": { pl: "The Authority can let or lease houses.", el: ["That a house is let"] },
  "ha|s 29": { pl: "A public housing tenancy is on the standard terms and conditions.", el: ["That a tenancy exists"] },
  "ha|s 30": { pl: "The Authority sets the rent, not the tenant.", el: ["That rent is in issue"] },
  "ha|s 31": { pl: "Rent paid can be credited towards the purchase price where the tenant is buying.", el: ["That a purchase contract exists"] },
  "ha|s 33": { pl: "The Authority can sell on terms, including a deposit and instalments.", el: ["That a sale on terms is made"] },
  "ha|s 34": { pl: "There is a limit on how much purchase money can stay unpaid.", el: ["That the unpaid amount is over the limit"] },
  "ha|s 36": { pl: "The Authority can lend to eligible people to get housing.", el: ["That the person is eligible"] },
  "ha|s 38": { pl: "The Authority can lend to people to improve their houses.", el: ["That the loan is for improvements"] },
  "ha|s 60": { pl: "The Authority can provide specialised housing for people with particular needs.", el: ["That specialised housing is needed"] },
  "ha|s 61": { pl: "The Authority can provide community facilities connected with housing.", el: ["That the facility is connected with housing"] },
  "ha|s 62B": { pl: "The Authority can enter a housing management agreement for Aboriginal land.", el: ["That an agreement is proposed"] },
  "ha|s 62E": { pl: "The agreement sets rent for the nominated lots and houses.", el: ["That rent is set by the agreement"] },
  "ha|s 62F": { pl: "The agreement can include other terms, including repairs and occupancy.", el: ["That an agreement term is in issue"] },
  "ha|s 62G": { pl: "The Residential Tenancies Act 1987 applies to houses under the agreement, with changes.", el: ["That a tenancy under the agreement is in issue"] },
  "ha|s 62J": { pl: "The Authority can act through an agent under the agreement.", el: ["That an agent acts"] },
  "ha|s 68": { pl: "The Authority can extend a time fixed by the Act or a contract.", el: ["That an extension is sought"] },
  "ha|s 69": { pl: "Authority officers are protected from personal liability for acts done in good faith.", el: ["That the act was done in good faith"] },
  "ha|s 70": { pl: "Regulations can be made to run the Act.", el: ["That a regulation is needed"] },
  "ha|s 73": { pl: "Certain amounts can be added to the balance of a contract price or loan.", el: ["That an amount is added"] },
};

const gen = (h) => {
  const low = h.charAt(0).toLowerCase() + h.slice(1);
  if (/^Terms? used/.test(h)) return { pl: "Defines the term used here.", el: ["That the term is in issue"] };
  if (/^Power|^Authority may/.test(h)) return { pl: "Gives the Authority power to " + low.replace(/^power to |^authority may /, "") + ".", el: ["That the power applies"] };
  if (/^Terms and conditions/.test(h)) return { pl: "Sets the terms and conditions.", el: ["That the terms apply"] };
  if (/^Regulations/.test(h)) return { pl: "Allows regulations: " + low + ".", el: ["That a regulation is needed"] };
  return { pl: "Covers " + low + ".", el: ["That the section applies"] };
};

// Read the housing records from the data file
const housingRecords = JSON.parse(readFileSync("public/data/housing.json", "utf8"));

// Update records with plain text fields
const updatedRecords = housingRecords.map(record => {
  if (record.a !== "housing") return record;
  const o = F[record.c + "|" + record.s] || gen(record.h);
  return { ...record, pl: record.pl || o.pl || "", el: record.el && record.el.length ? record.el : o.el || [], pen: record.pen || o.pen || P0, wear: record.wear || W, aka: record.aka || [] };
});

// Save the updated records
writeFileSync("public/data/housing.json", JSON.stringify(updatedRecords, null, 2));
console.log("Updated", updatedRecords.length, "housing records with plain text");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  if (area === "housing") {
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
console.log("housing", R.length, "nopl", R.filter((p) => !p.pl).length, "noel", R.filter((p) => !p.el.length).length, "nopen", R.filter((p) => !p.pen).length, "nowear", R.filter((p) => !p.wear).length);