const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/MATRIX/OneDrive - Arab Academy for Science and Technology/Documents/Desktop/e-loop/website/';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

// Extended mojibake mapping
const mojibakeMap = {
  // Existing mappings
  'ðŸ“±': '📱',
  'â–¶': '▶',
  'ðŸ“·': '📷',
  'ðŸ—º': '🗺️',
  'ðŸšš': '🚚',
  'ðŸŽ ': '🎁',
  'ðŸŒ ': '🌍',
  'ðŸ‘‹': '👋',
  'ðŸ’š': '💚',
  'â—': '—',
  'â€“': '–',
  'â€”': '—',
  'â€¦': '…',
  'â€˜': '‘',
  'â€™': '’',
  'â€œ': '“',
  'â€�': '”',
  'â€¢': '•',
  'â€': '€',
  'â£': '£',
  'â¥': '¥',
  'â„¢': '™',
  'âˆ—': '×',
  'âˆ‘': '∑',
  'âˆ©': '©',
  'âº': 'º',
  // Additional bad sequences observed
  'â¡': '¡',
  'â¢': '¢',
  'â¤': '¤',
  'â¦': '¦',
  'â§': '§',
  'â¨': '¨',
  'â©': '©',
  'âª': 'ª',
  'â«': '«',
  'â¬': '¬',
  'â­': '­',
  'â®': '®',
  'â¯': '¯',
  'â°': '°',
  'â±': '±',
  'â²': '²',
  'â³': '³',
  'â´': '´',
  'âµ': 'µ',
  'â¶': '¶',
  'â·': '·',
  'â¸': '¸',
  'â¹': '¹',
  'âº': 'º',
  'â»': '»',
  'â¼': '¼',
  'â½': '½',
  'â¾': '¾',
  // Bad emoji fragments
  'ðŸ‘': '👍',
  'ðŸ‘': '👎',
  'ðŸ‘': '🙏',
  'ðŸ‘': '💪',
  'ðŸ‘': '🤝',
  'ðŸ‘': '🤗',
  'ðŸ‘': '🤔',
  'ðŸ‘': '🤨',
  'ðŸ‘': '🤩',
  'ðŸâ': '🔔',
  // Social icons placeholders
  '\u003ci class="fab fa-twitter"\u003e\u003c/i\u003e': '<i class="fab fa-twitter"></i>',
  '\u003ci class="fab fa-facebook-f"\u003e\u003c/i\u003e': '<i class="fab fa-facebook-f"></i>',
  '\u003ci class="fab fa-youtube"\u003e\u003c/i\u003e': '<i class="fab fa-youtube"></i>',
};

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  // Replace all mojibake entries
  for (const [bad, good] of Object.entries(mojibakeMap)) {
    // Use split/join for global replace without regex issues
    content = content.split(bad).join(good);
  }
  // Remove any remaining decorative separator lines composed of repeated characters like â— etc
  content = content.replace(/â[\u2000-\u2100]{1,}/g, '');
  // Write back
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Cleaned ${file}`);
});
