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
  if (lines[i].trim().startsWith('Chapter I') && lines[i].includes('Interpretation')) {
    startIndex = i;
    break;
  }
}

if (startIndex === -1) {
  console.error('Could not find start of Criminal Code sections');
  process.exit(1);
}

console.log('Found start of Criminal Code at line:', startIndex);

// Extract the main content (from Chapter I onwards)
const mainContent = lines.slice(startIndex);

// Join back to text for easier processing
const mainText = mainContent.join('\n');

// Split by Chapter headings to organize sections
const chapterRegex = /(Chapter\s+[IVX]+\w*\s*[���-]*\s*[A-Za-z :()]+)/g;
const chapters = mainText.split(chapterRegex);

console.log('Found', (chapters.length - 1) / 2, 'chapters');

// Process each chapter
for (let i = 1; i < chapters.length; i += 2) {
  const chapterTitle = chapters[i].trim();
  const chapterContent = chapters[i + 1];
  
  console.log('Processing:', chapterTitle);
  
  // Extract sections from this chapter
  const sectionLines = chapterContent.split('\n');
  let currentSection = '';
  let currentSectionNumber = '';
  
  for (const line of sectionLines) {
    // Check if this line starts a new section (e.g., "1.", "2.", "10A.", etc.)
    const sectionMatch = line.match(/^(\d+[A-Z]*)\s*\.(.*)/);
    if (sectionMatch) {
      // Save previous section if we have one
      if (currentSectionNumber && currentSection) {
        // Save the section
        fs.writeFileSync(`./scripts/.cache/section_${currentSectionNumber}.txt`, currentSection.trim());
        console.log('Saved section:', currentSectionNumber);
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
    fs.writeFileSync(`./scripts/.cache/section_${currentSectionNumber}.txt`, currentSection.trim());
    console.log('Saved section:', currentSectionNumber);
  }
}

console.log('Finished splitting act into sections');