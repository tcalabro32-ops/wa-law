import fs from 'fs';

// URL for the full Act HTML version
const url = 'https://www.legislation.wa.gov.au/legislation/statutes.nsf/RedirectURL?OpenAgent&query=mrdoc_49336.htm';

console.log('Fetching full Act from:', url);

try {
  const res = await fetch(url, { 
    headers: { 
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    } 
  });
  
  console.log('Response status:', res.status);
  
  if (!res.ok) {
    console.error('Failed to fetch full Act:', res.status);
    process.exit(1);
  }
  
  const html = await res.text();
  console.log('Downloaded HTML content length:', html.length);
  
  // Save the full Act
  fs.writeFileSync('./scripts/.cache/full-act.html', html);
  console.log('Full Act saved to ./scripts/.cache/full-act.html');
  
  // Also save a text version for easier processing
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    
  fs.writeFileSync('./scripts/.cache/full-act.txt', text);
  console.log('Text version saved to ./scripts/.cache/full-act.txt');
  console.log('First 500 characters of text version:');
  console.log(text.substring(0, 500));
  
} catch (error) {
  console.error('Error fetching full Act:', error.message);
  process.exit(1);
}