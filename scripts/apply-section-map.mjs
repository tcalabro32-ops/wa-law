import { readFile, writeFile, copyFile } from 'fs/promises';
import { join } from 'path';

async function applySectionMap() {
  try {
    // Read section map
    const sectionMap = JSON.parse(await readFile(join(process.cwd(), 'scripts/.cache/section-map.json'), 'utf8'));
    
    console.log('Applying section mapping...');
    
    // For each mapped record, copy the mapped cache file over the original
    for (const [original, mapped] of Object.entries(sectionMap)) {
      const originalFile = join(process.cwd(), `scripts/.cache/sec_${original.substring(2)}.txt`);
      const mappedFile = join(process.cwd(), `scripts/.cache/sec_${mapped}.txt`);
      
      try {
        // Copy mapped file to original location
        await copyFile(mappedFile, originalFile);
        console.log(`Copied ${mappedFile} to ${originalFile}`);
      } catch (error) {
        console.log(`Could not copy ${mappedFile} to ${originalFile}: ${error.message}`);
      }
    }
    
    // Verify five at random
    const sampleKeys = Object.keys(sectionMap).slice(0, 5);
    console.log('\nVerifying sample mappings:');
    for (const key of sampleKeys) {
      try {
        const cacheContent = await readFile(join(process.cwd(), `scripts/.cache/sec_${key.substring(2)}.txt`), 'utf8');
        console.log(`${key}: ${cacheContent.substring(0, 150)}`);
      } catch (error) {
        console.log(`${key}: Could not read cache file - ${error.message}`);
      }
    }
    
    // Log unmapped records
    const criminalData = JSON.parse(await readFile(join(process.cwd(), 'public/data/criminal.json'), 'utf8'));
    const mappedSections = new Set(Object.keys(sectionMap));
    const unmappedRecords = criminalData.filter(r => r.a === 'criminal' && !mappedSections.has(r.s));
    
    console.log('\nUNMAPPED RECORDS:');
    unmappedRecords.forEach(r => console.log(`${r.s}: ${r.h}`));
    
    console.log(`\nApplied mapping for ${Object.keys(sectionMap).length} sections`);
    console.log(`Unmapped records: ${unmappedRecords.length}`);
    
  } catch (error) {
    console.error('Error applying section map:', error);
  }
}

applySectionMap();