const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

const fixedPlatform = `        <div class="footer-col">
          <h4 data-t="platform">Platform</h4>
          <ul>
            <li><a href="index.html#landing" data-t="howLabel">How It Works</a></li>
            <li><a href="index.html#sell-device" data-t="smartPricing">AI Pricing</a></li>
            <li><a href="index.html#recycling-center" data-t="recycling">Drop-off Map</a></li>
            <li><a href="index.html#landing" data-t="earnRewards">Rewards</a></li>
            <li><a href="device-tracking.html">Order Tracking</a></li>
          </ul>
        </div>`;

const fixedCompany = `        <div class="footer-col">
          <h4 data-t="company">Company</h4>
          <ul>
            <li><a href="index.html#about-contact">About E-Loop</a></li>
            <li><a href="index.html#landing">Our Partners</a></li>
            <li><a href="index.html#landing">Careers</a></li>
            <li><a href="index.html#landing">Press & Media</a></li>
          </ul>
        </div>`;

const fixedSupport = `        <div class="footer-col">
          <h4 data-t="support">Support</h4>
          <ul>
            <li><a href="index.html#about-contact">Help Center</a></li>
            <li><a href="index.html#about-contact" data-t="about">Contact Us</a></li>
            <li><a href="index.html#landing">Privacy Policy</a></li>
            <li><a href="index.html#landing">Terms of Use</a></li>
          </ul>
        </div>`;

// Regex to match any footer column, whether it has data-t or not
content = content.replace(/<div class="footer-col">\s*<h4(?: data-t="platform")?>Platform<\/h4>[\s\S]*?<\/ul>\s*<\/div>/g, fixedPlatform);
content = content.replace(/<div class="footer-col">\s*<h4(?: data-t="company")?>Company<\/h4>[\s\S]*?<\/ul>\s*<\/div>/g, fixedCompany);
content = content.replace(/<div class="footer-col">\s*<h4(?: data-t="support")?>Support<\/h4>[\s\S]*?<\/ul>\s*<\/div>/g, fixedSupport);

fs.writeFileSync('index.html', content);
console.log('All footers fixed!');
