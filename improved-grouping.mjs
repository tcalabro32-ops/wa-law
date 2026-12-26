import { readFile, writeFile } from "node:fs/promises";

// Criminal Code groupings as specified:
// homicide; offences endangering life or health; assault and bodily harm; sexual offences; 
// stealing and like offences; robbery and extortion; fraud and cheating; property damage; 
// corruption and secret commissions; public order; administration of law and justice; remaining offences

async function improvedGrouping() {
  const data = JSON.parse(await readFile("public/data/criminal.json", "utf8"));
  
  // Initialize groupings
  const groupings = {
    "homicide": [],
    "offences_endangering_life_or_health": [],
    "assault_and_bodily_harm": [],
    "sexual_offences": [],
    "stealing_and_like_offences": [],
    "robbery_and_extortion": [],
    "fraud_and_cheating": [],
    "property_damage": [],
    "corruption_and_secret_commissions": [],
    "public_order": [],
    "administration_of_law_and_justice": [],
    "remaining_offences": []
  };
  
  // Keep track of unassigned records
  const unassigned = [];
  
  // Categorize records with improved logic
  data.forEach(record => {
    const sectionNum = parseInt(record.s.replace(/\D/g, '')) || 0;
    const heading = record.h.toLowerCase();
    const quote = record.q.toLowerCase();
    
    let assigned = false;
    
    // Homicide - sections typically 200-299
    if ((sectionNum >= 200 && sectionNum < 300) || 
        heading.includes("murder") || heading.includes("homicide") || heading.includes("manslaughter") ||
        heading.includes("kill") || heading.includes("death")) {
      groupings.homicide.push(record);
      assigned = true;
    }
    // Offences endangering life or health - sections typically 300-399
    else if ((sectionNum >= 300 && sectionNum < 400) || 
             heading.includes("endanger") || heading.includes("danger") || heading.includes("risk") ||
             heading.includes("poison") || heading.includes("noxious")) {
      groupings.offences_endangering_life_or_health.push(record);
      assigned = true;
    }
    // Assault and bodily harm - various sections but common terms
    else if (heading.includes("assault") || heading.includes("battery") || heading.includes("bodily harm") || 
             heading.includes("wound") || heading.includes("beat") || heading.includes("strike") ||
             heading.includes("violence") || heading.includes("attack")) {
      groupings.assault_and_bodily_harm.push(record);
      assigned = true;
    }
    // Sexual offences - various sections but common terms
    else if (heading.includes("sexual") || heading.includes("rape") || heading.includes("indecent") || 
             heading.includes("pornography") || heading.includes("rape") || heading.includes("seduce") ||
             heading.includes("intercourse") || heading.includes("prostitution")) {
      groupings.sexual_offences.push(record);
      assigned = true;
    }
    // Stealing and like offences - various sections but common terms
    else if (heading.includes("steal") || heading.includes("theft") || heading.includes("larceny") || 
             heading.includes("dishonest") || heading.includes("convert") || heading.includes("embezzle") ||
             heading.includes("abstract") || heading.includes("appropriat") || heading.includes("robbery")) {
      groupings.stealing_and_like_offences.push(record);
      assigned = true;
    }
    // Robbery and extortion - specific terms
    else if (heading.includes("robbery") || heading.includes("extort") || heading.includes("blackmail") ||
             heading.includes("compel delivery") || heading.includes("demand property")) {
      groupings.robbery_and_extortion.push(record);
      assigned = true;
    }
    // Fraud and cheating - various sections but common terms
    else if (heading.includes("fraud") || heading.includes("cheat") || heading.includes("deceit") || 
             heading.includes("false") || heading.includes("forgery") || heading.includes("counterfeit") ||
             heading.includes("utter") || heading.includes("fabricat") || heading.includes("impersonat")) {
      groupings.fraud_and_cheating.push(record);
      assigned = true;
    }
    // Property damage - various sections but common terms
    else if (heading.includes("damage") || heading.includes("destroy") || heading.includes("property") || 
             heading.includes("trespass") || heading.includes("injur") || heading.includes("deface") ||
             heading.includes("break") || heading.includes("enter") || heading.includes("house trespass")) {
      groupings.property_damage.push(record);
      assigned = true;
    }
    // Corruption and secret commissions - specific terms
    else if (heading.includes("corrupt") || heading.includes("bribe") || heading.includes("commission") || 
             heading.includes("graft") || heading.includes("accept profit") || heading.includes("secret profit") ||
             (sectionNum >= 100 && sectionNum < 200)) {
      groupings.corruption_and_secret_commissions.push(record);
      assigned = true;
    }
    // Public order - various sections but common terms
    else if (heading.includes("riot") || heading.includes("affray") || heading.includes("public") || 
             heading.includes("disturb") || heading.includes("obstruct") || heading.includes("resist") ||
             heading.includes("escape") || heading.includes("prison") || heading.includes("harbour") ||
             heading.includes("conceal face") || heading.includes("riot") || heading.includes("unlawful assembly")) {
      groupings.public_order.push(record);
      assigned = true;
    }
    // Administration of law and justice - specific terms
    else if (heading.includes("court") || heading.includes("judge") || heading.includes("justice") || 
             heading.includes("police") || heading.includes("officer") || heading.includes("authority") ||
             heading.includes("warrant") || heading.includes("summons") || heading.includes("prosecut") ||
             heading.includes("pervert") || heading.includes("administer") || heading.includes("justice") ||
             (sectionNum >= 700 && sectionNum < 900)) {
      groupings.administration_of_law_and_justice.push(record);
      assigned = true;
    }
    
    // If not assigned, put in remaining offences
    if (!assigned) {
      groupings.remaining_offences.push(record);
      unassigned.push({section: record.s, heading: record.h});
    }
  });
  
  // Create separate files for each grouping
  for (const [groupName, records] of Object.entries(groupings)) {
    if (records.length > 0) {
      const fileName = `public/data/criminal/${groupName}.json`;
      await writeFile(fileName, JSON.stringify(records, null, 2));
      console.log(`Created ${fileName} with ${records.length} records`);
    }
  }
  
  // Create grouping metadata
  const groupedData = [];
  for (const [groupName, records] of Object.entries(groupings)) {
    if (records.length > 0) {
      groupedData.push({
        "group": groupName,
        "count": records.length,
        "file": `criminal/${groupName}.json`
      });
    }
  }
  
  await writeFile("public/data/criminal/_groups.json", JSON.stringify(groupedData, null, 2));
  console.log("Created _groups.json with grouping information");
  
  console.log("Grouping summary:");
  for (const [groupName, records] of Object.entries(groupings)) {
    console.log(`${groupName}: ${records.length} records`);
  }
  
  console.log(`\nUnassigned records: ${unassigned.length}`);
  if (unassigned.length > 0) {
    console.log("Sample unassigned:");
    unassigned.slice(0, 10).forEach(u => console.log(`  ${u.section} - ${u.heading}`));
  }
}

improvedGrouping().catch(console.error);