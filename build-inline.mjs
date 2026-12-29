import { readFile, writeFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Script to generate the inline RAW data block from data files
// This ensures a single source of truth for the data

async function buildInline() {
  try {
    // Get the directory of the current script
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    
    // Read the defences data
    const defencesPath = join(__dirname, 'public', 'data', 'defences.json');
    const defencesData = JSON.parse(await readFile(defencesPath, 'utf8'));
    
    // Read the index.json to get the list of areas
    const indexPath = join(__dirname, 'public', 'data', 'index.json');
    const indexData = JSON.parse(await readFile(indexPath, 'utf8'));
    const areas = indexData.areas.map(item => item.a);
    
    // Start building the RAW array
    let rawData = [];
    
    // Read each area file and concatenate the data
    for (const area of areas) {
      const areaPath = join(__dirname, 'public', 'data', `${area}.json`);
      const areaData = JSON.parse(await readFile(areaPath, 'utf8'));
      rawData = rawData.concat(areaData);
    }
    
    // Process each record to compose the def array from defRefs, defences.json, and defNote
    // Only process records that have a defRefs field (criminal area)
    const processedAreas = new Set(); // Track which area files we've processed
    
    for (const record of rawData) {
      // Add defNote field if it doesn't exist
      if (record.defNote === undefined) {
        record.defNote = ""; // Placeholder empty string
      }
      
      // Check if this record has defRefs field (indicating it's from criminal area)
      if (record.defRefs !== undefined) {
        // Add this area to our processed set
        processedAreas.add(record.a);
        
        // Compose def array according to the new specification:
        // if defRefs is empty, def is []; otherwise def is [defNote, ...defRefs.map(id => defences.json text)]
        if (record.defRefs && Array.isArray(record.defRefs) && record.defRefs.length > 0) {
          // Map defRefs to their full text from defences.json
          const defenceTexts = record.defRefs.map(ref => {
            const defence = defencesData[ref];
            if (defence) {
              return `${defence.id} - ${defence.label}: ${defence.text}`;
            }
            return ref; // fallback to just the reference if not found
          });
          
          // Create def array with defNote first, then defence texts
          if (record.defNote && record.defNote.trim() !== '') {
            record.def = [record.defNote, ...defenceTexts];
          } else {
            record.def = defenceTexts;
          }
        } else {
          // Empty defRefs means empty def array, but only if def is already empty or absent
          if (!record.def || (Array.isArray(record.def) && record.def.length === 0)) {
            record.def = [];
          }
          // Otherwise leave the existing def untouched
        }
      }
      // Other areas (non-criminal) keep their existing free-text def arrays
    }
    
    // Verify we have the correct total
    if (rawData.length !== indexData.total) {
      throw new Error(`Data mismatch: expected ${indexData.total} records, got ${rawData.length}`);
    }
    
    // Convert to JavaScript array format
    const rawArray = JSON.stringify(rawData, null, 2);
    
    // Read the current index.html
    const indexPathHtml = join(__dirname, 'public', 'index.html');
    let indexHtml = await readFile(indexPathHtml, 'utf8');
    
    // Define the markers for the RAW data block
    const startMarker = '<!-- START OF INLINE RAW DATA -->';
    const endMarker = '<!-- END OF INLINE RAW DATA -->';
    
    // Find the start and end positions of the RAW data block
    const startPos = indexHtml.indexOf(startMarker);
    if (startPos === -1) {
      throw new Error('Could not find start of RAW data block');
    }
    
    const endPos = indexHtml.indexOf(endMarker, startPos);
    if (endPos === -1) {
      throw new Error('Could not find end of RAW data block');
    }
    
    // Extract the parts before and after the RAW data block
    const beforeRaw = indexHtml.substring(0, startPos + startMarker.length);
    const afterRaw = indexHtml.substring(endPos);
    
    // Construct the new index.html with updated RAW data
    const newIndexHtml = beforeRaw + '\nconst RAW=[' + rawArray.slice(1, -1) + '];\n' + afterRaw;
    
    // Write the updated index.html
    await writeFile(indexPathHtml, newIndexHtml, 'utf8');
    
    console.log(`Successfully updated RAW data with ${rawData.length} records`);
  } catch (error) {
    console.error('Error building inline data:', error.message);
    process.exit(1);
  }
}

buildInline();