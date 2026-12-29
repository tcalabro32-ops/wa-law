import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const criminalData = JSON.parse(fs.readFileSync(join(__dirname, "public", "data", "criminal.json"), "utf8"));

// Load families data
const familiesData = JSON.parse(fs.readFileSync(join(__dirname, "public", "data", "families.json"), "utf8"));

// Get the list of failing sections from the check output
const failingSections = [
  's 68', 's 71', 's 72', 's 73', 's 74', 's 78', 's 79', 's 80', 's 80A', 's 80B', 's 80C', 's 80D', 
  's 81', 's 82', 's 83', 's 85', 's 86', 's 87', 's 88', 's 96', 's 97', 's 98', 's 99', 's 100', 
  's 101', 's 102', 's 103', 's 104', 's 105', 's 106', 's 121', 's 122', 's 123', 's 127', 's 128', 
  's 129', 's 130', 's 131', 's 133', 's 133A', 's 134', 's 135', 's 136', 's 139', 's 141', 's 142', 
  's 143', 's 144', 's 145', 's 146', 's 147', 's 148', 's 149', 's 151', 's 169', 's 170', 's 171', 
  's 172', 's 173', 's 176', 's 177', 's 178', 's 181', 's 186', 's 202', 's 204A', 's 206', 's 214', 
  's 215', 's 217', 's 218', 's 219', 's 220', 's 221E', 's 221F', 's 288', 's 290', 's 291', 's 292', 
  's 293', 's 294', 's 294A', 's 295', 's 297', 's 304', 's 305', 's 305A', 's 306', 's 313', 's 317', 
  's 317A', 's 318', 's 318A', 's 320', 's 321', 's 321A', 's 322', 's 323', 's 324', 's 325', 's 326', 
  's 327', 's 328', 's 329', 's 330', 's 331B', 's 331C', 's 331D', 's 332', 's 333', 's 336', 's 337', 
  's 338A', 's 338B', 's 338C', 's 338E', 's 344', 's 345', 's 379', 's 380', 's 381', 's 384', 's 385', 
  's 386', 's 387', 's 388', 's 389', 's 390', 's 390A', 's 392', 's 393', 's 396', 's 397', 's 398', 
  's 399', 's 401', 's 407', 's 409', 's 414', 's 416', 's 417', 's 418', 's 419', 's 420', 's 421', 
  's 424', 's 429', 's 436', 's 437', 's 440A', 's 444', 's 445', 's 445A', 's 449', 's 451', 's 451A', 
  's 451B', 's 454', 's 455', 's 456', 's 457', 's 458', 's 459', 's 460', 's 461', 's 462', 's 473', 
  's 474', 's 488', 's 490', 's 491', 's 492', 's 510', 's 511', 's 512', 's 513', 's 514', 's 527', 
  's 547', 's 548', 's 549', 's 552', 's 553', 's 555A', 's 556', 's 557', 's 557D', 's 557E', 's 557F', 
  's 557H', 's 557I', 's 557K', 's 558', 's 560', 's 562', 's 563A', 's 563B', 's 529', 's 530', 's 531', 
  's 532', 's 533', 's 534', 's 535', 's 536', 's 537', 's 3', 's 109', 's 111', 'Sch 3 cl 4(8)', 's 21', 's 40'
];

// Check what families these records belong to and their current defRefs
console.log('Analyzing failing records:');
failingSections.forEach(section => {
  const record = criminalData.find(r => r.s === section);
  if (record) {
    console.log(`${section} (${record.h}): fam=${record.fam}, defRefs=${JSON.stringify(record.defRefs)}`);
  } else {
    console.log(`${section}: NOT FOUND`);
  }
});