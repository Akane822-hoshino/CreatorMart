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

      // Replace colors according to the new spec
      // Background utama: #F8FAFC -> bg-slate-50
      // Card: #FFFFFF -> bg-white
      // Primary Blue: #007AFF -> We can keep using text-blue-600 or bg-blue-600, or explicitly #007AFF
      // Text Utama: #111827 -> text-gray-900
      // Text Sekunder: #6B7280 -> text-gray-500
      
      // Let's first remove dark: classes
      content = content.replace(/dark:[^\s"'\`]+/g, '');
      
      // Replace some old specific colors with the new standard
      content = content.replace(/bg-\[#09090b\]/g, 'bg-slate-50');
      content = content.replace(/bg-\[#1c1c1e\]/g, 'bg-white');
      content = content.replace(/bg-gray-900/g, 'bg-slate-900');
      content = content.replace(/bg-\[#F2F2F7\]/g, 'bg-slate-50');
      
      // Text colors
      content = content.replace(/text-slate-800/g, 'text-gray-900');
      content = content.replace(/text-slate-900/g, 'text-gray-900');
      content = content.replace(/text-slate-500/g, 'text-gray-500');
      content = content.replace(/text-\[#1C1C1E\]/g, 'text-gray-900');
      content = content.replace(/text-\[#8E8E93\]/g, 'text-gray-500');
      
      // Blue standard
      content = content.replace(/#0A84FF/g, '#007AFF');
      content = content.replace(/text-blue-500/g, 'text-[#007AFF]');
      content = content.replace(/bg-blue-500/g, 'bg-[#007AFF]');
      content = content.replace(/text-blue-600/g, 'text-[#007AFF]');
      content = content.replace(/bg-blue-600/g, 'bg-[#007AFF]');

      // Fix multiple spaces but don't break string literals entirely.
      // Easiest is just replace \s{2,} inside className strings, but we can just leave spaces for now.
      
      if (originalContent !== content) {
        fs.writeFileSync(fullPath, content);
      }
    }
  }
}

processDir('./src');
console.log('Done!');
