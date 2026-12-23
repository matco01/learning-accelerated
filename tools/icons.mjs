// Draws the icons for the phone from app/icon.svg, with hidden Edge. Run it again after changing icon.svg: node tools/icons.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { worker, finish } from '../test/edge.mjs';
const app = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app'), to = path.join(app, 'icons'), svg = fs.readFileSync(path.join(app, 'icon.svg'), 'utf8');
const [, ground] = svg.match(/<rect[^>]*fill="(#\w+)"/), art = svg.replace(/^<svg[^>]*>|<rect[^>]*\/>|<\/svg>\s*$/g, '');
const page = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${inner}</svg>`;
// Android cuts icons into circles or other shapes. Only the middle 80 percent is safe, so the drawing gets smaller and the ground fills the square.
const safe = `<g transform="translate(32 32) scale(.8) translate(-32 -29)">${art}</g>`;
const icons = { 'icon-192': [192, svg], 'icon-512': [512, svg], 'maskable-512': [512, page(`<rect width="64" height="64" fill="${ground}"/>${safe}`)], 'mono-512': [512, page(safe.replace(/#[0-9a-f]{6}/g, '#ffffff'))] };
fs.mkdirSync(to, { recursive: true });
await worker('icons', null, async ({ ev }) => {
  for (const [name, [size, code]] of Object.entries(icons)) {
    const data = await ev(`const i=new Image();i.src='data:image/svg+xml;base64,${Buffer.from(code).toString('base64')}';await i.decode();const c=document.createElement('canvas');c.width=c.height=${size};c.getContext('2d').drawImage(i,0,0,${size},${size});return c.toDataURL('image/png')`);
    fs.writeFileSync(path.join(to, name + '.png'), Buffer.from(data.split(',')[1], 'base64')); console.log(name, size);
  }
});
await finish?.();
