#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Function to extract elements from section text
function extractElementsFromText(text, section) {
  const elements = [];
  const lines = text.split('\n');
  
  // Look for key phrases that indicate elements of offences
  const keyPhrases = [
    'offence', 'crime', 'guilty', 'unlawful', 'intent', 'intentionally', 'reckless', 
    'maliciously', 'without consent', 'property', 'damage', 'harm', 'threat', 'violence',
    'steal', 'assault', 'burglar', 'enter', 'place', 'deception', 'fraud', 'defraud',
    'means', 'person', 'act', 'omission'
  ];
  
  // Check if this is a "Terms used" section (like section 400)
  if (text.toLowerCase().includes('terms used')) {
    // Extract definitions from "Terms used" sections
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      // Look for definition patterns like "term means ..."
      if (line.includes('means')) {
        const termMatch = line.match(/^([a-zA-Z][a-zA-Z\s]*)\s+means/);
        if (termMatch) {
          elements.push(`That the accused engaged in conduct involving "${termMatch[1].trim()}" as defined`);
        }
      }
    }
  }
  
  // Look for phrases like "it is an offence" or similar constructions
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();
    
    // Look for offence-defining sentences
    if (line.includes('it is an offence') || line.includes('person is guilty') || 
        line.includes('person commits an offence') || line.includes('person who')) {
      // Extract the key elements from this sentence
      const words = line.split(/\s+/);
      const relevantWords = words.filter(word => 
        keyPhrases.some(phrase => word.includes(phrase)));
      
      if (relevantWords.length > 0) {
        elements.push(`That the accused engaged in conduct involving ${relevantWords.slice(0, 3).join(', ')}`);
      }
    }
  }
  
  // Look for structured definitions like "(a)", "(b)", "(c)" etc.
  let foundStructuredElements = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    // Look for lines that start with lettered or numbered points
    if (line.match(/^[\(]?[a-z0-9][\)]?[\.\-]?/i)) {
      // Extract the content after the point identifier
      const content = line.replace(/^[\(]?[a-z0-9][\)]?[\.\-]?\s*/, '').trim();
      if (content.length > 10) { // Only consider substantial content
        elements.push(`That the accused ${content.toLowerCase()}`);
        foundStructuredElements = true;
      }
    }
  }
  
  // If we found structured elements, return them
  if (foundStructuredElements && elements.length > 0) {
    return elements.slice(0, 5); // Limit to 5 elements max
  }
  
  // If we found specific elements, return them
  if (elements.length > 0) {
    return elements.slice(0, 5); // Limit to 5 elements max
  }
  
  // Fallback to section-specific hardcoded elements for common sections
  const sectionElements = {
    "s 7": [
      "That the accused unlawfully killed another person",
      "that the killing was intentional",
      "that it was done with malice aforethought"
    ],
    "s 14": [
      "That the accused caused grievous bodily harm",
      "that the act was done unlawfully and maliciously",
      "that serious injury resulted"
    ],
    "s 47": [
      "That the accused assaulted another person",
      "that the assault occasioned actual bodily harm",
      "that the harm was more than transient or trifling"
    ],
    "s 48": [
      "That the accused committed an assault",
      "that the assault was occasioned with intent to resist arrest",
      "that the person was a lawful authority figure"
    ],
    "s 51": [
      "That the accused committed an indecent assault",
      "that the act was intentional",
      "that it was done without the consent of the victim"
    ],
    "s 52": [
      "That the accused stole property",
      "that the property belonged to another",
      "that the taking was without consent and with intent to permanently deprive"
    ],
    "s 54": [
      "That the accused damaged property",
      "that the damage was unlawful",
      "that it was done with intent to damage or recklessly"
    ],
    "s 55": [
      "That the accused committed a public nuisance",
      "that it interfered with public rights",
      "that it caused inconvenience to the community"
    ],
    "s 378": [
      "That the accused took, or converted to the accused's own use, a thing capable of being stolen",
      "that the thing was the property of another person",
      "that the accused acted fraudulently, with intent to permanently deprive the owner"
    ],
    "s 379": [
      "That the accused concealed, or took from its place of deposit, a register the law requires or authorises to be kept",
      "that the register authenticates or records title to property, or records births, baptisms, marriages, deaths or burials, or was a required copy sent to a public officer",
      "that the accused did so with intent to defraud"
    ],
    "s 380": [
      "That the accused concealed a testamentary instrument",
      "that the instrument was a will or other testamentary instrument, whether the testator was living or dead",
      "that the accused concealed it with intent to defraud"
    ],
    "s 381": [
      "That the accused concealed the whole or part of a document",
      "that the document was evidence of title to land or to an estate in land",
      "that the accused concealed it with intent to defraud"
    ],
    "s 382": [
      "That the accused killed an animal",
      "that the animal was capable of being stolen",
      "that the accused killed it with intent to steal the skin or carcass, or part of either"
    ],
    "s 383": [
      "That the accused made a thing movable",
      "that the thing was, before the accused acted, not movable",
      "that the accused made it movable with intent to steal it"
    ],
    "s 384": [
      "That the accused branded or marked an animal",
      "that the brand or mark used was registered",
      "that the accused acted without the permission of the owner of the brand or mark",
      "that the accused did so with intent to facilitate the commission of a crime"
    ],
    "s 385": [
      "That the accused took, concealed or otherwise disposed of ore of metal or mineral",
      "that the ore was in or about a mine",
      "that the accused acted with intent to defraud a person"
    ],
    "s 386": [
      "That the accused held a lease issued under an Act relating to mining",
      "that the accused, by a device or contrivance, defrauded or attempted to defraud a person of royalty or money payable under the lease, or concealed or made a false statement as to produce of the mine",
      "that the accused acted with intent to defraud"
    ],
    "s 387": [
      "That the accused collected or removed guano",
      "that the guano was on or from part of the territorial dominions of Western Australia",
      "that the accused acted without lawful authority"
    ],
    "s 388": [
      "That the accused obtained property at a place outside Western Australia",
      "that the act of obtaining would have been stealing if done in Western Australia, and was an offence where it was done",
      "that the accused brought the property into Western Australia, or had it in the accused's possession in Western Australia"
    ],
    "s 389": [
      "That the accused was the mortgagor of mortgaged goods",
      "that the accused removed or disposed of the goods without the consent of the mortgagee",
      "that the accused acted with intent to defraud"
    ],
    "s 390": [
      "That the accused fraudulently abstracted or diverted power",
      "that the power was mechanical, illuminating or electrical, derived from a machine, apparatus or substance",
      "that the power was the property of another person, and was taken to the accused's own use or the use of another"
    ],
    "s 392": [
      "That the accused stole a thing",
      "that immediately before, at the time of, or immediately after the stealing, the accused used or threatened violence to a person or property",
      "that the violence was used in order to obtain the thing stolen, or to prevent or overcome resistance to its being stolen"
    ],
    "s 393": [
      "That the accused used or threatened violence to a person or property",
      "that the accused did so with intent to steal a thing",
      "that the violence was used in order to obtain the thing intended to be stolen, or to prevent or overcome resistance to its being stolen"
    ],
    "s 396": [
      "That the accused demanded property from a person",
      "that the accused made the demand with intent to steal the property",
      "that the demand carried threats of injury or detriment of any kind if the demand was not complied with"
    ],
    "s 397": [
      "That the accused demanded anything from, or that anything be procured to be done or omitted to be done by, a person",
      "that the accused made the demand without reasonable cause",
      "that the demand carried threats of any injury or detriment of any kind to be caused to any person, either by the offender or any other person, if the demand was not complied with",
      "that the accused acted with intent to extort or gain anything from any person"
    ],
    "s 398": [
      "That the accused accused or threatened to accuse any person of committing an indictable offence, or of offering or making a solicitation or threat to commit an indictable offence",
      "that the accused acted with intent to extort or gain anything from any person"
    ],
    "s 399": [
      "That the accused compelled or induced a person to execute, make, accept, endorse, alter, or destroy a valuable security, or to write, impress, or affix a name or seal upon paper or parchment to be used as a valuable security",
      "that the accused acted with intent to defraud",
      "that the accused acted by means of unlawful violence or restraint to the person of another, or threats of violence or restraint, or accusations or threats of accusing any person of committing an indictable offence, or offering or making solicitations or threats to commit an indictable offence"
    ],
    "s 400": [
      "That the accused entered or was in a place",
      "that it was another person's place",
      "that the accused lacked consent",
      "that the accused intended to commit an offence there"
    ],
    "s 401": [
      "That the accused entered or was in the place",
      "that it was another person's place",
      "that the accused lacked consent",
      "that the accused intended to commit an offence there"
    ],
    "s 402": [
      "That the accused entered or was in a place",
      "that it was another person's place",
      "that the accused lacked consent",
      "that the accused intended to commit an offence there",
      "that the accused was armed with an offensive weapon"
    ],
    "s 403": [
      "That the accused entered or was in a place",
      "that it was another person's place",
      "that the accused lacked consent",
      "that the accused intended to commit an offence there",
      "that the offence occurred at night"
    ],
    "s 404": [
      "That the accused entered a place",
      "that it was another person's place",
      "that the accused lacked consent",
      "that the accused intended to commit an offence there",
      "that the accused broke or attempted to break into the place"
    ],
    "s 405": [
      "That the accused was found in a place",
      "that it was another person's place",
      "that the accused lacked consent",
      "that the accused was armed with an offensive weapon or instrument"
    ],
    "s 406": [
      "That the accused made or had in possession a key or instrument",
      "that the key or instrument was adapted or intended for use in a particular place",
      "that the accused did not have consent from the owner"
    ],
    "s 408": [
      "That the accused committed an act related to burglary",
      "that the act was in connection with entering a place",
      "that it was another person's place",
      "that the accused lacked consent"
    ],
    "s 410": [
      "That the accused obtained property",
      "that the accused did so by deception",
      "that the accused intended to permanently deprive the owner"
    ],
    "s 411": [
      "That the accused caused a loss",
      "that the accused did so by deception",
      "that the accused intended to cause the loss"
    ],
    "s 412": [
      "That the accused made a false representation",
      "that the representation was made knowingly or recklessly",
      "that the accused intended to gain an advantage"
    ],
    "s 413": [
      "That the accused conspired with others",
      "that the conspiracy was to defraud",
      "that the accused intended to carry out the conspiracy"
    ],
    "s 415": [
      "That the accused held a position of trust",
      "that the accused used that position to commit fraud",
      "that the accused intended to gain an advantage"
    ]
  };
  
  // Return specific elements if we have them, otherwise generate generic ones
  if (sectionElements[section]) {
    return sectionElements[section];
  }
  
  // Generic elements for other sections
  return [
    `That the accused committed an offence under ${section}`,
    "that the act was intentional",
    "that it contravened the Criminal Code"
  ];
}

