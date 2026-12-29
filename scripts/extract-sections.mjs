import fs from 'fs';

// Read the full act text
const fullAct = fs.readFileSync('./scripts/.cache/full-act.txt', 'utf8');

// Split the text into lines
const lines = fullAct.split('\n');

console.log('Total lines in full act:', lines.length);

// Find where the main Criminal Code sections start
let startIndex = -1;
for (let i = 0; i < lines.length; i++) {
  // Look for the start of Chapter I Interpretation
  if (lines[i].includes('Chapter I') && lines[i].includes('Interpretation')) {
    startIndex = i;
    console.log('Found Chapter I Interpretation at line:', i);
    console.log('Line content:', lines[i]);
    break;
  }
}

if (startIndex === -1) {
  console.error('Could not find start of Criminal Code sections');
  process.exit(1);
}

// Extract content from the start index onwards
const contentLines = lines.slice(startIndex);
console.log('Processing', contentLines.length, 'lines of content');

// Look for section patterns like "1.", "2.", "10A.", "400.", etc.
let sectionCount = 0;
let currentSection = '';
let currentSectionNumber = '';

for (let i = 0; i < contentLines.length; i++) {
  const line = contentLines[i];
  
  // Check if this line starts a new section (e.g., "1.", "2.", "10A.", etc.)
  // Pattern: starts with digits possibly followed by letters, then a period
  const sectionMatch = line.trim().match(/^(\d+[A-Z]*)\s*\.(.*)/);
  
  if (sectionMatch) {
    // Save previous section if we have one
    if (currentSectionNumber && currentSection) {
      // Save the section
      fs.writeFileSync(`./scripts/.cache/sec_${currentSectionNumber}.txt`, currentSection.trim());
      sectionCount++;
      if (sectionCount <= 5) {
        console.log('Saved section:', currentSectionNumber, '- First line:', currentSection.trim().split('\n')[0]);
      }
    }
    
    // Start new section
    currentSectionNumber = sectionMatch[1];
    currentSection = line + '\n';
  } else if (currentSectionNumber) {
    // Continue building current section
    currentSection += line + '\n';
  }
}

// Save the last section
if (currentSectionNumber && currentSection) {
  fs.writeFileSync(`./scripts/.cache/sec_${currentSectionNumber}.txt`, currentSection.trim());
  sectionCount++;
}

console.log('Finished extracting', sectionCount, 'sections');