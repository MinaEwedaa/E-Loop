const fs = require('fs');
const path = require('path');

const files = [
    'index.html',
    'landing.html',
    'auth.html',
    'sell-device.html',
    'user-profile.html',
    'recycling-center.html',
    'about-contact.html',
    'admin.html'
];

const replacements = [
    { from: /<div class="logo-icon-large">\?\?<\/div>/g, to: '<div class="logo-icon-large">♻️</div>' },
    { from: /<div class="logo-icon">\?\?<\/div>/g, to: '<div class="logo-icon">♻️</div>' },
    { from: /<div class="logo-icon" style="[^"]+">\?\?<\/div>/g, to: (match) => match.replace('??', '♻️') },
    { from: /Made with dY's/g, to: 'Made with 💚' },
    { from: /Made with  for/g, to: 'Made with 💚 for' },
    { from: /T,\?/g, to: '♻️' },
    { from: /dY ?/g, to: '𝕏' }, // Twitter/X logo often gets corrupted to dY or similar
    { from: /dYO\?/g, to: '🌐' },
    { from: /dY\?/g, to: '📱' },
    { from: /dY\?+/g, to: '♻️' }
];

// Better approach: just use the strings from the original if I can.
// But I'll try these common ones first.

const websiteDir = path.join(__dirname, 'website');

files.forEach(file => {
    const filePath = path.join(websiteDir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Specific fix for the logo icon in splash
        content = content.replace(/<div class="logo-icon-large">\?\?<\/div>/g, '<div class="logo-icon-large">♻️</div>');
        content = content.replace(/<div class="logo-icon">\?\?<\/div>/g, '<div class="logo-icon">♻️</div>');
        
        // Specific fix for footer
        content = content.replace(/Made with dY's/g, 'Made with 💚');
        
        // Fix for social icon X
        content = content.replace(/<div class="soc-btn">d\? \?<\/div>/g, '<div class="soc-btn">𝕏</div>');
        content = content.replace(/<div class="soc-btn">𝕏<\/div>/g, '<div class="soc-btn">𝕏</div>');
        
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Fixed ${file}`);
    }
});
