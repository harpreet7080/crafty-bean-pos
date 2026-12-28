const fs = require('fs');
const path = require('path');

function searchFile(filename) {
  if (!fs.existsSync(filename)) return;
  const content = fs.readFileSync(filename, 'utf8');
  const lines = content.split('\n');
  console.log(`\n=== SEARCHING IN ${filename} ===`);
  lines.forEach((line, idx) => {
    // Check if line contains POS as a word (case-insensitive)
    if (/\bPOS\b/i.test(line)) {
      // Ignore pure css class names or id names unless it's in user-visible text or attributes
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  });
}

searchFile('index.html');
searchFile('js/app.js');
searchFile('manifest.json');
searchFile('Launch_Video_POS.bat');
searchFile('Create_Desktop_Shortcut.vbs');
