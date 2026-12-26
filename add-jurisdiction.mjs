import { readdir, readFile, writeFile } from "node:fs/promises";

async function addJurisdiction() {
  const files = await readdir("public/data");
  let totalRecords = 0;
  
  for (const file of files) {
    if (!file.endsWith(".json") || file === "index.json") continue;
    
    const filePath = `public/data/${file}`;
    const data = JSON.parse(await readFile(filePath, "utf8"));
    
    // Add jurisdiction field to each record
    const updatedData = data.map(record => ({
      j: "WA",
      ...record
    }));
    
    await writeFile(filePath, JSON.stringify(updatedData, null, 2));
    totalRecords += data.length;
    console.log(`Updated ${file}: ${data.length} records`);
  }
  
  console.log(`Total records updated: ${totalRecords}`);
}

addJurisdiction().catch(console.error);