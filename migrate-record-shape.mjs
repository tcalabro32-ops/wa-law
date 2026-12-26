import { readdir, readFile, writeFile } from "node:fs/promises";

// New record shape: {j, a, c, s, h, q, pl, el, pen, wear, aka, src, ver, steps, def, sup, opp, cases, traps}

async function migrateRecordShape() {
  const files = await readdir("public/data");
  let totalRecords = 0;
  
  for (const file of files) {
    if (!file.endsWith(".json") || file === "index.json") continue;
    
    const filePath = `public/data/${file}`;
    const data = JSON.parse(await readFile(filePath, "utf8"));
    
    // Add new fields to each record
    const updatedData = data.map(record => ({
      ...record,
      steps: record.steps || [], // What to do at the moment - numbered steps
      def: record.def || [], // Defences and what must be established
      sup: record.sup || [], // Statutory grounds that support the charge
      opp: record.opp || [], // Statutory grounds that defeat or limit it
      cases: record.cases || [], // Real case references
      traps: record.traps || [] // Common mistakes
    }));
    
    await writeFile(filePath, JSON.stringify(updatedData, null, 2));
    totalRecords += data.length;
    console.log(`Migrated ${file}: ${data.length} records`);
  }
  
  console.log(`Total records migrated: ${totalRecords}`);
}

migrateRecordShape().catch(console.error);