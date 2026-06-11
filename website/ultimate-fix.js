const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/MATRIX/OneDrive - Arab Academy for Science and Technology/Documents/Desktop/e-loop/website/';
const files = [
    'index.html', 
    'ai-scanner.html', 
    'company-registration.html', 
    'device-tracking.html',
    'user-profile.html',
    'sell-device.html',
    'landing.html',
    'about-contact.html',
    'recycling-center.html'
];

const socialLinks = {
    x: 'https://x.com/eloop62735',
    facebook: 'https://www.facebook.com/share/17VopqeTha/?mibextid=wwXIfr',
    instagram: 'https://www.instagram.com/eloop.platform?igsh=MThiNTJta2doZXE3'
};

const mojibakeDict = {
    'ðŸ“±': '📱',
    'â–¶': '▶',
    'ðŸ“·': '📷',
    'ðŸ—º': '🗺️',
    'ðŸšš': '🚚',
    'ðŸŽ ': '🎁',
    'ðŸŒ ': '🌍',
    'ðŸ‘‹': '👋',
    'ðŸ’š': '💚',
    'â€”': '—',
    'â‚‚': '₂',
    'Â©': '©',
    'âœ•': '✖',
    'ðŸ †': '🏆',
    'ðŸ¤ ': '🤝',
    'ð • ': '<i class="fab fa-twitter"></i>'
};

files.forEach(file => {
    const filePath = path.join(dir, file);
    if (!fs.existsSync(filePath)) return;

    let content = fs.readFileSync(filePath, 'utf8');

    // 1. Remove Google Translate Scripts and Divs
    content = content.replace(/<div id="google_translate_element.*?<\/div>/g, '');
    content = content.replace(/<div id="google_translate_element_footer.*?<\/div>/g, '');
    content = content.replace(/<script type="text\/javascript" src="\/\/translate\.google\.com.*?<\/script>/g, '');
    content = content.replace(/<script type="text\/javascript">\s*function googleTranslateElementInit[\s\S]*?<\/script>/g, '');
    
    // Also remove the CSS that I added before just in case
    content = content.replace(/\/\* Google Translate Widget \*\/[\s\S]*?\/\* ── SIMPLE SUBSCRIPTION MODAL ── \*\//, '/* ── SIMPLE SUBSCRIPTION MODAL ── */');
    content = content.replace(/\/\* Hide Native Google Translate Widget \*\/[\s\S]*?\/\* Google Translate Widget \*\//, '');

    // 2. Fix Mojibake
    for (const [bad, good] of Object.entries(mojibakeDict)) {
        content = content.split(bad).join(good);
    }
    
    // 3. ACTIVATE SOCIAL MEDIA LINKS
    // Replace X / Twitter
    content = content.replace(/<div class="soc-btn">𝕏<\/div>/g, `<a href="${socialLinks.x}" target="_blank" rel="noopener noreferrer" class="soc-btn">𝕏</a>`);
    // Replace Facebook
    content = content.replace(/<div class="soc-btn"><i class="fab fa-facebook-f"><\/i><\/div>/g, `<a href="${socialLinks.facebook}" target="_blank" rel="noopener noreferrer" class="soc-btn"><i class="fab fa-facebook-f"></i></a>`);
    content = content.replace(/<div class="soc-btn">f<\/div>/g, `<a href="${socialLinks.facebook}" target="_blank" rel="noopener noreferrer" class="soc-btn"><i class="fab fa-facebook-f"></i></a>`);
    // Replace Instagram
    content = content.replace(/<div class="soc-btn"><i class="fab fa-instagram"><\/i><\/div>/g, `<a href="${socialLinks.instagram}" target="_blank" rel="noopener noreferrer" class="soc-btn"><i class="fab fa-instagram"></i></a>`);
    content = content.replace(/<div class="soc-btn">▶<\/div>/g, ''); // Remove play icon buttons if they were YouTube
    content = content.replace(/<div class="soc-btn"><i class="fab fa-youtube"><\/i><\/div>/g, '');
    content = content.replace(/<div class="soc-btn"><i class="fab fa-linkedin-in"><\/i><\/div>/g, '');
    content = content.replace(/<div class="soc-btn">in<\/div>/g, '');

    // Cleanup old anchor tags for LinkedIn/YouTube if any exist from previous runs
    content = content.replace(/<a.*?fab fa-youtube.*?<\/a>/g, '');
    content = content.replace(/<a.*?fab fa-linkedin-in.*?<\/a>/g, '');

    // Fix the logo if it's broken
    content = content.replace(/<div class="logo-icon" style=".*?">.*?<\/div>/g, '<div class="logo-icon">♻️</div>');
    content = content.replace(/<div class="logo-icon">.*?<\/div>/g, '<div class="logo-icon">♻️</div>');
    content = content.replace(/<div class="logo-icon-large">.*?<\/div>/g, '<div class="logo-icon-large">♻️</div>');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Processed ${file}`);
});

