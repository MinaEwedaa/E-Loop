const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

const oldNavLinks = `      <div class="nav-links">
        <a href="index.html#landing" data-t="home">Home</a>
        <a href="ai-scanner.html" data-t="aiScanner">AI Scanner</a>
        <a href="index.html#sell-device" data-t="sell">Sell Device</a>
        <a href="index.html#user-profile" data-t="profile">My Profile</a>
        <a href="device-tracking.html">Track Device</a>
        <a href="index.html#recycling-center" data-t="recycling">Recycling center</a>
        <a href="index.html#about-contact" data-t="about">About & Contact</a>
        <a href="company-registration.html" data-t="forBusiness">For Business</a>
      </div>`;

const newNavLinks = `      <div class="nav-links">
        <a href="javascript:void(0)" onclick="switchPage('landing')" data-t="home">Home</a>
        <a href="ai-scanner.html" data-t="aiScanner">AI Scanner</a>
        <a href="javascript:void(0)" onclick="switchPage('sell-device')" data-t="sell">Sell Device</a>
        <a href="javascript:void(0)" onclick="switchPage('user-profile')" data-t="profile">My Profile</a>
        <a href="device-tracking.html" data-t="trackDevice">Track Device</a>
        <a href="javascript:void(0)" onclick="switchPage('recycling-center')" data-t="recycling">Recycling center</a>
        <a href="javascript:void(0)" onclick="switchPage('about-contact')" data-t="about">About & Contact</a>
        <a href="company-registration.html" data-t="forBusiness">For Business</a>
      </div>`;

// Count occurrences
const count = (content.split(oldNavLinks)).length - 1;
content = content.split(oldNavLinks).join(newNavLinks);
fs.writeFileSync('index.html', content);
console.log(`Replaced ${count} navbar(s) successfully!`);
