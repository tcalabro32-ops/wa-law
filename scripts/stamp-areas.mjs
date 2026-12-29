import { readFile, writeFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Script to stamp non-criminal area files with proper fam, defRefs, and defNote fields

async function stampAreas() {
  try {
    // Get the directory of the current script
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    
    // Read the index.json to get the list of areas
    const indexPath = join(__dirname, '..', 'public', 'data', 'index.json');
    const indexData = JSON.parse(await readFile(indexPath, 'utf8'));
    
    // Process each non-criminal area
    const nonCriminalAreas = indexData.areas.filter(item => item.a !== 'criminal');
    
    let totalCount = 0;
    const areaCounts = {};
    
    for (const areaItem of nonCriminalAreas) {
      const areaName = areaItem.a;
      areaCounts[areaName] = 0;
      
      // Read the area file
      const areaPath = join(__dirname, '..', 'public', 'data', `${areaName}.json`);
      let areaData;
      
      try {
        areaData = JSON.parse(await readFile(areaPath, 'utf8'));
      } catch (e) {
        console.log(`Skipping ${areaName}: ${e.message}`);
        continue;
      }
      
      // Process each record in the area
      for (const record of areaData) {
        // Set fam to the area name
        record.fam = areaName;
        
        // Set defRefs to empty array if not present
        if (!record.defRefs) {
          record.defRefs = [];
        }
        
        // Set defNote to empty string if not present
        if (record.defNote === undefined) {
          record.defNote = "";
        }
        
        areaCounts[areaName]++;
        totalCount++;
      }
      
      // Write the updated area file
      await writeFile(areaPath, JSON.stringify(areaData, null, 2));
      console.log(`Stamped ${areaCounts[areaName]} records in ${areaName}`);
    }
    
    console.log(`\nTotal records stamped: ${totalCount}`);
    console.log('Area counts:', areaCounts);
    
  } catch (error) {
    console.error('Error stamping areas:', error);
  }
}

stampAreas();