import { readFileSync, writeFileSync } from "node:fs";

// Read the family records
const familyRecords = JSON.parse(readFileSync("public/data/family.json", "utf8"));

// Define plain text for the missing records
const PLAIN_TEXT = {
  "s 6": {
    pl: "Personal violence covers assault, damage, stalking, kidnapping and the other acts listed.",
    el: ["That the act is one the section lists"],
    pen: "No penalty; it defines a term.",
    wear: "No papers needed."
  },
  "s 11A": {
    pl: "A VRO can be made if the court is satisfied the person has committed personal violence or there are reasonable grounds to fear it.",
    el: ["That the person committed violence or there are grounds to fear it"],
    pen: "No penalty; it is an order-making provision.",
    wear: "Bring the existing order, the application and any police reference."
  },
  "s 16A": {
    pl: "An FVRO lasts 12 months initially, but can be extended if the person is in prison or if there are special circumstances.",
    el: ["That the order has expired but the conditions for extension apply"],
    pen: "No penalty; it is an order-making provision.",
    wear: "Bring the existing order, the application and any police reference."
  },
  "s 34": {
    pl: "An MRO can be made if the person has engaged in conduct amounting to family violence or there are grounds to fear it.",
    el: ["That the conduct amounts to family violence or there are grounds to fear it"],
    pen: "No penalty; it is an order-making provision.",
    wear: "Bring the existing order, the application and any police reference."
  },
  "s 44C": {
    pl: "The court can order that a party not cross-examine the other party personally in proceedings involving family violence.",
    el: ["That the order is needed to prevent cross-examination"],
    pen: "No penalty; it is an order-making provision.",
    wear: "Bring the existing order, the application and any police reference."
  },
  "s 60": {
    pl: "Service of documents can be substituted if personal service cannot reasonably be effected.",
    el: ["That personal service cannot reasonably be effected"],
    pen: "No penalty; it is an order-making provision.",
    wear: "Bring the existing order, the application and any police reference."
  },
  "s 62": {
    pl: "It is a defence to breaching an order if the person honestly believed the protected person consented to the contact.",
    el: ["That the person honestly believed the protected person consented"],
    pen: "No penalty; it is an order-making provision.",
    wear: "Bring the existing order, the application and any police reference."
  },
  "s 69": {
    pl: "The court may order costs against a party in proceedings for restraining orders.",
    el: ["That the party has acted unreasonably or caused expense"],
    pen: "No penalty; it is an order-making provision.",
    wear: "Bring the existing order, the application and any police reference."
  }
};

// Update records with missing plain text
const updatedRecords = familyRecords.map(record => {
  const section = record.s;
  if (PLAIN_TEXT[section]) {
    return {
      ...record,
      ...PLAIN_TEXT[section]
    };
  }
  return record;
});

// Save the updated records
writeFileSync("public/data/family.json", JSON.stringify(updatedRecords, null, 2));
console.log("Updated", Object.keys(PLAIN_TEXT).length, "family records with plain text");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  if (area === "family") {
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