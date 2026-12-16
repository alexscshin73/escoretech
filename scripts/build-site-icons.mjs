import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

// Package the existing company symbol at browser/OS icon sizes without redrawing it.
const symbol = await sharp('public/logos/logo-icon.png').trim().png().toBuffer();
async function png(size) {
  const mark = await sharp(symbol).resize({width:Math.round(size * .8),height:Math.round(size * .8),fit:'inside'}).png().toBuffer();
  return sharp({create:{width:size,height:size,channels:4,background:'#ffffff'}}).composite([{input:mark,gravity:'centre'}]).png().toBuffer();
}
await mkdir('public/icons', {recursive:true});
for (const size of [192,512]) await writeFile(`public/icons/company-${size}.png`, await png(size));
await writeFile('app/icon.png', await png(48));
await writeFile('app/apple-icon.png', await png(180));
// ICO directory with PNG entries supports both small browser tabs and desktop shortcuts.
const sizes = [16,32,48,256];
const images = await Promise.all(sizes.map(png));
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1,2); directory.writeUInt16LE(sizes.length,4);
let offset = directory.length;
images.forEach((data,index) => {
  const at=6+index*16, size=sizes[index];
  directory[at]=size===256?0:size; directory[at+1]=size===256?0:size;
  directory.writeUInt16LE(1,at+4); directory.writeUInt16LE(32,at+6);
  directory.writeUInt32LE(data.length,at+8); directory.writeUInt32LE(offset,at+12); offset+=data.length;
});
await writeFile('app/favicon.ico', Buffer.concat([directory,...images]));
