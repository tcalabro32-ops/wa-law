import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "url";

// Get the directory of the current script
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Function to extract party names from citation
function extractPartyNames(citation) {
  // Extract names from citation like "Smith v Police [2020] WASC 123"
  const match = citation.match(/^([A-Za-z\s]+)\s[vV]\s([A-Za-z\s]+)/);
  if (match) {
    return [match[1].trim(), match[2].trim()];
  }
  return [];
}

// Function to build AustLII search URL
function buildAustLIISearchURL(citation) {
  // Extract court and year from citation
  const courtMatch = citation.match(/\[(\d{4})\]\s(WASC|WASCA|WADC|WAPC|HCA)\s(\d+)/);
  if (!courtMatch) return null;
  
  const year = courtMatch[1];
  const court = courtMatch[2];
  const number = courtMatch[3];
  
  // Build URL based on court type
  let baseURL;
  switch (court) {
    case 'WASC':
      baseURL = `https://www.austlii.edu.au/cgi-bin/viewdb/au/cases/wa/WASC/${year}/${court}${number}.html`;
      break;
    case 'WASCA':
      baseURL = `https://www.austlii.edu.au/cgi-bin/viewdb/au/cases/wa/WASCA/${year}/${court}${number}.html`;
      break;
    default:
      return null;
  }
  
  return baseURL;
}

// Function to verify citation on AustLII
async function verifyCitationOnAustLIIFetch(citation) {
  console.log(`Verifying ${citation} on AustLII...`);
  
  const url = buildAustLIISearchURL(citation);
  if (!url) {
    console.log(`Could not build URL for ${citation}`);
    return { verified: false, url: null };
  }
  
  try {
    // Add delay between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Fetch with browser-like user agent
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    if (!response.ok) {
      console.log(`Failed to fetch ${url}: ${response.status}`);
      return { verified: false, url };
    }
    
    const text = await response.text();
    
    // Check if citation string appears in the page text
    if (text.includes(citation)) {
      console.log(`Verified: ${citation}`);
      return { verified: true, url };
    } else {
      console.log(`Not found in page: ${citation}`);
      return { verified: false, url };
    }
  } catch (error) {
    console.log(`Error fetching ${url}: ${error.message}`);
    return { verified: false, url };
  }
}

// Main verification function
async function verifyCitations() {
  const citationsReport = [];
  let verifiedCount = 0;
  let unverifiedCount = 0;
  
  // Test the two disputed citations from the original script
  const testCitations = [
    "R v Pender [2024] WASC 12",
    "Pitt v Curchin [2004] WASCA 17"
  ];
  
  console.log(`Testing ${testCitations.length} disputed citations`);
  
  // Verify each citation
  for (const citation of testCitations) {
    const result = await verifyCitationOnAustLIIFetch(citation);
    citationsReport.push(`unknown | ${citation} | ${result.url || 'N/A'} | ${result.verified ? 'yes' : 'no'}`);
    
    if (result.verified) {
      verifiedCount++;
    } else {
      unverifiedCount++;
    }
  }
  
  // Write report to CITES.md
  const reportContent = `# Citation Verification Report

Section | Citation | URL | Verified
---|---|---|---
${citationsReport.join("\n")}

## Summary
- Verified: ${verifiedCount}
- Unverified: ${unverifiedCount}
- Total: ${verifiedCount + unverifiedCount}`;

  await writeFile(join(__dirname, "..", "CITES.md"), reportContent);
  console.log("Citation verification complete. Report written to CITES.md");
  
  console.log(`Summary: ${verifiedCount} verified, ${unverifiedCount} unverified`);
  
  // Return unverified citations for potential removal
  return { 
    verifiedCount, 
    unverifiedCount, 
    citationsReport 
  };
}

// Run verification
verifyCitations().then(result => {
  console.log(`Final result: ${result.verifiedCount} verified, ${result.unverifiedCount} unverified`);
}).catch(console.error);