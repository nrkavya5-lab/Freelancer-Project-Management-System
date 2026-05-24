const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost:5173',
  pretendToBeVisual: true,
  runScripts: 'dangerously',
  resources: 'usable'
});

global.window = dom.window;
global.document = dom.window.document;
global.navigator = dom.window.navigator;

// Polyfills needed by React
global.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });

dom.window.addEventListener('error', (e) => {
  console.log('❌ WINDOW ERROR:', e.message, e.filename, e.lineno);
});

dom.window.onerror = (msg, url, line) => {
  console.log('❌ ONERROR:', msg, url, line);
};

console.log('Loading main.jsx...');

const script = dom.window.document.createElement('script');
script.type = 'module';
script.src = 'http://localhost:5173/src/main.jsx';
script.onerror = (e) => console.log('❌ SCRIPT ERROR:', e);
script.onload = () => console.log('✅ Script loaded');
dom.window.document.body.appendChild(script);

setTimeout(() => {
  const root = dom.window.document.getElementById('root');
  console.log('Root innerHTML:', root.innerHTML.substring(0, 500));
  console.log('Root children:', root.children.length);
}, 5000);
