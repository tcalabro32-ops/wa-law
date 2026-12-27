import { readdir, readFile, writeFile } from "node:fs/promises";

async function createIndexFiles() {
  const files = await readdir("public/data");
  let totalRecords = 0;
  
  for (const file of files) {
    if (!file.endsWith(".json") || file === "index.json") continue;
    
    const areaName = file.replace(".json", "");
    const dirPath = `public/data/${areaName}`;
    
    // Create directory if it doesn't exist
    try {
      await writeFile(`${dirPath}/.gitkeep`, "");
    } catch (e) {
      // Directory might already exist
    }
    
    const filePath = `public/data/${file}`;
    const data = JSON.parse(await readFile(filePath, "utf8"));
    
    // Create index data with section and heading only
    const indexData = data.map(record => ({
      s: record.s,
      h: record.h
    }));
    
    // Sort by section number
    indexData.sort((a, b) => {
      const numA = parseInt(a.s.replace(/\D/g, '')) || 0;
      const numB = parseInt(b.s.replace(/\D/g, '')) || 0;
      return numA - numB;
    });
    
    const indexPath = `${dirPath}/_index.json`;
    await writeFile(indexPath, JSON.stringify(indexData, null, 2));
    totalRecords += data.length;
    console.log(`Created index for ${areaName}: ${data.length} records`);
  }
  
  console.log(`Total records indexed: ${totalRecords}`);
}

createIndexFiles().catch(console.error);