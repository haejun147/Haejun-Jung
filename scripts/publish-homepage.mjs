import { copyFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const homepage = new URL('homepage.html', dist);
const index = new URL('index.html', dist);
const approved = readFileSync(homepage, 'utf8');
const legacy = readFileSync(index, 'utf8');

if (!approved.includes('id="sculpture"') || !legacy.includes('id="root"')) {
  throw new Error('Expected the approved homepage and the freshly built React entry.');
}

copyFileSync(index, new URL('legacy.html', dist));
copyFileSync(homepage, index);
console.log(`Published approved homepage to ${fileURLToPath(index)}; React preserved in legacy.html.`);
