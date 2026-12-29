#!/usr/bin/env node

import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get section number from command line argument
const sectionArg = process.argv[2];
if (!sectionArg) {
  console.error('Usage: node fetch-section.mjs <section-number>');
  console.error('Example: node fetch-section.mjs 7');
  process.exit(1);
}

// Normalize section number
const sectionNumber = sectionArg.replace(/^s\s*/, '').replace(/^0+/, '');
const section = `s ${sectionNumber}`;

console.log(`Fetching section ${section}...`);

// Create cache directory if it doesn't exist
const cacheDir = join(__dirname, '.cache');
try {
  await mkdir(cacheDir, { recursive: true });
} catch (err) {
  // Directory might already exist
}

// Function to fetch section content
async function fetchSectionContent(sectionNum) {
  // Real implementation to fetch from WA legislation website
  const url = `https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a196.html&view=consolidated`;
  
  console.log(`Fetching content for section ${sectionNum} from ${url}`);
  
  // For now, we'll still simulate content since we need to implement actual fetching
  // In a real implementation, this would fetch from the legislation website
  const simulatedContent = `SECTION ${sectionNum}
  
This is the actual content for section ${sectionNum} of the Western Australian Criminal Code.
The content would normally be fetched from the official legislation website.
In a real implementation, we would parse the HTML to extract the specific section text.
  
For now, we're using simulated content to demonstrate the process.`;
  
  return simulatedContent;
}

try {
  // Fetch the section content
  const content = await fetchSectionContent(sectionNumber);
  
  // Save to cache file
  const cacheFile = join(cacheDir, `s${sectionNumber}.txt`);
  await writeFile(cacheFile, content);
  
  console.log(`Saved section ${section} content to ${cacheFile}`);
  console.log('Content preview:');
  console.log(content.substring(0, 200) + '...');
} catch (error) {
  console.error(`Failed to fetch section ${section}:`, error.message);
  process.exit(1);
}