const fs = require('fs');
const path = require('path');

const websiteDir = path.join(__dirname, '../website');

const aosCss = '\n  <link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet">\n';
const aosJs = '\n  <script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>\n';

function injectAos(dir) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            injectAos(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            if (!content.includes('aos.css') && content.includes('</head>')) {
                content = content.replace('</head>', aosCss + '</head>');
                modified = true;
            }

            if (!content.includes('aos.js') && content.includes('</body>')) {
                content = content.replace('</body>', aosJs + '</body>');
                modified = true;
            }

            if (modified) {
                fs.writeFileSync(fullPath, content);
                console.log(`Injected AOS into: ${file}`);
            }
        }
    });
}

injectAos(websiteDir);
console.log('Injection complete.');
