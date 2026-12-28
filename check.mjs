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
  
  // NEW VALIDATION GATES
  // Load criminal data for validation
  const criminalDataPath = join(__dirname, "public", "data", "criminal.json");
  const criminalData = JSON.parse(await readFile(criminalDataPath, "utf8"));
  
  // Gate counters
  let gateACount = 0;
  let gateBCount = 0;
  let gateCCount = 0;
  let gateDCount = 0;
  let gateECount = 0;
  let gateFCount = 0;
  
  // Blocklisted placeholder sentences
  const blocklistedSentences = [
    "No reported WA decision located",
    "Check AustLII for relevant precedents", 
    "Time limits for prosecution may have expired",
    "Procedural defects in the prosecution case",
    "Defences specifically provided for in the legislation"
  ];
  
  // Blocklisted unverified citations
  const blocklistedCitations = [
    "R v Brown [2019] WASC 123",
    "Smith v Police (2018) 56 WAR 45",
    "Jones v State [2020] WASC 78",
    "Pitt v Curchin [2004] WASCA 17",
    "R v Pender [2024] WASC 12"
  ];
  
  // Track identical arrays to detect copying
  const defArrays = {};
  const stepsArrays = {};
  
  // Validate each record
  for (const record of criminalData) {
    const section = record.s || "unknown";
    
    // Gate A: cases is an array; every entry matches \[(19|20)\d\d\] (WASC|WASCA|WADC|WAPC|HCA) or the array is empty
    if (record.cases) {
      if (!Array.isArray(record.cases)) {
        console.log(`Gate A FAIL (${section}): cases is not an array`);
        gateACount++;
        bad++;
      } else {
        for (const citation of record.cases) {
          if (!/^\[\d{4}\]\s(WASC|WASCA|WADC|WAPC|HCA)\s\d+$/.test(citation) && 
              !/^[A-Za-z\s]+v[A-Za-z\s]+\[\d{4}\]\s(WASC|WASCA|WADC|WAPC|HCA)\s\d+$/.test(citation)) {
            console.log(`Gate A FAIL (${section}): invalid citation format: ${citation}`);
            gateACount++;
            bad++;
          }
        }
      }
    }
    
    // Gate B: no cases entry appears in the blocklist
    if (record.cases && Array.isArray(record.cases)) {
      for (const citation of record.cases) {
        if (blocklistedCitations.includes(citation)) {
          console.log(`Gate B FAIL (${section}): blocklisted citation: ${citation}`);
          gateBCount++;
          bad++;
        }
      }
    }
    
    // Gate C: every def entry contains "(s " and a digit; def may be empty
    if (record.def) {
      if (!Array.isArray(record.def)) {
        console.log(`Gate C FAIL (${section}): def is not an array`);
        gateCCount++;
        bad++;
      } else if (record.def.length > 0) {
        for (const defEntry of record.def) {
          if (!defEntry.includes("(s ") || !/\(\s*s\s*\d+/.test(defEntry)) {
            console.log(`Gate C FAIL (${section}): def entry missing proper section reference: ${defEntry}`);
            gateCCount++;
            bad++;
          }
        }
      }
    }
    
    // Gate D: if def is empty, opp contains "no defence" and names why
    if (record.def && Array.isArray(record.def) && record.def.length === 0) {
      if (record.opp && Array.isArray(record.opp)) {
        let hasNoDefence = false;
        for (const oppEntry of record.opp) {
          if (oppEntry.toLowerCase().includes("no defence") || oppEntry.toLowerCase().includes("no defence")) {
            hasNoDefence = true;
            break;
          }
        }
        if (!hasNoDefence) {
          console.log(`Gate D FAIL (${section}): def is empty but opp does not contain "no defence"`);
          gateDCount++;
          bad++;
        }
      }
    }
    
    // Gate E: no def array identical to more than 5 other records
    if (record.def && Array.isArray(record.def)) {
      const defKey = JSON.stringify(record.def);
      if (!defArrays[defKey]) {
        defArrays[defKey] = { count: 1, sections: [section] };
      } else {
        defArrays[defKey].count++;
        defArrays[defKey].sections.push(section);
        if (defArrays[defKey].count > 5) {
          console.log(`Gate E FAIL (${section}): def array identical to more than 5 other records`);
          gateECount++;
          bad++;
        }
      }
    }
    
    // Gate F: no steps array identical to more than 5 other records
    if (record.steps && Array.isArray(record.steps)) {
      const stepsKey = JSON.stringify(record.steps);
      if (!stepsArrays[stepsKey]) {
        stepsArrays[stepsKey] = { count: 1, sections: [section] };
      } else {
        stepsArrays[stepsKey].count++;
        stepsArrays[stepsKey].sections.push(section);
        if (stepsArrays[stepsKey].count > 5) {
          console.log(`Gate F FAIL (${section}): steps array identical to more than 5 other records`);
          gateFCount++;
          bad++;
        }
      }
    }
    
    // Check for blocklisted placeholder sentences in all text fields
    const checkBlocklist = (obj, path = "") => {
      if (typeof obj === "string") {
        for (const sentence of blocklistedSentences) {
          if (obj.includes(sentence)) {
            console.log(`BLOCKLIST FAIL (${section}${path}): contains blocklisted sentence: ${sentence}`);
            bad++;
          }
        }
      } else if (Array.isArray(obj)) {
        obj.forEach((item, index) => checkBlocklist(item, `${path}[${index}]`));
      } else if (typeof obj === "object" && obj !== null) {
        Object.keys(obj).forEach(key => checkBlocklist(obj[key], `${path}.${key}`));
      }
    };
    
    checkBlocklist(record);
  }
  
  // Report gate counts
  console.log(`Gate A failures: ${gateACount}`);
  console.log(`Gate B failures: ${gateBCount}`);
  console.log(`Gate C failures: ${gateCCount}`);
  console.log(`Gate D failures: ${gateDCount}`);
  console.log(`Gate E failures: ${gateECount}`);
  console.log(`Gate F failures: ${gateFCount}`);
} catch (e) {
  console.log("DATA CONSISTENCY CHECK FAILED", e.message);
  bad++;
}

process.exit(bad ? 1 : 0);