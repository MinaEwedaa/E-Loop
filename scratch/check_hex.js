const fs = require('fs');
const path = require('path');
// Path to index.html in the root/website dir
const content = fs.readFileSync(path.join(__dirname, '..', 'website', 'index.html'));
const splashLine = content.toString().split('\n').find(l => l.includes('logo-icon-large'));
console.log(splashLine);
console.log(Buffer.from(splashLine).toString('hex'));
