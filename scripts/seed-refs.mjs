import fs from 'fs';

// Load the data files
const criminalData = JSON.parse(fs.readFileSync('./public/data/criminal.json', 'utf8'));
const families = JSON.parse(fs.readFileSync('./public/data/families.json', 'utf8'));

// Function to determine family based on heading
function determineFamily(heading) {
  const h = heading.toLowerCase();
  
  // Homicide family
  if (h.includes('kill') || h.includes('murder') || h.includes('manslaughter') || 
      h.includes('death') || h.includes('homicide')) {
    return 'homicide';
  }
  
  // Assault family
  if (h.includes('assault') || h.includes('beat') || h.includes('strike') || 
      h.includes('attack') || h.includes('violence') || h.includes('wound') ||
      h.includes('injur') || h.includes('battery')) {
    return 'assault';
  }
  
  // Sexual family
  if (h.includes('rape') || h.includes('sexual') || h.includes('indecent') || 
      h.includes('sex') || h.includes('prostitut') || h.includes('pornograph') ||
      h.includes('seduct') || h.includes('intercourse')) {
    return 'sexual';
  }
  
  // Robbery-stealing family
  if (h.includes('steal') || h.includes('rob') || h.includes('theft') || 
      h.includes('larcen') || h.includes('burglar') || h.includes('embezzle') ||
      h.includes('defraud') || h.includes('fraud') || h.includes('dishonest') ||
      h.includes('convert') || h.includes('appropriat') || h.includes('obtain') ||
      h.includes('extort')) {
    return 'robbery-stealing';
  }
  
  // Property damage family
  if (h.includes('damage') || h.includes('destroy') || h.includes('property') || 
      h.includes('trespass') || h.includes('vandal') || h.includes('arson')) {
    return 'property-damage';
  }
  
  // Public order family
  if (h.includes('riot') || h.includes('disturb') || h.includes('fight') || 
      h.includes('public') || h.includes('breach') || h.includes('peace') ||
      h.includes('offensive') || h.includes('harass') || h.includes('threaten') ||
      h.includes('intimidat') || h.includes('stalker') || h.includes('loiter')) {
    return 'public-order';
  }
  
  // Justice administration family
  if (h.includes('parliament') || h.includes('court') || h.includes('justice') || 
      h.includes('witness') || h.includes('perjur') || h.includes('obstruct') ||
      h.includes('bribe') || h.includes('corrupt') || h.includes('escape') ||
      h.includes('prison') || h.includes('bail') || h.includes('summon') ||
      h.includes('warrant') || h.includes('investigat')) {
    return 'justice-admin';
  }
  
  // Drug family
  if (h.includes('drug') || h.includes('narcotic') || h.includes('cannabis') || 
      h.includes('amphetamine') || h.includes('heroin') || h.includes('cocaine') ||
      h.includes('supply') || h.includes('possession') || h.includes('traffick')) {
    return 'drug';
  }
  
  // Traffic criminal family
  if (h.includes('drive') || h.includes('vehicle') || h.includes('traffic') || 
      h.includes('speed') || h.includes('licence') || h.includes('road') ||
      h.includes('driving')) {
    return 'traffic-criminal';
  }
  
  // Corporate regulatory family
  if (h.includes('corporat') || h.includes('compan') || h.includes('director') || 
      h.includes('officer') || h.includes('regulat') || h.includes('compliance') ||
      h.includes('licenc') || h.includes('permit') || h.includes('inspect')) {
    return 'corporate-regulatory';
  }
  
  // Miscellaneous (default)
  return 'miscellaneous';
}

// Process each record
const updatedData = criminalData.map(record => {
  // Determine family based on heading
  const family = determineFamily(record.h);
  
  // Get defRefs from families.json
  const defRefs = families[family] || [];
  
  // Create new record without the old def array
  const { def, ...recordWithoutDef } = record;
  
  // Add the new fields
  return {
    ...recordWithoutDef,
    fam: family,
    defRefs: defRefs
  };
});

// Write the updated data back to file
fs.writeFileSync('./public/data/criminal.json', JSON.stringify(updatedData, null, 2));

console.log('Successfully updated criminal.json with fam and defRefs fields and removed old def arrays');