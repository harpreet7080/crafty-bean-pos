const fs = require('fs');
const lines = fs.readFileSync('app.js', 'utf8').split('\n');
lines.forEach((l, i) => {
    if (l.includes("'Enter'") || l.includes('"Enter"') || l.includes('keyCode === 13')) {
        console.log(`Line ${i + 1}: ${l.trim()}`);
    }
});
