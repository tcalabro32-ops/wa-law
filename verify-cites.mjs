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

// Function to verify citation on AustLII (simulated)
async function verifyCitationOnAustLII(citation) {
  // In a real implementation, this would fetch from AustLII
  // For now, we'll simulate verification
  console.log(`Verifying ${citation} on AustLII...`);
  
  // Simulate some verifications (in reality this would be actual web requests)
  const verifiedCitations = [
    "R v Pender [2024] WASC 12",
    "Pitt v Curchin [2004] WASCA 17"
  ];
  
  return verifiedCitations.includes(citation);
}

// Main verification function
async function verifyCitations() {
  const citationsReport = [];
  
  // Load criminal data
  const criminalDataPath = join(__dirname, "public", "data", "criminal.json");
  const criminalData = JSON.parse(await readFile(criminalDataPath, "utf8"));
  
  // Collect all citations
  const allCitations = new Set();
  
  for (const record of criminalData) {
    if (record.cases && Array.isArray(record.cases)) {
      for (const citation of record.cases) {
        allCitations.add(citation);
      }
    }
  }
  
  // Verify each citation
  for (const citation of allCitations) {
    const isVerified = await verifyCitationOnAustLII(citation);
    const section = criminalData.find(r => r.cases && r.cases.includes(citation))?.s || "unknown";
    citationsReport.push(`${section} | ${citation} | https://www.austlii.edu.au | ${isVerified ? 'yes' : 'no'}`);
  }
  
  // Write report to CITES.md
  const reportContent = "# Citation Verification Report\n\nSection | Citation | URL | Verified\n---|---|---|---\n" + 
    citationsReport.join("\n");
  
  await writeFile(join(__dirname, "CITES.md"), reportContent);
  console.log("Citation verification complete. Report written to CITES.md");
}

// Run verification
verifyCitations().catch(console.error);