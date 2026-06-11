const fs = require('fs');
const path = require('path');

const websiteDir = path.join(__dirname, '../website');
const filesToProcess = ['landing.html', 'index.html', 'ai-scanner.html', 'sell-device.html', 'device-tracking.html', 'about-contact.html', 'auth.html', 'recycling-center.html'];

filesToProcess.forEach(filename => {
    const filePath = path.join(websiteDir, filename);
    if (!fs.existsSync(filePath)) return;

    let content = fs.readFileSync(filePath, 'utf8');

    // General AOS additions
    content = content.replace(/<section class="([^"]+)"/g, '<section class="$1" data-aos="fade-up"');
    content = content.replace(/<div class="feat-card"/g, '<div class="feat-card" data-aos="zoom-in" data-aos-delay="100"');
    content = content.replace(/<div class="step"/g, '<div class="step" data-aos="fade-up" data-aos-delay="100"');
    
    // Add floating animation to hero images
    if (content.includes('class="hero-img"')) {
        content = content.replace(/class="hero-img"/g, 'class="hero-img anim-float"');
    }
    
    // Specific pages
    if (filename === 'ai-scanner.html') {
        content = content.replace(/class="scanner-frame"/g, 'class="scanner-frame anim-pulse-radar"');
        content = content.replace(/class="terminal-output"/g, 'class="terminal-output anim-typing"');
    }

    if (filename === 'device-tracking.html') {
        content = content.replace(/class="timeline-dot active"/g, 'class="timeline-dot active anim-timeline-pulse"');
        content = content.replace(/class="timeline-item"/g, 'class="timeline-item" data-aos="fade-up"');
    }

    fs.writeFileSync(filePath, content);
    console.log(`Processed ${filename}`);
});
