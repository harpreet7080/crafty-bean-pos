const fs = require('fs');

function checkAllStrings(filename) {
  console.log(`Checking strings in ${filename}...`);
  const content = fs.readFileSync(filename, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // Look for 'POS' uppercase specifically in text or strings
    if (/['"`>][^'"`<]*POS[^'"`<]*['"`<]/.test(line)) {
      console.log(`  Line ${idx + 1}: ${line.trim()}`);
    }
  });
  const attrs = content.match(/(placeholder|title|aria-label|alt)=["'][^"']*pos[^"']*["']/gi);
  if (attrs) {
    console.log(`  Attributes with pos in ${filename}:`, attrs);
  } else {
    console.log(`  Zero attributes with 'pos' in ${filename}!`);
  }
}

checkAllStrings('index.html');
checkAllStrings('js/app.js');
