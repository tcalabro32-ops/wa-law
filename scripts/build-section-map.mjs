#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function buildSectionMap() {
  try {
    // Read the full Act text
    const fullActPath = join(__dirname, '.cache', 'full-act.txt');
    const fullActContent = await readFile(fullActPath, 'utf8');
    
    // Extract all section headings from the full Act
    const sectionHeadings = [];
    const lines = fullActContent.split('\n');
    
    // Pattern to match section lines like "400.Terms used277" or "278.Murder123"
    const sectionPattern = /^(\d+)\.(.+?)(\d+)$/;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const match = line.match(sectionPattern);
      if (match) {
        const sectionNumber = match[1];
        const sectionHeading = match[2].trim();
        
        sectionHeadings.push({
          number: sectionNumber,
          heading: sectionHeading
        });
        
        console.log(`Found section ${sectionNumber}: ${sectionHeading}`);
      }
    }
    
    console.log(`\nFound ${sectionHeadings.length} sections in the full Act`);
    
    // Read criminal records
    const criminalDataPath = join(__dirname, '..', 'public', 'data', 'criminal.json');
    const criminalData = JSON.parse(await readFile(criminalDataPath, 'utf8'));
    
    console.log(`Found ${criminalData.length} criminal records`);
    
    // Create a mapping between dataset section numbers and Act section numbers
    const sectionMap = {};
    const unmatchedRecords = [];
    const matchedRecords = [];
    
    for (const record of criminalData) {
      if (!record.s) continue;
      
      const datasetSection = record.s.replace(/^s\s*/, '');
      const recordHeading = record.h || '';
      
      // Try to find a matching section in the Act
      let bestMatch = null;
      let bestScore = 0;
      
      for (const actSection of sectionHeadings) {
        const score = calculateSimilarity(recordHeading.toLowerCase(), actSection.heading.toLowerCase());
        if (score > bestScore && score >= 0.3) { // Lower threshold for better matching
          bestScore = score;
          bestMatch = actSection.number;
        }
      }
      
      if (bestMatch) {
        sectionMap[record.s] = bestMatch;
        matchedRecords.push({
          datasetSection: record.s,
          actSection: bestMatch,
          heading: recordHeading,
          score: bestScore
        });
        console.log(`Mapped ${record.s} -> ${bestMatch} (score: ${bestScore.toFixed(2)})`);
      } else {
        unmatchedRecords.push({
          section: record.s,
          heading: recordHeading
        });
      }
    }
    
    // Write the section map to file
    const sectionMapPath = join(__dirname, '.cache', 'section-map.json');
    await writeFile(sectionMapPath, JSON.stringify(sectionMap, null, 2));
    
    console.log(`\nSection mapping complete:`);
    console.log(`- Matched: ${matchedRecords.length} records`);
    console.log(`- Unmatched: ${unmatchedRecords.length} records`);
    
    if (unmatchedRecords.length > 0) {
      console.log(`\nUnmatched records:`);
      unmatchedRecords.slice(0, 10).forEach(record => {
        console.log(`  ${record.section}: ${record.heading}`);
      });
      if (unmatchedRecords.length > 10) {
        console.log(`  ... and ${unmatchedRecords.length - 10} more`);
      }
    }
    
    // Check specifically for murder (should be section 278)
    const murderRecord = criminalData.find(r => r.h && r.h.toLowerCase().includes('murder'));
    if (murderRecord) {
      console.log(`\nMurder record found: ${murderRecord.s} (${murderRecord.h})`);
      if (sectionMap[murderRecord.s]) {
        console.log(`Murder maps to Act section: ${sectionMap[murderRecord.s]}`);
      } else {
        console.log(`Murder record not mapped to any Act section`);
      }
    }
    
    // Check if section 278 exists in the Act
    const section278 = sectionHeadings.find(s => s.number === '278');
    if (section278) {
      console.log(`\nAct section 278 found: ${section278.heading}`);
    } else {
      console.log(`\nAct section 278 not found in the Act`);
    }
    
    // Show some examples of mappings
    console.log(`\nSample mappings:`);
    matchedRecords.slice(0, 10).forEach(mapping => {
      console.log(`  ${mapping.datasetSection} (${mapping.heading}) -> ${mapping.actSection} (score: ${mapping.score.toFixed(2)})`);
    });
    
  } catch (error) {
    console.error('Failed to build section map:', error.message);
    process.exit(1);
  }
}

// Simple similarity function based on shared words
function calculateSimilarity(str1, str2) {
  if (!str1 || !str2) return 0;
  
  // Remove punctuation and split into words
  const words1 = str1.replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 2);
  const words2 = str2.replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 2);
  
  // Count shared words
  const sharedWords = words1.filter(word => words2.includes(word));
  
  // Calculate similarity as shared words / average total words
  const avgLength = (words1.length + words2.length) / 2;
  return avgLength > 0 ? sharedWords.length / avgLength : 0;
}

buildSectionMap();