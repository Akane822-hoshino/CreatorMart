import * as fs from 'fs';
import * as path from 'path';

function processDir(dir: string) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      const originalContent = content;

      content = content.replace(/bg-\[#1C1C1E\]/g, 'bg-[#111827]');
      content = content.replace(/bg-black/g, 'bg-[#111827]'); // mostly in bg-black/50 -> bg-[#111827]/50
      
      if (originalContent !== content) {
        fs.writeFileSync(fullPath, content);
      }
    }
  }
}

// processDir('./src');
let adminContent = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');
adminContent = adminContent.replace(/#1C1C1E/g, '#111827');
fs.writeFileSync('src/components/AdminDashboard.tsx', adminContent);

let appContent = fs.readFileSync('src/App.tsx', 'utf8');
appContent = appContent.replace(/text-black/g, 'text-[#111827]');
fs.writeFileSync('src/App.tsx', appContent);

console.log('Colors replaced');
