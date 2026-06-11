const fs = require('fs');
const path = require('path');

const websiteDir = path.join(__dirname, '../website');

// Update shared.js
const sharedPath = path.join(websiteDir, 'shared.js');
let sharedContent = fs.readFileSync(sharedPath, 'utf8');
sharedContent = sharedContent.replace(/showNotification\(`Account created successfully! Please log in\.`, 'success'\);/g, "showNotification(`Account created successfully! Please log in.`, 'success');\n      if(window.triggerEcoConfetti) window.triggerEcoConfetti();");
sharedContent = sharedContent.replace(/showNotification\(`Account created successfully! Please log in\.`, "success"\);/g, "showNotification(`Account created successfully! Please log in.`, \"success\");\n    if(window.triggerEcoConfetti) window.triggerEcoConfetti();");
fs.writeFileSync(sharedPath, sharedContent);

// Update ai-scanner.html
const aiScannerPath = path.join(websiteDir, 'ai-scanner.html');
let aiScannerContent = fs.readFileSync(aiScannerPath, 'utf8');
aiScannerContent = aiScannerContent.replace(/function displayValuationResult\([^)]*\)\s*{/g, "function displayValuationResult(category, condition, val) {\n    if(window.triggerEcoConfetti) window.triggerEcoConfetti();");
fs.writeFileSync(aiScannerPath, aiScannerContent);

// Update sell-device.html
const sellDevicePath = path.join(websiteDir, 'sell-device.html');
let sellContent = fs.readFileSync(sellDevicePath, 'utf8');
sellContent = sellContent.replace(/function goToStep\(stepNumber\)\s*{/g, "function goToStep(stepNumber) {\n      if (stepNumber === 3 && window.triggerEcoConfetti) { setTimeout(() => window.triggerEcoConfetti(), 300); }");
fs.writeFileSync(sellDevicePath, sellContent);

console.log('Confetti triggers added');
