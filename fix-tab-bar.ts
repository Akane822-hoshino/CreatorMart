import * as fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /<div id="mobile-tab-bar" className="md:hidden fixed bottom-6 left-1\/2 -translate-x-1\/2 w-\[90%\] max-w-sm bg-white\/\[0\.08\]  backdrop-blur-xl border border-white\/10 shadow-2xl py-3 z-50 rounded-full flex justify-around items-center px-4">/,
  '<div id="mobile-tab-bar" className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-white/80 backdrop-blur-xl border border-white/50 shadow-lg py-3 z-50 rounded-full flex justify-around items-center px-4">'
);

// We need to replace the active state colors inside the buttons
// text-white -> text-[#007AFF]
// text-white/40 -> text-gray-400
// bg-white/10 -> bg-[#007AFF]/10

// 1. home
content = content.replace(
  /activeTab === 'home' \? 'text-white' : 'text-white\/40'/g,
  "activeTab === 'home' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'"
);
content = content.replace(
  /activeTab === 'home' \? 'bg-white\/10 px-2 rounded-full' : ''/g,
  "activeTab === 'home' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''"
);

// 2. presets
content = content.replace(
  /activeTab === 'presets' \? 'text-white' : 'text-white\/40'/g,
  "activeTab === 'presets' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'"
);
content = content.replace(
  /activeTab === 'presets' \? 'bg-white\/10 px-2 rounded-full' : ''/g,
  "activeTab === 'presets' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''"
);

// 3. request-edit
content = content.replace(
  /activeTab === 'request-edit' \? 'text-white' : 'text-white\/40'/g,
  "activeTab === 'request-edit' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'"
);
content = content.replace(
  /activeTab === 'request-edit' \? 'bg-white\/10 px-2 rounded-full' : ''/g,
  "activeTab === 'request-edit' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''"
);

// 4. shop
content = content.replace(
  /activeTab === 'shop' \|\| activeTab === 'ai' \|\| activeTab === 'topup' \? 'text-white' : 'text-white\/40'/g,
  "activeTab === 'shop' || activeTab === 'ai' || activeTab === 'topup' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'"
);
content = content.replace(
  /activeTab === 'shop' \|\| activeTab === 'ai' \|\| activeTab === 'topup' \? 'bg-white\/10 px-2 rounded-full' : ''/g,
  "activeTab === 'shop' || activeTab === 'ai' || activeTab === 'topup' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''"
);

// 5. chat
content = content.replace(
  /activeTab === 'chat' \? 'text-white' : 'text-white\/40'/g,
  "activeTab === 'chat' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'"
);
content = content.replace(
  /activeTab === 'chat' \? 'bg-white\/10 px-2 rounded-full' : ''/g,
  "activeTab === 'chat' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''"
);

// 6. admin
content = content.replace(
  /activeTab === 'admin' \? 'text-white' : 'text-white\/40'/g,
  "activeTab === 'admin' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'"
);
content = content.replace(
  /activeTab === 'admin' \? 'bg-white\/10 px-2 rounded-full' : ''/g,
  "activeTab === 'admin' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''"
);

// 7. help
content = content.replace(
  /activeTab === 'help' \? 'text-white' : 'text-white\/40'/g,
  "activeTab === 'help' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'"
);
content = content.replace(
  /activeTab === 'help' \? 'bg-white\/10 px-2 rounded-full' : ''/g,
  "activeTab === 'help' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''"
);

// 8. dashboard
content = content.replace(
  /activeTab === 'dashboard' \? 'text-white' : 'text-white\/40'/g,
  "activeTab === 'dashboard' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'"
);
content = content.replace(
  /activeTab === 'dashboard' \? 'bg-white\/10 px-2 rounded-full' : ''/g,
  "activeTab === 'dashboard' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''"
);

fs.writeFileSync('src/App.tsx', content);
console.log('Mobile tab bar updated');
