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
  // For now, we'll simulate fetching content
  // In a real implementation, this would fetch from:
  // https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a196.html&view=consolidated
  
  console.log(`Would fetch content for section ${sectionNum} from legislation website`);
  
  // Simulate some content for testing
  const simulatedContent = `SECTION ${sectionNum}
  
Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
  
Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
  
Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.`;
  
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