import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const criminalData = JSON.parse(fs.readFileSync(join(__dirname, "public", "data", "criminal.json"), "utf8"));

// Filter justice-admin records
const justiceAdminRecords = criminalData.filter(r => r.fam === 'justice-admin');

console.log('Total justice-admin records:', justiceAdminRecords.length);

// Count occurrences of each defRefs array in justice-admin
const defRefsCounts = {};
for (const record of justiceAdminRecords) {
  if (record.defRefs && Array.isArray(record.defRefs)) {
    const defRefsKey = JSON.stringify(record.defRefs);
    if (!defRefsCounts[defRefsKey]) {
      defRefsCounts[defRefsKey] = { count: 0, sections: [] };
    }
    defRefsCounts[defRefsKey].count++;
    defRefsCounts[defRefsKey].sections.push(record.s);
  }
}

console.log('defRefs arrays in justice-admin:');
for (const [defRefsKey, info] of Object.entries(defRefsCounts)) {
  console.log(`  ${info.count} records: ${defRefsKey}`);
  if (info.count > 5) {
    console.log(`    Sections: ${info.sections.join(', ')}`);
  }
}