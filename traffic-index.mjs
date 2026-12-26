import { readFile, writeFile } from "node:fs/promises";

// Create index for traffic offences from the Road Traffic Act
async function createTrafficIndex() {
  const data = JSON.parse(await readFile("public/data/traffic.json", "utf8"));
  
  // Create index data with section and heading only
  const indexData = data.map(record => ({
    s: record.s,
    h: record.h
  }));
  
  // Sort by section number
  indexData.sort((a, b) => {
    const numA = parseInt(a.s.replace(/\D/g, '')) || 0;
    const numB = parseInt(b.s.replace(/\D/g, '')) || 0;
    return numA - numB;
  });
  
  const indexPath = `public/data/traffic/_index.json`;
  await writeFile(indexPath, JSON.stringify(indexData, null, 2));
  console.log(`Created traffic index with ${indexData.length} records`);
  
  // Also create a grouped index by category
  const groupedIndex = {};
  
  data.forEach(record => {
    const heading = record.h.toLowerCase();
    
    // Categorize by common themes
    let category = "other";
    
    if (heading.includes("speed") || heading.includes("exceed") || heading.includes("limit")) {
      category = "speeding";
    } else if (heading.includes("drink") || heading.includes("drug") || heading.includes("alcohol") || heading.includes("intoxicat")) {
      category = "drink_driving";
    } else if (heading.includes("licence") || heading.includes("license") || heading.includes("permit")) {
      category = "licensing";
    } else if (heading.includes("vehicle") || heading.includes("car") || heading.includes("motor") || heading.includes("automobile")) {
      category = "vehicle_offences";
    } else if (heading.includes("road") || heading.includes("street") || heading.includes("highway")) {
      category = "road_offences";
    } else if (heading.includes("traffic") || heading.includes("light") || heading.includes("signal") || heading.includes("sign")) {
      category = "traffic_signals";
    } else if (heading.includes("insurance")) {
      category = "insurance";
    } else if (heading.includes("park") || heading.includes("station")) {
      category = "parking";
    } else if (heading.includes("pedestrian") || heading.includes("walk")) {
      category = "pedestrian";
    }
    
    if (!groupedIndex[category]) {
      groupedIndex[category] = [];
    }
    
    groupedIndex[category].push({
      s: record.s,
      h: record.h
    });
  });
  
  // Sort each category by section number
  for (const category in groupedIndex) {
    groupedIndex[category].sort((a, b) => {
      const numA = parseInt(a.s.replace(/\D/g, '')) || 0;
      const numB = parseInt(b.s.replace(/\D/g, '')) || 0;
      return numA - numB;
    });
  }
  
  const groupedIndexPath = `public/data/traffic/_grouped_index.json`;
  await writeFile(groupedIndexPath, JSON.stringify(groupedIndex, null, 2));
  console.log(`Created grouped traffic index with ${Object.keys(groupedIndex).length} categories`);
  
  // Print summary
  console.log("\nTraffic offence categories:");
  for (const category in groupedIndex) {
    console.log(`${category}: ${groupedIndex[category].length} offences`);
  }
}

createTrafficIndex().catch(console.error);