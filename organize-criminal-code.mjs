import { readFile, writeFile } from "node:fs/promises";

// Criminal Code groupings as specified:
// homicide; offences endangering life or health; assault and bodily harm; sexual offences; 
// stealing and like offences; robbery and extortion; fraud and cheating; property damage; 
// corruption and secret commissions; public order; administration of law and justice; remaining offences

async function organizeCriminalCode() {
  const data = JSON.parse(await readFile("public/data/criminal.json", "utf8"));
  
  // Define grouping logic based on section numbers and keywords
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
  
  // Categorize records based on section numbers and content
  data.forEach(record => {
    const section = record.s.toLowerCase();
    const heading = record.h.toLowerCase();
    const quote = record.q.toLowerCase();
    
    // Homicide - sections around 200-299 typically
    if (section.includes("s 2") && parseInt(section.replace(/\D/g, '')) >= 200 && parseInt(section.replace(/\D/g, '')) < 300 ||
        heading.includes("murder") || heading.includes("homicide") || heading.includes("manslaughter")) {
      groupings.homicide.push(record);
    }
    // Offences endangering life or health - sections around 300-399
    else if (section.includes("s 3") && parseInt(section.replace(/\D/g, '')) >= 300 && parseInt(section.replace(/\D/g, '')) < 400 ||
             heading.includes("endanger") || heading.includes("danger") || heading.includes("risk")) {
      groupings.offences_endangering_life_or_health.push(record);
    }
    // Assault and bodily harm - sections around 300s-400s
    else if (heading.includes("assault") || heading.includes("battery") || heading.includes("bodily harm") || heading.includes("wound") ||
             section.includes("s 3") && parseInt(section.replace(/\D/g, '')) >= 300 && parseInt(section.replace(/\D/g, '')) < 500) {
      groupings.assault_and_bodily_harm.push(record);
    }
    // Sexual offences - sections around 400s
    else if (heading.includes("sexual") || heading.includes("rape") || heading.includes("indecent") || heading.includes("pornography") ||
             section.includes("s 4") && parseInt(section.replace(/\D/g, '')) >= 400 && parseInt(section.replace(/\D/g, '')) < 500) {
      groupings.sexual_offences.push(record);
    }
    // Stealing and like offences - sections around 390s-400s
    else if (heading.includes("steal") || heading.includes("theft") || heading.includes("larceny") || heading.includes("dishonest") ||
             heading.includes("convert") || heading.includes("robbery")) {
      groupings.stealing_and_like_offences.push(record);
    }
    // Robbery and extortion - specific sections
    else if (heading.includes("robbery") || heading.includes("extort") || heading.includes("blackmail")) {
      groupings.robbery_and_extortion.push(record);
    }
    // Fraud and cheating - sections around 400s-410s
    else if (heading.includes("fraud") || heading.includes("cheat") || heading.includes("deceit") || heading.includes("false") ||
             section.includes("s 4") && parseInt(section.replace(/\D/g, '')) >= 400 && parseInt(section.replace(/\D/g, '')) < 420) {
      groupings.fraud_and_cheating.push(record);
    }
    // Property damage - sections around 500s
    else if (heading.includes("damage") || heading.includes("destroy") || heading.includes("property") || heading.includes("trespass") ||
             section.includes("s 5") && parseInt(section.replace(/\D/g, '')) >= 500 && parseInt(section.replace(/\D/g, '')) < 600) {
      groupings.property_damage.push(record);
    }
    // Corruption and secret commissions - sections around 100s-110s
    else if (heading.includes("corrupt") || heading.includes("bribe") || heading.includes("commission") || heading.includes("graft") ||
             section.includes("s 1") && parseInt(section.replace(/\D/g, '')) >= 100 && parseInt(section.replace(/\D/g, '')) < 120) {
      groupings.corruption_and_secret_commissions.push(record);
    }
    // Public order - sections around 600s
    else if (heading.includes("riot") || heading.includes("affray") || heading.includes("public") || heading.includes("disturb") ||
             heading.includes("obstruct") || heading.includes("resist") ||
             section.includes("s 6") && parseInt(section.replace(/\D/g, '')) >= 600 && parseInt(section.replace(/\D/g, '')) < 700) {
      groupings.public_order.push(record);
    }
    // Administration of law and justice - sections around 700s-800s
    else if (heading.includes("court") || heading.includes("judge") || heading.includes("justice") || heading.includes("police") ||
             heading.includes("officer") || heading.includes("authority") || heading.includes("warrant") ||
             section.includes("s 7") && parseInt(section.replace(/\D/g, '')) >= 700 && parseInt(section.replace(/\D/g, '')) < 900) {
      groupings.administration_of_law_and_justice.push(record);
    }
    // Remaining offences
    else {
      groupings.remaining_offences.push(record);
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
  
  // Update the main criminal.json file to reference the groupings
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
}

organizeCriminalCode().catch(console.error);