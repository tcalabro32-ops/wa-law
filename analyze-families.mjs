import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load data from files
const indexPath = join(__dirname, "public", "data", "index.json");
const indexData = JSON.parse(fs.readFileSync(indexPath, "utf8"));
const areas = indexData.areas.map(item => item.a);

let fileRawData = [];
for (const area of areas) {
  const areaPath = join(__dirname, "public", "data", `${area}.json`);
  if (fs.existsSync(areaPath)) {
    const areaData = JSON.parse(fs.readFileSync(areaPath, "utf8"));
    fileRawData = fileRawData.concat(areaData);
  }
}

// Count occurrences of each defRefs array by family
const defRefsByFamily = {};
for (const record of fileRawData) {
  if (record.defRefs && Array.isArray(record.defRefs) && record.fam) {
    const defRefsKey = JSON.stringify(record.defRefs);
    const family = record.fam;
    
    if (!defRefsByFamily[defRefsKey]) {
      defRefsByFamily[defRefsKey] = {};
    }
    
    if (!defRefsByFamily[defRefsKey][family]) {
      defRefsByFamily[defRefsKey][family] = { count: 0, sections: [] };
    }
    
    defRefsByFamily[defRefsKey][family].count++;
    defRefsByFamily[defRefsKey][family].sections.push(record.s);
  }
}

// Show defRefs arrays that exceed 5 occurrences in any family
console.log('defRefs arrays with more than 5 occurrences in any family:');
for (const [defRefsKey, families] of Object.entries(defRefsByFamily)) {
  for (const [family, info] of Object.entries(families)) {
    if (info.count > 5) {
      console.log(`  ${info.count} records in ${family}: ${defRefsKey}`);
      console.log(`    Sections: ${info.sections.slice(0, 10).join(', ')}${info.sections.length > 10 ? '...' : ''}`);
    }
  }
}