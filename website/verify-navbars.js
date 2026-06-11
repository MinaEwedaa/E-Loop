const fs = require('fs');
const c = fs.readFileSync('index.html', 'utf8');
const oldHrefs = (c.match(/href="index\.html#landing" data-t="home"/g) || []).length;
const newOnclicks = (c.match(/onclick="switchPage\('landing'\)"/g) || []).length;
const trackDevice = (c.match(/data-t="trackDevice"/g) || []).length;
const sellDevice = (c.match(/onclick="switchPage\('sell-device'\)"/g) || []).length;
const recycling = (c.match(/onclick="switchPage\('recycling-center'\)"/g) || []).length;
const about = (c.match(/onclick="switchPage\('about-contact'\)"/g) || []).length;
const profile = (c.match(/onclick="switchPage\('user-profile'\)"/g) || []).length;

console.log('Old home hrefs remaining:', oldHrefs);
console.log('New switchPage(landing):', newOnclicks);
console.log('New switchPage(sell-device):', sellDevice);
console.log('New switchPage(recycling-center):', recycling);
console.log('New switchPage(about-contact):', about);
console.log('New switchPage(user-profile):', profile);
console.log('trackDevice data-t:', trackDevice);
