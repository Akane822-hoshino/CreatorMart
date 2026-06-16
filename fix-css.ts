import * as fs from 'fs';

let content = fs.readFileSync('src/index.css', 'utf8');

content = content.replace(/\.dark .glass-effect {[\s\S]*?}/, '');
content = content.replace(/\/\* ==========================================================================\s*POLISHED DARK MODE SYSTEM \(CLASS OVERRIDES\)\s*========================================================================== \*\/[\s\S]*/, '');

fs.writeFileSync('src/index.css', content);
console.log('index.css cleaned');
