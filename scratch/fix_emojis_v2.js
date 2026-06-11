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

const websiteDir = path.join(__dirname, '..', 'website');

files.forEach(file => {
    const filePath = path.join(websiteDir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Fix Splash Logo
        content = content.replace(/<div class="logo-icon-large">\?\?<\/div>/g, '<div class="logo-icon-large">♻️</div>');
        
        // Fix Navbar Logo
        content = content.replace(/<div class="logo-icon">\?\?<\/div>/g, '<div class="logo-icon">♻️</div>');
        
        // Fix Footer Logo
        content = content.replace(/<div class="footer-brand-logo">\s*<div class="logo-icon"[^>]*>\?\?<\/div>/g, (m) => m.replace('??', '♻️'));
        
        // Fix Footer "Made with"
        content = content.replace(/Made with dY's/g, 'Made with 💚');
        content = content.replace(/Made with 💚's/g, 'Made with 💚');
        content = content.replace(/Made with dY's/g, 'Made with 💚');
        content = content.replace(/Made with \?\? for/g, 'Made with 💚 for');
        
        // Fix Social Icons
        content = content.replace(/<div class="soc-btn">d\? \?<\/div>/g, '<div class="soc-btn">𝕏</div>');
        
        // Fix about-contact page emojis (if any)
        content = content.replace(/<div class="cert-icon">dY\?\+<\/div>/g, '<div class="cert-icon">📜</div>');
        content = content.replace(/<div class="cert-icon">dY \?<\/div>/g, '<div class="cert-icon">🏛️</div>');
        content = content.replace(/<div class="cert-icon">dYO\?<\/div>/g, '<div class="cert-icon">🌐</div>');
        
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Fixed ${file}`);
    }
});
