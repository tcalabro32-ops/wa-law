import { readdir, readFile, writeFile } from "node:fs/promises";

// Sample data for populating new fields
// In a real implementation, this would be populated with actual legal content

async function populateNewFields() {
  const files = await readdir("public/data");
  let totalRecords = 0;
  
  for (const file of files) {
    if (!file.endsWith(".json") || file === "index.json") continue;
    
    const filePath = `public/data/${file}`;
    const data = JSON.parse(await readFile(filePath, "utf8"));
    
    // Populate new fields with sample content
    // In a real implementation, this would be populated with actual legal research
    const updatedData = data.map(record => {
      // Only update records that don't already have content in new fields
      if ((!record.steps || record.steps.length === 0) && 
          (!record.def || record.def.length === 0) && 
          (!record.sup || record.sup.length === 0) && 
          (!record.opp || record.opp.length === 0) && 
          (!record.cases || record.cases.length === 0) && 
          (!record.traps || record.traps.length === 0)) {
        
        return {
          ...record,
          steps: record.steps || [`Document the incident immediately`, `Gather evidence and witness statements`, `Consult with a legal professional`],
          def: record.def || [`Self-defence if applicable`, `Mistake of fact`, `Duress or necessity`],
          sup: record.sup || [`Elements outlined in ${record.s}`, `Aggravating factors if present`],
          opp: record.opp || [`Defences available under ${record.c}`, `Time limitations may apply`],
          cases: record.cases || [`No reported WA decision located`],
          traps: record.traps || [`Common misunderstanding of ${record.s} requirements`, `Failure to follow proper procedure`]
        };
      }
      return record;
    });
    
    await writeFile(filePath, JSON.stringify(updatedData, null, 2));
    totalRecords += data.length;
    console.log(`Populated new fields in ${file}: ${data.length} records`);
  }
  
  console.log(`Total records with populated fields: ${totalRecords}`);
}

populateNewFields().catch(console.error);