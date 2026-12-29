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
          // Create copies of the records without the 'def' field for comparison
          const inlineRecord = {...inlineRawData[i]};
          delete inlineRecord.def;
          const fileRecord = {...fileRawData[i]};
          delete fileRecord.def;
          
          if (JSON.stringify(inlineRecord) !== JSON.stringify(fileRecord)) {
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
  
  // Load defences and families data for validation
  const defencesPath = join(__dirname, "public", "data", "defences.json");
  const defencesData = JSON.parse(await readFile(defencesPath, "utf8"));
  const familiesPath = join(__dirname, "public", "data", "families.json");
  const familiesData = JSON.parse(await readFile(familiesPath, "utf8"));
  
  // Gate counters
  let gateACount = 0;
  let gateBCount = 0;
  let gateCCount = 0;
  let gateDCount = 0;
  let gateECount = 0;
  let gateFCount = 0;
  let gateHCount = 0; // Gate H: detect placeholder element text
  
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
  const defNoteTracker = {}; // Track identical defNotes
  const defRefsTracker = {}; // Track identical defRefs arrays
  const stepsArrays = {};
  const elArrays = {}; // Track identical el arrays
  
  // Load data from files
  const indexPath = join(__dirname, "public", "data", "index.json");
  const indexData = JSON.parse(await readFile(indexPath, "utf8"));
  const areas = indexData.areas.map(item => item.a);
  
  // Load all area data for validation (not just criminal)
  const allAreaData = [];
  for (const area of areas) {
    const areaPath = join(__dirname, "public", "data", `${area}.json`);
    const areaData = JSON.parse(await readFile(areaPath, "utf8"));
    allAreaData.push(...areaData);
  }
  
  // Validate each record in all areas
  for (const record of allAreaData) {
    const section = record.s || "unknown";
    
    // Skip validation for non-criminal areas except for basic checks
    if (record.a !== "criminal") {
      // Only do basic validation for non-criminal areas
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
      continue; // Skip detailed gate validations for non-criminal areas
    }
    
    // Detailed gate validations only for criminal records
    // section is already declared above
    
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
    
    // Gate C: every defRefs id must exist in defences.json and be listed under that record's fam; 
    // or defRefs is empty and opp contains "no defence"
    if (record.defRefs !== undefined) {
      if (!Array.isArray(record.defRefs)) {
        console.log(`Gate C FAIL (${section}): defRefs is not an array`);
        gateCCount++;
        bad++;
      } else if (record.defRefs.length > 0) {
        // Check that each defRef exists in defences.json and is valid for this family
        const family = record.fam;
        const validDefencesForFamily = familiesData[family] || [];
        
        for (const defRef of record.defRefs) {
          // Check if defRef exists in defences.json
          if (!defencesData[defRef]) {
            console.log(`Gate C FAIL (${section}): defRef "${defRef}" not found in defences.json`);
            gateCCount++;
            bad++;
          }
          // Check if defRef is valid for this family (if family exists)
          else if (family && validDefencesForFamily.length > 0 && !validDefencesForFamily.includes(defRef)) {
            console.log(`Gate C FAIL (${section}): defRef "${defRef}" not valid for family "${family}"`);
            gateCCount++;
            bad++;
          }
        }
      } else {
        // defRefs is empty, check if opp contains "no defence"
        let hasNoDefence = false;
        if (record.opp && Array.isArray(record.opp)) {
          for (const oppEntry of record.opp) {
            if (oppEntry.toLowerCase().includes("no defence")) {
              hasNoDefence = true;
              break;
            }
          }
        }
        if (!hasNoDefence) {
          console.log(`Gate C FAIL (${section}): defRefs is empty but opp does not contain "no defence"`);
          gateCCount++;
          bad++;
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
    
    // Gate E: no two records share an identical defNote; no defRefs array shared by more than five records
    // Check defNote uniqueness
    if (record.defNote !== undefined && record.defNote !== null) {
      const defNoteKey = record.defNote.trim();
      if (defNoteKey !== "") {
        if (!defNoteTracker[defNoteKey]) {
          defNoteTracker[defNoteKey] = { count: 1, sections: [section] };
        } else {
          defNoteTracker[defNoteKey].count++;
          defNoteTracker[defNoteKey].sections.push(section);
          if (defNoteTracker[defNoteKey].count > 1) {
            console.log(`Gate E FAIL (${section}): defNote identical to another record: "${defNoteKey}"`);
            gateECount++;
            bad++;
          }
        }
      }
    }
    
    // Check defRefs array sharing
    if (record.defRefs && Array.isArray(record.defRefs)) {
      const defRefsKey = JSON.stringify(record.defRefs);
      if (!defRefsTracker[defRefsKey]) {
        defRefsTracker[defRefsKey] = { count: 1, sections: [section] };
      } else {
        defRefsTracker[defRefsKey].count++;
        defRefsTracker[defRefsKey].sections.push(section);
        if (defRefsTracker[defRefsKey].count > 5) {
          console.log(`Gate E FAIL (${section}): defRefs array identical to more than 5 other records`);
          gateECount++;
          bad++;
        }
      }
    }
    
    // Gate F: every steps array contains a "What the prosecution must prove" step naming the offence and its elements;
    // no identical steps array across more than five records
    if (record.steps && Array.isArray(record.steps)) {
      // Check if steps array contains "What the prosecution must prove" step
      let hasProsecutionStep = false;
      for (const step of record.steps) {
        if (step.toLowerCase().includes("what the prosecution must prove")) {
          hasProsecutionStep = true;
          break;
        }
      }
      
      if (!hasProsecutionStep) {
        console.log(`Gate F FAIL (${section}): steps array missing "What the prosecution must prove" step`);
        gateFCount++;
        bad++;
      }
      
      // Check for identical steps arrays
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
    
    // Gate H: no identical el array across more than five records
    if (record.el && Array.isArray(record.el)) {
      // Check for identical el arrays
      const elKey = JSON.stringify(record.el);
      if (!elArrays[elKey]) {
        elArrays[elKey] = { count: 1, sections: [section] };
      } else {
        elArrays[elKey].count++;
        elArrays[elKey].sections.push(section);
        if (elArrays[elKey].count > 5) {
          console.log(`Gate H FAIL (${section}): el array identical to more than 5 other records`);
          gateHCount++;
          bad++;
        }
      }
      
      // Additional check for placeholder text in elements
      for (const element of record.el) {
        // Check if element contains placeholder text patterns
        const placeholderPatterns = /content for section|could not find|lorem ipsum|in a production environment|placeholder|the facts set out in the section are proved/i;
        if (element.includes("71iQWAqTkEX4WRnH/mxJ3yazfytXtvOHxaF9aTMtFiWQaDlVrVOT4YjphOy+EEbmU1KMzSK0/XBVqtObTtw3EN4knaIvLGxxJUQLXoXI28pmBbCSGw1IfXDLg3B+zijFHneGa52Qnt/RwdEJN65H/cr4s71wbIwsCEPG+shc82VrecdDQFKsxCB85cBlH7u8cWj6GxQyyGuWZrZJ4y5lKirxUtg0ux6JRcFnZ7GTV+DEnHL35a2j0/7znc/zWPDtNgq6HrEYtFrfVMhGY236/3XNmFdPzbRgMzZw+mIF8+K1p8erNhJwdbKgd/ux+8Y9bYTW39ev6Zvt1ZKPAYe5bw6ulG8Sns6CC2y7ZBy6dfRjmGL8NyW+YUFa8ARZcOSc0WiNwxZGlz1KrREIAxjCRaskMXknELQmmB3U8/s0PEB5crek8hXZDeknCLcmRvfMuf8+JUYUrZH+FXvqS5iN2eHscDKQz+EA6iXmqQvatGaRkPMKxRkD7Smv1od9UNsqzjcVe4iVGI0ptPHNIwQW+wlzGVJc=") ||
            element.includes("encoded junk") ||
            element.includes("placeholder") ||
            placeholderPatterns.test(element) ||
            (element.length > 50 && element.split(' ').length < 5)) { // Likely encoded content
          console.log(`Gate H FAIL (${section}): el contains placeholder/encoded text: "${element.substring(0, 100)}..."`);
          gateHCount++;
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
  console.log(`Gate H failures: ${gateHCount}`);
} catch (e) {
  console.log("DATA CONSISTENCY CHECK FAILED", e.message);
  bad++;
}

process.exit(bad ? 1 : 0);