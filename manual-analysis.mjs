import { readFileSync } from "node:fs";

// Read the index.html file
const html = readFileSync("public/index.html", "utf8");

// Extract the RAW array as a string
const rawStart = html.indexOf("const RAW=[");
const rawEnd = html.indexOf("];", rawStart);
const rawContent = html.substring(rawStart + 11, rawEnd);

console.log("Analyzing criminal records manually...");

// Split by records - look for criminal records specifically
const criminalPattern = /\{[^}]*"a":"criminal"[^}]*\}/g;
let match;
const criminalRecords = [];

let recordMatch;
while ((recordMatch = criminalPattern.exec(html)) !== null) {
  // Try to parse this as JSON
  try {
    const recordStr = recordMatch[0];
    // Fix truncated quotes
    let fixedRecordStr = recordStr;
    if (recordStr.includes(',"q":"') && recordStr.includes('",pl:')) {
      // This looks like a truncated record, let's try to fix it
      fixedRecordStr = recordStr.replace(/,\s*"q":"[^}]*?,pl:/, ',"q":"...","pl:');
    }
    
    // Try to parse
    const record = JSON.parse(fixedRecordStr);
    criminalRecords.push(record);
  } catch (e) {
    // Try manual parsing for truncated records
    try {
      const recordStr = recordMatch[0];
      // Extract fields manually
      const sectionMatch = recordStr.match(/"s":"([^"]+)"/);
      const plMatch = recordStr.match(/"pl":"([^"]*)"/);
      const trMatch = recordStr.match(/"tr":"([^"]*)"/);
      
      if (sectionMatch && plMatch) {
        criminalRecords.push({
          s: sectionMatch[1],
          pl: plMatch[1],
          tr: trMatch ? trMatch[1] : undefined
        });
      }
    } catch (e2) {
      // Skip unparsable records
    }
  }
}

console.log(`Found ${criminalRecords.length} criminal records through manual parsing`);

// Now analyze them
let shortPlCount = 0;
let identicalPlTrCount = 0;
let shortPlRecords = [];

criminalRecords.forEach((record, index) => {
  if (record.pl) {
    // Check if pl is shorter than 45 characters
    if (record.pl.length < 45) {
      shortPlCount++;
      if (shortPlCount <= 15) {
        shortPlRecords.push(record.s);
      }
    }
    
    // Check if pl is identical to tr
    if (record.tr && record.pl === record.tr) {
      identicalPlTrCount++;
    }
  }
});

console.log(`\nRecords with pl shorter than 45 characters: ${shortPlCount}`);
console.log(`Records with pl identical to tr: ${identicalPlTrCount}`);

if (shortPlRecords.length > 0) {
  console.log(`\nFirst 15 section numbers with short pl:`);
  shortPlRecords.slice(0, 15).forEach(section => {
    console.log(`  ${section}`);
  });
}

// Let's also check for overlapping content
let overlappingCount = 0;
let overlappingRecords = [];

criminalRecords.forEach(record => {
  if (record.pl && record.tr) {
    const plLower = record.pl.toLowerCase();
    const trLower = record.tr.toLowerCase();
    
    if (plLower.includes(trLower) || trLower.includes(plLower) || 
        (plLower.length > 0 && trLower.length > 0 && 
         Math.abs(plLower.length - trLower.length) < 10)) {
      overlappingCount++;
      if (overlappingCount <= 5) {
        overlappingRecords.push({
          section: record.s,
          pl: record.pl,
          tr: record.tr
        });
      }
    }
  }
});

console.log(`\nRecords with overlapping pl and tr content: ${overlappingCount}`);
if (overlappingRecords.length > 0) {
  console.log(`First 5 overlapping records:`);
  overlappingRecords.forEach(record => {
    console.log(`  ${record.section}:`);
    console.log(`    PL: "${record.pl}"`);
    console.log(`    TR: "${record.tr}"`);
    console.log();
  });
}