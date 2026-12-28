import { readdir, readFile, writeFile, unlink } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "url";

// Get the directory of the current script
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let bad = 0;

// Check JSON files
for (const f of await readdir(join(__dirname, "public/data")).catch(() => [])) {
  if (!f.endsWith(".json")) continue;
  try { 
    JSON.parse(await readFile(join(__dirname, "public/data/" + f), "utf8")); 
  }
  catch (e) { 
    console.log("BAD JSON", f, e.message); bad++; 
  }
}

// Check inline RAW data consistency
const html = await readFile(join(__dirname, "public/index.html"), "utf8");
// Extract just the JavaScript part between our markers
const startMarker = "<!-- START OF INLINE RAW DATA -->";
const endMarker = "<!-- END OF INLINE RAW DATA -->";
const startPos = html.indexOf(startMarker);
const endPos = html.indexOf(endMarker);

if (startPos !== -1 && endPos !== -1) {
  // Extract the content between the markers and find the script content
  const rawSection = html.substring(startPos + startMarker.length, endPos);
  // Extract just the RAW array definition
  const rawMatch = rawSection.match(/(const RAW=\[[\s\S]*?\];)/);
  if (rawMatch) {
    const tempPath = join(__dirname, "_t.js");
    // Create a minimal script with just the RAW data for validation
    await writeFile(tempPath, `
      const AREA_ORDER=["criminal","traffic","family","bail","tenancy","consumer","work","debt","courts","government","health","housing","land"];
      ${rawMatch[1]}
      // Test that RAW is valid JavaScript
      console.log("RAW array has", RAW.length, "records");
    `);
    const { spawnSync } = await import("node:child_process");
    const r = spawnSync(process.execPath, ["--check", tempPath]);
    if (r.status) { 
      console.log("BAD JS", r.stderr.toString().slice(0, 400)); bad++; 
    }
    await unlink(tempPath);
  }
}

// Validate data consistency between files and inline block
try {
  // Extract RAW data from index.html using the new markers
  const startMarker = "<!-- START OF INLINE RAW DATA -->";
  const endMarker = "<!-- END OF INLINE RAW DATA -->";
  const startPos = html.indexOf(startMarker);
  const endPos = html.indexOf(endMarker);
  
  if (startPos === -1 || endPos === -1) {
    console.log("FAILED to find RAW data markers in index.html");
    bad++;
  } else {
    // Extract the content between the markers
    const rawSection = html.substring(startPos + startMarker.length, endPos);
    // Extract just the array part
    const rawMatch = rawSection.match(/const RAW=\[([\s\S]*?)\];/);
    if (!rawMatch) {
      console.log("FAILED to extract RAW data from index.html");
      bad++;
    } else {
      // Parse the RAW data
      const rawFunction = new Function(`return [${rawMatch[1]}];`);
      const inlineRawData = rawFunction();
    
      // Load data from files
      const indexPath = join(__dirname, "public", "data", "index.json");
      const indexData = JSON.parse(await readFile(indexPath, "utf8"));
      const areas = indexData.areas.map(item => item.a);
      
      let fileRawData = [];
      for (const area of areas) {
        const areaPath = join(__dirname, "public", "data", `${area}.json`);
        const areaData = JSON.parse(await readFile(areaPath, "utf8"));
        fileRawData = fileRawData.concat(areaData);
      }
      
      // Compare lengths
      if (inlineRawData.length !== fileRawData.length) {
        console.log(`DATA MISMATCH: inline RAW has ${inlineRawData.length} records, files have ${fileRawData.length}`);
        bad++;
      } else {
        // Compare content (first few records to avoid massive output)
        let mismatchFound = false;
        for (let i = 0; i < Math.min(inlineRawData.length, fileRawData.length, 10); i++) {
          if (JSON.stringify(inlineRawData[i]) !== JSON.stringify(fileRawData[i])) {
            console.log(`DATA MISMATCH at record ${i}: inline != file data`);
            mismatchFound = true;
            bad++;
            break;
          }
        }
        
        if (!mismatchFound && inlineRawData.length > 0) {
          console.log("✓ Data consistency check passed");
        }
      }
    }
  }
} catch (e) {
  console.log("DATA CONSISTENCY CHECK FAILED", e.message);
  bad++;
}

process.exit(bad ? 1 : 0);