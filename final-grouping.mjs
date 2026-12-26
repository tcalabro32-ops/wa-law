import { readFile, writeFile } from "node:fs/promises";

// Criminal Code groupings as specified:
// homicide; offences endangering life or health; assault and bodily harm; sexual offences; 
// stealing and like offences; robbery and extortion; fraud and cheating; property damage; 
// corruption and secret commissions; public order; administration of law and justice; remaining offences

async function finalGrouping() {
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
  
  // Categorize records with comprehensive logic
  data.forEach(record => {
    const sectionNum = parseInt(record.s.replace(/\D/g, '')) || 0;
    const heading = record.h.toLowerCase();
    const quote = record.q.toLowerCase();
    
    // Homicide - sections typically 200-299 and murder-related terms
    if ((sectionNum >= 200 && sectionNum < 300) || 
        heading.includes("murder") || heading.includes("homicide") || heading.includes("manslaughter") ||
        heading.includes("kill") || heading.includes("death") || heading.includes("slay")) {
      groupings.homicide.push(record);
    }
    // Offences endangering life or health - sections typically 300-399 and danger-related terms
    else if ((sectionNum >= 300 && sectionNum < 400) || 
             heading.includes("endanger") || heading.includes("danger") || heading.includes("risk") ||
             heading.includes("poison") || heading.includes("noxious") || heading.includes("strangle") ||
             heading.includes("shoot") || heading.includes("firearm") || heading.includes("explosive")) {
      groupings.offences_endangering_life_or_health.push(record);
    }
    // Assault and bodily harm - assault-related terms
    else if (heading.includes("assault") || heading.includes("battery") || heading.includes("bodily harm") || 
             heading.includes("wound") || heading.includes("beat") || heading.includes("strike") ||
             heading.includes("violence") || heading.includes("attack") || heading.includes("hit") ||
             heading.includes("punch") || heading.includes("kick") || heading.includes("harm")) {
      groupings.assault_and_bodily_harm.push(record);
    }
    // Sexual offences - sexual-related terms
    else if (heading.includes("sexual") || heading.includes("rape") || heading.includes("indecent") || 
             heading.includes("pornography") || heading.includes("seduce") ||
             heading.includes("intercourse") || heading.includes("prostitution") || heading.includes("incest") ||
             heading.includes("buggery") || heading.includes("gross indecency") || heading.includes("procure")) {
      groupings.sexual_offences.push(record);
    }
    // Stealing and like offences - theft-related terms
    else if (heading.includes("steal") || heading.includes("theft") || heading.includes("larceny") || 
             heading.includes("dishonest") || heading.includes("convert") || heading.includes("embezzle") ||
             heading.includes("abstract") || heading.includes("appropriat") || heading.includes("robbery") ||
             heading.includes("burglary") || heading.includes("shoplift") || heading.includes("pickpocket") ||
             heading.includes("theft") || heading.includes("pilfer") || heading.includes("purloin")) {
      groupings.stealing_and_like_offences.push(record);
    }
    // Robbery and extortion - coercion-related terms
    else if (heading.includes("robbery") || heading.includes("extort") || heading.includes("blackmail") ||
             heading.includes("compel delivery") || heading.includes("demand property") ||
             heading.includes("threat") && (heading.includes("money") || heading.includes("property"))) {
      groupings.robbery_and_extortion.push(record);
    }
    // Fraud and cheating - deception-related terms
    else if (heading.includes("fraud") || heading.includes("cheat") || heading.includes("deceit") || 
             heading.includes("false") || heading.includes("forgery") || heading.includes("counterfeit") ||
             heading.includes("utter") || heading.includes("fabricat") || heading.includes("impersonat") ||
             heading.includes("swindle") || heading.includes("defraud") || heading.includes("scam")) {
      groupings.fraud_and_cheating.push(record);
    }
    // Property damage - destruction-related terms
    else if (heading.includes("damage") || heading.includes("destroy") || heading.includes("property") || 
             heading.includes("trespass") || heading.includes("injur") || heading.includes("deface") ||
             heading.includes("break") || heading.includes("enter") || heading.includes("house trespass") ||
             heading.includes("arson") || heading.includes("vandal") || heading.includes("wreck")) {
      groupings.property_damage.push(record);
    }
    // Corruption and secret commissions - corruption-related terms
    else if (heading.includes("corrupt") || heading.includes("bribe") || heading.includes("commission") || 
             heading.includes("graft") || heading.includes("accept profit") || heading.includes("secret profit") ||
             heading.includes("illegal gratuity") || (sectionNum >= 100 && sectionNum < 200)) {
      groupings.corruption_and_secret_commissions.push(record);
    }
    // Public order - disorder-related terms
    else if (heading.includes("riot") || heading.includes("affray") || heading.includes("public") || 
             heading.includes("disturb") || heading.includes("obstruct") || heading.includes("resist") ||
             heading.includes("escape") || heading.includes("prison") || heading.includes("harbour") ||
             heading.includes("conceal face") || heading.includes("riot") || heading.includes("unlawful assembly") ||
             heading.includes("breach of peace") || heading.includes("incite") || heading.includes("stir up")) {
      groupings.public_order.push(record);
    }
    // Administration of law and justice - legal system terms
    else if (heading.includes("court") || heading.includes("judge") || heading.includes("justice") || 
             heading.includes("police") || heading.includes("officer") || heading.includes("authority") ||
             heading.includes("warrant") || heading.includes("summons") || heading.includes("prosecut") ||
             heading.includes("pervert") || heading.includes("administer") || heading.includes("justice") ||
             heading.includes("legal") || heading.includes("judicial") || heading.includes("tribunal") ||
             (sectionNum >= 700 && sectionNum < 900)) {
      groupings.administration_of_law_and_justice.push(record);
    }
    // Everything else goes to remaining offences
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
  
  // Verify all records are accounted for
  const totalGrouped = Object.values(groupings).reduce((sum, records) => sum + records.length, 0);
  console.log(`\nTotal records grouped: ${totalGrouped} (expected: ${data.length})`);
  
  if (totalGrouped !== data.length) {
    console.log("WARNING: Record count mismatch!");
  }
}

finalGrouping().catch(console.error);