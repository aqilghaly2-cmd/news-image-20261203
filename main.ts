// The World Today — one picture of the world's news of Thursday 3 December 2026.
//
// The entry is the finished front page in entry.png beside this file, rebuilt
// for round 3 as a classic broadsheet front page carrying an infographic's
// density: a serif nameplate and the day's date, a THURSDAY IN NUMBERS strip
// (25 killed in Ukraine, 224 feared dead off Mauritania, November 2°C+ above
// pre-industrial, Europa Clipper's 20:14 UTC closest approach, Nepal's 5,366
// toll, 19 million acutely hungry in Sudan, the Nasdaq's −0.45%), and the
// Ukraine strikes as the dominant lead (Obolon shopping centre, the damaged
// German embassy, the Kharkiv bus-station strike). Fourteen numbered stories
// follow: Kim Jong Un ending his China state visit, the Mauritania boat
// disaster, Nepal's declared-dead flood missing, the Hormuz tanker fire,
// Iran's vow to break the US naval blockade, Europa Clipper's Earth flyby,
// the record-hot November, Japan rejecting China's East China Sea claims,
// Gaza's flooded tents, India's parliament vote, the Epstein files act,
// Salvadoran troops in Haiti and the UN famine warning — plus a WHERE IT
// HAPPENED map with pins matching the story numbers, an ALSO ON THURSDAY
// strip, and a markets band with the day's reported Wall Street figures.
// The artwork was drawn as text-free illustration panels and every word was
// typeset programmatically, so no letter on the page can be garbled.
//
// This program's whole job is to deliver that page: it copies entry.png to
// /output/entry.png (MAKEFUN_OUTPUT_DIR stands in for /output locally) and
// then reports the picture's size and dimensions so a run shows at a glance
// that the file sits inside the gate's limits of 1 MiB and 1024 x 1024.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const source = new URL('./entry.png', import.meta.url);
const target = join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png');

copyFileSync(source, target);

const bytes = readFileSync(source);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = pngMagic.every((v, i) => bytes[i] === v);
const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

let dims = 'unknown size';
if (isPng && bytes.length >= 24) {
  const w = bytes.readUInt32BE(16);
  const h = bytes.readUInt32BE(20);
  dims = `${w}x${h} pixels`;
} else if (isJpeg) {
  // Walk the JPEG segments to the first start-of-frame header, which carries
  // the picture's height and width.
  let at = 2;
  while (at + 9 <= bytes.length && bytes[at] === 0xff) {
    const marker = bytes[at + 1]!;
    if (marker === 0xff) at += 1;
    else if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) at += 2;
    else if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      dims = `${bytes.readUInt16BE(at + 7)}x${bytes.readUInt16BE(at + 5)} pixels`;
      break;
    } else if (marker === 0xd9 || marker === 0xda) break;
    else at += 2 + bytes.readUInt16BE(at + 2);
  }
}

const kind = isPng ? 'PNG' : isJpeg ? 'JPEG' : 'not a PNG or JPEG';
console.log(`entry.png: ${kind}, ${dims}, ${bytes.length} bytes (limits: 1048576 bytes, 1024x1024)`);
if (bytes.length > 1048576) console.error('entry.png is over the byte limit');
