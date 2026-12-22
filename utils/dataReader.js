// utils/dataReader.js
// Reads test data from JSON or CSV files in the test-data folder
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Path is based on THIS file's location, not on where you run the command.
// This file is in <root>/utils, so test-data is one level up.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'test-data');

function readFile(fileName) {
  const filePath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Test data file not found: ${filePath}`);
  }
  return fs.readFileSync(filePath, 'utf-8');
}

/** readJson('loginData.json') -> parsed object/array */
export function readJson(fileName) {
  try {
    return JSON.parse(readFile(fileName));
  } catch (err) {
    throw new Error(`Invalid JSON in ${fileName}: ${err.message}`);
  }
}

// Splits one CSV line into values, respecting "quoted, values"
function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {  // "" inside quotes = one quote
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  values.push(current.trim());
  return values;
}

/** readCsv('customers.csv') -> array of objects, first row = column names */
export function readCsv(fileName) {
  const lines = readFile(fileName)
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '');   // skip blank lines

  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']));
  });
}

/** Checkout data -> array of objects from test-data/checkoutData.csv */
export function readCheckoutData() {
  return readCsv('checkoutData.csv');
}