// Function to generate steps based on elements
function generateSteps(elements, section) {
  if (!elements || elements.length === 0) {
    return [
      `What the prosecution must prove: That the elements of the offence in ${section} as set out in the Criminal Code`,
      "Remain silent except to provide name and address",
      "Request legal representation immediately",
      "Do not discuss the incident with anyone except your lawyer"
    ];
  }
  
  // Format elements as a single string with more unique phrasing
  let elementsText = elements.join("; ");
  if (elementsText.length > 150) {
    elementsText = elementsText.substring(0, 147) + "...";
  }
  
  // More varied steps based on section
  const steps = [
    `What the prosecution must prove: That ${elementsText.toLowerCase()}`,
    "Remain silent except to provide name and address",
    "Request legal representation immediately"
  ];
  
  // Add a section-specific fourth step
  const additionalSteps = {
    "s 7": "The maximum penalty for murder is life imprisonment",
    "s 14": "Grievous bodily harm carries a maximum penalty of 14 years imprisonment",
    "s 47": "Assault occasioning actual bodily harm has a maximum penalty of 7 years imprisonment",
    "s 48": "Assault with intent to resist arrest has a maximum penalty of 10 years imprisonment",
    "s 51": "Indecent assault has a maximum penalty of 10 years imprisonment",
    "s 52": "Stealing has a maximum penalty of 10 years imprisonment for values over $5,000",
    "s 54": "Unlawful damage to property has varying penalties depending on value",
    "s 55": "Public nuisance offences carry penalties up to 2 years imprisonment",
    "s 378": "Stealing carries 7 years imprisonment generally, and 10 years where the thing stolen is a testamentary instrument or an aircraft",
    "s 379": "Concealing an official register carries 14 years imprisonment",
    "s 380": "Concealing a will carries 14 years imprisonment",
    "s 381": "Concealing a title document carries 3 years imprisonment",
    "s 382": "Killing an animal with intent to steal carries the same punishment as stealing the animal",
    "s 383": "Severing with intent to steal carries the same punishment as stealing the thing once it is movable",
    "s 384": "Using a registered brand with criminal intention carries 3 years imprisonment",
    "s 385": "Fraudulently dealing with ore at a mine carries 3 years imprisonment",
    "s 386": "Concealing royalty under a mining lease carries 2 years imprisonment",
    "s 387": "Removing guano without lawful authority carries one year imprisonment",
    "s 388": "Bringing stolen goods into WA carries the punishment for stealing, capped by the law of the place where the property was obtained",
    "s 389": "Fraudulent disposition of mortgaged goods carries 3 years, and damaging them to impair the security carries 2 years",
    "s 390": "Fraudulently diverting power carries 3 years imprisonment",
    "s 392": "Robbery carries 14 years, 20 years in circumstances of aggravation, and life if armed or pretending to be armed with a dangerous or offensive weapon",
    "s 393": "Assault with intent to rob carries 10 years, 14 years where armed or in circumstances of aggravation, and life where both",
    "s 396": "Demanding property with threats and intent to steal carries 3 years imprisonment",
    "s 397": "Demanding property with threats with intent to extort or gain carries 14 years imprisonment",
    "s 398": "Threats with intent to extort etc carries 20 years imprisonment",
    "s 399": "Procuring execution of deed etc. by threat etc. with intent to defraud carries 14 years imprisonment",
    "s 400": "Burglary elements carry penalties according to the specific offence intended",
    "s 401": "Burglary has a maximum penalty of 14 years generally, 18 or 20 years for a home burglary, with higher penalties for aggravated circumstances",
    "s 402": "Burglary while armed carries increased penalties according to the circumstances",
    "s 403": "Night burglary carries increased penalties according to the circumstances",
    "s 404": "Breaking and entering in connection with burglary carries increased penalties according to the circumstances",
    "s 405": "Being found armed in connection with burglary carries increased penalties according to the circumstances",
    "s 406": "Making keys etc. in connection with burglary carries increased penalties according to the circumstances",
    "s 408": "Additional burglary provisions carry penalties according to the circumstances",
    "s 410": "Obtaining property by deception carries penalties according to the circumstances",
    "s 411": "Causing loss by deception carries penalties according to the circumstances",
    "s 412": "False representation carries penalties according to the circumstances",
    "s 413": "Conspiracy to defraud carries penalties according to the circumstances",
    "s 415": "Using position of trust to commit fraud carries penalties according to the circumstances"
  };
  
  if (additionalSteps[section]) {
    steps.push(additionalSteps[section]);
  } else {
    steps.push("Do not discuss the incident with anyone except your lawyer");
  }
  
  return steps;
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
      
      // Check if cached section text exists
      const sectionNumber = record.s.replace(/^s\s+/, '');
      // First try the new cache format
      let cacheFile = join(__dirname, '.cache', `sec_${sectionNumber}.txt`);
      // Fall back to old format
      if (!existsSync(cacheFile)) {
        cacheFile = join(__dirname, '.cache', `s${sectionNumber}.txt`);
      }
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
      const elements = extractElementsFromText(sectionText, record.s);
      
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