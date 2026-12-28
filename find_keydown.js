const fs = require('fs');
const lines = fs.readFileSync('app.js', 'utf8').split('\n');
lines.forEach((l, i) => {
    if (l.includes("addEventListener('keydown") || l.includes('addEventListener("keydown')) {
        console.log(`Line ${i + 1}: ${l.trim()}`);
    }
});
