const fs = require('fs');
const path = require('path');

const websiteDir = path.join(__dirname, '../website');

const odoCss = '\n  <link href="https://cdnjs.cloudflare.com/ajax/libs/odometer.js/0.4.8/themes/odometer-theme-minimal.min.css" rel="stylesheet">\n';
const odoJs = '\n  <script src="https://cdnjs.cloudflare.com/ajax/libs/odometer.js/0.4.8/odometer.min.js"></script>\n';

function injectOdometer(dir) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            injectOdometer(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            if (!content.includes('odometer.css') && !content.includes('odometer-theme-minimal') && content.includes('</head>')) {
                content = content.replace('</head>', odoCss + '</head>');
                modified = true;
            }

            if (!content.includes('odometer.js') && !content.includes('odometer.min.js') && content.includes('</body>')) {
                content = content.replace('</body>', odoJs + '</body>');
                modified = true;
            }

            if (modified) {
                fs.writeFileSync(fullPath, content);
                console.log(`Injected Odometer into: ${file}`);
            }
        }
    });
}

injectOdometer(websiteDir);
console.log('Odometer injection complete.');
