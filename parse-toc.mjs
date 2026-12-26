import { readFileSync } from "node:fs";

// Extract and organize the Criminal Code table of contents
const txt = readFileSync('code.txt', 'utf8');
const start = txt.indexOf('Schedule The Criminal Code Contents');
const end = txt.indexOf('Defined terms', start);
const toc = txt.slice(start, end);

// Parse the table of contents into a structured format
const lines = toc.split(/\r?\n/);
const structure = [];
let currentPart = null;
let currentChapter = null;

for (const line of lines) {
  const partMatch = line.match(/Part ([IVX]+) — (.+)/);
  const chapterMatch = line.match(/Chapter ([A-Z]+) — (.+)/);
  const sectionMatch = line.match(/^(\d+[A-Z]?)\.(.*)/);
  
  if (partMatch) {
    currentPart = { name: `Part ${partMatch[1]}`, title: partMatch[2].trim(), chapters: [] };
    structure.push(currentPart);
    currentChapter = null;
  } else if (chapterMatch) {
    if (currentPart) {
      currentChapter = { name: `Chapter ${chapterMatch[1]}`, title: chapterMatch[2].trim(), sections: [] };
      currentPart.chapters.push(currentChapter);
    }
  } else if (sectionMatch) {
    if (currentChapter) {
      currentChapter.sections.push({ number: sectionMatch[1], title: sectionMatch[2].trim() });
    }
  }
}

// Print the structure for analysis
console.log("Criminal Code Structure:");
structure.forEach(part => {
  console.log(`\n${part.name} - ${part.title}`);
  part.chapters.forEach(chapter => {
    console.log(`  ${chapter.name} - ${chapter.title}`);
    chapter.sections.forEach(section => {
      console.log(`    ${section.number}. ${section.title}`);
    });
  });
});