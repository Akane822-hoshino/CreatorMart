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

      content = content.replace(/bg-slate-50/g, 'bg-[#F8FAFC]');
      content = content.replace(/text-gray-900/g, 'text-[#111827]');
      content = content.replace(/text-gray-500/g, 'text-[#6B7280]');
      
      if (originalContent !== content) {
        fs.writeFileSync(fullPath, content);
      }
    }
  }
}

processDir('./src');
console.log('Hex replaced');
