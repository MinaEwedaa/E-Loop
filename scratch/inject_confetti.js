const fs = require('fs');
const path = require('path');

const websiteDir = path.join(__dirname, '../website');
const confettiJs = '\n  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>\n';

function injectConfetti(dir) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            injectConfetti(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            if (!content.includes('canvas-confetti') && content.includes('</body>')) {
                content = content.replace('</body>', confettiJs + '</body>');
                modified = true;
            }

            if (modified) {
                fs.writeFileSync(fullPath, content);
                console.log(`Injected Confetti into: ${file}`);
            }
        }
    });
}

injectConfetti(websiteDir);
console.log('Confetti injection complete.');
