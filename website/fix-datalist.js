const fs = require('fs');
const path = require('path');

const file = 'c:/Users/MATRIX/OneDrive - Arab Academy for Science and Technology/Documents/Desktop/e-loop/website/index.html';

if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');

    // 1. Clean the datalist corrupted Arabic
    content = content.replace(/<option value="O U,U,O UOOc">/g, '<option value="Cairo">');
    content = content.replace(/<option value="U\.O_USU\+Oc U\+OO">/g, '<option value="Nasr City">');
    content = content.replace(/<option value="O U,U\.O1O O_US">/g, '<option value="Maadi">');
    content = content.replace(/<option value="O U,OU\.O U,U">/g, '<option value="Zamalek">');
    content = content.replace(/<option value="U\.OO O U,OO_USO_Oc">/g, '<option value="Heliopolis">');
    
    // Catch-all for any other <option value="O ...">
    content = content.replace(/<option value="[OU][^"]*?">/g, '');

    // 2. Clean the data-keywords corrupted Arabic
    content = content.replace(/data-keywords="([^"]+)"/g, (match, keywords) => {
        const cleanKeywords = keywords.split(' ').filter(word => !word.includes('O') && !word.includes('O,') && !word.includes('U,') && !word.includes('U^') && !word.includes('US') && !word.includes('O ')).join(' ');
        return `data-keywords="${cleanKeywords}"`;
    });

    // 3. Fix the topbar admin avatar icons if they got corrupted to dY
    content = content.replace(/<button class="topbar-icon-btn">dY""<div class="topbar-dot"><\/div><\/button>/g, '<button class="topbar-icon-btn"><i class="fas fa-bell"></i><div class="topbar-dot"></div></button>');
    content = content.replace(/<button class="topbar-icon-btn">dY" <div class="topbar-dot"><\/div><\/button>/g, '<button class="topbar-icon-btn"><i class="fas fa-envelope"></i><div class="topbar-dot"></div></button>');

    fs.writeFileSync(file, content, 'utf8');
    console.log('Cleaned up index.html datalist and keywords.');
}
