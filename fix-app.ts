import * as fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Remove isDarkMode state and logic
content = content.replace(
/const \[isDarkMode, setIsDarkMode\] = useState<boolean>\(\(\) => \{[\s\S]*?\}\);/m,
''
);

content = content.replace(
/useEffect\(\(\) => \{\s*localStorage\.setItem\('cm_darkMode', String\(isDarkMode\)\);\s*if \(isDarkMode\) \{\s*document\.documentElement\.classList\.add\('dark'\);\s*\} else \{\s*document\.documentElement\.classList\.remove\('dark'\);\s*\}\s*\}, \[isDarkMode\]\);/m,
''
);

// 2. Remove Dark/Light Theme Toggle button
content = content.replace(
/{\/\* Dark\/Light Theme Toggle \*\/}[\s\S]*?<\/button>/m,
''
);

// 3. Remove Sun, Moon icon imports
content = content.replace(/Sun,\s*/g, '');
content = content.replace(/Moon\s*,?/g, '');
content = content.replace(/,\s*}/g, ' }'); // clean up trailing comma in imports

fs.writeFileSync('src/App.tsx', content);
console.log('App.tsx cleaned up');
