const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/MATRIX/OneDrive - Arab Academy for Science and Technology/Documents/Desktop/e-loop/website/';
const files = ['index.html', 'ai-scanner.html', 'company-registration.html', 'device-tracking.html'];

function fixMojibake(match) {
    const bytes = match.split('').map(c => {
        const code = c.charCodeAt(0);
        // Map common Windows-1252 characters back to their byte values
        if (code === 0x0152) return 0x8C;
        if (code === 0x0153) return 0x9C;
        if (code === 0x0160) return 0x8A;
        if (code === 0x0161) return 0x9A;
        if (code === 0x0178) return 0x9F;
        if (code === 0x017D) return 0x8E;
        if (code === 0x017E) return 0x9E;
        if (code === 0x0192) return 0x83;
        if (code === 0x02C6) return 0x88;
        if (code === 0x02DC) return 0x98;
        if (code === 0x2013) return 0x96;
        if (code === 0x2014) return 0x97;
        if (code === 0x2018) return 0x91;
        if (code === 0x2019) return 0x92;
        if (code === 0x201A) return 0x82;
        if (code === 0x201C) return 0x93;
        if (code === 0x201D) return 0x94;
        if (code === 0x201E) return 0x84;
        if (code === 0x2020) return 0x86;
        if (code === 0x2021) return 0x87;
        if (code === 0x2022) return 0x95;
        if (code === 0x2026) return 0x85;
        if (code === 0x2030) return 0x89;
        if (code === 0x2039) return 0x8B;
        if (code === 0x203A) return 0x9B;
        if (code === 0x20AC) return 0x80;
        if (code === 0x2122) return 0x99;
        return code & 0xFF;
    });
    
    try {
        const repaired = Buffer.from(bytes).toString('utf8');
        // If the repaired string contains another 'ð', it might be partial corruption, 
        // but for emojis it should result in a single valid character.
        return repaired;
    } catch (e) {
        return match;
    }
}

files.forEach(file => {
    const filePath = path.join(dir, file);
    if (!fs.existsSync(filePath)) return;

    let content = fs.readFileSync(filePath, 'utf8');

    // 1. Fix 4-byte UTF-8 sequences (Emojis)
    // Starts with ð (f0)
    content = content.replace(/\u00F0[\u0000-\uFFFF]{3}/g, fixMojibake);
    
    // 2. Fix 3-byte UTF-8 sequences (Some symbols)
    // Starts with â (e2) or similar
    content = content.replace(/\u00E2[\u0000-\uFFFF]{2}/g, fixMojibake);

    // 3. Fix 2-byte UTF-8 sequences (Special chars, Arabic parts that got re-corrupted)
    // Starts with Â (c2), Ã (c3), Ø (d8), Ù (d9)
    content = content.replace(/[\u00C2\u00C3\u00D8\u00D9][\u0000-\uFFFF]{1}/g, fixMojibake);

    // 4. Specific known fixes for icons
    content = content.split('ð • ').join('<i class="fab fa-twitter"></i>');
    
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Deep-repaired ${file}`);
});
