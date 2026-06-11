const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/MATRIX/OneDrive - Arab Academy for Science and Technology/Documents/Desktop/e-loop/website/';
const files = ['index.html', 'ai-scanner.html', 'company-registration.html', 'device-tracking.html'];

const emojiMap = {
    // Basic Emojis
    'ðŸ“±': '📱',
    'ðŸ“·': '📷',
    'ðŸ—º': '🗺️',
    'ðŸšš': '🚚',
    'ðŸŽ ': '🎁',
    'ðŸŒ ': '🌍',
    'ðŸ‘‹': '👋',
    'ðŸ’š': '💚',
    'ðŸ †': '🏆',
    'ðŸ¤ ': '🤝',
    'ðŸ¤–': '🤖',
    'ðŸŒ¿': '🌿',
    'ðŸ’»': '💻',
    'ðŸŽ®': '🎮',
    'ðŸ“¦': '📦',
    'ðŸ’°': '💰',
    'ðŸ‘¥': '👥',
    'ðŸ ­': '🏢',
    'ðŸ ¢': '🏢',
    'ðŸŽ Apple': '🍎 Apple',
    'ðŸ”µ Samsung': '🔵 Samsung',
    'ðŸ’  Huawei': '💠 Huawei',
    'ðŸŒ±': '🌱',
    'ðŸŒ³': '🌳',
    'ðŸ“‚': '📂',
    'ðŸ“Š': '📊',
    'ðŸ“‹': '📋',
    'ðŸ””': '🔔',
    'ðŸ“ˆ': '📈',
    'ðŸšª': '🚪',
    'ðŸ” ': '🔍',
    'ðŸ’ ': '💠',
    'ðŸ Ž': '🍎',
    'ðŸ”µ': '🔵',
    'ðŸ’ ': '💰',
    'ðŸ“ ': '📍',
    'ðŸ‘¤': '👤',
    'ðŸ”§': '🔧',
    'ðŸšª': '🚪',
    'ðŸ””': '🔔',
    
    // Social & Arrows
    'ð • ': '<i class="fab fa-twitter"></i>',
    'â–¶': '▶',
    'â€”': '—',
    'âœ•': '✖',
    'â˜…': '★',
    'âœ”': '✔',
    'âœŽ': '✎',
    'â† ': '←',
    'â­ ': '⭐',
};

files.forEach(file => {
    const filePath = path.join(dir, file);
    if (!fs.existsSync(filePath)) return;

    let content = fs.readFileSync(filePath, 'utf8');

    // Special case for hidden characters in Mojibake
    // We'll use a regex to find 'ð' followed by 3 characters (some might be hidden)
    // and then check if we have a mapping for it.
    
    // First, handle the known strings
    for (const [bad, good] of Object.entries(emojiMap)) {
        content = content.split(bad).join(good);
    }

    // Now handle the "ð" sequences that might have hidden chars (like U+008F)
    // U+00F0 = ð
    content = content.replace(/\u00F0[\u0000-\uFFFF]{3}/g, (match) => {
        // Log the match to help debug if it's still failing
        // console.log('Found sequence:', match, match.split('').map(c => c.charCodeAt(0).toString(16)).join(' '));
        
        // Map common hex patterns back to emojis
        const hex = match.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ');
        
        if (hex.includes('f0 9f 93 b1')) return '📱';
        if (hex.includes('f0 9f 93 b7')) return '📷';
        if (hex.includes('f0 9f 97 ba')) return '🗺️';
        if (hex.includes('f0 9f 9a 9a')) return '🚚';
        if (hex.includes('f0 9f 8e 81')) return '🎁';
        if (hex.includes('f0 9f 8c 8d')) return '🌍';
        if (hex.includes('f0 9f 91 8b')) return '👋';
        if (hex.includes('f0 9f 92 9a')) return '💚';
        if (hex.includes('f0 9f 8f 86')) return '🏆';
        if (hex.includes('f0 9f 91 9d')) return '🤝';
        if (hex.includes('f0 9f a4 96')) return '🤖';
        if (hex.includes('f0 9f 8c bf')) return '🌿';
        if (hex.includes('f0 9f 92 bb')) return '💻';
        if (hex.includes('f0 9f 8e ae')) return '🎮';
        if (hex.includes('f0 9f 93 a6')) return '📦';
        if (hex.includes('f0 9f 92 b0')) return '💰';
        if (hex.includes('f0 9f 91 a5')) return '👥';
        if (hex.includes('f0 9f 8f ad')) return '🏢';
        if (hex.includes('f0 9f 8f a2')) return '🏢';
        if (hex.includes('f0 9f 8c b1')) return '🌱';
        if (hex.includes('f0 9f 8c b3')) return '🌳';
        if (hex.includes('f0 9f 93 82')) return '📂';
        if (hex.includes('f0 9f 93 8a')) return '📊';
        if (hex.includes('f0 9f 93 8b')) return '📋';
        if (hex.includes('f0 9f 94 94')) return '🔔';
        if (hex.includes('f0 9f 93 88')) return '📈';
        if (hex.includes('f0 9f 9a aa')) return '🚪';
        if (hex.includes('f0 9f 94 8d')) return '🔍';
        if (hex.includes('f0 9f 93 a0')) return '📍';
        if (hex.includes('f0 9f 91 a4')) return '👤';
        if (hex.includes('f0 9f 94 a7')) return '🔧';
        
        // Fallback: If we can't map it exactly, just return it for now
        return match;
    });

    // Cleanup residual artifacts
    content = content.replace(/â­ /g, '⭐');
    content = content.replace(/â˜…/g, '★');
    content = content.replace(/âœ”/g, '✔');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Processed ${file}`);
});
