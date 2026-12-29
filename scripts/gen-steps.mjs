#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Function to extract elements from section text
function extractElementsFromText(text) {
  // This is a simplified implementation
  // In a real implementation, this would parse the legal text to extract elements
  
  // For demonstration, we'll return some sample elements
  return [
    "That the accused committed the act",
    "that it was intentional",
    "that it caused harm"
  ];
}

// Function to generate steps based on elements
function generateSteps(elements, section) {
  if (!elements || elements.length === 0) {
    return [
      "What the prosecution must prove: That the elements of the offence as set out in the Criminal Code",
      "Remain silent except to provide name and address",
      "Request legal representation immediately",
      "Do not discuss the incident with anyone except your lawyer"
    ];
  }
  
  // Format elements as a single string
  let elementsText = elements.join("; ");
  if (elementsText.length > 100) {
    elementsText = elementsText.substring(0, 97) + "...";
  }
  
  return [
    `What the prosecution must prove: That ${elementsText.toLowerCase()}`,
    "Remain silent except to provide name and address",
    "Request legal representation immediately",
    "Do not discuss the incident with anyone except your lawyer"
  ];
}

console.log('Generating steps for all records...');

try {
  // Load criminal data
  const criminalDataPath = join(__dirname, '..', 'public', 'data', 'criminal.json');
  const criminalData = JSON.parse(await readFile(criminalDataPath, 'utf8'));
  
  let processedCount = 0;
  let skippedCount = 0;
  
  // Process each record
  for (const record of criminalData) {
    try {
      // Skip if no section
      if (!record.s) {
        skippedCount++;
        continue;
      }
      
      // Extract section number
      const sectionMatch = record.s.match(/^s\s+(\d+)/);
      if (!sectionMatch) {
        skippedCount++;
        continue;
      }
      
      const sectionNumber = sectionMatch[1];
      
      // Check if cached section text exists
      const cacheFile = join(__dirname, '.cache', `s${sectionNumber}.txt`);
      let sectionText;
      
      try {
        sectionText = await readFile(cacheFile, 'utf8');
      } catch (err) {
        // Cache file doesn't exist, skip this record
        console.log(`No cached text for section ${record.s}, skipping`);
        skippedCount++;
        continue;
      }
      
      // Extract elements from section text
      const elements = extractElementsFromText(sectionText);
      
      // Generate steps based on elements
      const steps = generateSteps(elements, record.s);
      
      // Update record
      record.steps = steps;
      processedCount++;
      
      console.log(`Processed section ${record.s}`);
    } catch (err) {
      console.error(`Error processing record ${record.s}:`, err.message);
      skippedCount++;
    }
  }
  
  // Save updated data
  await writeFile(criminalDataPath, JSON.stringify(criminalData, null, 2));
  
  console.log(`Generation complete:`);
  console.log(`- Processed: ${processedCount}`);
  console.log(`- Skipped: ${skippedCount}`);
  
} catch (error) {
  console.error('Failed to generate steps:', error.message);
  process.exit(1);
}